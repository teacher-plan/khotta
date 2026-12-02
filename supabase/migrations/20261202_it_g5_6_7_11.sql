-- ٢ ديسمبر (مُطبَّق مباشرةً): منهج تقنية المعلومات (الفصل الأول) للصفوف ٥ و٦ و٧ و١١.
-- كتب الطالب على R2: books/manual-it5s1 (١٦٣ ص، offset ٣)، manual-it6s1 (١٦٠، ٣)، manual-it7s1 (١٠٧، ٢؛ طبعة ٢٠١٧ وهي المتاحة)،
-- manual-it11s1 (٢١٠، ٢). دليل المعلم للخامس: teacher-guides/manual-it5s1 (١٠٧، offset ٢) ودروسه الـ١٤ مربوطة.
-- أدلة السادس والسابع والحادي عشر غير منشورة (دليل «الحاسوب في الاتصالات والأعمال التجارية» لمقرّرٍ قديم لا يطابق كتاب الحادي عشر الحالي).
insert into book_sources(grade,subject,semester,book_no,base_path,page_count,offset_pages)
select v.g,'تقنية المعلومات','الفصل الأول',1,v.b,v.n,v.o from (values ('5','books/manual-it5s1',163,3),('6','books/manual-it6s1',160,3),('7','books/manual-it7s1',107,2),('11','books/manual-it11s1',210,2)) v(g,b,n,o)
where not exists(select 1 from book_sources s where s.grade=v.g and s.subject='تقنية المعلومات' and s.semester='الفصل الأول' and s.book_no=1);
-- صفوف curriculum (١٤ + ١٣ + ١٢ + ٢٠ درساً) وصفّ teacher_guides للخامس أُدخلت بالاستعلام المباشر الموثّق في سجلّ الجلسة.
