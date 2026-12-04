-- ٤ ديسمبر: حدّ استخدامٍ لكل ميزة ذكاء اصطناعي في كل باقة (طلب الأستاذ عيسى).
-- يحدّد المشرف من لوحة الإدارة عدد الرسائل والخرائط والإنفوجرافيك والألعاب… لكل باقة
-- طوال مدّة الاشتراك، ويرى تكلفة المعلّم المتوقّعة من متوسّط التكلفة الحقيقية لكل
-- استدعاء (ai_cost_log) بحسب النموذج. الحدّ النقدي الموحّد (budget_omr) يبقى سقف أمان.
-- الفرض في _shared/quota.ts (takeQuota مع opts.feature)؛ NULL = بلا حدّ.

create table if not exists public.plan_feature_limits(
  plan text not null check (plan in ('full','trainee')),
  feature text not null check (feature ~ '^[a-z_]{2,32}$'),
  max_calls int check (max_calls is null or max_calls between 0 and 100000),
  updated_at timestamptz not null default now(),
  primary key (plan, feature)
);
alter table public.plan_feature_limits enable row level security;
revoke all on public.plan_feature_limits from anon, authenticated;
-- دوالّ الحافة تقرأه بمفتاح الخدمة؛ لا سياسة لغيره.

-- عدّ الاستدعاءات لكل معلّم وميزة يقرأ هذا الفهرس بدل مسح السجلّ كله
create index if not exists ai_cost_log_user_fn_time_idx
  on public.ai_cost_log (user_id, function_name, created_at);

-- قراءة كل ما تحتاجه الأداة دفعةً واحدة (للمشرف وحده)
create or replace function public.admin_ai_limits()
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not public.is_app_admin() then raise exception 'forbidden'; end if;
  return jsonb_build_object(
    'limits', (select coalesce(jsonb_agg(jsonb_build_object('plan',plan,'feature',feature,'max',max_calls)),'[]'::jsonb)
               from plan_feature_limits),
    -- متوسّط التكلفة الحقيقية لكل استدعاء بحسب الدالّة والنوع والنموذج (آخر ٦٠ يوماً)
    'stats', (select coalesce(jsonb_agg(to_jsonb(s)),'[]'::jsonb) from (
               select function_name fn, kind, model, count(*) n, avg(cost_usd)::float8 avg_usd
                 from ai_cost_log
                where created_at > now() - interval '60 days' and user_id is not null and cost_usd is not null
                group by 1,2,3) s),
    -- الاستخدام الفعلي لكل معلّم منذ بدء اشتراكه: المتوسّط والأعلى لكل باقة (لمعايرة الحدود)
    'usage', (select coalesce(jsonb_agg(to_jsonb(u)),'[]'::jsonb) from (
               select coalesce(a.plan,'full') plan, l.function_name fn, l.kind,
                      count(distinct l.user_id) teachers, count(*) calls,
                      max(cnt) max_calls
                 from (select user_id, function_name, kind, count(*) over (partition by user_id, function_name, kind) cnt
                         from ai_cost_log where user_id is not null) l
                 join auth.users au on au.id = l.user_id
                 join allowed_emails a on lower(a.email) = lower(au.email)
                where a.expires_at is null or a.expires_at > now()
                group by 1,2,3) u),
    'teachers', (select jsonb_object_agg(p, n) from (
               select coalesce(plan,'full') p, count(*) n from allowed_emails
                where (expires_at is null or expires_at > now()) and cycle in ('cycle1','main') group by 1) t),
    'settings', (select jsonb_object_agg(key, value) from ai_settings
                  where key like 'model\_%' or key in ('usd_omr_rate','budget_omr','budget_omr_trainee',
                        'sub_full_price','sub_full_regular','sub_trainee_price','sub_days'))
  );
end $$;
revoke all on function public.admin_ai_limits() from public, anon;
grant execute on function public.admin_ai_limits() to authenticated;

-- حفظ الحدود: [{plan, feature, max}] — max فارغ = بلا حدّ
create or replace function public.admin_ai_limits_save(p jsonb)
returns void language plpgsql security definer set search_path to 'public' as $$
declare r jsonb;
begin
  if not public.is_app_admin() then raise exception 'forbidden'; end if;
  if jsonb_typeof(p) <> 'array' or jsonb_array_length(p) > 200 then raise exception 'invalid_input'; end if;
  for r in select * from jsonb_array_elements(p) loop
    insert into plan_feature_limits(plan, feature, max_calls, updated_at)
    values (r->>'plan', r->>'feature', nullif(r->>'max','')::int, now())
    on conflict (plan, feature) do update set max_calls = excluded.max_calls, updated_at = now();
  end loop;
end $$;
revoke all on function public.admin_ai_limits_save(jsonb) from public, anon;
grant execute on function public.admin_ai_limits_save(jsonb) to authenticated;
