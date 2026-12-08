-- ٨ ديسمبر (مُطبَّق مباشرةً): منهج الدراسات الاجتماعية للصف الخامس — الفصل الأول.
-- كتاب الطالب من بوابة الوزارة (files/manaheg/ict-g05-cls5-social-p1.pdf، الطبعة الأولى ١٤٤٨هـ/٢٠٢٦م)
--   → books/manual-eea2137ec3 (١١٦ ص، offset ٢).
-- دليل المعلم (الطبعة الأولى ١٤٤٥هـ/٢٠٢٣م، القرار الوزاري نفسه ٢١٩/٢٠٢١) → teacher-guides/manual-eea2137ec3 (١٠٦ ص، offset ١).
-- رُفعا بسير import-book-and-guide.yml، ثم أُدخلت الدروس الثمانية وفهرس الدليل يدوياً من صفحتَي المحتويات.
update book_sources set offset_pages=2 where grade='5' and subject='الدراسات الاجتماعية' and semester='الفصل الأول' and book_no=1;

insert into curriculum(semester,subject,grade,unit,lesson,sort,page,book_no)
select 'الفصل الأول','الدراسات الاجتماعية',5,u,l,s,p,1 from (values
(1,17,'علم الخرائط: التطور التاريخي وإحداثيات الموقع','1-1 تطوّر علم الخرائط'),
(2,27,'علم الخرائط: التطور التاريخي وإحداثيات الموقع','1-2 خطوط الطول ودوائر العرض'),
(3,37,'علم الخرائط: التطور التاريخي وإحداثيات الموقع','1-3 الموقع الفلكي'),
(4,55,'شبه الجزيرة العربية وعُمان قبل الإسلام','2-1 شبه الجزيرة العربية قبل الإسلام'),
(5,65,'شبه الجزيرة العربية وعُمان قبل الإسلام','2-2 عُمان قبل الإسلام'),
(6,73,'شبه الجزيرة العربية وعُمان قبل الإسلام','2-3 ملامح من حياة العُمانيين قبل الإسلام'),
(7,89,'وطني عُمان: انتماء وولاء','3-1 الانتماء والولاء للوطن: المفهوم والأهمية'),
(8,97,'وطني عُمان: انتماء وولاء','3-2 مظاهر الانتماء والولاء للوطن')) v(s,p,u,l)
where not exists (select 1 from curriculum where semester='الفصل الأول' and grade=5 and subject='الدراسات الاجتماعية');

update teacher_guides set offset_pages=1, status='indexed', toc=(select jsonb_agg(jsonb_build_object('confidence','high','guide_page',v.gp,'guide_unit',c.unit,'guide_lesson',c.lesson,'matched_curriculum_id',c.id) order by c.sort)
  from curriculum c join (values (1,35),(2,42),(3,47),(4,63),(5,71),(6,77),(7,91),(8,99)) v(s,gp) on v.s=c.sort
  where c.semester='الفصل الأول' and c.grade=5 and c.subject='الدراسات الاجتماعية')
where grade::text='5' and subject='الدراسات الاجتماعية' and semester='الفصل الأول';

-- وفي اليوم نفسه (بيانات فقط): أسماء وحدات رياضيات الصفوف ١–٤ ف٢ من أدلّتها، وتقسيم إنجليزي الصف ٩ ف٢ إلى ٧٠ درساً
-- (١٥ لكل وحدة و١٠ لـClub Corner) بصفحات Classbook وSkills Book من دليل المعلم، وتصحيح حالة دليل رياضيات ١٢ الأساسية.
