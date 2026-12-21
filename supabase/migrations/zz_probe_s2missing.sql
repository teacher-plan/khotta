do $$ declare c int; b int; m int; begin
select count(*) into c from public.curriculum where semester='الفصل الثاني' and subject in ('المهارات الحياتية','هذا وطني','الجغرافيا الاقتصادية','الحضارة الإسلامية','الجغرافيا والتقنيات الحديثة','العالم من حولي','مسارك المهني');
select count(*) into b from public.book_sources where semester='الفصل الثاني' and subject in ('المهارات الحياتية','هذا وطني','الجغرافيا الاقتصادية','الحضارة الإسلامية','الجغرافيا والتقنيات الحديثة','العالم من حولي','مسارك المهني');
select coalesce(sum(page_count),0) into m from public.book_sources where semester='الفصل الثاني' and subject in ('المهارات الحياتية','هذا وطني','الجغرافيا الاقتصادية','الحضارة الإسلامية','الجغرافيا والتقنيات الحديثة','العالم من حولي','مسارك المهني');
raise exception 'PROBE curriculum_rows=% book_sources=% pages=%', c, b, m; end $$;
