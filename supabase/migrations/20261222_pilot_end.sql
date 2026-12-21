-- نهاية الافتتاح التجريبي (٢٢ ديسمبر — قرار الأستاذ عيسى النهائي)
-- الفصل الأول كان افتتاحاً تجريبياً: تنتهي كل اشتراكات المعلّمين الحالية الآن، ويُعرض على كل معلّم «عرض الوفاء»
-- (الباقة الأساسية بسعر loyalty_price للفصل الثاني، ورصيد budget_omr_loyalty). لا يُحذف شيء: الحساب والملف باقيان،
-- و«تم الدفع» على طلب الوفاء يعيد الحساب نفسه (admin_activate_loyalty) بلا إنشاء حسابٍ جديد.
--
-- المستثنون (لا يُمسّون):
--   • حساب المشرف: teacherplane2026project@gmail.com (ADMIN_EMAIL في quota.ts وCY1_ADMIN_EMAIL في cycle1.html وmanager.html)
--   • حسابات إدارة المدارس: allowed_emails.cycle='school' (خارج cycle1/main أصلاً) وأي بريد في c1_schools.admin_email
--   • حسابات النظام والتجارب: demo@khotati.com و*.demo@khotati.com (abdulrahman.demo) وxx@y.com وkhotta.audit.test*
--   • حسابات التجربة المجانية (trial=true) — أُنشئت بعد الإطلاق لحملة الإعلان ولها سلوكها الخاص
-- متعادلة: إعادة تشغيلها لا تضرّ (pilot/loyalty يمنعان التكرار، والطلب لا يُنشأ مرتين).

alter table public.allowed_emails add column if not exists pilot boolean not null default false;
alter table public.allowed_emails add column if not exists pilot_prev_expires_at timestamptz;
alter table public.allowed_emails add column if not exists loyalty boolean not null default false;
alter table public.allowed_emails add column if not exists loyalty_until timestamptz;  -- العرض لفصلٍ واحد فقط
alter table public.pre_registrations add column if not exists loyalty boolean not null default false;
alter table public.pre_registrations add column if not exists loyalty_email text;   -- الحساب القائم الذي يُعاد تفعيله

insert into public.ai_settings(key,value) values
  ('launch_at', to_char(now() at time zone 'utc','YYYY-MM-DD"T"HH24:MI:SS"Z"')),
  ('loyalty_price','10'),
  ('budget_omr_loyalty','7')
on conflict (key) do nothing;

-- ── من هو «معلّم الافتتاح»: دالة واحدة يستعملها التحديث والتراجع والتحقّق ──
create or replace function public._pilot_excluded(p_email text)
returns boolean language sql stable security definer set search_path to 'public' as $$
  select lower(coalesce(p_email,'')) = 'teacherplane2026project@gmail.com'
      or lower(coalesce(p_email,'')) in ('demo@khotati.com','xx@y.com')
      or lower(coalesce(p_email,'')) like '%.demo@khotati.com'
      or lower(coalesce(p_email,'')) like 'khotta.audit.test%'
      or exists(select 1 from c1_schools s where lower(s.admin_email)=lower(p_email));
$$;
revoke all on function public._pilot_excluded(text) from public, anon, authenticated;

-- ── ١) إنهاء الاشتراكات (مع نسخةٍ احتياطية من expires_at) ──
-- اختيار الصفوف:
--   cycle in ('cycle1','main') and not trial and not pilot and not loyalty and not _pilot_excluded(email)
update public.allowed_emails ae
   set pilot = true,
       pilot_prev_expires_at = ae.expires_at,
       expires_at = least(coalesce(ae.expires_at, now()), now())
 where ae.cycle in ('cycle1','main')
   and not coalesce(ae.trial,false)
   and not ae.pilot
   and not ae.loyalty
   and not public._pilot_excluded(ae.email);

-- ── ٢) طلب اشتراكٍ معلّق «وفاء» لكل معلّم افتتاح (كما يُنشئه submit_subscription) ──
-- الصفوف والشعب والمواد من cycle1_profiles.data.grades، والاسم والهاتف من الملف ثم آخر طلبٍ له ثم بريد الدخول.
-- يُتخطّى إن وُجد طلبٌ معلّق لنفس الهاتف، أو طلب وفاءٍ لنفس الحساب.
with t as (
  select ae.email, ae.cycle, ae."user name" as uname, p.data d,
    (select r from pre_registrations r where lower(r.account_email)=lower(ae.email) or lower(r.email)=lower(ae.email)
      order by r.created_at desc limit 1) as last_reg
  from allowed_emails ae left join cycle1_profiles p on lower(p.email)=lower(ae.email)
  where ae.pilot and not ae.loyalty
), x as (
  select t.email, t.cycle,
    coalesce(nullif(trim(t.d->>'display_name'),''), nullif(trim(t.uname),''), (t.last_reg).name, split_part(t.email,'@',1)) as name,
    coalesce(nullif(regexp_replace(coalesce(t.d->>'phone',''),'[^0-9]','','g'),''), (t.last_reg).phone,
             case when t.email ~* '^[79][0-9]{7}@khotati\.com$' then split_part(t.email,'@',1) end) as phone_raw,
    coalesce(nullif(t.d->'ach_profile'->>'school',''), (t.last_reg).school) as school,
    coalesce(t.d->>'teacher_gender', (t.last_reg).gender) as gender,
    coalesce((select jsonb_agg(jsonb_build_object('grade',(g->>'num')::int,'sections',
               coalesce((select jsonb_agg(jsonb_build_object('n',coalesce((c->>'num')::int,1),'subjects',coalesce(c->'subjects','[]'::jsonb)))
                         from jsonb_array_elements(coalesce(g->'classes','[]'::jsonb)) c),'[]'::jsonb)))
              from jsonb_array_elements(case when jsonb_typeof(t.d->'grades')='array' then t.d->'grades' else '[]'::jsonb end) g
              where (g->>'num') ~ '^[0-9]+$'),
             (t.last_reg).setup, '[]'::jsonb) as setup
  from t
), y as (
  select x.*, case when phone_raw ~ '^968[0-9]{8}$' then substr(phone_raw,4) else phone_raw end as phone from x
)
insert into public.pre_registrations(name,phone,email,stage,plan,school,setup,price,gender,payment_status,loyalty,loyalty_email)
select y.name, coalesce(y.phone,''), y.email, y.cycle, 'full', y.school, y.setup,
       coalesce((select value::numeric from ai_settings where key='loyalty_price'),10),
       case when y.gender in ('m','f') then y.gender end, 'pending', true, lower(y.email)
from y
where not exists(select 1 from pre_registrations r where r.loyalty and lower(r.loyalty_email)=lower(y.email))
  and not (y.phone is not null and exists(select 1 from pre_registrations r
            where r.phone=y.phone and r.plan is not null and r.account_email is null
              and coalesce(r.payment_status,'pending') not in ('paid','trial')));

-- ── ٣) «تم الدفع» لطلب الوفاء: يعيد تفعيل الحساب القائم نفسه ──
-- expires_at = الآن + sub_days، ويبدأ الرصيد من جديد (added_at = الآن)، ويُعلَّم loyalty (رصيد budget_omr_loyalty).
create or replace function public.admin_activate_loyalty(p_id bigint)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare r record; v_days int; v_exp timestamptz; v_comm numeric;
begin
  if not is_app_admin() then raise exception 'forbidden'; end if;
  select * into r from pre_registrations where id=p_id for update;
  if r.id is null or not r.loyalty or r.loyalty_email is null then raise exception 'not_loyalty'; end if;
  if r.account_email is not null then raise exception 'already_active'; end if;
  if not exists(select 1 from allowed_emails where lower(email)=lower(r.loyalty_email)) then raise exception 'not_found'; end if;
  v_days := coalesce((select value::int from ai_settings where key='sub_days'),150);
  v_exp := now()+make_interval(days=>v_days);
  v_comm := case when r.referred_by is null then null
                 else coalesce((select value::numeric from ai_settings where key='ref_comm_'||coalesce(r.plan,'full')),0) end;
  update allowed_emails set pilot=false, loyalty=true, loyalty_until=v_exp, expires_at=v_exp, added_at=now(), plan=coalesce(r.plan,'full')
   where lower(email)=lower(r.loyalty_email);
  update pre_registrations set account_email=lower(r.loyalty_email), payment_status='paid', paid_at=now(), paid_amount=r.price,
         referral_commission=v_comm where id=p_id;
  return jsonb_build_object('email',lower(r.loyalty_email),'name',r.name,'phone',r.phone,'plan',r.plan,'expires_at',v_exp,
     'loyalty',true,'youtube',(select value from ai_settings where key='sub_youtube_url'));
end $$;
revoke all on function public.admin_activate_loyalty(bigint) from public, anon;
grant execute on function public.admin_activate_loyalty(bigint) to authenticated;

-- عرض الوفاء لفصلٍ واحد: أي تمديدٍ لاحق لـ expires_at بعد loyalty_until (تجديدٌ عادي، تمديدٌ من الإدارة،
-- «تم الدفع» على طلبٍ غير وفاء) يُسقط الوفاء تلقائياً، فيعود المعلّم إلى السعر والرصيد المعتادين.
create or replace function public._loyalty_one_semester()
returns trigger language plpgsql set search_path to 'public' as $$
begin
  if new.loyalty and new.loyalty_until is not distinct from old.loyalty_until
     and new.expires_at is distinct from old.expires_at
     and (new.expires_at is null or old.loyalty_until is null or new.expires_at > old.loyalty_until) then
    new.loyalty := false; new.loyalty_until := null;
  end if;
  return new;
end $$;
drop trigger if exists allowed_emails_loyalty_one_semester on public.allowed_emails;
create trigger allowed_emails_loyalty_one_semester before update of expires_at on public.allowed_emails
  for each row execute function public._loyalty_one_semester();

-- ── ٤) حالة الحساب للمعلّم: حساب الافتتاح المنتهي يُبلَّغ pilot مع سعر الوفاء والاسم والهاتف من الخادم ──
CREATE OR REPLACE FUNCTION public.check_my_account_status()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_email text := lower(auth.jwt()->>'email'); v_expires_at timestamptz; v_trial boolean; v_pilot boolean;
        v_payment text; v_name text; v_phone text; v_uname text;
BEGIN
  IF v_email IS NULL OR v_email = '' THEN RETURN jsonb_build_object('status', 'not_found'); END IF;
  SELECT expires_at, trial, pilot, "user name" INTO v_expires_at, v_trial, v_pilot, v_uname
    FROM public.allowed_emails WHERE lower(email) = v_email LIMIT 1;
  IF NOT FOUND THEN RETURN jsonb_build_object('status', 'not_found'); END IF;
  IF v_expires_at IS NOT NULL AND v_expires_at <= now() THEN
    IF coalesce(v_trial,false) THEN
      RETURN jsonb_build_object('status','expired','trial',true) || _c1_trial_offer(v_email);
    END IF;
    IF coalesce(v_pilot,false) THEN
      SELECT name, phone INTO v_name, v_phone FROM public.pre_registrations
       WHERE loyalty AND lower(loyalty_email) = v_email ORDER BY created_at DESC LIMIT 1;
      RETURN jsonb_build_object('status','expired','pilot',true,
        'price',coalesce((SELECT value FROM ai_settings WHERE key='loyalty_price'),'10'),
        'name',coalesce(v_name, v_uname),
        'phone',coalesce(v_phone, CASE WHEN v_email ~ '^[79][0-9]{7}@khotati\.com$' THEN split_part(v_email,'@',1) END));
    END IF;
    SELECT payment_status, name INTO v_payment, v_name FROM public.pre_registrations
     WHERE lower(email) = v_email ORDER BY created_at DESC LIMIT 1;
    RETURN jsonb_build_object('status','expired','payment_status',COALESCE(v_payment,'pending'),'name',v_name);
  END IF;
  RETURN jsonb_build_object('status', 'active');
END $$;
REVOKE ALL ON FUNCTION public.check_my_account_status() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.check_my_account_status() TO authenticated;

-- ── ٥) رصيد المعلّم في الواجهة: الوفاء ٧ ر.ع كما في takeQuota ──
CREATE OR REPLACE FUNCTION public.get_my_ai_budget()
RETURNS TABLE(used_usd numeric, budget_usd numeric, pct numeric)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_period date; v_plan text; v_trial boolean; v_loyal boolean; v_budget_omr numeric; v_rate numeric; v_used numeric;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'unauthenticated'; END IF;
  SELECT ae.added_at::date, ae.plan, ae.trial, (ae.loyalty AND ae.loyalty_until > now()) INTO v_period, v_plan, v_trial, v_loyal
    FROM public.allowed_emails ae JOIN auth.users u ON lower(u.email) = lower(ae.email)
   WHERE u.id = auth.uid();
  IF v_period IS NULL THEN
    SELECT value::date INTO v_period FROM public.ai_settings WHERE key = 'budget_period_start';
    v_period := coalesce(v_period, '2026-01-01'::date);
  END IF;
  SELECT value::numeric INTO v_budget_omr FROM public.ai_settings
   WHERE key = CASE WHEN coalesce(v_trial,false) THEN 'budget_omr_trial' WHEN coalesce(v_loyal,false) THEN 'budget_omr_loyalty'
                    WHEN v_plan='trainee' THEN 'budget_omr_trainee' ELSE 'budget_omr' END;
  SELECT value::numeric INTO v_rate FROM public.ai_settings WHERE key = 'usd_omr_rate';
  v_budget_omr := coalesce(v_budget_omr, CASE WHEN coalesce(v_trial,false) THEN 0.3 WHEN coalesce(v_loyal,false) THEN 7
                                              WHEN v_plan='trainee' THEN 6 ELSE 13 END);
  v_rate := coalesce(v_rate, 0.3845);
  SELECT coalesce(sum(cost_usd), 0) INTO v_used FROM public.ai_cost_log
   WHERE user_id = auth.uid() AND created_at >= v_period::timestamptz;
  budget_usd := round(v_budget_omr / v_rate, 4);
  used_usd := v_used;
  pct := CASE WHEN budget_usd > 0 THEN least(100, round(v_used / budget_usd * 100, 1)) ELSE 0 END;
  RETURN NEXT;
END $$;
REVOKE ALL ON FUNCTION public.get_my_ai_budget() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_ai_budget() TO authenticated;

-- ── ٦) إعدادات الباقات: مفتاحا الوفاء قابلان للتعديل من الإدارة ──
create or replace function public.admin_sub_settings(p jsonb default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare k text;
begin
  if not is_app_admin() then raise exception 'forbidden'; end if;
  if p is not null then
    for k in select jsonb_object_keys(p) loop
      if k in ('sub_full_price','sub_full_regular','sub_full_seats','sub_trainee_price','budget_omr_trainee','sub_youtube_url','sub_days','sub_pay_info','ref_comm_full','ref_comm_trainee','trial_hours','budget_omr_trial','loyalty_price','budget_omr_loyalty') then
        insert into ai_settings(key,value) values(k,left(p->>k,500)) on conflict(key) do update set value=excluded.value;
      end if;
    end loop;
  end if;
  return (select jsonb_object_agg(key,value) from ai_settings
          where key like 'sub_%' or key like 'ref_comm_%' or key in ('budget_omr_trainee','trial_hours','budget_omr_trial','loyalty_price','budget_omr_loyalty','launch_at'));
end $$;
grant execute on function public.admin_sub_settings(jsonb) to authenticated;

-- تحقّق بعد التطبيق:
--   select count(*) filter (where pilot) pilot, count(*) filter (where not pilot) others from allowed_emails where cycle in ('cycle1','main');
--   select email from allowed_emails where cycle in ('cycle1','main') and not pilot;   -- يجب أن تكون المستثنين وحدهم
--   select count(*) from pre_registrations where loyalty;

-- ════════════ التراجع (يدوياً عند الحاجة — لا يُشغَّل مع الهجرة) ════════════
-- begin;
--   -- طلبات الوفاء التي لم تُدفع بعد
--   delete from public.pre_registrations where loyalty and account_email is null;
--   -- إعادة تاريخ الانتهاء الأصلي لمن لم يُجدِّد بعد (من جدّد بعرض الوفاء يبقى كما هو)
--   drop trigger if exists allowed_emails_loyalty_one_semester on public.allowed_emails;
--   update public.allowed_emails set expires_at = pilot_prev_expires_at, pilot = false, pilot_prev_expires_at = null
--    where pilot;
--   delete from public.ai_settings where key = 'launch_at';
-- commit;
-- (الدوال تعود بإعادة تشغيل 20261221_free_trial.sql لـ check_my_account_status وget_my_ai_budget وadmin_sub_settings.)
