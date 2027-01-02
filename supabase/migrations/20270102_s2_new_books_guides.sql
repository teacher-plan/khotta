-- ربط دروس الكتب الجديدة بصفحات دليل المعلّم (صفحات PDF، مقروءة يدوياً بلا رصيد). بعد استيراد الأدلة. متعادلة.
begin;
update public.teacher_guides tg set status='indexed', updated_at=now(), toc=(select jsonb_agg(jsonb_build_object('guide_unit',c.unit,'guide_lesson',c.lesson,'guide_page',m.p,'matched_curriculum_id',c.id,'confidence','manual') order by c.sort)
  from public.curriculum c join (values (1,25),(2,32),(3,36),(4,41),(5,49),(6,56),(7,61),(8,68),(9,72),(10,79),(11,83),(12,90),(13,93),(14,99)) m(s,p) on m.s=c.sort where c.semester='الفصل الثاني' and c.grade=1 and c.subject='عالمي الرقمي')
 where tg.semester='الفصل الثاني' and tg.grade=1 and tg.subject='عالمي الرقمي';
update public.teacher_guides tg set status='indexed', updated_at=now(), toc=(select jsonb_agg(jsonb_build_object('guide_unit',c.unit,'guide_lesson',c.lesson,'guide_page',m.p,'matched_curriculum_id',c.id,'confidence','manual') order by c.sort)
  from public.curriculum c join (values (1,24),(2,30),(3,35),(4,41),(5,46),(6,53),(7,58),(8,69),(9,74),(10,81),(11,86),(12,93),(13,98),(14,106)) m(s,p) on m.s=c.sort where c.semester='الفصل الثاني' and c.grade=2 and c.subject='عالمي الرقمي')
 where tg.semester='الفصل الثاني' and tg.grade=2 and tg.subject='عالمي الرقمي';
update public.teacher_guides tg set status='indexed', updated_at=now(), toc=(select jsonb_agg(jsonb_build_object('guide_unit',c.unit,'guide_lesson',c.lesson,'guide_page',m.p,'matched_curriculum_id',c.id,'confidence','manual') order by c.sort)
  from public.curriculum c join (values (1,23),(2,29),(3,35),(4,41),(5,51),(6,64),(7,78),(8,84),(9,92),(10,106)) m(s,p) on m.s=c.sort where c.semester='الفصل الثاني' and c.grade=3 and c.subject='عالمي الرقمي')
 where tg.semester='الفصل الثاني' and tg.grade=3 and tg.subject='عالمي الرقمي';
update public.teacher_guides tg set status='indexed', updated_at=now(), toc=(select jsonb_agg(jsonb_build_object('guide_unit',c.unit,'guide_lesson',c.lesson,'guide_page',m.p,'matched_curriculum_id',c.id,'confidence','manual') order by c.sort)
  from public.curriculum c join (values (1,24),(2,30),(3,35),(4,55),(5,69),(6,89),(7,97),(8,104),(9,117)) m(s,p) on m.s=c.sort where c.semester='الفصل الثاني' and c.grade=4 and c.subject='عالمي الرقمي')
 where tg.semester='الفصل الثاني' and tg.grade=4 and tg.subject='عالمي الرقمي';
update public.teacher_guides tg set status='indexed', updated_at=now(), toc=(select jsonb_agg(jsonb_build_object('guide_unit',c.unit,'guide_lesson',c.lesson,'guide_page',m.p,'matched_curriculum_id',c.id,'confidence','manual') order by c.sort)
  from public.curriculum c join (values (1,48),(2,56),(3,61),(4,67),(5,72),(6,120),(7,129),(8,136),(9,194),(10,204),(11,210),(12,238),(13,248)) m(s,p) on m.s=c.sort where c.semester='الفصل الثاني' and c.grade=12 and c.subject='العلوم البيئية')
 where tg.semester='الفصل الثاني' and tg.grade=12 and tg.subject='العلوم البيئية';
do $$ declare r record; c int; begin
 for r in select * from (values (1,'عالمي الرقمي',14,1),(2,'عالمي الرقمي',14,1),(3,'عالمي الرقمي',10,1),(4,'عالمي الرقمي',9,1),(12,'العلوم البيئية',13,2)) v(g,s,k,b) loop
  select count(*) into c from public.curriculum where semester='الفصل الثاني' and grade=r.g and subject=r.s and book_no=1; if c<>r.k then raise exception 'lessons % % = %',r.g,r.s,c; end if;
  select count(*) into c from public.book_sources where semester='الفصل الثاني' and grade=r.g::text and subject=r.s and page_count>50; if c<>r.b then raise exception 'books % % = %',r.g,r.s,c; end if;
  select coalesce(sum(jsonb_array_length(toc)),0) into c from public.teacher_guides where semester='الفصل الثاني' and grade=r.g and subject=r.s and status='indexed'; if c<>r.k then raise exception 'guide % % = %',r.g,r.s,c; end if;
 end loop;
  select count(*) into c from public.curriculum where semester='الفصل الثاني' and grade=3 and subject='ديني حياتي' and book_no=2; if c<>12 then raise exception 'islamic3 b2 = %',c; end if;
  select count(*) into c from public.curriculum where semester='الفصل الثاني' and grade=12 and subject='الرياضيات المتقدمة' and book_no=2; if c<>22 then raise exception 'math12p ab = %',c; end if;
end $$;
commit;
