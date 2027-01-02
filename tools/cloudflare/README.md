# إضافات Cloudflare (٢ يناير ٢٠٢٧، وافق عليها الأستاذ عيسى)

## حماية التسجيل
`subscribe.html` ← Turnstile ← `khotati.com/_gate/pass` (`gate-worker.js`) ← تصريح موقّع لرقم الهاتف، ٥ دقائق ← دالة `subscribe` ← `submit_subscription`.

ترتيب النشر: Worker، ثم الصفحة والدالة معاً، ثم تجربة حيّة، ثم الهجرة `20270102_subscribe_gate.sql` التي تغلق الطريق المباشر. التراجع: إعادة الصلاحية لـ `anon` ثم الصفحة السابقة.

## النسخ الاحتياطي اليومي
`db-backup.yml` (٢:٢٣ صباحاً بتوقيت مسقط) يأخذ الأدوار والهيكل والبيانات، ويشفّرها بالمفتاح العام `backup-public.crt`، ويرفعها عبر `khotati.com/_backup/` (`backup-worker.js`) إلى المخزن الخاص `khotta-backups`. تبقى كل نسخة ٣٠ يوماً. عند الفشل رسالة تلغرام.

جدولا المنصّة القديمة `shared_preps` و`user_preps` مستثنيان من اليومية، وهما في النسخة الدائمة `archive/2027-01-02-full-with-legacy-preps.tar.gz.cms`. جُرّب الاسترجاع في ٢ يناير: ١٠٥ جداول، وأعداد الصفوف مطابقة كلها.

لا تشمل ملفات التخزين (الكتب والصور)، فهي في R2.

المفتاح الخاص عند الأستاذ عيسى وحده، وبدونه لا تُفتح أي نسخة. الاسترجاع: تُنزَّل النسخة من لوحة Cloudflare، ثم:

```bash
openssl cms -decrypt -binary -inform DER -in FILE.tar.gz.cms -inkey khotta-backup-private.pem | tar -xz
```

ثم تُحمَّل `roles.sql` و`schema.sql` و`data.sql` بالترتيب إلى مشروع Supabase جديد، لا فوق القاعدة الحيّة.
