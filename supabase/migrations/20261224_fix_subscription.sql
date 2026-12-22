-- إصلاحات الاشتراك (٢٢ ديسمبر — قرار الأستاذ عيسى)
-- ١) سعر الباقة الكاملة ثابتٌ = sub_full_price (١٨) حتى يغيّره من لوحة الإدارة. «أول ١٠٠ معلّم» عبارةٌ تسويقية فقط:
--    لا يرتفع السعر بعدد المشتركين ولا تختفي العبارة، فـ taken يعود صفراً دائماً.
-- ٢) صاحب الحساب المنتهي يُبلَّغ بأن حسابه انتهى (account_expired) بدل «مفعّل»، ولا يُكتب فوق طلب عرض الوفاء.
-- ٣) الحساب الجديد يُنشأ على الفصل المضبوط في لوحة الإدارة (sub_semester) لا «الأول» دائماً.
-- متعادلة: إعادة تشغيلها لا تضرّ.
insert into public.ai_settings(key,value) values ('sub_semester','الفصل الأول') on conflict (key) do nothing;

create or replace function public.sub_offer()
returns jsonb language sql stable security definer set search_path to 'public' as $$
  with s as (select key,value from ai_settings where key like 'sub_%')
  select jsonb_build_object(
    'full_price',(select value::numeric from s where key='sub_full_price'),
    'full_regular',(select value::numeric from s where key='sub_full_regular'),
    'trainee_price',(select value::numeric from s where key='sub_trainee_price'),
    'seats',(select value::int from s where key='sub_full_seats'),
    'taken',0);
$$;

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
  -- حسابٌ قائم لهذا الرقم: إن انتهى (اشتراكٌ أو تجربة أو افتتاح) فطريقه التجديد لا طلبٌ جديد
  if exists(select 1 from allowed_emails where lower(email)=v_phone||'@khotati.com' and expires_at is not null and expires_at<=now())
     or exists(select 1 from pre_registrations where phone=v_phone and loyalty and account_email is null) then
    raise exception 'account_expired';
  end if;
  if exists(select 1 from allowed_emails where lower(email)=v_phone||'@khotati.com') then raise exception 'already_active'; end if;
  if v_ref is not null then v_ref := coalesce((select code from referrers where lower(code)=lower(v_ref) limit 1), v_ref); end if;
  select id into v_id from pre_registrations where phone=v_phone and plan is not null and account_email is null and created_at>now()-interval '30 days' order by created_at desc limit 1;
  v_offer := sub_offer();
  v_price := case when p_plan='trainee' then (v_offer->>'trainee_price')::numeric
                  else (v_offer->>'full_price')::numeric end;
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

create or replace function public.admin_activate_subscription(p_id bigint)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare r record; uid uuid := gen_random_uuid(); v_email text; v_pw text; v_days int; v_grades jsonb := '[]';
  colors text[] := array['#D86048','#487848','#C0A848','#8A5030','#A83030','#5F8A8B'];
  gn text[] := array['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر'];
  g jsonb; s jsonb; cl jsonb; i int := 0; v_g int; v_n int; v_cycle text; v_comm numeric;
begin
  if not is_app_admin() then raise exception 'forbidden'; end if;
  select * into r from pre_registrations where id=p_id for update;
  if r.id is null then raise exception 'not_found'; end if;
  if r.account_email is not null then raise exception 'already_active'; end if;
  v_email := lower(r.phone)||'@khotati.com';
  if exists(select 1 from auth.users where lower(email)=v_email) then raise exception 'email_in_use'; end if;
  v_pw := 'kh'||lpad((floor(random()*1000000))::int::text,6,'0');
  v_days := coalesce((select value::int from ai_settings where key='sub_days'),150);
  v_cycle := coalesce(r.stage,'main');
  v_comm := case when r.referred_by is null then null
                 else coalesce((select value::numeric from ai_settings where key='ref_comm_'||coalesce(r.plan,'full')),0) end;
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
     'display_name',r.name,'phone',r.phone,'semester',coalesce((select value from ai_settings where key='sub_semester' and value in ('الفصل الأول','الفصل الثاني')),'الفصل الأول'),'setupDone',true,'teacher_gender',coalesce(r.gender,'m'),
     'ach_profile',jsonb_build_object('school',coalesce(r.school,'')),'grades',v_grades,
     'updated_at',to_char(now() at time zone 'utc','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')),now());
  update pre_registrations set account_email=v_email,payment_status='paid',paid_at=now(),paid_amount=r.price,referral_commission=v_comm where id=p_id;
  return jsonb_build_object('email',v_email,'password',v_pw,'name',r.name,'phone',r.phone,'plan',r.plan,
     'youtube',(select value from ai_settings where key='sub_youtube_url'),'expires_at',now()+make_interval(days=>v_days));
end $$;

create or replace function public.admin_sub_settings(p jsonb default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare k text;
begin
  if not is_app_admin() then raise exception 'forbidden'; end if;
  if p is not null then
    for k in select jsonb_object_keys(p) loop
      if k in ('sub_full_price','sub_full_regular','sub_full_seats','sub_trainee_price','budget_omr_trainee','sub_youtube_url','sub_days','sub_pay_info','sub_semester','ref_comm_full','ref_comm_trainee','trial_hours','budget_omr_trial','loyalty_price','budget_omr_loyalty') then
        insert into ai_settings(key,value) values(k,left(p->>k,500)) on conflict(key) do update set value=excluded.value;
      end if;
    end loop;
  end if;
  return (select jsonb_object_agg(key,value) from ai_settings
          where key like 'sub_%' or key like 'ref_comm_%' or key in ('budget_omr_trainee','trial_hours','budget_omr_trial','loyalty_price','budget_omr_loyalty','launch_at'));
end $$;
