-- تصحيح ترقيم صفحات التربية الإسلامية، الفصل الأول (٢٥ ديسمبر). متعادلة.
-- ١) كتاب الثامن: الورقة = الصفحة − ١، فكانت تسقط أول صفحة من كل درس. الصور نفسها نُسخت إلى مجلدٍ
--    جديد مسبوقةً بصفحةٍ بيضاء (tools/storage/shift_book_r2.py) فصارت الورقة = الصفحة (الإزاحة ١).
-- ٢) درس «حفظ الدين والنفس» (الثامن) يبدأ في ص ٤١ لا ٤٠.
-- ٣) دليل الخامس: الورقة = الصفحة + ٢، فالإزاحة ٣ لا ٢.
-- الرجوع: base_path='books/manual-b8a3ece542', page_count=170 للثامن، و offset_pages=2 لدليل الخامس.
begin;
update public.book_sources set base_path='books/manual-b8a3ece542-n1', page_count=171, offset_pages=1, updated_at=now()
  where semester='الفصل الأول' and grade='8' and subject='التربية الإسلامية' and book_no=1
    and base_path='books/manual-b8a3ece542' and page_count=170 and offset_pages=1;
update public.curriculum set page='41' where id=5142 and grade=8 and subject='التربية الإسلامية' and page::text='40';
update public.teacher_guides set offset_pages=3, updated_at=now()
  where semester='الفصل الأول' and grade=5 and subject='التربية الإسلامية' and base_path='teacher-guides/manual-d9ce2ca291' and offset_pages=2;
do $$ declare b text; g text; c text; begin
  select base_path||'|'||page_count||'|'||offset_pages into b from public.book_sources where semester='الفصل الأول' and grade='8' and subject='التربية الإسلامية' and book_no=1;
  select base_path||'|'||offset_pages into g from public.teacher_guides where semester='الفصل الأول' and grade=5 and subject='التربية الإسلامية';
  select page::text into c from public.curriculum where id=5142;
  if b is distinct from 'books/manual-b8a3ece542-n1|171|1' or g is distinct from 'teacher-guides/manual-d9ce2ca291|3' or c is distinct from '41'
  then raise exception 'قيمٌ غير متوقعة فلم يتغيّر شيء: كتاب ٨ = % ، دليل ٥ = % ، صفحة 5142 = %', b, g, c; end if;
end $$;
commit;
