-- حساب «الجوكر» للفحص (٣٠ ديسمبر — طلب الأستاذ عيسى): معلّم واحد يرى كل الصفوف ١–١٢ بكل موادها ليكتشف الأخطاء.
-- • البريد ينتهي بـ .demo@khotati.com فيبقى مستثنى من أي إيقافٍ جماعي (_pilot_excluded)، وبلا تاريخ انتهاء.
-- • كلمة المرور عشوائية لا يعرفها أحد: تُعيَّن من لوحة الإدارة («إعادة تعيين كلمة المرور»)، ولا تُكتب هنا.
-- • صفّ pre_registrations بلا باقة (plan فارغ) فلا يُحسب في الدخل ولا المشتركين؛ وجوده لزرّ كلمة المرور فقط.
-- متعادلة: إن وُجد الحساب لا يُمسّ ملفّه ولا كلمة مروره.
do $$
declare
  v_email text := 'joker.demo@khotati.com'; uid uuid; v_grades jsonb;
  gn text[] := array['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر'];
  colors text[] := array['#D86048','#487848','#C0A848','#8A5030','#A83030','#5F8A8B'];
  c1 jsonb := '["الهوية والمواطنة","ديني حياتي","أحب لغتي","اللغة الإنجليزية","الرياضيات","العلوم","عالمي الرقمي"]';
begin
  select id into uid from auth.users where lower(email)=v_email;
  if uid is null then
    uid := gen_random_uuid();
    insert into auth.users(instance_id,id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at,confirmation_token,email_change,email_change_token_new,recovery_token)
    values('00000000-0000-0000-0000-000000000000',uid,'authenticated','authenticated',v_email,
           extensions.crypt(gen_random_uuid()::text||gen_random_uuid()::text,extensions.gen_salt('bf')),now(),
           '{"provider":"email","providers":["email"]}','{"teacher_gender":"m"}',now(),now(),'','','','');
    insert into auth.identities(id,provider_id,user_id,identity_data,provider,last_sign_in_at,created_at,updated_at)
    values(gen_random_uuid(),uid::text,uid,jsonb_build_object('sub',uid::text,'email',v_email,'email_verified',true),'email',now(),now(),now());
  end if;

  insert into public.allowed_emails(email,"user name",cycle,expires_at,plan)
  values(v_email,'حساب الجوكر (فحص)','main',null,'full') on conflict (email) do nothing;

  -- شعبة واحدة لكل صف، فيها كل مواد الصف: ١–٤ قائمة الصفحة الثابتة، و٥–١٢ من جدول curriculum بالفصلين
  select jsonb_agg(jsonb_build_object('num',g,'classes',jsonb_build_array(jsonb_build_object(
           'id','c1g'||g||'s1','name',gn[g]||'/١','num',1,'color',colors[((g-1)%6)+1],'students','[]'::jsonb,
           'subjects',case when g<=4 then c1 else s.subs end))) order by g)
    into v_grades
  from generate_series(1,12) g
  left join lateral (select jsonb_agg(x.subject order by x.o,x.subject) subs from
       (select subject,min(sort) o from public.curriculum where grade::text=g::text and coalesce(subject,'')<>'' group by subject) x) s on true
  where g<=4 or s.subs is not null;

  insert into public.cycle1_profiles(id,email,data,updated_at)
  values(uid,v_email,jsonb_build_object('display_name','الجوكر','phone','','semester','الفصل الثاني','setupDone',true,'teacher_gender','m',
     'ach_profile',jsonb_build_object('school','حساب فحص'),'grades',v_grades,
     'updated_at',to_char(now() at time zone 'utc','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')),now())
  on conflict (id) do nothing;

  if not exists(select 1 from public.pre_registrations where lower(account_email)=v_email) then
    insert into public.pre_registrations(name,phone,email,stage,account_email) values('حساب الجوكر (فحص)','',v_email,'main',v_email);
  end if;
end $$;

-- تحقّق: عدد الصفوف، وعدد مواد كل صف
select a.plan, a.expires_at is null as no_expiry, jsonb_array_length(p.data->'grades') as grades,
  (select string_agg((g->>'num')||':'||jsonb_array_length(g->'classes'->0->'subjects'),' ' order by (g->>'num')::int) from jsonb_array_elements(p.data->'grades') g) as subjects
from public.allowed_emails a join public.cycle1_profiles p on lower(p.email)=lower(a.email) where a.email='joker.demo@khotati.com';
