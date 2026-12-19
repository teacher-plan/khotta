-- مسابقة توقعات نهائي دوري المدارس (١٥ ديسمبر — طلب الأستاذ عيسى، لمدرسته؛ غير مرتبطة بمنصّة خُطّة).
-- الصفحة khotati.com/final/ : الزائر يضيف توقّعاً فقط ولا يقرأ شيئاً من التوقعات (فيها أرقام هواتف).
-- القراءة والإدارة لمشرف خُطّة وحده عبر is_app_admin(). إعادة تشغيلها آمنة.

create table if not exists public.final_match (
  id int primary key default 1 check (id = 1),
  school text not null default 'اسم المدرسة',
  home text not null default 'فريقنا',
  away text not null default 'الفريق المنافس',
  venue text default '',
  kickoff timestamptz not null default (now() + interval '1 day'),
  result_home int, result_away int,
  updated_at timestamptz default now()
);
insert into public.final_match (id) values (1) on conflict do nothing;
alter table public.final_match enable row level security;
drop policy if exists final_match_read on public.final_match;
create policy final_match_read on public.final_match for select to anon, authenticated using (true);
grant select on public.final_match to anon, authenticated;

create table if not exists public.final_predictions (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 2 and 60),
  phone text not null check (phone ~ '^[0-9]{8,12}$'),
  role text not null check (role in ('ولي أمر','معلّم','موظف','طالب')),
  student text check (student is null or char_length(student) <= 80),
  home int not null check (home between 0 and 20),
  away int not null check (away between 0 and 20),
  scorer text check (scorer is null or char_length(scorer) <= 40),
  unique (phone)
);
alter table public.final_predictions enable row level security;
revoke all on public.final_predictions from anon, authenticated;

-- الإضافة عبر دالة واحدة: تتحقّق من الموعد، وتمنع التكرار برقم الهاتف، ولا تعيد بيانات أحد.
create or replace function public.final_predict(p_name text, p_phone text, p_role text, p_student text, p_home int, p_away int, p_scorer text)
returns text language plpgsql security definer set search_path = public as $$
declare k timestamptz;
begin
  select kickoff into k from public.final_match where id = 1;
  if now() >= k then return 'closed'; end if;
  insert into public.final_predictions (name, phone, role, student, home, away, scorer)
  values (btrim(p_name), regexp_replace(p_phone, '[^0-9]', '', 'g'), p_role, nullif(btrim(coalesce(p_student,'')), ''), p_home, p_away, nullif(btrim(coalesce(p_scorer,'')), ''));
  return 'ok';
exception when unique_violation then return 'duplicate';
          when check_violation then return 'invalid';
end $$;
revoke all on function public.final_predict(text,text,text,text,int,int,text) from public;
grant execute on function public.final_predict(text,text,text,text,int,int,text) to anon, authenticated;

-- عدد المشاركين فقط (للعدّاد في الصفحة)، بلا أي بيانات شخصية.
create or replace function public.final_count() returns int language sql security definer set search_path = public stable as $$
  select count(*)::int from public.final_predictions $$;
grant execute on function public.final_count() to anon, authenticated;

-- للمشرف: كل التوقعات.
create or replace function public.final_admin_list()
returns setof public.final_predictions language plpgsql security definer set search_path = public stable as $$
begin
  if not public.is_app_admin() then raise exception 'forbidden'; end if;
  return query select * from public.final_predictions order by created_at;
end $$;
revoke all on function public.final_admin_list() from public, anon;
grant execute on function public.final_admin_list() to authenticated;

-- للمشرف: تعديل بيانات المباراة والنتيجة.
create or replace function public.final_admin_set(p_school text, p_home text, p_away text, p_venue text, p_kickoff timestamptz, p_rh int, p_ra int)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_app_admin() then raise exception 'forbidden'; end if;
  update public.final_match set school = p_school, home = p_home, away = p_away, venue = p_venue, kickoff = p_kickoff,
    result_home = p_rh, result_away = p_ra, updated_at = now() where id = 1;
end $$;
revoke all on function public.final_admin_set(text,text,text,text,timestamptz,int,int) from public, anon;
grant execute on function public.final_admin_set(text,text,text,text,timestamptz,int,int) to authenticated;
