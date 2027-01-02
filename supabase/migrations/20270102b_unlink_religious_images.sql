-- سبع صور ملخّص دينية فيها رسمٌ لا يجوز أو آية مكتوبة خطأ: يُزال رابطها من الدروس ومن المشاركات
-- قبل حذف ملفاتها (٢ يناير ٢٠٢٧، بأمر الأستاذ عيسى). يبقى الدرس وتحضيره كما هما، ويظهر فيه زرّ توليد ملخّصٍ جديد.
-- updated_at يتغيّر فيدمج الجهاز المفتوح نسخته مع الجديدة بدل أن يكتب فوقها.
begin;
update public.cycle1_profiles p
   set data = jsonb_set(p.data, '{plan_state}', (
         select jsonb_object_agg(e.key, case when e.value ->> 'info_url' ~ '/(L1ty92df-mt3fy0ck|Lshetcl-mt3etcn8|L24213l-mt3g6ncz|Lqlhul3-mt3fzptn|L1tingx4-mxavci7c|Lhg7uj7-mt3fqk4v|L1k969n6-mt3fl49q)\.jpg' then e.value - 'info_url' - 'info_at' else e.value end)
           from jsonb_each(p.data -> 'plan_state') e)),
       updated_at = now()
 where jsonb_typeof(p.data -> 'plan_state') = 'object'
   and exists (select 1 from jsonb_each(p.data -> 'plan_state') e where e.value ->> 'info_url' ~ '/(L1ty92df-mt3fy0ck|Lshetcl-mt3etcn8|L24213l-mt3g6ncz|Lqlhul3-mt3fzptn|L1tingx4-mxavci7c|Lhg7uj7-mt3fqk4v|L1k969n6-mt3fl49q)\.jpg');
delete from public.c1_shared_assets where kind = 'info' and image_url ~ '/(L1ty92df-mt3fy0ck|Lshetcl-mt3etcn8|L24213l-mt3g6ncz|Lqlhul3-mt3fzptn|L1tingx4-mxavci7c|Lhg7uj7-mt3fqk4v|L1k969n6-mt3fl49q)\.jpg';
commit;
