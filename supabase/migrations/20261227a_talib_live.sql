-- «كم طالباً يؤدّي اختباراً الآن» في خُطّة الطالب (٢٧ ديسمبر — طلب الأستاذ عيسى).
-- صفٌّ واحد لكل جهاز (رمز عشوائي بلا اسم) يُحدَّث كل دقيقة ما دام الطالب داخل الأسئلة، ويُحذف بعد يومين.
-- لا يقرأ الجدولَ أحد مباشرة: الدالة تعيد عددين فقط. الهجرة متعادلة.
create table if not exists public.talib_live (
  ref text primary key check (ref ~ '^[a-z0-9]{6,24}$'),
  seen timestamptz not null default now()
);
create index if not exists talib_live_seen on public.talib_live (seen);
alter table public.talib_live enable row level security;
revoke all on public.talib_live from public, anon, authenticated;

create or replace function public.talib_live_count(p_ref text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  d0 timestamptz := date_trunc('day', now() at time zone 'Asia/Muscat') at time zone 'Asia/Muscat';
  r jsonb;
begin
  -- السقف يمنع ملء الجدول برموزٍ مصطنعة
  if p_ref ~ '^[a-z0-9]{6,24}$' and (exists (select 1 from public.talib_live where ref = p_ref)
      or (select count(*) from public.talib_live) < 20000) then
    insert into public.talib_live as t (ref, seen) values (p_ref, now())
      on conflict (ref) do update set seen = now() where t.seen < now() - interval '20 seconds';
    if random() < 0.02 then delete from public.talib_live where seen < now() - interval '2 days'; end if;
  end if;
  select jsonb_build_object('now', count(*) filter (where seen > now() - interval '150 seconds'), 'today', count(*))
    into r from public.talib_live where seen >= least(d0, now() - interval '150 seconds');
  return r;
end $$;
revoke all on function public.talib_live_count(text) from public;
grant execute on function public.talib_live_count(text) to anon, authenticated;
