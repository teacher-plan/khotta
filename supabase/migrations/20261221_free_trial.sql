-- التجربة المجانية ٣ أيام (٢١ ديسمبر — اعتمدها الأستاذ عيسى لحملة الإعلان)
-- المشرف ينشئ الحساب من «طلبات الاشتراك» بالمسار نفسه لـ«تم الدفع» (admin_activate_subscription)
-- ثم يُعلَّم تجريبياً. الساعة تبدأ من أول دخول (خادمياً، مرّة واحدة)، ومدّتها ai_settings.trial_hours،
-- ورصيدها budget_omr_trial، وبعد انتهائها يرفض takeQuota (_shared/quota.ts) كل توليد بـ trial_expired.
-- لا يُحذف شيء: expires_at للتجربة NULL حتى أول دخول، ثم = البداية + trial_hours (يتوقف الدخول بعدها وتبقى البيانات)،
-- و«تحويل إلى مدفوع» يعيد الوصول (expires_at = الآن + sub_days) بلا إعادة إنشاء.
-- أعمدة allowed_emails لا يكتبها المعلّم (سياسة allowed_admin_write للمشرف وحده)، والبدء عبر RPC بلا مُدخلات.

alter table public.allowed_emails add column if not exists trial boolean not null default false;
alter table public.allowed_emails add column if not exists trial_started_at timestamptz;
alter table public.allowed_emails add column if not exists trial_converted_at timestamptz;
alter table public.pre_registrations add column if not exists trial_created_at timestamptz;

insert into public.ai_settings(key,value) values ('trial_hours','72'),('budget_omr_trial','0.3')
on conflict (key) do nothing;

-- ── إعدادات الباقات: يُضاف مفتاحا التجربة إلى ما يقرؤه ويكتبه المشرف ──
create or replace function public.admin_sub_settings(p jsonb default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare k text;
begin
  if not is_app_admin() then raise exception 'forbidden'; end if;
  if p is not null then
    for k in select jsonb_object_keys(p) loop
      if k in ('sub_full_price','sub_full_regular','sub_full_seats','sub_trainee_price','budget_omr_trainee','sub_youtube_url','sub_days','sub_pay_info','ref_comm_full','ref_comm_trainee','trial_hours','budget_omr_trial') then
        insert into ai_settings(key,value) values(k,left(p->>k,500)) on conflict(key) do update set value=excluded.value;
      end if;
    end loop;
  end if;
  return (select jsonb_object_agg(key,value) from ai_settings
          where key like 'sub_%' or key like 'ref_comm_%' or key in ('budget_omr_trainee','trial_hours','budget_omr_trial'));
end $$;
grant execute on function public.admin_sub_settings(jsonb) to authenticated;

-- ── إنشاء التجربة: تجربة واحدة لكل هاتف ولكل بريد ──
create or replace function public.admin_create_trial(p_id bigint)
returns jsonb language plpgsql security definer set search_path to 'public','extensions' as $$
declare r record; v_email text; v_res jsonb;
begin
  if not is_app_admin() then raise exception 'forbidden'; end if;
  select * into r from pre_registrations where id=p_id for update;
  if r.id is null then raise exception 'not_found'; end if;
  if r.account_email is not null then raise exception 'already_active'; end if;
  v_email := lower(r.phone)||'@khotati.com';
  -- حسابٌ قائم أو تجربةٌ سابقة لهذا الهاتف أو لهذا البريد (بريد الدخول أو البريد الذي كتبه في الطلب)
  if exists(select 1 from allowed_emails where lower(email) in (v_email, lower(coalesce(r.email,''))))
     or exists(select 1 from auth.users where lower(email) in (v_email, lower(coalesce(r.email,'')))) then
    raise exception 'account_exists';
  end if;
  if exists(select 1 from pre_registrations x where x.id<>r.id and x.trial_created_at is not null
            and (x.phone=r.phone or (r.email is not null and lower(x.email)=lower(r.email)))) then
    raise exception 'trial_used';
  end if;
  v_res := admin_activate_subscription(p_id);   -- المسار نفسه لـ«تم الدفع»: المستخدم والملف والصفوف والشعب
  update allowed_emails set trial=true, trial_started_at=null, expires_at=null where lower(email)=v_email;
  update pre_registrations set payment_status='trial', paid_at=null, paid_amount=null, referral_commission=null,
         trial_created_at=now() where id=p_id;
  return v_res - 'expires_at' || jsonb_build_object('trial',true,
    'trial_hours',coalesce((select value::int from ai_settings where key='trial_hours'),72));
end $$;
revoke all on function public.admin_create_trial(bigint) from public, anon;
grant execute on function public.admin_create_trial(bigint) to authenticated;

-- ── تحويل التجربة إلى مدفوع («تم الدفع» بلا إعادة إنشاء الحساب) ──
-- الرصيد يبدأ من جديد بالدفع (added_at = بداية فترة الرصيد في takeQuota وget_my_ai_budget).
create or replace function public.admin_convert_trial(p_id bigint)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare r record; v_days int; v_comm numeric; v_exp timestamptz;
begin
  if not is_app_admin() then raise exception 'forbidden'; end if;
  select * into r from pre_registrations where id=p_id for update;
  if r.id is null or r.account_email is null then raise exception 'not_found'; end if;
  if not exists(select 1 from allowed_emails where lower(email)=lower(r.account_email) and trial) then raise exception 'not_trial'; end if;
  v_days := coalesce((select value::int from ai_settings where key='sub_days'),150);
  v_exp := now()+make_interval(days=>v_days);
  v_comm := case when r.referred_by is null then null
                 else coalesce((select value::numeric from ai_settings where key='ref_comm_'||coalesce(r.plan,'full')),0) end;
  update allowed_emails set trial=false, trial_converted_at=now(), expires_at=v_exp, added_at=now()
   where lower(email)=lower(r.account_email);
  update pre_registrations set payment_status='paid', paid_at=now(), paid_amount=r.price, referral_commission=v_comm where id=p_id;
  return jsonb_build_object('email',r.account_email,'name',r.name,'phone',r.phone,'plan',r.plan,'expires_at',v_exp,
     'youtube',(select value from ai_settings where key='sub_youtube_url'));
end $$;
revoke all on function public.admin_convert_trial(bigint) from public, anon;
grant execute on function public.admin_convert_trial(bigint) to authenticated;

-- ── حالة التجربة للمعلّم، وتبدأ ساعتها عند أول استدعاء (أول دخول) ──
-- بلا مُدخلات: لا يستطيع المعلّم تمرير وقتٍ ولا تمديد تجربته؛ coalesce يثبّت البداية مرّة واحدة.
-- (تحديث v2 — قرار الأستاذ عيسى): عند البدء يُضبط expires_at = البداية + trial_hours، فيطبّق الحارس القائم
-- للحسابات المنتهية (سياسة allowed_own_select + check_my_account_status + takeQuota) على التجربة أيضاً:
-- بعد الانتهاء يتوقف الدخول والاستعمال كلياً، وتبقى البيانات. والباقة والسعر من طلبه الأصلي (لا من المتصفح).
create or replace function public._c1_trial_offer(p_email text)
returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce((select jsonb_build_object('plan',r.plan,'price',r.price,'name',r.name,'phone',r.phone)
    from pre_registrations r where lower(r.account_email)=lower(p_email) or lower(r.email)=lower(p_email)
    order by (r.account_email is not null) desc, r.created_at desc limit 1),'{}'::jsonb);
$$;
revoke all on function public._c1_trial_offer(text) from public, anon, authenticated;

create or replace function public.c1_trial_status()
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare v_email text := lower(auth.jwt()->>'email'); v_trial boolean; v_start timestamptz; v_hours int; v_end timestamptz;
begin
  if auth.uid() is null or coalesce(v_email,'')='' then raise exception 'unauthenticated'; end if;
  v_hours := coalesce((select value::int from ai_settings where key='trial_hours'),72);
  update allowed_emails
     set trial_started_at=coalesce(trial_started_at, now()),
         expires_at=coalesce(trial_started_at, now())+make_interval(hours=>v_hours)
   where lower(email)=v_email and trial and trial_started_at is null;
  select trial, trial_started_at, expires_at into v_trial, v_start, v_end from allowed_emails where lower(email)=v_email;
  if not coalesce(v_trial,false) then return jsonb_build_object('trial',false); end if;
  return jsonb_build_object('trial',true,'started_at',v_start,'ends_at',v_end,'hours',v_hours,
    'seconds_left',greatest(0,floor(extract(epoch from v_end-now())))::bigint,'expired',now()>=v_end)
    || _c1_trial_offer(v_email);
end $$;
revoke all on function public.c1_trial_status() from public, anon;
grant execute on function public.c1_trial_status() to authenticated;

-- ── الحساب المنتهي (القائم منذ p36): يُعلِم الواجهة أنها تجربة انتهت، ومعه الباقة والسعر من الطلب الأصلي ──
CREATE OR REPLACE FUNCTION public.check_my_account_status()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_email text := lower(auth.jwt()->>'email'); v_expires_at timestamptz; v_trial boolean; v_payment text; v_name text;
BEGIN
  IF v_email IS NULL OR v_email = '' THEN RETURN jsonb_build_object('status', 'not_found'); END IF;
  SELECT expires_at, trial INTO v_expires_at, v_trial FROM public.allowed_emails WHERE lower(email) = v_email LIMIT 1;
  IF NOT FOUND THEN RETURN jsonb_build_object('status', 'not_found'); END IF;
  IF v_expires_at IS NOT NULL AND v_expires_at <= now() THEN
    IF coalesce(v_trial,false) THEN
      RETURN jsonb_build_object('status','expired','trial',true) || _c1_trial_offer(v_email);
    END IF;
    SELECT payment_status, name INTO v_payment, v_name FROM public.pre_registrations
     WHERE lower(email) = v_email ORDER BY created_at DESC LIMIT 1;
    RETURN jsonb_build_object('status','expired','payment_status',COALESCE(v_payment,'pending'),'name',v_name);
  END IF;
  RETURN jsonb_build_object('status', 'active');
END $$;
REVOKE ALL ON FUNCTION public.check_my_account_status() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.check_my_account_status() TO authenticated;

-- ── رصيد المعلّم: يراعي المتدرّب والتجربة كما يفعل takeQuota ──
CREATE OR REPLACE FUNCTION public.get_my_ai_budget()
RETURNS TABLE(used_usd numeric, budget_usd numeric, pct numeric)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_period date; v_plan text; v_trial boolean; v_budget_omr numeric; v_rate numeric; v_used numeric;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'unauthenticated'; END IF;
  SELECT ae.added_at::date, ae.plan, ae.trial INTO v_period, v_plan, v_trial
    FROM public.allowed_emails ae JOIN auth.users u ON lower(u.email) = lower(ae.email)
   WHERE u.id = auth.uid();
  IF v_period IS NULL THEN
    SELECT value::date INTO v_period FROM public.ai_settings WHERE key = 'budget_period_start';
    v_period := coalesce(v_period, '2026-01-01'::date);
  END IF;
  SELECT value::numeric INTO v_budget_omr FROM public.ai_settings
   WHERE key = CASE WHEN coalesce(v_trial,false) THEN 'budget_omr_trial' WHEN v_plan='trainee' THEN 'budget_omr_trainee' ELSE 'budget_omr' END;
  SELECT value::numeric INTO v_rate FROM public.ai_settings WHERE key = 'usd_omr_rate';
  v_budget_omr := coalesce(v_budget_omr, CASE WHEN coalesce(v_trial,false) THEN 0.3 WHEN v_plan='trainee' THEN 6 ELSE 13 END);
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

-- ── بطاقات المعلّمين في الإدارة: حدّ التجربة ──
CREATE OR REPLACE FUNCTION public.admin_teacher_cards()
 RETURNS TABLE(email text, user_id uuid, signed_up_at timestamp with time zone, last_sign_in_at timestamp with time zone, last_seen_at timestamp with time zone, used_usd numeric, budget_usd numeric, spend_7d_usd numeric, ai_calls integer, ai_calls_7d integer, active_days_30 integer, top_feature text, shared_count integer)
 LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
declare v_full numeric; v_tr numeric; v_trial numeric; v_rate numeric;
begin
  if not public.is_app_admin() then raise exception 'not_authorized'; end if;
  select coalesce((select value::numeric from ai_settings where key='budget_omr'),13) into v_full;
  select coalesce((select value::numeric from ai_settings where key='budget_omr_trainee'),6) into v_tr;
  select coalesce((select value::numeric from ai_settings where key='budget_omr_trial'),0.3) into v_trial;
  select coalesce((select value::numeric from ai_settings where key='usd_omr_rate'),0.3845) into v_rate;
  return query
  with acc as (
    select ae.email, ae.added_at, ae.plan, ae.trial, u.id uid, u.created_at, u.last_sign_in_at
    from allowed_emails ae left join auth.users u on lower(u.email)=lower(ae.email)
    where ae.cycle in ('cycle1','main')
  ), cost as (
    select a.uid, coalesce(sum(l.cost_usd) filter (where l.created_at>=coalesce(a.added_at,'-infinity')),0) used,
      coalesce(sum(l.cost_usd) filter (where l.created_at>=now()-interval '7 days'),0) s7,
      (count(l.id) filter (where l.created_at>=coalesce(a.added_at,'-infinity')))::int n,
      (count(l.id) filter (where l.created_at>=now()-interval '7 days'))::int n7
    from acc a left join ai_cost_log l on l.user_id=a.uid and l.kind is distinct from 'ops'
    where a.uid is not null group by a.uid
  ), act as (
    select t.user_id uid, max(t."timestamp") last_ts,
      (count(distinct (t."timestamp" at time zone 'Asia/Muscat')::date) filter (where t."timestamp">=now()-interval '30 days'))::int d30
    from usage_tracking t where t.user_id in (select uid from acc) group by t.user_id
  ), feat as (
    select distinct on (t.user_id) t.user_id uid, t.feature_name
    from usage_tracking t where t.user_id in (select uid from acc) and t.feature_name is not null and t."timestamp">=now()-interval '30 days'
    group by t.user_id, t.feature_name order by t.user_id, count(*) desc
  ), ses as (
    select s.user_id uid, max(coalesce(s.refreshed_at at time zone 'UTC', s.updated_at)) last_ref
    from auth.sessions s where s.user_id in (select uid from acc) group by s.user_id
  ), sh as (
    select s.user_id uid, count(*)::int n from c1_shared_assets s where s.user_id in (select uid from acc) group by s.user_id
  )
  select a.email, a.uid, a.created_at, a.last_sign_in_at,
    greatest(act.last_ts, a.last_sign_in_at, ses.last_ref),
    coalesce(cost.used,0), round((case when a.trial then v_trial when a.plan='trainee' then v_tr else v_full end)/v_rate,4),
    coalesce(cost.s7,0), coalesce(cost.n,0), coalesce(cost.n7,0),
    coalesce(act.d30,0), feat.feature_name, coalesce(sh.n,0)
  from acc a left join cost on cost.uid=a.uid left join act on act.uid=a.uid
    left join feat on feat.uid=a.uid left join sh on sh.uid=a.uid left join ses on ses.uid=a.uid;
end $function$;
revoke all on function public.admin_teacher_cards() from public, anon;
grant execute on function public.admin_teacher_cards() to authenticated;

-- تحقّق بعد التطبيق:
--   select email, trial, trial_started_at from allowed_emails where trial;
--   (كمعلّم) select c1_trial_status();  -- مرّتان: started_at لا يتغيّر
