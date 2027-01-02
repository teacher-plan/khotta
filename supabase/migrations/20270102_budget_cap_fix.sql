-- ٢ يناير ٢٠٢٧: رصيد الذكاء يُحسب في القاعدة بدالةٍ واحدة يقرؤها الجميع.
-- كان takeQuota وbudget-alert-check يجلبان صفوف ai_cost_log ويجمعانها في الدالة، وواجهة
-- القاعدة تعيد ١٠٠٠ صفّ على الأكثر، فبعد ألف نداء يتجمّد المجموع ولا يعمل السقف.
-- ومعه: «توسعة الرصيد» من لوحة الإدارة لم تكن تدخل في السقف الفعلي، وتكلفة تجهيز الدرس
-- المشتركة (المستخلص ونسخه) كانت تُخصم من أول معلّم يفتح الدرس.

create or replace function public.ai_user_budget(p_user uuid)
returns table(used_usd numeric, budget_usd numeric, period_start date, trial boolean)
language plpgsql stable security definer set search_path to 'public' as $$
declare v_plan text; v_loyal boolean; v_omr numeric; v_rate numeric; v_extra numeric;
begin
  select ae.added_at::date, ae.plan, coalesce(ae.trial,false), coalesce(ae.loyalty and ae.loyalty_until > now(), false)
    into period_start, v_plan, trial, v_loyal
    from allowed_emails ae join auth.users u on lower(u.email) = lower(ae.email)
   where u.id = p_user limit 1;
  trial := coalesce(trial, false); v_loyal := coalesce(v_loyal, false);
  if period_start is null then
    select nullif(value,'')::date into period_start from ai_settings where key = 'budget_period_start';
    period_start := coalesce(period_start, '2026-01-01'::date);
  end if;
  select nullif(value,'')::numeric into v_omr from ai_settings
   where key = case when trial then 'budget_omr_trial' when v_loyal then 'budget_omr_loyalty'
                    when v_plan = 'trainee' then 'budget_omr_trainee' else 'budget_omr' end;
  v_omr := coalesce(nullif(v_omr,0), case when trial then 0.3 when v_loyal then 7 when v_plan = 'trainee' then 6 else 13 end);
  select nullif(value,'')::numeric into v_rate from ai_settings where key = 'usd_omr_rate';
  v_rate := coalesce(nullif(v_rate,0), 0.3845);
  select l.extra_budget_usd into v_extra from user_storage_limits l where l.user_id = p_user;
  budget_usd := round(v_omr / v_rate, 4) + coalesce(v_extra, 0);
  -- تجهيز الدرس يُبنى مرةً ويخدم كل المعلّمين، فيُسجَّل ولا يُخصم من رصيد أحد
  select coalesce(sum(c.cost_usd), 0) into used_usd from ai_cost_log c
   where c.user_id = p_user and c.created_at >= period_start::timestamptz
     and c.function_name <> all (array['book-extract','lesson-master','lesson-verify','lesson-exam','lesson-games','lesson-prep','lesson-summary']);
  return next;
end $$;
revoke all on function public.ai_user_budget(uuid) from public, anon, authenticated;
grant execute on function public.ai_user_budget(uuid) to service_role;

-- كل من بلغ نسبةً من رصيده (لتنبيه ٨٠٪). التجربة المجانية مستثناة: رصيدها صغير ولها نافذتها.
create or replace function public.ai_budgets_over(p_ratio numeric)
returns table(user_id uuid, email text, used_usd numeric, budget_usd numeric, period_start date)
language sql stable security definer set search_path to 'public' as $$
  select u.id, u.email::text, b.used_usd, b.budget_usd, b.period_start
    from allowed_emails ae join auth.users u on lower(u.email) = lower(ae.email)
   cross join lateral ai_user_budget(u.id) b
   where ae.cycle in ('cycle1','main') and not b.trial and b.budget_usd > 0
     and (ae.expires_at is null or ae.expires_at > now())
     and b.used_usd / b.budget_usd >= p_ratio
$$;
revoke all on function public.ai_budgets_over(numeric) from public, anon, authenticated;
grant execute on function public.ai_budgets_over(numeric) to service_role;

create or replace function public.get_my_ai_budget()
returns table(used_usd numeric, budget_usd numeric, pct numeric)
language plpgsql security definer set search_path to 'public' as $$
begin
  if auth.uid() is null then raise exception 'unauthenticated'; end if;
  return query select b.used_usd, b.budget_usd,
      case when b.budget_usd > 0 then least(100, round(b.used_usd / b.budget_usd * 100, 1)) else 0 end
    from public.ai_user_budget(auth.uid()) b;
end $$;
revoke all on function public.get_my_ai_budget() from public, anon;
grant execute on function public.get_my_ai_budget() to authenticated;

create or replace function public.admin_get_ai_budget_usage()
returns table(user_id uuid, used_usd numeric, budget_usd numeric, pct numeric)
language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.is_app_admin() then raise exception 'not_authorized'; end if;
  return query select u.id, b.used_usd, b.budget_usd,
      case when b.budget_usd > 0 then least(100, round(b.used_usd / b.budget_usd * 100, 1)) else 0 end
    from public.allowed_emails ae join auth.users u on lower(u.email) = lower(ae.email)
   cross join lateral public.ai_user_budget(u.id) b
   where ae.cycle in ('cycle1','main');
end $$;
revoke all on function public.admin_get_ai_budget_usage() from public, anon;
grant execute on function public.admin_get_ai_budget_usage() to authenticated;

-- التوسعة لفترة الاشتراك التي أُعطيت فيها وحدها: تجديد الاشتراك يبدأ رصيداً جديداً بلا توسعة قديمة
create or replace function public.reset_extra_budget()
returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  update user_storage_limits l set extra_budget_usd = 0
    from auth.users u where lower(u.email) = lower(new.email) and l.user_id = u.id and l.extra_budget_usd <> 0;
  return new;
end $$;
revoke all on function public.reset_extra_budget() from public, anon, authenticated;
drop trigger if exists allowed_emails_reset_extra_budget on public.allowed_emails;
create trigger allowed_emails_reset_extra_budget after update of added_at on public.allowed_emails
  for each row when (new.added_at is distinct from old.added_at) execute function public.reset_extra_budget();
update public.user_storage_limits l set extra_budget_usd = 0
  from auth.users u join public.allowed_emails ae on lower(ae.email) = lower(u.email)
 where l.user_id = u.id and l.extra_budget_usd <> 0 and l.updated_at < ae.added_at;
