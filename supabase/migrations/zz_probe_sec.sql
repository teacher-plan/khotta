do $$ declare r text; begin
r := 'SP=' || coalesce((select string_agg(policyname||'/'||cmd||'/q:'||coalesce(qual,'')||'/w:'||coalesce(with_check,''), ' ;; ') from pg_policies where tablename='shared_preps'),'-');
r := r || ' | PR_POL=' || coalesce((select string_agg(policyname||'/'||cmd||'/'||array_to_string(roles,'+')||'/q:'||coalesce(qual,'')||'/w:'||coalesce(with_check,''), ' ;; ') from pg_policies where tablename='pre_registrations'),'-');
r := r || ' | PR_PW_ROWS=' || (select count(*) from pre_registrations where account_password is not null and account_password<>'')::text;
r := r || ' | SECDEF=' || (select string_agg(p.proname, ',' order by p.proname) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.prosecdef and has_function_privilege('anon', p.oid, 'execute'));
raise exception 'PROBE %', r; end $$;
