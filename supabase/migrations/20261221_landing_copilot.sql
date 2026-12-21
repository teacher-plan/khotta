-- ٢١ ديسمبر: مساعد صفحة التعريف (landing-copilot) — مبنيٌّ غير مفعَّل.
-- لا يُطبَّق إلا بقرار الأستاذ عيسى. التفعيل: update ai_settings set value='true' where key='landing_copilot_enabled';

-- ١) الإعدادات (المفتاح مطفأ افتراضياً)
insert into public.ai_settings(key,value) values
 ('landing_copilot_enabled','false'),
 ('landing_copilot_daily_cap','200'),
 ('landing_copilot_ip_hourly','10'),
 ('model_landing_copilot','google/gemini-3.5-flash-lite')
on conflict (key) do nothing;

-- ٢) سجلّ الطلبات لحدّ الـIP (تجزئة بملح، لا عنوان صريح). الدالة وحدها تكتب وتقرأ بمفتاح الخدمة.
create table if not exists public.landing_copilot_hits (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists landing_copilot_hits_ip_time on public.landing_copilot_hits (ip_hash, created_at desc);
alter table public.landing_copilot_hits enable row level security;   -- بلا سياسات: لا وصول للمتصفح
revoke all on public.landing_copilot_hits from anon, authenticated;

-- ٣) تنظيف ما مضى عليه يومان (إن كان pg_cron مفعّلاً)
do $$ begin
  if exists (select 1 from pg_extension where extname='pg_cron') then
    perform cron.schedule('landing-copilot-hits-cleanup','17 3 * * *',
      $c$delete from public.landing_copilot_hits where created_at < now() - interval '2 days'$c$);
  end if;
end $$;
