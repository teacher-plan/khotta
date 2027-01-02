-- مخزن library-files: كانت سياسة القراءة مفتوحة لأي زائر، فيعرض قائمة كل الملفات المرفوعة بأسمائها.
-- الروابط العامة للملفات لا تمرّ بهذه السياسة (الباكِت عامّ)، فلا يتغيّر فتح أي ملف.
-- العرض الآن للإدارة، وللمعلّم في مجلد تحضيره وما رفعه هو (يلزم للاستبدال والحذف).
begin;
drop policy if exists "public read library files" on storage.objects;
drop policy if exists "libfiles list admin or own" on storage.objects;
create policy "libfiles list admin or own" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'library-files'
    and (
      (select public.is_app_admin())
      or owner = (select auth.uid())
      or name like 'c1-preps/' || (select auth.uid())::text || '/%'
    )
  );
commit;
