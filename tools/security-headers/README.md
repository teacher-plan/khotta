# رؤوس الأمان (HTTP security headers)

- **خُطّة الطالب** (`talib.khotati.com`): يخدمها Worker اسمه `talib-khotati` يعرض `khotati.com/talib/`، فلا يُقرأ `talib/_headers` تلقائياً. الرؤوس مضافة في الـWorker منذ ٢ يناير ٢٠٢٧، ونسخته هنا `talib-worker.js`؛ أي تغيير في `_headers` يُنقل إليه ويُرفع.
- **الموقع الرئيسي** (`khotati.com`، GitHub Pages خلف Cloudflare): GitHub Pages لا يسمح بتعيين رؤوس من المستودع، فتُضاف بقاعدة Cloudflare يدوياً. القيم المرجعية في `main-site.headers` (انسخها حرفياً).
  - **نُفّذ ٢ يناير ٢٠٢٧:** القاعدة `security-headers` مفعّلة، وسجلات A الأربعة لـ`khotati.com` صارت عبر الوكيل (proxied)، وSSL على Full. ومعها: Browser Cache TTL = Respect Existing Headers (حتى لا تبقى ملفات js القديمة ٤ ساعات)، وEmail Obfuscation متوقف (حتى لا يغيّر الصفحات).
  - **لا تستعمل Full (strict):** قد يتعذّر تجديد شهادة GitHub خلف الوكيل فيتوقف الموقع.
  - **التراجع عند عطل:** DNS ← سجلات A الأربعة ← حوّلها إلى DNS only (السحابة الرمادية).
  - Cloudflare Web Analytics يحقن `beacon.min.js` فيظهر مخالفةً في تقرير CSP؛ قرّر إضافته أو إيقافه قبل أي تحويل إلى وضع المنع.

## خطوات Cloudflare (مرة واحدة)
1. لوحة Cloudflare ← النطاق `khotati.com` ← **Rules** ← **Transform Rules** (أو Rules › Overview › Create rule) ← **Response Header Transform Rule**.
2. الاسم: `security-headers`. الشرط (Custom filter expression): `(http.host eq "khotati.com" or http.host eq "www.khotati.com")`.
3. أضف لكل سطر في `main-site.headers` عملية **Set static**: اسم الرأس قبل النقطتين والقيمة بعدها (ستة رؤوس).
4. Deploy، ثم تحقّق: `curl -sI https://khotati.com/cycle1.html` يجب أن تظهر الرؤوس الستة.
5. راقب الكونسول أسبوعين (رسائل `[Report Only]`)؛ لا تحوّل CSP إلى وضع المنع قبل مراجعة المخالفات.

## الاختبار المحلي
`python3 tools/security-headers/serve.py . tools/security-headers/main-site.headers 8801` (أو `talib talib/_headers 8802`) ثم افتح الصفحات بـ Playwright وراقب رسائل CSP في الكونسول.
