-- مراجعة الأمان (١٨ ديسمبر): إصلاحات قاعدة البيانات من فحوص الـ٢٧.

-- ١) كلمات المرور: عمود account_password عاد إلى pre_registrations بعد أن أُسقط
--    في 20260711_security_hardening.sql، وفيه نصوصٌ صريحة. لا شيء يكتبه أو يقرؤه اليوم.
alter table public.pre_registrations drop column if exists account_password;

-- ٣) دالةٌ مؤقتة لنقل الملفات إلى R2 انتهى غرضها، وكانت تسرد أسماء كل ملفات
--    المعلّمين لمن يملك مفتاحها، ومتاحة لغير المسجّلين.
drop function if exists public.tmp_r2_list(text, text);

-- ٤) مسابقة التوقّعات انتهت: لا تقبل توقّعاً ولا سحباً من أيّ زائر بعد اليوم.
do $$ declare f regprocedure; begin
  for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid=p.pronamespace
           where n.nspname='public' and p.proname in ('final_predict','final_draw','final_undraw') loop
    execute format('revoke execute on function %s from anon, authenticated, public', f);
  end loop;
end $$;
