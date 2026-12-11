-- ١ ديسمبر (مُطبَّق مباشرةً): كتاب نشاط رياضيات التاسع، ودليل كيمياء التاسع، وتصحيح دليل ديني حياتي للرابع
-- (كان المرفوع كتاباً آخر)، وربط دروس الهوية والمواطنة (الثاني والرابع) وبقية الدروس غير المربوطة بصفحات الدليل.
-- الصفحات على R2: books/manual-46b003b918-ab، teacher-guides/manual-a488f14ea2، teacher-guides/c1-g4-deeny-sem1-v2
insert into book_sources(grade,subject,semester,book_no,base_path,page_count,offset_pages) select '9','الرياضيات','الفصل الأول',2,'books/manual-46b003b918-ab',174,1 where not exists(select 1 from book_sources where grade='9' and subject='الرياضيات' and semester='الفصل الأول' and book_no=2);
-- صفوف curriculum (book_no ٢) وفهارس teacher_guides أُدخلت بالاستعلامات المباشرة نفسها الموثّقة في سجلّ الجلسة.
