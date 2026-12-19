-- سحب الفائزين بلا تسجيل دخول (طلب الأستاذ عيسى): يُحمى برمزٍ سرّي من ١٠ أحرف عشوائية،
-- لا يُخزَّن إلا تجزئته (bcrypt). السحب يجري على الخادم ويُسجَّل فيه، فلا يفوز الشخص مرتين من أي جهاز،
-- ولا تخرج من الخادم إلا بيانات الفائز المسحوب (لا القائمة كاملة).
create extension if not exists pgcrypto with schema extensions;
alter table public.final_match add column if not exists draw_pin_hash text;
update public.final_match set draw_pin_hash = '$2a$10$bS4L6io2BREWqrT5dr6wuuyqgeNMj.j.oeY4sgJ4zudcn/jKGnagS' where id = 1;
alter table public.final_predictions add column if not exists drawn_at timestamptz;
alter table public.final_predictions add column if not exists drawn_group text;

create or replace function public._final_pin_ok(p_pin text) returns boolean
language sql security definer set search_path = public, extensions stable as $$
  select coalesce((select draw_pin_hash = extensions.crypt(coalesce(p_pin,''), draw_pin_hash) from public.final_match where id = 1 and draw_pin_hash is not null), false) $$;
revoke all on function public._final_pin_ok(text) from public, anon, authenticated;

-- حالة السحب: النتيجة، وعدد كل مجموعة، والفائزون السابقون.
create or replace function public.final_draw_state(p_pin text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare m public.final_match;
begin
  if not public._final_pin_ok(p_pin) then perform pg_sleep(1); return jsonb_build_object('error','pin'); end if;
  select * into m from public.final_match where id = 1;
  return jsonb_build_object(
    'home', m.home, 'away', m.away, 'rh', m.result_home, 'ra', m.result_away,
    'groups', (select jsonb_object_agg(g, jsonb_build_object('total', t, 'right', r, 'left_right', lr, 'left_all', la)) from (
       select case when role = 'ولي أمر' then 'P' else 'T' end g, count(*) t,
         count(*) filter (where home = m.result_home and away = m.result_away) r,
         count(*) filter (where home = m.result_home and away = m.result_away and drawn_at is null) lr,
         count(*) filter (where drawn_at is null) la
       from public.final_predictions group by 1) s),
    'winners', coalesce((select jsonb_agg(jsonb_build_object('g', drawn_group, 'name', name, 'phone', phone, 'home', home, 'away', away, 'student', student) order by drawn_at)
       from public.final_predictions where drawn_at is not null), '[]'::jsonb));
end $$;
grant execute on function public.final_draw_state(text) to anon, authenticated;

-- سحب فائزٍ واحد من مجموعة: T = المعلّمون والموظفون، P = أولياء الأمور.
create or replace function public.final_draw(p_pin text, p_group text, p_only_right boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare m public.final_match; w public.final_predictions;
begin
  if not public._final_pin_ok(p_pin) then perform pg_sleep(1); return jsonb_build_object('error','pin'); end if;
  select * into m from public.final_match where id = 1;
  select * into w from public.final_predictions
   where drawn_at is null
     and (case when p_group = 'P' then role = 'ولي أمر' else role <> 'ولي أمر' end)
     and (not p_only_right or (home = m.result_home and away = m.result_away))
   order by random() limit 1 for update skip locked;
  if w.id is null then return jsonb_build_object('error','empty'); end if;
  update public.final_predictions set drawn_at = now(), drawn_group = p_group where id = w.id;
  return jsonb_build_object('name', w.name, 'phone', w.phone, 'home', w.home, 'away', w.away, 'student', w.student,
    'names', (select jsonb_agg(name) from (select name from public.final_predictions
       where (case when p_group = 'P' then role = 'ولي أمر' else role <> 'ولي أمر' end) order by random() limit 30) z));
end $$;
grant execute on function public.final_draw(text,text,boolean) to anon, authenticated;

-- إلغاء سحبٍ (إن تعذّر التواصل مع الفائز مثلاً) — يُعيده إلى السحب.
create or replace function public.final_undraw(p_pin text, p_phone text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not public._final_pin_ok(p_pin) then perform pg_sleep(1); return jsonb_build_object('error','pin'); end if;
  update public.final_predictions set drawn_at = null, drawn_group = null where phone = p_phone;
  return jsonb_build_object('ok', true);
end $$;
grant execute on function public.final_undraw(text,text) to anon, authenticated;
