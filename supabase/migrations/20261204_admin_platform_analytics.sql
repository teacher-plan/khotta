-- ٤ ديسمبر: «تحليلات المنصّة» من جديد (طلب الأستاذ عيسى: «أعدها بطريقة أفضل»).
-- كانت الصفحة القديمة تجلب جداولاً كاملة إلى المتصفّح وتحسب فيه، وبعضها مغلقٌ عن
-- الواجهة فتفشل أرقامه بصمت. هذه دالّةٌ واحدة للمشرف تُرجع كل الأرقام مجمّعةً
-- لفترةٍ يختارها (٧ / ٣٠ / ٩٠ يوماً) مع مقارنةٍ بالفترة السابقة.
-- (٤ ديسمبر، التصميم الثاني) أُضيف لكل معلّم شريط نشاط آخر ١٤ يوماً (strip).
-- المعلّمون = allowed_emails.cycle in ('cycle1','main') (CLAUDE.md).

create or replace function public.admin_platform_analytics(p_days int default 30)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare
  d int := least(greatest(coalesce(p_days, 30), 1), 365);
  t0 timestamptz := now() - make_interval(days => d);
  tp timestamptz := now() - make_interval(days => greatest(2 * d, 14));  -- ١٤ يوماً على الأقل لشريط النشاط
begin
  if not public.is_app_admin() then raise exception 'forbidden'; end if;
  return (
  with tz as (select 'Asia/Muscat'::text z),
  t as (   -- كل معلّمٍ مسموح له، وحسابه وملفّه إن وُجدا
    select a.email, a.plan, a.cycle, a.expires_at, a.added_at, u.id uid, u.created_at reg_at,
           p.data pd, coalesce(p.data->>'display_name', a."user name", split_part(a.email,'@',1)) nm
      from allowed_emails a
      left join auth.users u on lower(u.email) = lower(a.email)
      left join cycle1_profiles p on p.id = u.id
     where a.cycle in ('cycle1','main')),
  ev as (select e.user_id, e.event_type, e.feature_name, e."timestamp" ts
           from usage_tracking e where e."timestamp" >= tp and e.user_id in (select uid from t where uid is not null)),
  cur as (select * from ev where ts >= t0),
  prev as (select * from ev where ts < t0 and ts >= now() - make_interval(days => 2 * d)),
  ai as (select l.user_id, l.function_name, l.cost_usd from ai_cost_log l
          where l.created_at >= t0 and l.user_id in (select uid from t where uid is not null)),
  last_seen as (select user_id, max("timestamp") ls from usage_tracking
                 where user_id in (select uid from t where uid is not null) group by 1)
  select jsonb_build_object(
    'days', d,
    'funnel', (select jsonb_build_object(
        'allowed',  count(*) filter (where expires_at is null or expires_at > now()),
        'registered', count(*) filter (where uid is not null and (expires_at is null or expires_at > now())),
        'setup',    count(*) filter (where (pd->>'setupDone')::boolean is true and (expires_at is null or expires_at > now())),
        'expired',  count(*) filter (where expires_at <= now()),
        'new',      count(*) filter (where reg_at >= t0)) from t),
    'active',      (select count(distinct user_id) from cur),
    'active_prev', (select count(distinct user_id) from prev),
    'active_7',    (select count(distinct user_id) from ev where ts >= now() - interval '7 days'),
    'events',      (select count(*) from cur),
    'events_prev', (select count(*) from prev),
    'daily', (select coalesce(jsonb_agg(jsonb_build_object('d', g::date, 'u', coalesce(x.u,0), 'n', coalesce(x.n,0)) order by g), '[]')
               from generate_series((now() at time zone (select z from tz))::date - (d - 1), (now() at time zone (select z from tz))::date, interval '1 day') g
               left join (select (ts at time zone (select z from tz))::date dd, count(distinct user_id) u, count(*) n from cur group by 1) x on x.dd = g::date),
    'features', (select coalesce(jsonb_agg(jsonb_build_object('f', f, 'n', n, 'u', u) order by u desc, n desc), '[]') from (
                  select coalesce(feature_name, '?') f, count(*) n, count(distinct user_id) u
                    from cur where event_type = 'feature_used' group by 1) s),
    'heat', (select coalesce(jsonb_agg(jsonb_build_object('w', w, 'h', h, 'u', u)), '[]') from (
              select extract(dow from ts at time zone (select z from tz))::int w,
                     extract(hour from ts at time zone (select z from tz))::int h, count(distinct user_id) u
                from cur group by 1, 2) s),
    'ai', (select coalesce(jsonb_agg(jsonb_build_object('fn', function_name, 'n', n, 'u', u, 'usd', usd) order by usd desc), '[]') from (
            select function_name, count(*) n, count(distinct user_id) u, coalesce(sum(cost_usd),0)::float8 usd from ai group by 1) s),
    'content', jsonb_build_object(
        'games',  (select count(*) from games where created_at >= t0),
        'shared', (select coalesce(jsonb_object_agg(kind, n), '{}') from (select coalesce(kind,'?') kind, count(*) n from c1_shared_assets where created_at >= t0 group by 1) s),
        'library',(select count(*) from c1_library_items where created_at >= t0)),
    'grades', (select coalesce(jsonb_agg(jsonb_build_object('g', g, 'n', n) order by g), '[]') from (
                select (gr->>'num')::int g, count(distinct t.uid) n
                  from t, jsonb_array_elements(case when jsonb_typeof(t.pd->'grades') = 'array' then t.pd->'grades' else '[]' end) gr
                 where (t.expires_at is null or t.expires_at > now()) and gr->>'num' ~ '^\d+$' group by 1) s),
    'subjects', (select coalesce(jsonb_agg(jsonb_build_object('s', s, 'n', n) order by n desc), '[]') from (
                  select sj s, count(distinct t.uid) n
                    from t, jsonb_array_elements(case when jsonb_typeof(t.pd->'grades') = 'array' then t.pd->'grades' else '[]' end) gr,
                         jsonb_array_elements(case when jsonb_typeof(gr->'classes') = 'array' then gr->'classes' else '[]' end) c,
                         jsonb_array_elements_text(case when jsonb_typeof(c->'subjects') = 'array' then c->'subjects' else '[]' end) sj
                   where (t.expires_at is null or t.expires_at > now()) group by 1 order by 2 desc limit 12) s),
    'teachers', (select coalesce(jsonb_agg(jsonb_build_object(
          'nm', t.nm, 'plan', coalesce(t.plan,'full'), 'exp', t.expires_at, 'reg', t.uid is not null,
          'setup', coalesce((t.pd->>'setupDone')::boolean, false), 'g', t.pd->>'teacher_gender',
          'last', ls.ls,
          'days', (select count(distinct (c.ts at time zone (select z from tz))::date) from cur c where c.user_id = t.uid),
          'n', (select count(*) from cur c where c.user_id = t.uid),
          'top', (select c.feature_name from cur c where c.user_id = t.uid and c.event_type = 'feature_used' and c.feature_name is not null
                   group by 1 order by count(*) desc limit 1),
          -- شريط آخر ١٤ يوماً: '1' يوم نشاط، '0' بلا نشاط (الأقدم أولاً)
          'strip', (select string_agg(case when exists(select 1 from ev c where c.user_id = t.uid
                       and (c.ts at time zone (select z from tz))::date = g::date) then '1' else '0' end, '' order by g)
                    from generate_series((now() at time zone (select z from tz))::date - 13, (now() at time zone (select z from tz))::date, interval '1 day') g),
          'ai', (select count(*) from ai x where x.user_id = t.uid),
          'usd', (select coalesce(sum(x.cost_usd),0)::float8 from ai x where x.user_id = t.uid))
        order by ls.ls desc nulls last), '[]')
        from t left join last_seen ls on ls.user_id = t.uid)
  ));
end $$;
revoke all on function public.admin_platform_analytics(int) from public, anon;
grant execute on function public.admin_platform_analytics(int) to authenticated;
