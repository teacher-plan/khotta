-- قرار الأستاذ عيسى (١٦ ديسمبر): لم يتوقّع أحدٌ النتيجة الدقيقة (١–٤)، فالتوقّع «الصحيح» صار توقّع الفائز الصحيح
-- (فوز الحواري). وإن لم يُصِب أحدٌ في مجموعةٍ الفائزَ (المعلّمون) فالسحب فيها من كل مشاركيها.
create or replace function public._final_right(h int, a int, rh int, ra int) returns boolean language sql immutable as $$
  select rh is not null and sign(h - a) = sign(rh - ra) $$;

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
         count(*) filter (where public._final_right(home, away, m.result_home, m.result_away)) r,
         count(*) filter (where public._final_right(home, away, m.result_home, m.result_away) and drawn_at is null) lr,
         count(*) filter (where drawn_at is null) la
       from public.final_predictions group by 1) s),
    'winners', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'g', drawn_group, 'name', name, 'student', student, 'message', message, 'home', home, 'away', away) order by drawn_at)
       from public.final_predictions where drawn_at is not null), '[]'::jsonb));
end $$;

create or replace function public.final_draw(p_pin text, p_group text, p_only_right boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare m public.final_match; w public.final_predictions; any_right boolean;
begin
  if not public._final_pin_ok(p_pin) then perform pg_sleep(1); return jsonb_build_object('error','pin'); end if;
  select * into m from public.final_match where id = 1;
  -- إن لم يُصِب أحدٌ في المجموعة الفائزَ أصلاً، فالسحب من الجميع
  select exists(select 1 from public.final_predictions
     where (case when p_group = 'P' then role = 'ولي أمر' else role <> 'ولي أمر' end)
       and public._final_right(home, away, m.result_home, m.result_away)) into any_right;
  select * into w from public.final_predictions
   where drawn_at is null
     and (case when p_group = 'P' then role = 'ولي أمر' else role <> 'ولي أمر' end)
     and (not p_only_right or not any_right or public._final_right(home, away, m.result_home, m.result_away))
   order by random() limit 1 for update skip locked;
  if w.id is null then return jsonb_build_object('error','empty'); end if;
  update public.final_predictions set drawn_at = now(), drawn_group = p_group where id = w.id;
  return jsonb_build_object('id', w.id, 'name', w.name, 'student', w.student, 'message', w.message, 'home', w.home, 'away', w.away,
    'from_all', p_only_right and not any_right,
    'names', (select jsonb_agg(name) from (select name from public.final_predictions
       where (case when p_group = 'P' then role = 'ولي أمر' else role <> 'ولي أمر' end) order by random() limit 30) z));
end $$;
