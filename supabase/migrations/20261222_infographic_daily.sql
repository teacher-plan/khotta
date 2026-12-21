-- الحدّ اليومي للإنفوجرافيك ودقّته (٢٢ ديسمبر — قرار الأستاذ عيسى). الدقة تبقى 1K حتى اختبار Pro بدقة 2K بعد شحن الرصيد.
insert into public.ai_settings(key,value) values ('infographic_daily_limit','4'),('infographic_size','1K')
on conflict (key) do update set value=excluded.value;
