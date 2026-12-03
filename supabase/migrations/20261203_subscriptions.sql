-- ٣ ديسمبر: باقات الاشتراك وحملة المعلن.
-- طلبٌ معلّق ← طلب الدفع عبر واتساب ← «تم الدفع» يُنشئ الحساب (رقم الهاتف@khotati.com) بملفٍّ جاهز.

-- ١) الحقول
alter table public.pre_registrations add column if not exists plan text;            -- full | trainee
alter table public.pre_registrations add column if not exists school text;
alter table public.pre_registrations add column if not exists setup jsonb;           -- [{grade, sections:[{n, subject}]}]
alter table public.pre_registrations add column if not exists price numeric;         -- السعر وقت الطلب
alter table public.pre_registrations add column if not exists payment_requested_at timestamptz;
alter table public.allowed_emails add column if not exists plan text;                -- full | trainee | null (القديم = كامل)

-- ٢) الإعدادات (تُعدَّل من لوحة الإدارة)
insert into public.ai_settings(key,value) values
 ('sub_full_price','18'),('sub_full_regular','25'),('sub_full_seats','100'),
 ('sub_trainee_price','10'),('budget_omr_trainee','6'),('sub_youtube_url',''),('sub_days','150')
on conflict (key) do nothing;

-- ٣) العرض للعموم: الأسعار والمقاعد المتبقية في عرض أول ١٠٠ معلّم
create or replace function public.sub_offer()
returns jsonb language sql stable security definer set search_path to 'public' as $$
  with s as (select key,value from ai_settings where key like 'sub_%')
  select jsonb_build_object(
    'full_price',(select value::numeric from s where key='sub_full_price'),
    'full_regular',(select value::numeric from s where key='sub_full_regular'),
    'trainee_price',(select value::numeric from s where key='sub_trainee_price'),
    'seats',(select value::int from s where key='sub_full_seats'),
    'taken',(select count(*) from pre_registrations where plan='full' and price=(select value::numeric from s where key='sub_full_price') and account_email is not null and account_email<>'__activating__'));
$$;
grant execute on function public.sub_offer() to anon, authenticated;

-- ٤) طلب الاشتراك (من صفحة الاشتراك، بلا حساب)
create or replace function public.submit_subscription(p_name text, p_phone text, p_school text, p_plan text, p_setup jsonb, p_gender text default 'm')
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare v_phone text := regexp_replace(coalesce(p_phone,''),'[^0-9]','','g'); v_price numeric; v_id bigint; v_offer jsonb;
        v_stage text;
begin
  if (select count(*) from pre_registrations where created_at > now() - interval '10 minutes') >= 30 then raise exception 'rate_limited'; end if;
  if v_phone ~ '^968' and length(v_phone)=11 then v_phone := substr(v_phone,4); end if;
  if v_phone !~ '^[79][0-9]{7}$' then raise exception 'invalid_phone'; end if;
  if p_plan not in ('full','trainee') then raise exception 'invalid_plan'; end if;
  if char_length(coalesce(trim(p_name),'')) not between 3 and 120 or char_length(coalesce(p_school,''))>160 then raise exception 'invalid_input'; end if;
  if jsonb_typeof(p_setup)<>'array' or jsonb_array_length(p_setup)=0 or length(p_setup::text)>6000 then raise exception 'invalid_setup'; end if;
  if exists(select 1 from pre_registrations where phone=v_phone and plan is not null and account_email is null and created_at>now()-interval '30 days') then
    -- طلبٌ معلّق سابق لنفس الرقم: يُحدَّث بدل التكرار
    update pre_registrations set name=trim(p_name),school=p_school,plan=p_plan,setup=p_setup,gender=case when p_gender in ('m','f') then p_gender end
     where id=(select id from pre_registrations where phone=v_phone and plan is not null and account_email is null order by created_at desc limit 1) returning id into v_id;
  end if;
  if exists(select 1 from allowed_emails where lower(email)=v_phone||'@khotati.com') then raise exception 'already_active'; end if;
  v_offer := sub_offer();
  v_price := case when p_plan='trainee' then (v_offer->>'trainee_price')::numeric
                  when (v_offer->>'taken')::int < (v_offer->>'seats')::int then (v_offer->>'full_price')::numeric
                  else (v_offer->>'full_regular')::numeric end;
  v_stage := case when exists(select 1 from jsonb_array_elements(p_setup) g where (g->>'grade')::int>=5) then 'main' else 'cycle1' end;
  if v_id is null then
    insert into pre_registrations(name,phone,email,stage,plan,school,setup,price,gender,payment_status)
    values(trim(p_name),v_phone,v_phone||'@khotati.com',v_stage,p_plan,p_school,p_setup,v_price,case when p_gender in ('m','f') then p_gender end,'pending')
    returning id into v_id;
  else
    update pre_registrations set price=v_price,stage=v_stage where id=v_id;
  end if;
  return jsonb_build_object('id',v_id,'price',v_price,'plan',p_plan);
end $$;
grant execute on function public.submit_subscription(text,text,text,text,jsonb,text) to anon, authenticated;

-- ٥) «تم الدفع»: إنشاء الحساب وملفّه الجاهز (للمشرف وحده)
create or replace function public.admin_activate_subscription(p_id bigint)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare r record; uid uuid := gen_random_uuid(); v_email text; v_pw text; v_days int; v_grades jsonb := '[]';
  colors text[] := array['#D86048','#487848','#C0A848','#8A5030','#A83030','#5F8A8B'];
  gn text[] := array['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر'];
  g jsonb; s jsonb; cl jsonb; i int := 0; v_g int; v_n int; v_cycle text;
begin
  if not is_app_admin() then raise exception 'forbidden'; end if;
  select * into r from pre_registrations where id=p_id for update;
  if r.id is null then raise exception 'not_found'; end if;
  if r.account_email is not null then raise exception 'already_active'; end if;
  v_email := lower(r.phone)||'@khotati.com';
  if exists(select 1 from auth.users where lower(email)=v_email) then raise exception 'email_in_use'; end if;
  v_pw := lpad((floor(random()*1000000))::int::text,6,'0') ;
  v_pw := 'kh'||v_pw;
  v_days := coalesce((select value::int from ai_settings where key='sub_days'),150);
  v_cycle := coalesce(r.stage,'main');
  for g in select * from jsonb_array_elements(r.setup) loop
    v_g := (g->>'grade')::int; cl := '[]';
    for s in select * from jsonb_array_elements(g->'sections') loop
      v_n := (s->>'n')::int;
      cl := cl || jsonb_build_array(jsonb_build_object('id','c1g'||v_g||'s'||v_n,'name',gn[v_g]||'/'||translate(v_n::text,'0123456789','٠١٢٣٤٥٦٧٨٩'),'num',v_n,
            'color',colors[(i%6)+1],'subjects',coalesce(s->'subjects',jsonb_build_array(s->>'subject')),'students','[]'::jsonb));
      i := i+1;
    end loop;
    v_grades := v_grades || jsonb_build_array(jsonb_build_object('num',v_g,'classes',cl));
  end loop;
  insert into auth.users(instance_id,id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at,confirmation_token,email_change,email_change_token_new,recovery_token)
  values('00000000-0000-0000-0000-000000000000',uid,'authenticated','authenticated',v_email,crypt(v_pw,gen_salt('bf')),now(),
         '{"provider":"email","providers":["email"]}',jsonb_build_object('teacher_gender',coalesce(r.gender,'m')),now(),now(),'','','','');
  insert into auth.identities(id,provider_id,user_id,identity_data,provider,last_sign_in_at,created_at,updated_at)
  values(gen_random_uuid(),uid::text,uid,jsonb_build_object('sub',uid::text,'email',v_email,'email_verified',true),'email',now(),now(),now());
  insert into allowed_emails(email,"user name",cycle,expires_at,plan) values(v_email,r.name,v_cycle,now()+make_interval(days=>v_days),r.plan);
  insert into cycle1_profiles(id,email,data,updated_at) values(uid,v_email,jsonb_build_object(
     'display_name',r.name,'phone',r.phone,'semester','الفصل الأول','setupDone',true,'teacher_gender',coalesce(r.gender,'m'),
     'ach_profile',jsonb_build_object('school',coalesce(r.school,'')),'grades',v_grades,
     'updated_at',to_char(now() at time zone 'utc','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')),now());
  update pre_registrations set account_email=v_email,payment_status='paid',paid_at=now(),paid_amount=r.price where id=p_id;
  return jsonb_build_object('email',v_email,'password',v_pw,'name',r.name,'phone',r.phone,'plan',r.plan,
     'youtube',(select value from ai_settings where key='sub_youtube_url'),'expires_at',now()+make_interval(days=>v_days));
end $$;
revoke all on function public.admin_activate_subscription(bigint) from public, anon;
grant execute on function public.admin_activate_subscription(bigint) to authenticated;

-- ٦) قائمة الطلبات وتعديل الإعدادات (للمشرف)
create or replace function public.admin_sub_requests()
returns setof jsonb language sql stable security definer set search_path to 'public' as $$
  select to_jsonb(p) - 'account_password' from pre_registrations p
   where is_app_admin() and p.plan is not null order by (p.account_email is null) desc, p.created_at desc limit 500;
$$;
grant execute on function public.admin_sub_requests() to authenticated;
create or replace function public.admin_mark_payment_requested(p_id bigint)
returns void language sql security definer set search_path to 'public' as $$
  update pre_registrations set payment_requested_at=now() where id=p_id and is_app_admin();
$$;
grant execute on function public.admin_mark_payment_requested(bigint) to authenticated;
create or replace function public.admin_sub_settings(p jsonb default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare k text;
begin
  if not is_app_admin() then raise exception 'forbidden'; end if;
  if p is not null then
    for k in select jsonb_object_keys(p) loop
      if k in ('sub_full_price','sub_full_regular','sub_full_seats','sub_trainee_price','budget_omr_trainee','sub_youtube_url','sub_days') then
        insert into ai_settings(key,value) values(k,p->>k) on conflict(key) do update set value=excluded.value;
      end if;
    end loop;
  end if;
  return (select jsonb_object_agg(key,value) from ai_settings where key like 'sub_%' or key='budget_omr_trainee');
end $$;
grant execute on function public.admin_sub_settings(jsonb) to authenticated;

-- ٧) باقة الحساب للمعلّم نفسه (لإظهار الاختبارات للباقة الكاملة)
create or replace function public.my_plan()
returns text language sql stable security definer set search_path to 'public' as $$
  select plan from allowed_emails where lower(email)=lower(coalesce(auth.jwt()->>'email','')) limit 1;
$$;
grant execute on function public.my_plan() to authenticated;

-- ٨) مواد كل صف (لصفحة الاشتراك العامة)
create or replace function public.grade_subjects()
returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_object_agg(grade, subs),'{}'::jsonb) from (
    select grade::text grade, jsonb_agg(distinct subject order by subject) subs from curriculum group by grade) t;
$$;
grant execute on function public.grade_subjects() to anon, authenticated;

-- ٩) طلب الاشتراك يحمل رمز الإحالة (رابط المعلن ?ref=) — يحلّ محلّ نسخة القسم ٤
drop function if exists public.submit_subscription(text,text,text,text,jsonb,text);
create or replace function public.submit_subscription(p_name text, p_phone text, p_school text, p_plan text, p_setup jsonb, p_gender text default 'm', p_ref text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare v_phone text := regexp_replace(coalesce(p_phone,''),'[^0-9]','','g'); v_price numeric; v_id bigint; v_offer jsonb;
        v_stage text; v_ref text := nullif(left(trim(coalesce(p_ref,'')),60),'');
begin
  if (select count(*) from pre_registrations where created_at > now() - interval '10 minutes') >= 30 then raise exception 'rate_limited'; end if;
  if v_phone ~ '^968' and length(v_phone)=11 then v_phone := substr(v_phone,4); end if;
  if v_phone !~ '^[79][0-9]{7}$' then raise exception 'invalid_phone'; end if;
  if p_plan not in ('full','trainee') then raise exception 'invalid_plan'; end if;
  if char_length(coalesce(trim(p_name),'')) not between 3 and 120 or char_length(coalesce(p_school,''))>160 then raise exception 'invalid_input'; end if;
  if jsonb_typeof(p_setup)<>'array' or jsonb_array_length(p_setup)=0 or length(p_setup::text)>6000 then raise exception 'invalid_setup'; end if;
  if exists(select 1 from allowed_emails where lower(email)=v_phone||'@khotati.com') then raise exception 'already_active'; end if;
  if v_ref is not null then v_ref := coalesce((select code from referrers where lower(code)=lower(v_ref) limit 1), v_ref); end if;
  select id into v_id from pre_registrations where phone=v_phone and plan is not null and account_email is null and created_at>now()-interval '30 days' order by created_at desc limit 1;
  v_offer := sub_offer();
  v_price := case when p_plan='trainee' then (v_offer->>'trainee_price')::numeric
                  when (v_offer->>'taken')::int < (v_offer->>'seats')::int then (v_offer->>'full_price')::numeric
                  else (v_offer->>'full_regular')::numeric end;
  v_stage := case when exists(select 1 from jsonb_array_elements(p_setup) g where (g->>'grade')::int>=5) then 'main' else 'cycle1' end;
  if v_id is null then
    insert into pre_registrations(name,phone,email,stage,plan,school,setup,price,gender,payment_status,referred_by)
    values(trim(p_name),v_phone,v_phone||'@khotati.com',v_stage,p_plan,p_school,p_setup,v_price,case when p_gender in ('m','f') then p_gender end,'pending',v_ref)
    returning id into v_id;
  else
    update pre_registrations set name=trim(p_name),school=p_school,plan=p_plan,setup=p_setup,price=v_price,stage=v_stage,
      gender=case when p_gender in ('m','f') then p_gender end, referred_by=coalesce(referred_by,v_ref) where id=v_id;
  end if;
  return jsonb_build_object('id',v_id,'price',v_price,'plan',p_plan);
end $$;
grant execute on function public.submit_subscription(text,text,text,text,jsonb,text,text) to anon, authenticated;

-- ١٠) بيانات الدفع في رسالة طلب الدفع (إعداد من لوحة الإدارة)
insert into public.ai_settings(key,value) values ('sub_pay_info','') on conflict (key) do nothing;
create or replace function public.admin_sub_settings(p jsonb default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare k text;
begin
  if not is_app_admin() then raise exception 'forbidden'; end if;
  if p is not null then
    for k in select jsonb_object_keys(p) loop
      if k in ('sub_full_price','sub_full_regular','sub_full_seats','sub_trainee_price','budget_omr_trainee','sub_youtube_url','sub_days','sub_pay_info') then
        insert into ai_settings(key,value) values(k,left(p->>k,500)) on conflict(key) do update set value=excluded.value;
      end if;
    end loop;
  end if;
  return (select jsonb_object_agg(key,value) from ai_settings where key like 'sub_%' or key='budget_omr_trainee');
end $$;

-- ١١) (٣ ديسمبر — قرار الأستاذ عيسى) عدد مقاعد العرض أداةٌ تسويقية لا قيدٌ فعلي: سعر الكاملة دائماً سعر العرض
--     المضبوط في الإعدادات، والدفع الوحيد حالياً بالتحويل عبر رقم الهاتف.
insert into public.ai_settings(key,value) values('sub_pay_info','التحويل عبر رقم الهاتف: 90978692') on conflict(key) do update set value=excluded.value;
-- (submit_subscription: v_price := full_price للكاملة دون مقارنة المقاعد — النسخة المطبَّقة في القاعدة)
