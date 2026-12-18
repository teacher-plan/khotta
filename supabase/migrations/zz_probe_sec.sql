do $$ declare r text; begin
r := (select string_agg(p.proname||'('||pg_get_function_arguments(p.oid)||')=>'||regexp_replace(p.prosrc,'\s+',' ','g'), ' ##### ') from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname in ('admin_create_school','admin_reset_school_password','tmp_r2_list','check_my_account_status','school_get_violations'));
raise exception 'PROBE %', replace(r,'"',''''); end $$;
