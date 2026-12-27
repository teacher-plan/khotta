-- فهرس دليل التربية الإسلامية الثامن (الفصل الأول): درسان مسجّلان بعد بدايتهما بصفحة، فتسقط صفحة المخرجات.
-- 5139 سورة الحجرات (١-٥): ٣٣ ← ٣٢، و5143 غزوة الأحزاب: ٥٣ ← ٥٢. متعادلة.
-- الرجوع: إعادة guide_page إلى 33 و53 للدرسين نفسيهما.
begin;
update public.teacher_guides tg set updated_at=now(), toc=(
  select jsonb_agg(case
      when e->>'matched_curriculum_id'='5139' and e->>'guide_page'='33' then jsonb_set(e,'{guide_page}','32')
      when e->>'matched_curriculum_id'='5143' and e->>'guide_page'='53' then jsonb_set(e,'{guide_page}','52')
      else e end order by o)
  from jsonb_array_elements(tg.toc) with ordinality t(e,o))
where semester='الفصل الأول' and grade=8 and subject='التربية الإسلامية' and jsonb_typeof(toc)='array';
do $$ declare s text; n int; begin
  select string_agg((e->>'matched_curriculum_id')||'='||(e->>'guide_page'),',' order by e->>'matched_curriculum_id'), max(jsonb_array_length(tg.toc))
    into s,n from public.teacher_guides tg, jsonb_array_elements(tg.toc) e
    where semester='الفصل الأول' and grade=8 and subject='التربية الإسلامية' and e->>'matched_curriculum_id' in ('5139','5143');
  if s is distinct from '5139=32,5143=52' or n is distinct from 27 then raise exception 'قيمٌ غير متوقعة فلم يتغيّر شيء: % (%)', s, n; end if;
end $$;
commit;
