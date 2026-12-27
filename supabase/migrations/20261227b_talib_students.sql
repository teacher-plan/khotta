-- تسجيل طلاب خُطّة الطالب: الاسم الأول والصف (٢٧ ديسمبر — طلب الأستاذ عيسى)، وعدّاد الضغط على «الألعاب قريباً».
-- الطلاب أطفال، فالبيانات في حدّها الأدنى: اسمٌ وصفٌّ يكتبهما الطالب باختياره، ورمز تسجيل منفصل عن رمز الزيارات (page_views)
-- فلا يُربط الاسم بما يفتحه. لا يقرأ الجدولَ أحد مباشرة: الكتابة بدالة، والقراءة للمشرف بدالة. الهجرة متعادلة.
create table if not exists public.talib_students (
  id bigint generated always as identity primary key,
  ref text not null unique check (ref ~ '^[a-z0-9]{16,40}$'),
  name text not null check (char_length(name) between 2 and 20),
  grade smallint not null check (grade between 1 and 12),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists talib_students_created on public.talib_students (created_at desc);
create index if not exists talib_students_updated on public.talib_students (updated_at);
alter table public.talib_students enable row level security;
revoke all on public.talib_students from public, anon, authenticated;

-- الاسم الفارغ = الطالب مسح اسمه، فيُحذف صفّه. يعيد true عند القبول.
create or replace function public.talib_register(p_ref text, p_name text default null, p_grade int default null)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare nm text := btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'));
begin
  if p_ref is null or p_ref !~ '^[a-z0-9]{16,40}$' then return false; end if;
  if nm = '' then delete from public.talib_students where ref = p_ref; return true; end if;
  -- حروف عربية (مع التشكيل) أو لاتينية ومسافات فقط: لا أرقام ولا روابط ولا رموز
  if char_length(nm) not between 2 and 20 or nm !~ '^[ء-غف-ٕٱپچژڤکگیa-zA-ZÀ-ÿ ]+$'
     or p_grade is null or p_grade not between 1 and 12 then return false; end if;
  update public.talib_students set name = nm, grade = p_grade, updated_at = now() where ref = p_ref;
  if found then return true; end if;
  -- سقفان يمنعان ملء الجدول بأسماء مصطنعة
  if (select count(*) from public.talib_students where created_at > now() - interval '1 minute') >= 200
     or (select count(*) from public.talib_students) >= 100000 then return false; end if;
  insert into public.talib_students (ref, name, grade) values (p_ref, nm, p_grade)
    on conflict (ref) do update set name = excluded.name, grade = excluded.grade, updated_at = now();
  if random() < 0.02 then delete from public.talib_students where updated_at < now() - interval '1 year'; end if;
  return true;
end $$;
revoke all on function public.talib_register(text, text, int) from public;
grant execute on function public.talib_register(text, text, int) to anon, authenticated;

create or replace function public.admin_talib_students(p_days int default 30, p_grade int default null, p_q text default null, p_limit int default 20)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  n int := least(greatest(coalesce(p_days, 30), 1), 365);
  t0 timestamptz := (((now() at time zone 'Asia/Muscat')::date - (n - 1))::timestamp) at time zone 'Asia/Muscat';
  q text := nullif(btrim(coalesce(p_q, '')), '');
begin
  if public.is_app_admin() is not true then raise exception 'not allowed' using errcode = '42501'; end if;
  return jsonb_build_object(
    'all', (select count(*) from public.talib_students),
    'fresh', (select count(*) from public.talib_students where created_at >= t0),
    'grades', (select coalesce(jsonb_agg(jsonb_build_object('g', grade, 'n', c) order by grade), '[]') from (select grade, count(*) c from public.talib_students group by grade) x),
    'total', (select count(*) from public.talib_students s where (p_grade is null or s.grade = p_grade) and (q is null or strpos(lower(s.name), lower(q)) > 0)),
    'rows', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'name', name, 'grade', grade, 'at', created_at) order by created_at desc, id desc), '[]')
      from (select * from public.talib_students s where (p_grade is null or s.grade = p_grade) and (q is null or strpos(lower(s.name), lower(q)) > 0)
            order by created_at desc, id desc limit least(greatest(coalesce(p_limit, 20), 1), 500)) x),
    'games', (select jsonb_build_object('n', count(*), 'u', count(distinct ref)) from public.page_views where page = 'talib-go:games' and created_at >= t0));
end $$;
revoke all on function public.admin_talib_students(int, int, text, int) from public, anon;
grant execute on function public.admin_talib_students(int, int, text, int) to authenticated;

create or replace function public.admin_talib_student_delete(p_id bigint)
returns void language plpgsql volatile security definer set search_path = '' as $$
begin
  if public.is_app_admin() is not true then raise exception 'not allowed' using errcode = '42501'; end if;
  delete from public.talib_students where id = p_id;
end $$;
revoke all on function public.admin_talib_student_delete(bigint) from public, anon;
grant execute on function public.admin_talib_student_delete(bigint) to authenticated;
