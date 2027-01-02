-- دليل «ديني حياتي» ٣ (ف٢): ربط الدروس الـ٢٤ بصفحة أهداف كل درس، بعد إضافة الجزء الأول من كتاب الطالب.
-- صفحات PDF مقروءة يدوياً من صور الدليل. متعادلة.
begin;
update public.teacher_guides tg set status='indexed', indexed_at=now(), offset_pages=1, updated_at=now(), toc=(
  select jsonb_agg(jsonb_build_object('guide_unit',c.unit,'guide_lesson',c.lesson,'guide_page',m.p,'matched_curriculum_id',c.id,'confidence','manual') order by c.sort)
  from public.curriculum c join (values (1,29),(2,33),(3,38),(4,41),(5,45),(6,49),(7,55),(8,61),(9,66),(10,69),(11,73),(12,77),(13,83),(14,89),(15,93),(16,96),(17,99),(18,102),(19,107),(20,113),(21,118),(22,122),(23,125),(24,129)) m(s,p) on m.s=c.sort
  where c.semester='الفصل الثاني' and c.grade=3 and c.subject='ديني حياتي')
where tg.semester='الفصل الثاني' and tg.grade=3 and tg.subject='ديني حياتي';
do $$ declare c int; n int; k int; begin
  select jsonb_array_length(toc),page_count into c,n from public.teacher_guides where semester='الفصل الثاني' and grade=3 and subject='ديني حياتي';
  if c is distinct from 24 or n<>134 then raise exception 'islamic3 guide toc=% pages=%',c,n; end if;
  -- أرقام الدروس في الاسم توافق الترتيب (١-١ … ٤-٦)، فلا ينزاح الربط
  select count(*) into k from public.curriculum where semester='الفصل الثاني' and grade=3 and subject='ديني حياتي' and lesson like ((sort-1)/6+1)||'-'||((sort-1)%6+1)||' %';
  if k<>24 then raise exception 'islamic3 order=%',k; end if;
  select count(*) into k from public.curriculum where semester='الفصل الثاني' and grade=3 and subject='ديني حياتي' and coalesce(book_no,1)=case when sort>12 then 2 else 1 end;
  if k<>24 then raise exception 'islamic3 book_no=%',k; end if;
end $$;
commit;
