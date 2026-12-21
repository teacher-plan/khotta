-- إيقاع الصور تنبيهٌ لا منع (٢٢ ديسمبر — قرار الأستاذ عيسى). تكلفة الصورة المرجعية لحساب الإيقاع.
insert into public.ai_settings(key,value) values ('pace_img_cost_usd','0.13') on conflict (key) do update set value=excluded.value;
update public.ai_settings set value='0' where key='infographic_daily_limit';
