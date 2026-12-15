-- تعليمات الإدارة (١٥ ديسمبر): لا رقم هاتف. المعلّم: اسمه + كلمة تحفيز للطلاب. ولي الأمر: اسمه + اسم ابنه (وصفّه)
-- ليُعلَن «فاز ولي أمر الطالب فلان». منع التكرار بالاسم (ولاسم الابن لولي الأمر) بدل الهاتف.
alter table public.final_predictions alter column phone drop not null;
alter table public.final_predictions drop constraint if exists final_predictions_phone_check;
alter table public.final_predictions drop constraint if exists final_predictions_phone_key;
alter table public.final_predictions add column if not exists message text check (message is null or char_length(message) <= 200);
create unique index if not exists final_predictions_person_uq on public.final_predictions
  ((case when role = 'ولي أمر' then 'P' else 'T' end), lower(regexp_replace(btrim(name), '\s+', ' ', 'g')), lower(regexp_replace(btrim(coalesce(student, '')), '\s+', ' ', 'g')));

drop function if exists public.final_predict(text,text,text,text,int,int,text);
create or replace function public.final_predict(p_name text, p_role text, p_student text, p_message text, p_home int, p_away int, p_scorer text)
returns text language plpgsql security definer set search_path = public as $$
declare k timestamptz;
begin
  select kickoff into k from public.final_match where id = 1;
  if now() >= k then return 'closed'; end if;
  if p_role = 'ولي أمر' and char_length(btrim(coalesce(p_student, ''))) < 2 then return 'need_student'; end if;
  if p_role <> 'ولي أمر' and char_length(btrim(coalesce(p_message, ''))) < 2 then return 'need_message'; end if;
  insert into public.final_predictions (name, role, student, message, home, away, scorer)
  values (btrim(p_name), p_role,
          case when p_role = 'ولي أمر' then btrim(p_student) end,
          case when p_role <> 'ولي أمر' then btrim(p_message) end,
          p_home, p_away, nullif(btrim(coalesce(p_scorer, '')), ''));
  return 'ok';
exception when unique_violation then return 'duplicate';
          when check_violation then return 'invalid';
end $$;
revoke all on function public.final_predict(text,text,text,text,int,int,text) from public;
grant execute on function public.final_predict(text,text,text,text,int,int,text) to anon, authenticated;

-- السحب: يُعاد الاسم واسم الابن وكلمة التحفيز (لا هاتف).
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
    'winners', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'g', drawn_group, 'name', name, 'student', student, 'message', message, 'home', home, 'away', away) order by drawn_at)
       from public.final_predictions where drawn_at is not null), '[]'::jsonb));
end $$;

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
  return jsonb_build_object('id', w.id, 'name', w.name, 'student', w.student, 'message', w.message, 'home', w.home, 'away', w.away,
    'names', (select jsonb_agg(name) from (select name from public.final_predictions
       where (case when p_group = 'P' then role = 'ولي أمر' else role <> 'ولي أمر' end) order by random() limit 30) z));
end $$;

drop function if exists public.final_undraw(text,text);
create or replace function public.final_undraw(p_pin text, p_id bigint) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not public._final_pin_ok(p_pin) then perform pg_sleep(1); return jsonb_build_object('error','pin'); end if;
  update public.final_predictions set drawn_at = null, drawn_group = null where id = p_id;
  return jsonb_build_object('ok', true);
end $$;
grant execute on function public.final_undraw(text,bigint) to anon, authenticated;
