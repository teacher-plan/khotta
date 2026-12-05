-- ٥ ديسمبر (فكرة الأستاذ عيسى): «مستودع أسئلة الدروس» من امتحانات الوزارة الرسمية ونماذج إجابتها
-- (مكتبة زاويتي home.moe.gov.om/ar/zawity). كل امتحانٍ يُفكَّك إلى مفردات، وكل مفردةٍ تُنسب إلى درسها
-- من «المخرج التعليمي» ورقم الصفحة في نموذج الإجابة الوزاري، فيستلهم منها مولّد الاختبار الصياغة.
-- للخادم وحده (مفتاح الخدمة) — لا سياسات RLS للعموم؛ واجهة المراجعة تمرّ بدوالّ إدارية لاحقاً.

create table if not exists public.exam_bank_sources (
  id bigint generated always as identity primary key,
  source text not null default 'zawity',
  ext_id text not null,                 -- رقم ملف الأسئلة في زاويتي (أو مفتاح المقطع في الملفات المجمّعة)
  key_ext_id text,                      -- رقم ملف نموذج الإجابة إن كان منفصلاً
  subject text not null,
  grade int not null,
  semester text not null,               -- «الفصل الأول» / «الفصل الثاني» بصيغة المنهج
  year text not null,                   -- 2023-2024
  governorate text,
  session text,                         -- الفترة الصباحية / المسائية / الدور الأول / الدور الثاني
  title text,
  pdf_url text,
  key_url text,
  total_marks int,
  status text not null default 'new',   -- new / done / error
  items int not null default 0,
  model text,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (source, ext_id)
);

create table if not exists public.exam_bank_items (
  id bigint generated always as identity primary key,
  source_id bigint not null references public.exam_bank_sources(id) on delete cascade,
  subject text not null,
  grade int not null,
  semester text not null,
  item_no text not null,
  stem text not null,
  parts jsonb,                          -- [{label, stem}]
  choices jsonb,
  figure text,                          -- وصف الشكل أو الجدول إن وُجد
  q_page int,                           -- صفحة السؤال في ملف الأسئلة (للرجوع إلى الأصل)
  answer text,
  guidance text,
  marks numeric,
  book_page int,                        -- «الصفحة» في نموذج الإجابة (صفحة كتاب الطالب)
  outcome text,                         -- «المخرج التعليمي» كما طُبع
  ao text,                              -- AO1 معرفة / AO2 تطبيق / AO3 استدلال
  level text,                           -- L / M / H
  type text,                            -- أنواع الوثيقة: mcq, short, fill, tf, match, order, table, explain, creative, long
  curriculum_id bigint,
  lesson_code text,                     -- ٧-١
  lesson text,
  unit text,
  match text,                           -- code+page / code / page / none
  status text not null default 'pending', -- pending / ok / rejected
  created_at timestamptz not null default now()
);

create index if not exists exam_bank_items_lesson_idx on public.exam_bank_items (subject, grade, semester, curriculum_id);
create index if not exists exam_bank_items_source_idx on public.exam_bank_items (source_id);

alter table public.exam_bank_sources enable row level security;
alter table public.exam_bank_items enable row level security;
revoke all on public.exam_bank_sources, public.exam_bank_items from anon, authenticated;
alter table public.exam_bank_items add column if not exists conf text;   -- high / low من مرحلة التصنيف

-- صورة كل مفردة مقصوصةً من ورقة الوزارة (مستطيل q_box بمقياس ٠–١٠٠٠ على صفحتها)، في دلوٍ خاص exam-bank/{source}/{id}.jpg
alter table public.exam_bank_items add column if not exists q_box jsonb, add column if not exists image_path text;
-- الملفات المجمّعة في زاويتي تحوي عدة امتحانات: pages = «صفحات الأسئلة|صفحات النموذج» تميّز كل امتحانٍ فيها، ومعها يُمنع التكرار
alter table public.exam_bank_sources add column if not exists pages text;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('exam-bank','exam-bank', false, 1048576, array['image/jpeg']) on conflict (id) do nothing;
