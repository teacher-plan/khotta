-- إعادة ربط فهارس أدلة الفصل الثاني بمعرّفات الدروس الجديدة بعد إعادة توليد المنهج (v2): المطابقة باسم الدرس ثم برمزه ثم بالوحدة. بلا أي رصيد.
update public.teacher_guides tg set toc = (
  select jsonb_agg(case when m.id is null then e else jsonb_set(e,'{matched_curriculum_id}',to_jsonb(m.id)) end order by o)
  from jsonb_array_elements(tg.toc) with ordinality t(e,o)
  left join lateral (
    select c.id from public.curriculum c
    where c.semester=tg.semester and c.grade=tg.grade and c.subject=tg.subject and c.sort<1000
      and (c.id::text = e->>'matched_curriculum_id'
        or c.lesson = e->>'guide_lesson'
        or (split_part(c.lesson,' ',1) = split_part(e->>'guide_lesson',' ',1) and split_part(e->>'guide_lesson',' ',1) ~ '^[0-9٠-٩]+[-–][0-9٠-٩]+$' and coalesce(c.unit,'')=coalesce(e->>'guide_unit',c.unit,'')))
    order by (c.id::text = e->>'matched_curriculum_id') desc, (c.lesson = e->>'guide_lesson') desc, c.sort limit 1) m on true)
where tg.semester='الفصل الثاني' and jsonb_typeof(tg.toc)='array' and jsonb_array_length(tg.toc)>0;
