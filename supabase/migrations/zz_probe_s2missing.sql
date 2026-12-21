do $$ declare r text; begin
with s(n) as (values ('المهارات الحياتية'),('هذا وطني'),('الجغرافيا الاقتصادية'),('الحضارة الإسلامية'),('الجغرافيا والتقنيات الحديثة'),('العالم من حولي'),('مسارك المهني'),('الرياضة المدرسية'),('الفنون التشكيلية'),('المهارات الموسيقية')),
c as (select subject, count(*) n, count(distinct grade) g from public.curriculum where semester='الفصل الثاني' and subject in (select n from s) group by subject),
b as (select subject, count(*) n, sum(page_count) p from public.book_sources where semester='الفصل الثاني' and subject in (select n from s) group by subject)
select string_agg(s.n||': rows='||coalesce(c.n,0)||' grades='||coalesce(c.g,0)||' books='||coalesce(b.n,0)||' pages='||coalesce(b.p,0), ' | ') into r
from s left join c on c.subject=s.n left join b on b.subject=s.n;
raise exception 'PROBE %', r; end $$;
