-- عدّاد زيارات صفحة الترويج، يظهر للزائر أعلى الصفحة (طلب الأستاذ عيسى ٢٢ ديسمبر).
-- يُعيد العدد الإجمالي وحده: لا صفوف ولا أكواد إحالة ولا تواريخ. وجدول page_views يبقى مقروءاً للمشرف فقط.
create or replace function public.landing_visits()
returns bigint language sql stable security definer set search_path = '' as $$
  select count(*) from public.page_views
  where page in ('landing','cycle1-landing','cycle2-landing')
$$;
revoke all on function public.landing_visits() from public;
grant execute on function public.landing_visits() to anon, authenticated;
