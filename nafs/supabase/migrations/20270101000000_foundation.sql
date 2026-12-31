-- نَفْس: أساس البيانات لمالك واحد.
-- كل جدول محميّ بـ RLS، ولا صلاحية للزائر (anon) على أي شيء،
-- ولا يكفي تسجيل الدخول: يجب أن يكون الحساب هو المالك المسجّل في private.app_owner.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;

-- ---------- المالك الواحد ----------
create table private.app_owner (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  only_one   boolean not null default true unique check (only_one),
  created_at timestamptz not null default now()
);
alter table private.app_owner enable row level security;
revoke all on private.app_owner from public, anon, authenticated;

create function private.is_owner() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.app_owner where user_id = (select auth.uid()));
$$;
revoke execute on function private.is_owner() from public, anon;
grant execute on function private.is_owner() to authenticated;

-- رقم نسخة متصاعد لكل تغيير، تعتمد عليه المزامنة وكشف التعارض
create sequence private.sync_rev;

-- ---------- أ. الإعدادات ----------
create table public.settings (
  id               uuid primary key,
  user_id          uuid not null default auth.uid() references auth.users (id) on delete cascade,
  reminders_on     boolean not null default true,
  hidden_reminders text[] not null default '{}' check (cardinality(hidden_reminders) <= 100),
  weekend_days     smallint[] not null default '{5,6}' check (weekend_days <@ '{0,1,2,3,4,5,6}'::smallint[]),
  delay_minutes    smallint not null default 10 check (delay_minutes between 5 and 30),
  help_tools       text[] not null default '{breath,senses,wave,activity,contact,reminder}'
                   check (help_tools <@ '{breath,senses,wave,activity,contact,reminder}'::text[]),
  unique (user_id)
);

-- ---------- ب. المتابعة اليومية ----------
create table public.checkins (
  id               uuid primary key,
  user_id          uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day              date not null,
  kind             text not null check (kind in ('morning', 'evening')),
  mood             smallint check (mood between 1 and 5),
  urge             smallint check (urge between 0 and 3),
  stress           smallint check (stress between 0 and 3),
  expects_trigger  boolean,
  intention        text check (char_length(intention) <= 200),
  strong_urge      boolean,
  exposed          boolean,
  helped           text[] not null default '{}' check (cardinality(helped) <= 12),
  note             text check (char_length(note) <= 500),
  unique (user_id, day, kind)
);

-- ---------- ج. المواقف التي يختار المستخدم تسجيلها ----------
-- رموز محدودة، ولا حقل يصف المحتوى.
create table public.moments (
  id         uuid primary key,
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day        date not null,
  kind       text not null check (kind in ('situation', 'lapse')),
  situation  text check (situation in ('seen', 'memory', 'urge', 'talk', 'stress')),
  factors    text[] not null default '{}'
             check (factors <@ '{stress,sad,bored,alone,tired,late,phone,seen,talk,free}'::text[]),
  next_step  text check (char_length(next_step) <= 200)
);
create index moments_user_day_idx on public.moments (user_id, day);

-- ---------- د. جلسات المساعدة ----------
create table public.help_sessions (
  id          uuid primary key,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day         date not null,
  situation   text check (situation in ('seen', 'memory', 'urge', 'talk', 'stress')),
  tools       text[] not null default '{}'
              check (tools <@ '{breath,senses,wave,activity,contact,reminder}'::text[]),
  minutes     smallint not null check (minutes between 0 and 600),
  outcome     text check (outcome in ('lower', 'same', 'higher'))
);
create index help_sessions_user_day_idx on public.help_sessions (user_id, day);

-- ---------- هـ. البرنامج والأهداف والأنشطة ----------
create table public.programs (
  id          uuid primary key,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  started_on  date not null,
  unique (id, user_id)
);
create index programs_user_idx on public.programs (user_id);

create table public.program_days (
  id          uuid primary key,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  program_id  uuid not null,
  day_number  smallint not null check (day_number between 1 and 30),
  status      text not null check (status in ('done', 'skipped')),
  on_day      date not null,
  reflection  text check (char_length(reflection) <= 500),
  unique (program_id, day_number),
  -- المفتاح المركّب يمنع ربط يومٍ ببرنامج مستخدم آخر
  foreign key (program_id, user_id) references public.programs (id, user_id) on delete cascade
);
create index program_days_user_idx on public.program_days (user_id);

create table public.goals (
  id        uuid primary key,
  user_id   uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title     text not null check (char_length(title) between 1 and 120),
  done      boolean not null default false
);
create index goals_user_idx on public.goals (user_id);

create table public.activities (
  id        uuid primary key,
  user_id   uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title     text not null check (char_length(title) between 1 and 80),
  weekday   smallint not null check (weekday between 0 and 6),
  part      text not null check (part in ('morning', 'noon', 'evening', 'night'))
);
create index activities_user_idx on public.activities (user_id);

-- ---------- و. المراجعة الأسبوعية ----------
-- الأرقام تُحسب من التسجيلات عند العرض، ولا تُخزَّن مرّتين.
create table public.weekly_reviews (
  id          uuid primary key,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  week_start  date not null check (extract(dow from week_start) = 0),
  went_well   text check (char_length(went_well) <= 300),
  was_hard    text check (char_length(was_hard) <= 300),
  next_focus  text check (char_length(next_focus) <= 300),
  unique (user_id, week_start)
);

-- ---------- ز. سجلّ تقني محدود ----------
-- رمز ووقت فقط، ولا حقل نصّي حرّ.
create table public.technical_events (
  id       bigint generated always as identity primary key,
  user_id  uuid not null default auth.uid() references auth.users (id) on delete cascade,
  code     text not null check (code in ('sync_failed', 'conflict', 'conflict_resolved', 'export')),
  at       timestamptz not null default now()
);
create index technical_events_user_idx on public.technical_events (user_id, id desc);

create function private.trim_technical_events() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.technical_events
   where user_id = new.user_id
     and id <= (select id from public.technical_events
                 where user_id = new.user_id order by id desc offset 200 limit 1);
  return null;
end $$;
create trigger trim after insert on public.technical_events
  for each row execute function private.trim_technical_events();

-- ---------- أثر الحذف ----------
-- المحتوى يُحذف فعلًا، ويبقى الرقم وحده لتعرف الأجهزة الأخرى أنه حُذف.
create table public.deletions (
  row_id      uuid primary key,
  user_id     uuid not null references auth.users (id) on delete cascade,
  entity      text not null,
  rev         bigint not null,
  deleted_at  timestamptz not null default now()
);
create index deletions_user_rev_idx on public.deletions (user_id, rev);

-- ---------- أختام النسخ ----------
create function private.stamp() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.rev := nextval('private.sync_rev');
  new.updated_at := now();
  if tg_op = 'INSERT' then
    new.created_at := now();
    delete from public.deletions where row_id = new.id and user_id = new.user_id;
  else
    new.id := old.id;
    new.created_at := old.created_at;
  end if;
  return new;
end $$;

create function private.remember_deletion() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- عند حذف الحساب نفسه لا يبقى أثر
  if exists (select 1 from auth.users where id = old.user_id) then
    insert into public.deletions (row_id, user_id, entity, rev)
    values (old.id, old.user_id, tg_table_name, nextval('private.sync_rev'))
    on conflict (row_id) do update set rev = excluded.rev, deleted_at = now();
  end if;
  return null;
end $$;
revoke execute on all functions in schema private from public, anon;

-- ---------- الأعمدة المشتركة والسياسات ----------
do $$
declare t text;
begin
  foreach t in array array['settings', 'checkins', 'moments', 'help_sessions', 'programs',
                           'program_days', 'goals', 'activities', 'weekly_reviews'] loop
    execute format('alter table public.%I add column rev bigint not null default 0,
                    add column created_at timestamptz not null default now(),
                    add column updated_at timestamptz not null default now()', t);
    execute format('create index %I on public.%I (user_id, rev)', t || '_user_rev_idx', t);
    execute format('create trigger stamp before insert or update on public.%I
                    for each row execute function private.stamp()', t);
    execute format('create trigger remember_deletion after delete on public.%I
                    for each row execute function private.remember_deletion()', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create policy owner_only on public.%I for all to authenticated
                    using (user_id = (select auth.uid()) and (select private.is_owner()))
                    with check (user_id = (select auth.uid()) and (select private.is_owner()))', t);
  end loop;
end $$;

alter table public.technical_events enable row level security;
revoke all on public.technical_events from public, anon, authenticated;
grant select, insert on public.technical_events to authenticated;
create policy owner_reads on public.technical_events for select to authenticated
  using (user_id = (select auth.uid()) and (select private.is_owner()));
create policy owner_adds on public.technical_events for insert to authenticated
  with check (user_id = (select auth.uid()) and (select private.is_owner()));

alter table public.deletions enable row level security;
revoke all on public.deletions from public, anon, authenticated;
grant select on public.deletions to authenticated;
create policy owner_reads on public.deletions for select to authenticated
  using (user_id = (select auth.uid()) and (select private.is_owner()));

-- ---------- حذف كل البيانات ----------
-- بصلاحية المستدعي، فتسري عليه السياسات نفسها. الأثر الباقي أرقام بلا محتوى.
create function public.delete_my_data() returns void
language plpgsql security invoker set search_path = '' as $$
begin
  if not (select private.is_owner()) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  delete from public.settings       where user_id = (select auth.uid());
  delete from public.checkins       where user_id = (select auth.uid());
  delete from public.moments        where user_id = (select auth.uid());
  delete from public.help_sessions  where user_id = (select auth.uid());
  delete from public.programs       where user_id = (select auth.uid());
  delete from public.goals          where user_id = (select auth.uid());
  delete from public.activities     where user_id = (select auth.uid());
  delete from public.weekly_reviews where user_id = (select auth.uid());
end $$;
revoke execute on function public.delete_my_data() from public, anon;
grant execute on function public.delete_my_data() to authenticated;
