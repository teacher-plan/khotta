-- ٥ ديسمبر: تحرير مساحة Supabase (طلب الأستاذ عيسى).
-- كل ملفات user-files (٢٨٩ ملفاً، ٦٠٠ ميغابايت) تحقّقنا أن لها نسخةً مطابقة بالبايت في R2
-- (tools/storage/purge_mirrored.py). قبل حذف نسخ Supabase:
--   ١) سجلّات user_files القديمة تُعلَّم بـ «r2:» فيقرؤها التطبيق ويحذفها من R2
--      (storageDownload / storageDelete ودالّة r2-files).
--   ٢) الروابط العامة المحفوظة في البيانات تُحوَّل إلى files.khotati.com/user-files/…
--      (والمتصفّح يحوّل أيضاً ما يبقى في نسخ الأجهزة: khR2Urls في cycle1.html).
-- متعادلة: إعادة تشغيلها لا تغيّر شيئاً.

update public.user_files set path = 'r2:user-files/' || path where path not like 'r2:%';

update public.cycle1_profiles
   set data = replace(data::text, 'https://mkdsnnfkkdwdkywnwnjh.supabase.co/storage/v1/object/public/user-files/', 'https://files.khotati.com/user-files/')::jsonb
 where data::text like '%supabase.co/storage/v1/object/public/user-files/%';

update public.user_preps
   set data = replace(data::text, 'https://mkdsnnfkkdwdkywnwnjh.supabase.co/storage/v1/object/public/user-files/', 'https://files.khotati.com/user-files/')::jsonb
 where data::text like '%supabase.co/storage/v1/object/public/user-files/%';

update public.c1_demo_backup
   set data = replace(data::text, 'https://mkdsnnfkkdwdkywnwnjh.supabase.co/storage/v1/object/public/user-files/', 'https://files.khotati.com/user-files/')::jsonb
 where data::text like '%supabase.co/storage/v1/object/public/user-files/%';
