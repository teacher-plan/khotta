// talib.khotati.com ← يعرض صفحات khotati.com/talib/ تحت النطاق الفرعي (خُطّة الطالب)
// noindex مؤقت: لا تُفهرس محركات البحث المنصّة قبل اعتماد الأستاذ عيسى لها
// رؤوس الأمان: المرجع talib/_headers في المستودع (٢ يناير ٢٠٢٧)
const SEC = {
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  "X-Frame-Options": "DENY",
  "Content-Security-Policy-Report-Only": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https://files.khotati.com https://mkdsnnfkkdwdkywnwnjh.supabase.co; media-src 'self' data: blob: https://files.khotati.com https://mkdsnnfkkdwdkywnwnjh.supabase.co; connect-src 'self' https://mkdsnnfkkdwdkywnwnjh.supabase.co https://files.khotati.com; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
};
export default {
  async fetch(req) {
    const u = new URL(req.url);
    if (u.pathname === "/talib" || u.pathname.startsWith("/talib/")) {   // روابط قديمة بالمسار الكامل
      return Response.redirect(`https://${u.host}${u.pathname.slice(6) || "/"}${u.search}`, 301);
    }
    const target = `https://khotati.com/talib${u.pathname}${u.search}`;
    const r = await fetch(target, { method: req.method, headers: req.headers, redirect: "manual", cf: { cacheTtl: 300 } });
    const h = new Headers(r.headers);
    const loc = h.get("location");
    if (loc) h.set("location", loc.replace(/^https:\/\/khotati\.com\/talib/, `https://${u.host}`).replace(/^\/talib/, ""));
    h.set("X-Robots-Tag", "noindex, nofollow");
    for (const k in SEC) h.set(k, SEC[k]);
    if (u.pathname === "/sw.js" || u.pathname === "/manifest.json") h.set("Cache-Control", "no-cache");
    return new Response(r.body, { status: r.status, headers: h });
  },
};
