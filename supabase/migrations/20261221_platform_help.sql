-- ٢١ ديسمبر: «مساعد المنصّة» (platform-help) — يجيب المعلّم عن طريقة استخدام خُطّة.
-- مبنيٌّ غير مفعَّل؛ لا يُطبَّق إلا بقرار الأستاذ عيسى. التفعيل بعد التطبيق ونشر الدالة:
--   update public.ai_settings set value='true' where key='platform_help_enabled';
-- لا يُخصم من رصيد المعلّم: تكلفته في ai_cost_log بلا user_id، ويحدّها سقفٌ يومي للمنصّة.

-- ١) الإعدادات (المفتاح مطفأ افتراضياً)
insert into public.ai_settings(key,value) values
 ('platform_help_enabled','false'),
 ('platform_help_daily_cap','500'),
 ('platform_help_user_hourly','20'),
 ('model_platform_help','google/gemini-3.5-flash-lite')
on conflict (key) do nothing;

-- ٢) سجلّ الأسئلة: ما يسأل عنه المعلّمون (بلا بياناتٍ شخصية غير user_id)
create table if not exists public.platform_help_log (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  question text not null check (char_length(question) <= 500),
  escalated boolean not null default false,
  answered_at timestamptz not null default now()
);
create index if not exists platform_help_log_user_time on public.platform_help_log (user_id, answered_at desc);
create index if not exists platform_help_log_time on public.platform_help_log (answered_at desc);

alter table public.platform_help_log enable row level security;
-- الدالة تكتب بمفتاح الخدمة؛ المتصفح لا يكتب ولا يقرأ إلا المشرف
revoke all on public.platform_help_log from anon, authenticated;
grant select on public.platform_help_log to authenticated;
drop policy if exists platform_help_log_admin_read on public.platform_help_log;
create policy platform_help_log_admin_read on public.platform_help_log
  for select to authenticated using ((select public.is_app_admin()));

-- ٣) تنظيف ما مضى عليه ١٨٠ يوماً (إن كان pg_cron مفعّلاً)
do $$ begin
  if exists (select 1 from pg_extension where extname='pg_cron') then
    perform cron.schedule('platform-help-log-cleanup','23 3 * * *',
      $c$delete from public.platform_help_log where answered_at < now() - interval '180 days'$c$);
  end if;
end $$;
