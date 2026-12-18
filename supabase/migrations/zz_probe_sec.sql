do $$ declare r text; begin
select 'NORLS=' || coalesce(string_agg(c.relname, ','), '-')
 into r from pg_class c join pg_namespace n on n.oid=c.relnamespace
 where n.nspname='public' and c.relkind='r' and not c.relrowsecurity;
r := r || ' | ANON_TRUE=' || coalesce((select string_agg(distinct tablename||':'||cmd, ',') from pg_policies
 where schemaname='public' and ('anon'=any(roles) or 'public'=any(roles)) and (qual='true' or with_check='true')),'-');
r := r || ' | AUTH_TRUE=' || coalesce((select string_agg(distinct tablename||':'||cmd, ',') from pg_policies
 where schemaname='public' and 'authenticated'=any(roles) and (qual='true' or with_check='true') and cmd<>'SELECT'),'-');
r := r || ' | PUBBUCKETS=' || coalesce((select string_agg(id, ',') from storage.buckets where public),'-');
r := r || ' | PREREG_COLS=' || coalesce((select string_agg(column_name, ',') from information_schema.columns where table_schema='public' and table_name='pre_registrations'),'-');
r := r || ' | DRIVE_COLS=' || coalesce((select string_agg(column_name, ',') from information_schema.columns where table_schema='public' and table_name='drive_tokens'),'-');
r := r || ' | DRIVE_POL=' || coalesce((select string_agg(policyname||'/'||cmd||'/'||array_to_string(roles,'+'), ',') from pg_policies where tablename='drive_tokens'),'-');
r := r || ' | SECDEF_ANON=' || (select count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.prosecdef and has_function_privilege('anon', p.oid, 'execute'))::text;
r := r || ' | SECDEF_NOPATH=' || (select count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.prosecdef and (p.proconfig is null or not exists(select 1 from unnest(p.proconfig) x where x like 'search_path=%')))::text;
r := r || ' | MFA=' || (select count(*) from auth.mfa_factors)::text;
r := r || ' | ANON_GRANTS_TABLES=' || (select count(distinct table_name) from information_schema.role_table_grants where grantee='anon' and table_schema='public' and privilege_type in ('INSERT','UPDATE','DELETE'))::text;
raise exception 'PROBE %', r; end $$;
