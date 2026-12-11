-- لوحة الإدارة بعد نظام الباقات (٤ ديسمبر — طلب الأستاذ عيسى)
-- ١) عمولة الإحالة مبلغٌ ثابت لكل باقة (لا لكل صديق)، ومكانٌ واحد للأسعار
insert into public.ai_settings(key,value) values ('ref_comm_full','5'),('ref_comm_trainee','5') on conflict (key) do nothing;

create or replace function public.admin_sub_settings(p jsonb default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare k text;
begin
  if not is_app_admin() then raise exception 'forbidden'; end if;
  if p is not null then
    for k in select jsonb_object_keys(p) loop
      if k in ('sub_full_price','sub_full_regular','sub_full_seats','sub_trainee_price','budget_omr_trainee','sub_youtube_url','sub_days','sub_pay_info','ref_comm_full','ref_comm_trainee') then
        insert into ai_settings(key,value) values(k,left(p->>k,500)) on conflict(key) do update set value=excluded.value;
      end if;
    end loop;
  end if;
  return (select jsonb_object_agg(key,value) from ai_settings where key like 'sub_%' or key like 'ref_comm_%' or key='budget_omr_trainee');
end $$;
grant execute on function public.admin_sub_settings(jsonb) to authenticated;

-- ٢) التفعيل يثبّت عمولة الصديق المُحيل بحسب باقة المشترك لحظة الدفع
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
     'display_name',r.name,'phone',r.phone,'semester','الفصل الأول','setupDone',true,'teacher_gender',coalesce(r.gender,'m'),
     'ach_profile',jsonb_build_object('school',coalesce(r.school,'')),'grades',v_grades,
     'updated_at',to_char(now() at time zone 'utc','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')),now());
  update pre_registrations set account_email=v_email,payment_status='paid',paid_at=now(),paid_amount=r.price,referral_commission=v_comm where id=p_id;
  return jsonb_build_object('email',v_email,'password',v_pw,'name',r.name,'phone',r.phone,'plan',r.plan,
     'youtube',(select value from ai_settings where key='sub_youtube_url'),'expires_at',now()+make_interval(days=>v_days));
end $$;
revoke all on function public.admin_activate_subscription(bigint) from public, anon;
grant execute on function public.admin_activate_subscription(bigint) to authenticated;

-- ٣) «إضافة معلّم» من لوحة الإدارة: البيانات كاملة كصفحة الاشتراك، بسعرٍ خاصّ يحدّده المشرف، ثم التفعيل فوراً
create or replace function public.admin_add_subscriber(p_name text, p_phone text, p_school text, p_plan text, p_setup jsonb, p_gender text, p_price numeric)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare v_phone text := regexp_replace(coalesce(p_phone,''),'[^0-9]','','g'); v_id bigint; v_stage text; v_res jsonb;
begin
  if not is_app_admin() then raise exception 'forbidden'; end if;
  if v_phone ~ '^968' and length(v_phone)=11 then v_phone := substr(v_phone,4); end if;
  if v_phone !~ '^[79][0-9]{7}$' then raise exception 'invalid_phone'; end if;
  if p_plan not in ('full','trainee') then raise exception 'invalid_plan'; end if;
  if char_length(coalesce(trim(p_name),'')) not between 3 and 120 or char_length(coalesce(p_school,''))>160 then raise exception 'invalid_input'; end if;
  if jsonb_typeof(p_setup)<>'array' or jsonb_array_length(p_setup)=0 or length(p_setup::text)>6000 then raise exception 'invalid_setup'; end if;
  if p_price is null or p_price<0 or p_price>1000 then raise exception 'invalid_price'; end if;
  if exists(select 1 from allowed_emails where lower(email)=v_phone||'@khotati.com') then raise exception 'already_active'; end if;
  v_stage := case when exists(select 1 from jsonb_array_elements(p_setup) g where (g->>'grade')::int>=5) then 'main' else 'cycle1' end;
  insert into pre_registrations(name,phone,email,stage,plan,school,setup,price,gender,payment_status)
  values(trim(p_name),v_phone,v_phone||'@khotati.com',v_stage,p_plan,nullif(trim(coalesce(p_school,'')),''),p_setup,p_price,
         case when p_gender in ('m','f') then p_gender end,'pending')
  returning id into v_id;
  v_res := admin_activate_subscription(v_id);
  return v_res || jsonb_build_object('id',v_id,'price',p_price);
end $$;
revoke all on function public.admin_add_subscriber(text,text,text,text,jsonb,text,numeric) from public, anon;
grant execute on function public.admin_add_subscriber(text,text,text,text,jsonb,text,numeric) to authenticated;
