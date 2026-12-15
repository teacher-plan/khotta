-- آخر ظهور يشمل تجديد الجلسة (auth.sessions): المعلّم يبقى داخلاً بلا كلمة مرور، فآخر تسجيل دخول وحده قديم
CREATE OR REPLACE FUNCTION public.admin_teacher_cards()
 RETURNS TABLE(email text, user_id uuid, signed_up_at timestamp with time zone, last_sign_in_at timestamp with time zone, last_seen_at timestamp with time zone, used_usd numeric, budget_usd numeric, spend_7d_usd numeric, ai_calls integer, ai_calls_7d integer, active_days_30 integer, top_feature text, shared_count integer)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v_full numeric; v_tr numeric; v_rate numeric;
begin
  if not public.is_app_admin() then raise exception 'not_authorized'; end if;
  select coalesce((select value::numeric from ai_settings where key='budget_omr'),13) into v_full;
  select coalesce((select value::numeric from ai_settings where key='budget_omr_trainee'),6) into v_tr;
  select coalesce((select value::numeric from ai_settings where key='usd_omr_rate'),0.3845) into v_rate;
  return query
  with acc as (
    select ae.email, ae.added_at, ae.plan, u.id uid, u.created_at, u.last_sign_in_at
    from allowed_emails ae left join auth.users u on lower(u.email)=lower(ae.email)
    where ae.cycle in ('cycle1','main')
  ), cost as (
    select a.uid, coalesce(sum(l.cost_usd) filter (where l.created_at>=coalesce(a.added_at,'-infinity')),0) used,
      coalesce(sum(l.cost_usd) filter (where l.created_at>=now()-interval '7 days'),0) s7,
      (count(l.id) filter (where l.created_at>=coalesce(a.added_at,'-infinity')))::int n,
      (count(l.id) filter (where l.created_at>=now()-interval '7 days'))::int n7
    from acc a left join ai_cost_log l on l.user_id=a.uid and l.kind is distinct from 'ops'
    where a.uid is not null group by a.uid
  ), act as (
    select t.user_id uid, max(t."timestamp") last_ts,
      (count(distinct (t."timestamp" at time zone 'Asia/Muscat')::date) filter (where t."timestamp">=now()-interval '30 days'))::int d30
    from usage_tracking t where t.user_id in (select uid from acc) group by t.user_id
  ), feat as (
    select distinct on (t.user_id) t.user_id uid, t.feature_name
    from usage_tracking t where t.user_id in (select uid from acc) and t.feature_name is not null and t."timestamp">=now()-interval '30 days'
    group by t.user_id, t.feature_name order by t.user_id, count(*) desc
  ), ses as (
    select s.user_id uid, max(coalesce(s.refreshed_at at time zone 'UTC', s.updated_at)) last_ref
    from auth.sessions s where s.user_id in (select uid from acc) group by s.user_id
  ), sh as (
    select s.user_id uid, count(*)::int n from c1_shared_assets s where s.user_id in (select uid from acc) group by s.user_id
  )
  select a.email, a.uid, a.created_at, a.last_sign_in_at,
    greatest(act.last_ts, a.last_sign_in_at, ses.last_ref),
    coalesce(cost.used,0), round((case when a.plan='trainee' then v_tr else v_full end)/v_rate,4),
    coalesce(cost.s7,0), coalesce(cost.n,0), coalesce(cost.n7,0),
    coalesce(act.d30,0), feat.feature_name, coalesce(sh.n,0)
  from acc a left join cost on cost.uid=a.uid left join act on act.uid=a.uid
    left join feat on feat.uid=a.uid left join sh on sh.uid=a.uid left join ses on ses.uid=a.uid;
end $function$
;
revoke all on function public.admin_teacher_cards() from public, anon;
grant execute on function public.admin_teacher_cards() to authenticated;
