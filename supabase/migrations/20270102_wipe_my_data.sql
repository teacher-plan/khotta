-- زرّ «حذف كل بياناتي» (دالة c1-wipe): صور الملخّصات التي يولّدها المعلّم تُحفظ عند زملائه
-- إشارةً لا نسخة (shAdopt وshSave)، فحذفها يكسر دروسهم. هذه تعيد ما يستعمله غيره منها.
create or replace function public.c1_prep_images_in_use(p_uid uuid)
returns setof text
language sql
stable
security invoker
set search_path = ''
as $$
  select distinct m[1]
  from public.cycle1_profiles p,
       lateral regexp_matches(p.data::text, '(c1-preps/' || p_uid::text || '/[A-Za-z0-9._%-]+)', 'g') as m
  where p.id <> p_uid;
$$;
revoke all on function public.c1_prep_images_in_use(uuid) from public, anon, authenticated;
grant execute on function public.c1_prep_images_in_use(uuid) to service_role;
