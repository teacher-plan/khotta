do $$ declare r text; begin
r := (select string_agg(p.proname||':'||(case when p.prosrc ~ 'is_app_admin' then 'A' else '' end)||(case when p.prosrc ~ 'auth\.uid' then 'U' else '' end)||(case when p.prosrc ~ '(crypt|password|token|session)' then 'P' else '' end)||':'||length(p.prosrc), ',' order by p.proname) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.prosecdef and has_function_privilege('anon', p.oid, 'execute'));
r := r || ' | SPCOLS=' || (select string_agg(column_name, ',') from information_schema.columns where table_name='shared_preps' and table_schema='public');
raise exception 'PROBE %', r; end $$;
