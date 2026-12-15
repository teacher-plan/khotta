-- علوم ٣ (الفصل الثاني): الدليل الصحيح cls3_TB_Sci_P1 (غلافه «الفصل الدراسي الثاني»)، ربط يدوي من فهرسه، الإزاحة +١ (تحقّقٌ بالنظر).
update public.teacher_guides tg set status='indexed', indexed_at=now(), offset_pages=1, toc=(
  select jsonb_agg(jsonb_build_object('guide_unit',c.unit,'guide_lesson',c.lesson,'guide_page',v.p,'matched_curriculum_id',c.id,'confidence','manual') order by c.sort)
  from public.curriculum c join (values ('4-1',17),('4-2',19),('4-3',21),('5-1',26),('5-2',28),('5-3',30),('5-4',32),('5-5',34),('6-1',40),('6-2',42),('6-3',45),('6-4',47),('6-5',48)) v(k,p) on split_part(c.lesson,' ',1)=v.k
  where c.semester='الفصل الثاني' and c.grade=3 and c.subject='العلوم' and c.sort<1000)
where tg.semester='الفصل الثاني' and tg.grade=3 and tg.subject='العلوم';
