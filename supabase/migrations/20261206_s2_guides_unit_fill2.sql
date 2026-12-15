-- أدلة الفصل الثاني: الدرس الذي لم يجد له الفهرس بنداً يُربط بصفحة وحدته في الدليل (أول صفحةٍ لدرسٍ مربوطٍ من الوحدة نفسها)،
-- كما في الفصل الأول حين يكون الدليل مرتّباً بالوحدات. لا يمسّ الدروس المربوطة. متعادلة.
update public.teacher_guides tg set toc = tg.toc || coalesce((
  select jsonb_agg(jsonb_build_object('guide_unit', c.unit, 'guide_lesson', c.lesson, 'guide_page', u.p, 'matched_curriculum_id', c.id, 'confidence', 'unit'))
  from public.curriculum c
  join lateral (
    select min((e->>'guide_page')::int) p from jsonb_array_elements(tg.toc) e
    join public.curriculum c2 on c2.id = (e->>'matched_curriculum_id')::bigint
    where c2.unit = c.unit and c2.semester = c.semester and c2.grade = c.grade and c2.subject = c.subject
  ) u on u.p is not null
  where c.semester = tg.semester and c.grade = tg.grade and c.subject = tg.subject and c.sort < 1000
    and not exists (select 1 from jsonb_array_elements(tg.toc) e where (e->>'matched_curriculum_id')::bigint = c.id)
), '[]'::jsonb)
where tg.semester = 'الفصل الثاني' and tg.status = 'indexed' and jsonb_typeof(tg.toc) = 'array';
do $$ declare r text; begin
select string_agg(tg.grade||' '||tg.subject||': '||(select count(distinct e->>'matched_curriculum_id') from jsonb_array_elements(tg.toc) e)||'/'||(select count(*) from curriculum c where c.semester=tg.semester and c.grade=tg.grade and c.subject=tg.subject and c.sort<1000), ' ; ' order by tg.grade, tg.subject) into r
from teacher_guides tg where tg.semester='الفصل الثاني';
raise notice 'COVER %', r; end $$;
