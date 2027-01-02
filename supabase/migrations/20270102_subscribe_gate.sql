-- حماية التسجيل: الطلب يمرّ بدالة subscribe (تصريح Turnstile) لا من المتصفّح مباشرة.
-- تُطبَّق بعد نشر الصفحة والدالة معاً، وإلا توقّف الاشتراك. التراجع: grant execute ... to anon, authenticated.
revoke execute on function public.submit_subscription(text,text,text,text,jsonb,text,text) from public, anon, authenticated;
grant execute on function public.submit_subscription(text,text,text,text,jsonb,text,text) to service_role;
