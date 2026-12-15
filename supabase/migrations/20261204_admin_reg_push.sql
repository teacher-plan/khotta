-- ٤ ديسمبر: تنبيهات التسجيل الجديد في لوحة الإدارة (طلب الأستاذ عيسى).
-- ١) كان الخطّاف مقيّداً بـ WHEN (new.stage = 'cycle1')، فلم يُبلَّغ عن أي تسجيلٍ
--    للصفوف ٥–١٢ منذ ١٧ نوفمبر (٦ تسجيلات) — ومنذ صفحة الاشتراك صارت كل
--    التسجيلات ٥–١٢. أُزيل القيد: كل تسجيلٍ جديد يُبلَّغ عنه.
-- ٢) مع تلغرام، يُرسَل إشعارٌ إلى الهاتف (Web Push) لكل جهازٍ فعّل «تنبيهات
--    التسجيل» من لوحة الإدارة (c1-push mode=reg).
-- عطلٌ في التنبيه لا يُسقط التسجيل أبداً (الحاجز EXCEPTION باقٍ).

create or replace function public.notify_new_registration()
returns trigger language plpgsql security definer
set search_path to 'public', 'extensions', 'vault' as $$
declare
  v_key text;
begin
  select decrypted_secret into v_key from vault.decrypted_secrets where name = 'service_role_key';
  if v_key is null then
    raise warning 'notify_new_registration: مفتاح الخدمة غير موجود في الخزانة';
    return new;
  end if;

  perform net.http_post(
    url     := 'https://mkdsnnfkkdwdkywnwnjh.supabase.co/functions/v1/registration-notifier',
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || v_key),
    body    := jsonb_build_object('record', jsonb_build_object('id', new.id)),
    timeout_milliseconds := 5000);

  perform net.http_post(
    url     := 'https://mkdsnnfkkdwdkywnwnjh.supabase.co/functions/v1/c1-push',
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || v_key),
    body    := jsonb_build_object('mode', 'reg', 'id', new.id),
    timeout_milliseconds := 5000);

  return new;
exception when others then
  raise warning 'notify_new_registration فشل: %', sqlerrm;
  return new;
end $$;

drop trigger if exists trg_notify_new_registration on public.pre_registrations;
create trigger trg_notify_new_registration
  after insert on public.pre_registrations
  for each row execute function public.notify_new_registration();
