-- إعادة ربط ثانية: مطابقةٌ بعد التطبيع (أرقام هندية→عربية، حذف التشكيل والرمز وعلامات الترقيم): العنوان، ثم الرمز، ثم الاحتواء. بلا رصيد.
create or replace function pg_temp.kn(s text) returns text language sql immutable as $$
  select regexp_replace(regexp_replace(regexp_replace(translate(coalesce(s,''),'٠١٢٣٤٥٦٧٨٩أإآىة','0123456789اااىه'),'[ً-ْـ]','','g'),'^[0-9\s\-–:.()]+',''),'[^ء-ي0-9a-zA-Z]','','g') $$;
create or replace function pg_temp.kc(s text) returns text language sql immutable as $$
  select (regexp_match(translate(coalesce(s,''),'٠١٢٣٤٥٦٧٨٩','0123456789'),'^\s*([0-9]+)\s*[-–]\s*([0-9]+)'))[1]||'-'||(regexp_match(translate(coalesce(s,''),'٠١٢٣٤٥٦٧٨٩','0123456789'),'^\s*([0-9]+)\s*[-–]\s*([0-9]+)'))[2] $$;
update public.teacher_guides tg set toc = (
  select jsonb_agg(case when m.id is null then e else jsonb_set(e,'{matched_curriculum_id}',to_jsonb(m.id)) end order by o)
  from jsonb_array_elements(tg.toc) with ordinality t(e,o)
  left join lateral (
    select c.id from public.curriculum c
    where c.semester=tg.semester and c.grade=tg.grade and c.subject=tg.subject and c.sort<1000
      and (c.id::text = e->>'matched_curriculum_id'
        or (length(pg_temp.kn(e->>'guide_lesson'))>2 and pg_temp.kn(c.lesson)=pg_temp.kn(e->>'guide_lesson'))
        or (pg_temp.kc(e->>'guide_lesson') is not null and pg_temp.kc(c.lesson)=pg_temp.kc(e->>'guide_lesson'))
        or (length(pg_temp.kn(e->>'guide_lesson'))>5 and length(pg_temp.kn(c.lesson))>5 and (pg_temp.kn(c.lesson) like '%'||pg_temp.kn(e->>'guide_lesson')||'%' or pg_temp.kn(e->>'guide_lesson') like '%'||pg_temp.kn(c.lesson)||'%')))
    order by (c.id::text = e->>'matched_curriculum_id') desc, (pg_temp.kn(c.lesson)=pg_temp.kn(e->>'guide_lesson')) desc, (pg_temp.kc(c.lesson) is not distinct from pg_temp.kc(e->>'guide_lesson')) desc, c.sort limit 1) m on true)
where tg.semester='الفصل الثاني' and jsonb_typeof(tg.toc)='array' and jsonb_array_length(tg.toc)>0;
