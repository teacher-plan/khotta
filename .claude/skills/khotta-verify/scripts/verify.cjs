#!/usr/bin/env node
// فحص صفحة كما يراها الزائر، قبل أن يُقال «تمّ». كل فحصٍ هنا من خطأٍ وقع فعلاً (انظر SKILL.md).
//   node verify.cjs <الهدف> [--old <الهدف القديم>] [--expect <فرع:ملف>] [--shots <مجلد>] [--quick] [--json]
// الهدف: رابط https://… أو «فرع:ملف» (مثل origin/main:landing.html) أو ملف في نسخة العمل (landing.html)
const http = require('http'), path = require('path'), fs = require('fs'), crypto = require('crypto');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ROOT = execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: __dirname }).toString().trim();
const SITE = 'https://khotati.com';
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf('--' + k); return i < 0 ? null : args[i + 1]; };
const flag = (k) => args.includes('--' + k);
const target = args[0];
if (!target || target.startsWith('--')) { console.error('الاستعمال: verify.cjs <رابط | فرع:ملف | ملف> [--old …] [--expect …] [--shots …] [--quick] [--json]'); process.exit(2); }
const SIZES = flag('quick') ? [['هاتف', 390, 844]] : [['هاتف صغير', 360, 740], ['هاتف', 390, 844], ['آيباد', 820, 1180], ['حاسوب', 1280, 900]];
const res = { fail: [], look: [], ok: [], skip: [] };
const add = (k, m) => { if (!res[k].includes(m)) res[k].push(m); };
const sha = (b) => crypto.createHash('sha1').update(b).digest('hex');
const git = (...a) => execFileSync('git', a, { cwd: ROOT, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.ico': 'image/x-icon' };

// نسخة من أي فرع أو إصدار تُقدَّم من Git مباشرةً، بلا استخراج ملفات
async function open(t) {
  if (/^https?:/.test(t)) return { url: t, base: new URL(t).origin, close() {} };
  const m = t.match(/^([^:]+):(.+)$/), ref = m && m[1], file = m ? m[2] : t;
  const srv = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html';
    try {
      const abs = path.join(ROOT, p);
      if (!abs.startsWith(ROOT)) throw 0;
      const b = ref ? git('show', `${ref}:${p}`) : fs.readFileSync(abs);
      r.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(b);
    } catch { r.writeHead(404); r.end(); }
  });
  await new Promise((r) => srv.listen(0, r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  return { url: `${base}/${file}`, base, local: true, close: () => srv.close() };
}

const NOISE = [/Failed to load resource/i, /net::ERR_/i, /favicon/i, /ResizeObserver loop/i, /fonts\.g/i];
async function load(browser, o, [name, width, height], shots, tag) {
  const mobile = width < 1000;
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errs = [], bad = [], assets = {}, jobs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !NOISE.some((x) => x.test(m.text()))) errs.push(m.text().slice(0, 200)); });
  page.on('response', (r) => {
    const u = r.url(); if (!u.startsWith(o.base)) return;
    if (r.status() >= 400) bad.push(`${r.status()} ${u.slice(o.base.length)}`);
    else if (/\.(js|css|webp|png|jpe?g|svg)(\?|$)/.test(u)) jobs.push(r.body().then((b) => { assets[u.slice(o.base.length)] = sha(b); }).catch(() => {}));
  });
  let status = 0;
  try { const r = await page.goto(o.url, { waitUntil: 'load', timeout: 45000 }); status = r ? r.status() : 0; }
  catch (e) { await ctx.close(); return { status: 0, dead: String(e.message).split('\n')[0] }; }
  if (status >= 400) { await ctx.close(); return { status }; }
  // تمرير الصفحة كاملةً لتُحمَّل الصور والأقسام المؤجّلة
  await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight && y < 40000; y += innerHeight * 0.8) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 90)); } scrollTo(0, 0); });
  await page.waitForTimeout(1500);
  const d = await page.evaluate((W) => {
    const vis = (e) => { const b = e.getBoundingClientRect(), c = getComputedStyle(e); return b.width > 1 && b.height > 1 && c.visibility !== 'hidden' && c.display !== 'none'; };
    const nm = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
    const out = { over: 0, wide: '', imgs: [], secs: [], links: [], btn: null, logos: [] };
    out.over = document.documentElement.scrollWidth - W;
    if (out.over > 2) { let w = null; for (const e of document.querySelectorAll('body *')) { const b = e.getBoundingClientRect(); if (b.width && b.right > W + 2 && (!w || b.width > w.w)) w = { w: Math.round(b.width), s: nm(e) }; } out.wide = w ? `${w.s} (${w.w}px)` : ''; }
    for (const i of document.querySelectorAll('img')) {
      if (!vis(i)) continue;
      const s = (i.currentSrc || i.src).split('/').slice(-1)[0].slice(0, 60);
      if (i.complete && !i.naturalWidth) { out.imgs.push({ s, k: 'broken' }); continue; }
      const w = i.offsetWidth, h = i.offsetHeight; if (w < 60 || h < 40 || !i.naturalWidth) continue;
      const r = (w / h) / (i.naturalWidth / i.naturalHeight), f = getComputedStyle(i).objectFit;
      if (f === 'fill' && (r > 1.15 || r < 0.87)) out.imgs.push({ s, k: 'stretch', r: +r.toFixed(2) });
      // لقطات الشاشة تُقرأ، فقصّ نصفها عيب؛ الصور الزخرفية تُعرض للنظر
      else if (f === 'cover' && w > 180 && Math.min(r, 1 / r) < 0.65) out.imgs.push({ s, k: 'crop', r: +Math.min(r, 1 / r).toFixed(2) });
    }
    const hs = [...document.querySelectorAll('h1,h2,h3')].filter(vis);
    out.heads = hs.map((h) => h.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean);
    for (const e of document.querySelectorAll('section,main>div[id],footer,header')) {
      const h = e.querySelector('h1,h2,h3'), ht = h ? h.innerText.replace(/\s+/g, ' ').trim() : '';
      const im = [...e.querySelectorAll('img,canvas,video,svg image')].filter(vis).length;
      out.secs.push({ id: e.id || '', name: ht.slice(0, 50) || nm(e), txt: vis(e) ? (e.innerText || '').replace(/\s+/g, ' ').trim().length : 0, headTxt: ht.length, im, vis: vis(e), form: !!e.querySelector('input,button,textarea,a') });
    }
    out.links = [...new Set([...document.querySelectorAll('a[href]')].map((a) => a.href))];
    let best = 0;
    for (const b of document.querySelectorAll('a,button')) { if (!vis(b)) continue; const c = getComputedStyle(b), g = b.getBoundingClientRect(); const g1 = c.backgroundImage.match(/rgba?\(([^)]+)\)/), m = ((g1 ? g1[1] : c.backgroundColor).match(/[\d.]+/g) || []).map(Number); if (m.length < 3 || m[3] === 0) continue; const mx = Math.max(...m.slice(0, 3)), mn = Math.min(...m.slice(0, 3)); if (mx - mn < 40) continue; const a = Math.min(g.width * g.height, 40000); if (a > best) { best = a; out.btn = m.slice(0, 3); } }
    out.font = getComputedStyle(document.body).fontFamily.split(',')[0].replace(/["']/g, '');
    out.logos = [...document.querySelectorAll('link[rel*=icon],img')].map((e) => e.href || e.src || '').filter((s) => /icon|logo/i.test(s)).map((s) => s.split('/').pop().split('?')[0]);
    return out;
  }, width);
  if (shots) { fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, `${tag}-${width}.png`), fullPage: true }).catch(() => {}); }
  await Promise.all(jobs); await ctx.close();
  return { status, errs, bad, assets, ...d };
}
const hue = ([r, g, b]) => { const M = Math.max(r, g, b), m = Math.min(r, g, b), c = M - m; if (!c) return 0; const h = M === r ? ((g - b) / c) % 6 : M === g ? (b - r) / c + 2 : (r - g) / c + 4; return (h * 60 + 360) % 360; };

(async () => {
  const browser = await chromium.launch();
  const N = await open(target), O = opt('old') ? await open(opt('old')) : null, shots = opt('shots');
  try {
    // المقاسات بالتوازي: كلٌّ في سياقٍ مستقل
    const runs = await Promise.all(SIZES.map((s) => load(browser, N, s, shots, 'new')));
    const dead = runs.find((r) => !r.status || r.status >= 400);
    if (dead) { add('fail', `الرابط لا يفتح: ${target} (${dead.status || dead.dead})`); return; }
    add('ok', `الرابط يفتح على ${SIZES.length} مقاس`);
    runs.forEach((r, i) => {
      const w = SIZES[i][0];
      r.errs.forEach((e) => add('fail', `خطأ JavaScript (${w}): ${e}`));
      r.bad.forEach((e) => add('fail', `ملف مفقود: ${e}`));
      if (r.over > 2) add('fail', `تمرّر أفقي ${r.over}px (${w}): ${r.wide}`);
      for (const m of r.imgs) {
        if (m.k === 'broken') add('fail', `صورة لا تظهر (${w}): ${m.s}`);
        if (m.k === 'stretch') add('fail', `صورة ممطوطة (${w}): ${m.s}، نسبتها ${m.r} من الأصل`);
        if (m.k === 'crop') add('look', `صورة مقصوصة (${w}): ${m.s}، يظهر ${Math.round(m.r * 100)}٪ منها. افتح اللقطة: هل يُقرأ محتواها؟`);
      }
      for (const s of r.secs) if (s.vis && s.headTxt && !s.im && !s.form && s.txt - s.headTxt < 15) add('fail', `قسم فارغ تحت عنوانه (${w}): ${s.name}`);
    });
    const n = runs[0];
    for (const l of n.logos) if (/^khottah_icon/.test(l)) add('fail', `الأيقونة القديمة مستعملة: ${l} (الحديثة khottah1_icon)`);

    // الروابط: ما تفتحه الصفحة من موقعنا
    const local = (h) => (h.startsWith(SITE + '/') && N.local ? N.base + h.slice(SITE.length) : h);
    const mine = [...new Set(n.links.map((h) => local(h).split('#')[0]))].filter((h) => (h.startsWith(N.base) || /^https?:\/\/([a-z0-9-]+\.)?khotati\.com/.test(h)) && h !== N.url);
    await Promise.all(mine.map(async (h) => { let s = 0; try { s = (await fetch(h, { signal: AbortSignal.timeout(20000) })).status; } catch { /* لا يُحلّ */ } if (!s || s >= 400) add('fail', `رابط داخل الصفحة لا يفتح (${s || 'النطاق غير موجود'}): ${h.replace(N.base, '')}`); }));
    add('ok', `روابط موقعنا في الصفحة: ${mine.length}`);
    const ext = n.links.filter((h) => /^https?:/.test(h) && !mine.includes(h) && !h.startsWith(N.base) && !h.includes('khotati.com'));
    if (ext.length) add('skip', `روابط خارجية لم تُفتح (${ext.length}): ${ext.slice(0, 4).join('  ')}`);

    // الصفحة التالية في رحلة الزائر بالهوية نفسها
    const next = mine.filter((h) => h.startsWith(N.base) && /\.html(\?|$)/.test(h)).slice(0, 8);
    const nx = await Promise.all(next.map((h) => load(browser, { url: h, base: N.base }, ['هاتف', 390, 844], shots, 'next-' + path.basename(h.split('?')[0], '.html')).then((r) => [h, r])));
    for (const [h, r] of nx) {
      const p = h.replace(N.base, '');
      if (!r.status || r.status >= 400) continue;
      r.errs.forEach((e) => add('fail', `خطأ JavaScript في الصفحة التالية ${p}: ${e}`));
      if (n.btn && r.btn) { const dh = Math.abs(hue(n.btn) - hue(r.btn)), x = Math.min(dh, 360 - dh); if (x > 45 || r.font !== n.font) add('look', `الصفحة التالية ${p} شكلها مختلف: لون الزر الأبرز rgb(${r.btn}) وهنا rgb(${n.btn})، والخط ${r.font} وهنا ${n.font}. هل هي بالهوية القديمة؟`); }
    }
    if (next.length) add('ok', `الصفحات التالية فُتحت: ${next.map((h) => h.replace(N.base, '')).join(' ')}`);

    if (O) {
      const olds = await Promise.all(SIZES.map((s) => load(browser, O, s, shots, 'old'))), o = olds[0];
      if (!o.status || o.status >= 400) add('skip', 'المقارنة بالنسخة السابقة: لم تفتح النسخة السابقة');
      else {
        const nh = n.heads.join(' ¦ ');
        o.heads.filter((h) => !nh.includes(h)).forEach((h) => add('look', `عنوان كان في السابقة ولم يعد: «${h.slice(0, 70)}»`));
        for (const s of o.secs) { if (!s.vis || !(s.id || s.headTxt)) continue; const t = n.secs.find((x) => (s.id && x.id === s.id) || x.name === s.name); if (!t) continue; if (!t.vis) add('fail', `قسم اختفى: ${s.name}`); else if ((s.txt > 80 && t.txt < s.txt * 0.5) || (s.im > 1 && t.im < s.im * 0.5)) add('fail', `قسم فقد محتواه: ${s.name} (النص ${s.txt}→${t.txt}، الصور ${s.im}→${t.im})`); }
        // زائرٌ عاد وفي متصفّحه نسخةٌ محفوظة: رابط الملف نفسه بمحتوى مختلف = يأخذ القديم مع الصفحة الجديدة
        for (const [u, h] of Object.entries(Object.assign({}, ...runs.map((r) => r.assets)))) { const was = olds.map((x) => x.assets[u]).find(Boolean); if (was && was !== h) add(/\.(js|css)(\?|$)/.test(u) ? 'fail' : 'look', `الملف ${u} تغيّر ورابطه نفسه: الزائر العائد يبقى على القديم. أضف رقم إصدار ?v=`); }
        add('ok', 'قورنت بالنسخة السابقة: العناوين والأقسام والملفات المحفوظة');
      }
    } else add('skip', 'لم تُقارن بالنسخة السابقة (--old)');

    if (opt('expect')) {
      const strip = (s) => s.replace('<meta name="robots" content="noindex,nofollow">', '').trim();
      const live = strip(await (await fetch(N.url, { cache: 'no-store' })).text()), want = strip(git('show', opt('expect')).toString());
      live === want ? add('ok', `المنشور مطابق لـ ${opt('expect')}`) : add('fail', `المنشور يختلف عن ${opt('expect')}: لم يصل النشر بعد، أو نُشر فرع آخر`);
    } else if (!N.local) add('skip', 'لم يُتحقَّق أن المنشور هو نسختنا (--expect)');
  } finally {
    ['هاتف حقيقي', 'متصفّح إنستغرام', 'شبكة داخل عُمان', 'ما بعد تسجيل الدخول', 'جمال التصميم: يُحكم عليه بالنظر في اللقطات'].forEach((x) => add('skip', x));
    await browser.close(); N.close(); O && O.close();
  }
})().catch((e) => add('fail', 'تعذّر إكمال الفحص: ' + e.message)).finally(() => {
  if (flag('json')) console.log(JSON.stringify(res));
  else { const P = (t, a) => a.length && console.log(`\n${t}\n` + a.map((x) => '  • ' + x).join('\n')); console.log('الفحص: ' + target); P('✗ خطأ يمنع التسليم', res.fail); P('؟ يحتاج نظرك', res.look); P('✓ فُحص', res.ok); P('— لم يُفحص (لا يُحسب ناجحاً)', res.skip); }
  process.exit(res.fail.length ? 1 : 0);
});
