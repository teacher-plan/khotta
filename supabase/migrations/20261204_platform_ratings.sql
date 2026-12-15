-- ٤ ديسمبر: تقييم المنصّة من المعلّمين (طلب الأستاذ عيسى).
-- يُطلق المشرف «حملة تقييم» بزرّ؛ فتظهر لكل معلّمٍ نافذة نجوم (١–٥) ومربّع نص،
-- يؤجّلها إن شاء، وتعود عند كل فتحٍ للمنصّة حتى يقيّم. ويختار المشرف من التقييمات
-- ما يُنشر رأياً في صفحة الترويج (testimonials).

create table if not exists public.platform_ratings(
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  campaign int not null,
  stars int not null check (stars between 1 and 5),
  comment text check (char_length(comment) <= 1000),
  testimonial_id bigint,
  created_at timestamptz not null default now(),
  unique (user_id, campaign)
);
alter table public.platform_ratings enable row level security;
revoke all on public.platform_ratings from anon, authenticated;
-- الوصول عبر الدوالّ أدناه وحدها.

-- حال الحملة للمعلّم: هل هناك حملة، وهل قيّم فيها؟
create or replace function public.rating_status()
returns jsonb language sql stable security definer set search_path to 'public' as $$
  with c as (select coalesce((select value::int from ai_settings where key = 'rating_campaign'), 0) id)
  select jsonb_build_object('campaign', c.id,
    'rated', exists(select 1 from platform_ratings r where r.user_id = auth.uid() and r.campaign = c.id))
  from c;
$$;
revoke all on function public.rating_status() from public, anon;
grant execute on function public.rating_status() to authenticated;

create or replace function public.submit_rating(p_stars int, p_comment text default null)
returns void language plpgsql security definer set search_path to 'public' as $$
declare v_c int := coalesce((select value::int from ai_settings where key = 'rating_campaign'), 0);
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  if v_c = 0 then raise exception 'no_campaign'; end if;
  if p_stars not between 1 and 5 then raise exception 'invalid_stars'; end if;
  insert into platform_ratings(user_id, campaign, stars, comment)
  values (auth.uid(), v_c, p_stars, nullif(left(trim(coalesce(p_comment, '')), 1000), ''))
  on conflict (user_id, campaign) do update set stars = excluded.stars, comment = excluded.comment, created_at = now();
end $$;
revoke all on function public.submit_rating(int, text) from public, anon;
grant execute on function public.submit_rating(int, text) to authenticated;

-- المشرف: بدء حملة جديدة (رقمٌ جديد فيعود السؤال للجميع) أو إيقافها، وقراءة النتائج
create or replace function public.admin_rating_campaign(p_action text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare v_c int := coalesce((select value::int from ai_settings where key = 'rating_campaign'), 0);
        v_last int := coalesce((select max(campaign) from platform_ratings), 0);
begin
  if not public.is_app_admin() then raise exception 'forbidden'; end if;
  if p_action = 'start' then
    v_c := greatest(v_c, v_last, coalesce((select value::int from ai_settings where key = 'rating_campaign_last'), 0)) + 1;
    insert into ai_settings(key, value) values ('rating_campaign', v_c::text), ('rating_campaign_last', v_c::text)
      on conflict (key) do update set value = excluded.value;
  elsif p_action = 'stop' then
    insert into ai_settings(key, value) values ('rating_campaign', '0') on conflict (key) do update set value = '0';
    v_c := 0;
  end if;
  return jsonb_build_object('campaign', v_c,
    'last', coalesce((select value::int from ai_settings where key = 'rating_campaign_last'), v_last),
    'teachers', (select count(*) from allowed_emails where (expires_at is null or expires_at > now()) and cycle in ('cycle1','main')),
    'ratings', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', r.id, 'campaign', r.campaign, 'stars', r.stars, 'comment', r.comment, 'at', r.created_at,
        'published', r.testimonial_id is not null,
        'name', coalesce(p.data->>'display_name', split_part(u.email, '@', 1))) order by r.created_at desc), '[]'::jsonb)
      from platform_ratings r join auth.users u on u.id = r.user_id left join cycle1_profiles p on p.id = r.user_id));
end $$;
revoke all on function public.admin_rating_campaign(text) from public, anon;
grant execute on function public.admin_rating_campaign(text) to authenticated;

-- نشر تقييمٍ رأياً في صفحة الترويج (أو إلغاء نشره)
create or replace function public.admin_rating_publish(p_id bigint, p_on boolean)
returns void language plpgsql security definer set search_path to 'public' as $$
declare r record; v_t bigint;
begin
  if not public.is_app_admin() then raise exception 'forbidden'; end if;
  select pr.*, coalesce(p.data->>'display_name', split_part(u.email, '@', 1)) nm into r
    from platform_ratings pr join auth.users u on u.id = pr.user_id left join cycle1_profiles p on p.id = pr.user_id where pr.id = p_id;
  if r.id is null then raise exception 'not_found'; end if;
  if p_on and r.testimonial_id is null then
    if coalesce(trim(r.comment), '') = '' then raise exception 'no_comment'; end if;
    insert into testimonials(teacher_name, quote, is_published) values (r.nm, r.comment, true) returning id into v_t;
    update platform_ratings set testimonial_id = v_t where id = p_id;
  elsif not p_on and r.testimonial_id is not null then
    delete from testimonials where id = r.testimonial_id;
    update platform_ratings set testimonial_id = null where id = p_id;
  end if;
end $$;
revoke all on function public.admin_rating_publish(bigint, boolean) from public, anon;
grant execute on function public.admin_rating_publish(bigint, boolean) to authenticated;
