# رؤوس الأمان (HTTP security headers)

- **خُطّة الطالب** (`talib.khotati.com`، Cloudflare Pages من مجلد `talib/`): الرؤوس في `talib/_headers` وتُطبَّق تلقائياً مع النشر.
- **الموقع الرئيسي** (`khotati.com`، GitHub Pages خلف Cloudflare): GitHub Pages لا يسمح بتعيين رؤوس من المستودع، فتُضاف بقاعدة Cloudflare يدوياً. القيم المرجعية في `main-site.headers` (انسخها حرفياً).

## خطوات Cloudflare (مرة واحدة)
1. لوحة Cloudflare ← النطاق `khotati.com` ← **Rules** ← **Transform Rules** (أو Rules › Overview › Create rule) ← **Response Header Transform Rule**.
2. الاسم: `security-headers`. الشرط (Custom filter expression): `(http.host eq "khotati.com" or http.host eq "www.khotati.com")`.
3. أضف لكل سطر في `main-site.headers` عملية **Set static**: اسم الرأس قبل النقطتين والقيمة بعدها (ستة رؤوس).
4. Deploy، ثم تحقّق: `curl -sI https://khotati.com/cycle1.html` يجب أن تظهر الرؤوس الستة.
5. راقب الكونسول أسبوعين (رسائل `[Report Only]`)؛ لا تحوّل CSP إلى وضع المنع قبل مراجعة المخالفات.

## الاختبار المحلي
`python3 tools/security-headers/serve.py . tools/security-headers/main-site.headers 8801` (أو `talib talib/_headers 8802`) ثم افتح الصفحات بـ Playwright وراقب رسائل CSP في الكونسول.
