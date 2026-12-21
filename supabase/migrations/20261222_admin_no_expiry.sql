-- حساب المدير بلا تاريخ انتهاء (٢٢ ديسمبر — طلب الأستاذ عيسى): كان مسجَّلاً بانتهاءٍ عشوائي في ٢٠ نوفمبر،
-- فلا يُحجب دخوله إلى صفحة المعلّم أو الإدارة.
update public.allowed_emails set expires_at = null, pilot = false where lower(email) = 'teacherplane2026project@gmail.com';
