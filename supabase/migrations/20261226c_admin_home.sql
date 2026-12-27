-- أرقام «الرئيسية» في لوحة الإدارة في نداءٍ واحد (٢٦ ديسمبر — طلب الأستاذ عيسى).
-- «المعلّم النشط» = له حدثٌ في usage_tracking وحسابه في cycle1/main، وهو تعريف admin_platform_analytics نفسه.
-- «الطالب» = جهازه في page_views (تعريف admin_talib_analytics). الأيام والشهور بتوقيت مسقط. الهجرة متعادلة.
create or replace function public.admin_home()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  r jsonb;
  z text := 'Asia/Muscat';
  d0 date := (now() at time zone 'Asia/Muscat')::date;
  m0 timestamptz := date_trunc('month', now() at time zone 'Asia/Muscat') at time zone 'Asia/Muscat';
  m1 timestamptz := (date_trunc('month', now() at time zone 'Asia/Muscat') - interval '1 month') at time zone 'Asia/Muscat';
begin
  if public.is_app_admin() is not true then raise exception 'not allowed' using errcode = '42501'; end if;
  with t as (
    select u.id, a.expires_at from public.allowed_emails a left join auth.users u on lower(u.email) = lower(a.email)
     where a.cycle in ('cycle1', 'main')
  ), ev as (
    select e.user_id, e."timestamp" as ts from public.usage_tracking e
     where e."timestamp" >= least(now() - interval '14 days', (d0 - 13)::timestamp at time zone z)
       and e.user_id in (select id from t where id is not null)
  ), paid as (
    select coalesce(paid_amount, price, 0)::numeric as amt, paid_at from public.pre_registrations
     where plan is not null and account_email is not null and payment_status = 'paid' and paid_at >= m1
  ), st as (
    select ref, (created_at at time zone z)::date as d from public.page_views
     where page like 'talib-%' and ref is not null and created_at >= (d0 - 6)::timestamp at time zone z
  )
  select jsonb_build_object(
    'accounts', (select count(*) from t where expires_at is null or expires_at > now()),
    'active', (select count(distinct user_id) from ev where ts >= now() - interval '7 days'),
    'active_prev', (select count(distinct user_id) from ev where ts < now() - interval '7 days' and ts >= now() - interval '14 days'),
    'daily', (select jsonb_agg(jsonb_build_object('d', q.d, 'u', q.u) order by q.d) from (
        select g::date as d, (select count(distinct ev.user_id) from ev where (ev.ts at time zone z)::date = g::date) as u
          from generate_series(d0 - 13, d0, interval '1 day') g) q),
    'income', (select coalesce(sum(amt), 0) from paid where paid_at >= m0),
    'income_n', (select count(*) from paid where paid_at >= m0),
    'income_prev', (select coalesce(sum(amt), 0) from paid where paid_at < m0),
    'students_today', (select count(distinct ref) from st where d = d0),
    'students_week', (select count(distinct ref) from st),
    -- كل تحضيرٍ ظهر في خطة معلّم: ما ولّده الذكاء، وما أُخذ جاهزاً
    'preps', (select count(*) from public.cycle1_profiles p join t on t.id = p.id
        cross join lateral jsonb_each(case when jsonb_typeof(p.data -> 'plan_state') = 'object' then p.data -> 'plan_state' else '{}'::jsonb end) x
        where jsonb_typeof(x.value) = 'object' and coalesce(x.value ->> 'prep_at', '') >= to_char((now() - interval '7 days') at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS')
          and jsonb_typeof(x.value -> 'prep') is distinct from 'null')
  ) into r;
  return r;
end $$;
revoke all on function public.admin_home() from public, anon;
grant execute on function public.admin_home() to authenticated;
