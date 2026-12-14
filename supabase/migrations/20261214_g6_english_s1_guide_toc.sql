-- دليل المعلم Team Together Oman 6A (Teacher's Book) للصف السادس ف١: ربط يدوي (قرأتُ عناوين صفحاته بنفسي، بلا رصيد).
-- رقم الصفحة هنا رقم صفحة PDF في الدليل (بداية «Lesson N, parts 1 and 2» لكل درس). متعادلة.
update public.teacher_guides tg set status='indexed', indexed_at=now(), toc=(
  select jsonb_agg(jsonb_build_object('guide_unit',c.unit,'guide_lesson',c.lesson,'guide_page',v.p,'matched_curriculum_id',c.id,'confidence','manual') order by c.sort)
  from public.curriculum c join (values (1,25),(2,28),(3,34),(4,37),(5,40),(6,44),(7,47),(8,51),(9,54),(10,57),(11,60),(12,63),(13,65),(14,70),(15,74),(16,80),(17,84),(18,87),(19,91),(20,95),(21,99),(22,102),(23,105),(24,108),(25,111),(26,113),(27,118),(28,122),(29,128),(30,131),(31,134),(32,138),(33,141),(34,145),(35,149),(36,152),(37,155),(38,158),(39,160),(40,166),(41,170),(42,174),(43,178),(44,180)) v(s,p) on v.s=c.sort
  where c.semester='الفصل الأول' and c.grade=6 and c.subject='اللغة الإنجليزية' and c.book_no=1)
where tg.semester='الفصل الأول' and tg.grade=6 and tg.subject='اللغة الإنجليزية';
