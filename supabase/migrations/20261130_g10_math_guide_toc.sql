-- ربط دروس رياضيات العاشر ف١ بدليل المعلم (طبعة ٢٠٢٥: كل وحدة فيها مخطط توزيع الحصص وعروضٌ لبعض الدروس).
-- الدرس الذي له عرضٌ في الدليل يُربط بصفحته، وغيره بمخطط توزيع حصص وحدته. الأرقام صفحات PDF مباشرةً (الإزاحة ١). متعادلة.
update public.teacher_guides tg set offset_pages=1, status='indexed', indexed_at=now(), toc=(
  select jsonb_agg(jsonb_build_object('guide_unit',c.unit,'guide_lesson',c.lesson,'guide_page',v.p,'matched_curriculum_id',c.id,'confidence','medium') order by c.sort)
  from public.curriculum c join (values (1,21),(2,21),(3,21),(4,24),(5,28),(6,58),(7,55),(8,55),(9,75),(10,83),(11,85),(12,100),(13,105),(14,97),(15,127),(16,141),(17,146),(18,148),(19,173)) v(s,p) on v.s=c.sort
  where c.semester='الفصل الأول' and c.grade=10 and c.subject='الرياضيات')
where tg.semester='الفصل الأول' and tg.grade=10 and tg.subject='الرياضيات';
