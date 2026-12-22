-- متوسط تقييم المعلّمين للمنصّة، يظهر في صفحة الترويج (طلب الأستاذ عيسى ٢٢ ديسمبر).
-- يُعيد المتوسط والعدد فقط (آخر تقييم لكل معلّم)، ويستثني تقييم صاحب المنصّة. والجدول يبقى مغلقاً.
create or replace function public.landing_rating()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('avg', round(avg(t.stars), 1), 'n', count(*)) from (
    select distinct on (r.user_id) r.stars from public.platform_ratings r
      left join public.cycle1_profiles p on p.id = r.user_id
     where coalesce(p.data->>'display_name', '') <> 'عيسى الحارثي'
     order by r.user_id, r.created_at desc) t
$$;
revoke all on function public.landing_rating() from public;
grant execute on function public.landing_rating() to anon, authenticated;

-- نشر التعليق الإيجابي من حملة التقييم الأولى (التقييم رقم ٢) بالاسم الأول، بالربط نفسه الذي يستعمله زرّ «انشر».
do $$
declare r record; v bigint;
begin
  select pr.id, pr.comment, p.data->>'display_name' nm into r from public.platform_ratings pr
    join public.cycle1_profiles p on p.id = pr.user_id
   where pr.id = 2 and pr.stars = 5 and pr.testimonial_id is null and coalesce(trim(pr.comment), '') <> '';
  if r.id is not null then
    insert into public.testimonials(teacher_name, quote, is_published)
      values ('أ. ' || split_part(trim(r.nm), ' ', 1), regexp_replace(trim(r.comment), '\.{2,}', ' ', 'g'), true) returning id into v;
    update public.platform_ratings set testimonial_id = v where id = r.id;
  end if;
end $$;
