-- تحليلات «خُطّة الطالب» في صفحة «تحليلات المنصّة» (طلب الأستاذ عيسى ٢٦ ديسمبر).
-- المصدر page_views فقط: talib-visit (دخول)، talib-exam:<رمز الاختبار> (فتح اختبار)، وref رمز جهاز عشوائي بلا اسم.
-- «الطالب» = جهازه. تجميعٌ في الخادم للمشرف وحده، والأيام بتوقيت مسقط. الهجرة متعادلة.
create or replace function public.admin_talib_analytics(p_days int default 30)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  r jsonb;
  n int := least(greatest(coalesce(p_days, 30), 1), 365);
  d0 date := (now() at time zone 'Asia/Muscat')::date;
  d1 date := d0 - (n - 1);   -- أول أيام الفترة
begin
  if public.is_app_admin() is not true then raise exception 'not allowed' using errcode = '42501'; end if;
  with v as (
    select pv.id, pv.page, pv.ref, pv.created_at, (pv.created_at at time zone 'Asia/Muscat') as ts,
           (pv.created_at at time zone 'Asia/Muscat')::date as d
      from public.page_views pv where pv.page like 'talib-%'
  ), cur as (select * from v where d >= d1),
  prev as (select * from v where d >= d1 - n and d < d1),
  seen as (select ref, min(d) as f from v where ref is not null group by ref),
  per as (select ref, count(distinct d) as days from cur where ref is not null group by ref),
  ex as (
    select id, ref, substr(page, 12) as x, (regexp_match(page, '^talib-exam:g(\d+)'))[1]::int as g,
           (regexp_match(page, '^talib-exam:g\d+([a-z]+)'))[1] as c
      from cur where page ~ '^talib-exam:g\d+[a-z]+-'
  ), e as (   -- المادة من رمز الاختبار؛ الحروف المشتركة تُفصل بالصف
    select id, ref, x, g, case
        when x in ('g11c-23s2', 'g11c-24s2') or c = 'v' then 'civ'
        when x in ('g11e-24s1', 'g11e-24s2r2', 'g11e-25s1', 'g12e-25s1') or c = 'r' then 'env'
        when c = 'c' then case when g <= 8 then 'sci' else 'chem' end
        when c = 'g' then case when g = 11 then 'geoe' else 'geo' end
        else coalesce(('{"k":"chem","m":"math","ma":"matha","mb":"mathb","s":"soc","a":"ar","e":"en","n":"ens","i":"isl","b":"bio","p":"phy","w":"wat","h":"hist"}'::jsonb) ->> c, c)
      end as k
      from ex
  ), days as (
    select gs::date as d from generate_series(greatest(d1, least(d0 - 6, coalesce((select min(d) from v), d0))), d0, interval '1 day') gs
  )
  select jsonb_build_object(
    'days', n,
    'since', (select min(created_at) from v),
    'visits_since', (select min(created_at) from v where page = 'talib-visit'),
    'students', (select count(*) from per),
    -- لا مقارنة إلا إذا كان العدّ قد بدأ قبل الفترة السابقة كلها
    'students_prev', case when (select min(d) from v) <= d1 - n then (select count(distinct ref) from prev) end,
    'students_all', (select count(*) from seen),
    'today', (select count(distinct ref) from cur where d = d0),
    'new', (select count(*) from seen where f >= d1),
    'back', (select count(*) from per where days > 1),
    'visits', (select count(*) from cur where page = 'talib-visit'),
    'visits_today', (select count(*) from cur where page = 'talib-visit' and d = d0),
    'takers', (select count(distinct ref) from e),
    'opens', (select count(*) from e),
    'daily', (select jsonb_agg(jsonb_build_object('d', q.d, 'u', q.u, 'n', q.n) order by q.d) from (
        select days.d, count(distinct cur.ref) as u, count(cur.id) filter (where cur.page = 'talib-visit') as n
          from days left join cur on cur.d = days.d group by days.d) q),
    'hours', (select coalesce(jsonb_agg(jsonb_build_object('h', q.h, 'u', q.u) order by q.h), '[]') from (
        select extract(hour from ts)::int as h, count(distinct (ref, d)) as u from cur where ref is not null group by 1) q),
    -- g=null: المادة في كل الصفوف، k=null: الصف في كل المواد (الطالب مرة واحدة في كل خانة)
    'subjects', (select coalesce(jsonb_agg(jsonb_build_object('g', q.g, 'k', q.k, 'u', q.u, 'n', q.n)), '[]') from (
        select g, k, count(distinct ref) as u, count(*) as n from e group by grouping sets ((g, k), (k), (g))) q),
    'exams', (select coalesce(jsonb_agg(jsonb_build_object('x', q.x, 'g', q.g, 'k', q.k, 'u', q.u, 'n', q.n) order by q.u desc, q.n desc, q.x), '[]') from (
        select x, g, k, count(distinct ref) as u, count(*) as n from e group by x, g, k) q)
  ) into r;
  return r;
end $$;
revoke all on function public.admin_talib_analytics(int) from public, anon;
grant execute on function public.admin_talib_analytics(int) to authenticated;
