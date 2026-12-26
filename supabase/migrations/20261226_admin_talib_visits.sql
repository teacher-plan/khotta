-- عدّاد دخول «خُطّة الطالب» للوحة الإدارة (طلب الأستاذ عيسى ٢٦ ديسمبر).
-- المصدر: page_views حيث page='talib-visit' (يسجّله talib/kh.js)، وref = رمز الجهاز العشوائي.
-- تجميعٌ في الخادم للمشرف وحده، والأيام بتوقيت مسقط. الهجرة متعادلة (إعادة تشغيلها لا تضرّ).
create or replace function public.admin_talib_visits()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare r jsonb; d0 date := (now() at time zone 'Asia/Muscat')::date;
begin
  if public.is_app_admin() is not true then raise exception 'not allowed' using errcode = '42501'; end if;
  with v as (
    select ref, created_at, (created_at at time zone 'Asia/Muscat')::date as d
    from public.page_views where page = 'talib-visit'
  ), days as (
    select g::date as d from generate_series(d0 - 13, d0, interval '1 day') g
  ), daily as (
    select days.d, count(v.d) as n, count(distinct v.ref) as u
    from days left join v on v.d = days.d group by days.d
  )
  select jsonb_build_object(
    'since', (select min(created_at) from v),
    'total', (select count(*) from v),
    'students', (select count(distinct ref) from v),
    'today', (select n from daily where d = d0),
    'today_u', (select u from daily where d = d0),
    'week', (select count(*) from v where d > d0 - 7),
    'week_u', (select count(distinct ref) from v where d > d0 - 7),
    'daily', (select jsonb_agg(jsonb_build_object('d', d, 'n', n, 'u', u) order by d) from daily)
  ) into r;
  return r;
end $$;
revoke all on function public.admin_talib_visits() from public, anon;
grant execute on function public.admin_talib_visits() to authenticated;
