// فحصٌ آليّ قبل النشر: يفتح نسخة التجربة (demo.html المولّدة من cycle1.html)
// في متصفّح حقيقي على مقاس الهاتف والآيباد والحاسوب، ويتنقّل بين الصفحات،
// ويوقف النشر إن وجد:
//   ١) خطأ JavaScript في الصفحة
//   ٢) علامات تعارضٍ في أي ملف HTML (حادثة ٣ ديسمبر)
//   ٣) تمرّراً أفقياً (عنصرٌ أعرض من الشاشة)
//   ٤) رسماً SVG ضخماً بلا حجم (حادثة السهم الضخم على الآيباد)
//   ٥) صفحةً فارغة لم يُرسم فيها شيء
// التشغيل: node tools/build-demo.mjs && node tools/smoke.cjs
// يحتاج playwright وChromium (في GitHub Actions يُثبَّتان في الخطوة السابقة).
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const PAGES = ['yawmi', 'plan', 'students', 'studio', 'fahim', 'ach', 'lib', 'reserve'];
const SIZES = [
  { name: 'هاتف', width: 390, height: 844, mobile: true },
  { name: 'آيباد', width: 820, height: 1180, mobile: true },
  { name: 'حاسوب', width: 1280, height: 900, mobile: false },
];
// أخطاء الشبكة الخارجية (خطوط، صور بعيدة) لا علاقة لها بسلامة الكود
const IGNORE = [/Failed to load resource/i, /net::ERR_/i, /favicon/i, /fonts\.g/i, /ResizeObserver loop/i];

const failures = [];
const fail = (where, msg) => failures.push(`[${where}] ${msg}`);

// ١) علامات التعارض — قبل فتح المتصفّح أصلاً
for (const f of fs.readdirSync(ROOT).filter(f => f.endsWith('.html'))) {
  const lines = fs.readFileSync(path.join(ROOT, f), 'utf8').split('\n');
  lines.forEach((l, i) => {
    if (/^(<{7}|>{7})( |$)/.test(l) || /^={7}$/.test(l)) fail(f, `علامة تعارض في السطر ${i + 1}`);
  });
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(req.url.split('?')[0]);
  const file = path.join(ROOT, p === '/' ? 'demo.html' : p);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

async function checkLayout(page, where, width) {
  const r = await page.evaluate((W) => {
    const out = [];
    const sw = document.documentElement.scrollWidth;
    if (sw > W + 2) {
      // أعرض عنصرٍ ظاهرٍ سبّب التمرّر، ليسهل إصلاحه
      let worst = null;
      for (const el of document.querySelectorAll('body *')) {
        const b = el.getBoundingClientRect();
        if (!b.width || getComputedStyle(el).visibility === 'hidden') continue;
        if (b.right > W + 2 || b.left < -2) { if (!worst || b.width > worst.w) worst = { w: Math.round(b.width), s: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '') }; }
      }
      out.push(`تمرّر أفقي: عرض الصفحة ${sw} والشاشة ${W}` + (worst ? ` — أعرض عنصر: ${worst.s} (${worst.w}px)` : ''));
    }
    for (const svg of document.querySelectorAll('svg')) {
      const b = svg.getBoundingClientRect();
      if (b.width > 300 && b.height > 300 && !svg.closest('[data-allow-big]')) {
        const vb = svg.getAttribute('viewBox') || '';
        const small = /^0 0 (16|20|24|32)( |$)/.test(vb);   // أيقونةٌ مرسومة لحجمٍ صغير وتمدّدت
        if (small) out.push(`أيقونة SVG ضخمة ${Math.round(b.width)}×${Math.round(b.height)} داخل ${(svg.parentElement && (svg.parentElement.id || svg.parentElement.className)) || '?'}`);
      }
    }
    const act = document.querySelector('.page.active');
    if (!act) out.push('لا صفحة نشطة');
    else if ((act.innerText || '').trim().length < 20) out.push(`الصفحة ${act.id} فارغة`);
    return out;
  }, width);
  r.forEach(m => fail(where, m));
}

(async () => {
  await new Promise(r => server.listen(0, r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  // الأحد ٨:٢٠ صباحاً: وقت حصة، فتُرسم بطاقة «الآن» والجدول
  const T = new Date('2026-12-06T08:20:00');
  const runs = SIZES.map(s => ({ ...s, q: '' })).concat([{ ...SIZES[0], name: 'هاتف + لوحة يومي', q: '?ywb=1', only: ['yawmi'] }]);
  for (const s of runs) {
    const ctx = await browser.newContext({ viewport: { width: s.width, height: s.height }, isMobile: s.mobile, hasTouch: s.mobile });
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', e => errs.push(e.message));
    page.on('console', m => { if (m.type() === 'error' && !IGNORE.some(x => x.test(m.text()))) errs.push(m.text()); });
    await page.clock.install({ time: T });
    await page.goto(base + '/demo.html' + s.q, { waitUntil: 'load' });
    await page.clock.runFor(4000);
    await page.waitForTimeout(800);
    const ok = await page.evaluate(() => typeof c1Go === 'function');
    if (!ok) { fail(s.name, 'المنصّة لم تُحمَّل (c1Go غير معرّفة)'); errs.forEach(e => fail(s.name, 'خطأ JS: ' + e)); await ctx.close(); continue; }
    for (const pg of (s.only || PAGES)) {
      const where = `${s.name} · ${pg}`;
      const before = errs.length;
      await page.evaluate(id => { document.querySelectorAll('.modal.open,.open[id$="-modal"]').forEach(m => m.classList.remove('open')); c1Go(id); scrollTo(0, 0); }, pg);
      await page.clock.runFor(1500);
      await page.waitForTimeout(400);
      errs.slice(before).forEach(e => fail(where, 'خطأ JS: ' + e));
      await checkLayout(page, where, s.width);
    }
    await ctx.close();
  }
  await browser.close();
  server.close();
  if (failures.length) {
    console.error(`✗ الفحص الآلي وجد ${failures.length} مشكلة — أوقف النشر:\n` + failures.map(f => '  • ' + f).join('\n'));
    process.exit(1);
  }
  console.log(`✓ الفحص الآلي سليم: ${runs.length} مقاسات × ${PAGES.length} صفحات، بلا أخطاء JS ولا تمرّر أفقي ولا علامات تعارض`);
})().catch(e => { console.error('✗ تعذّر تشغيل الفحص الآلي:', e); process.exit(1); });
