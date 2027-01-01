// جهازان في متصفّح حقيقي مع العامل والخزنة كما يعملان على Cloudflare، فوق SQLite محلي. لا اتصال خارجي.
// يلزم npm run build قبله. كل البيانات وهمية.
process.env.TZ = 'Asia/Muscat';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { createServer } from 'node:http';
import AxeBuilder from '@axe-core/playwright';
import { chromium } from 'playwright';
import { localVault } from '../cloudflare/local.mjs';
import { pack } from '../cloudflare/pack.mjs';
import { site } from '../cloudflare/site.mjs';

const shots = new URL('./shots/', import.meta.url).pathname;
mkdirSync(shots, { recursive: true });
const { files, headers } = pack(new URL('../dist/', import.meta.url).pathname);
const worker = site(files, headers);
const { env, db } = localVault();
const BASE = 'http://localhost:4190';
let down = false;
createServer(async (req, res) => {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  if (down && req.url.startsWith('/api/')) return void res.writeHead(503, { 'content-type': 'application/json' }).end('{}');
  const r = await worker.fetch(
    new Request(BASE + req.url, { method: req.method, headers: req.headers, ...(chunks.length && { body: Buffer.concat(chunks) }) }),
    env,
  );
  res.writeHead(r.status, Object.fromEntries(r.headers)).end(Buffer.from(await r.arrayBuffer()));
}).listen(4190);

const browser = await chromium.launch();
const CODE = 'قهوة 482';

async function device(width = 393, height = 852) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, locale: 'ar', timezoneId: 'Asia/Muscat' });
  context.setDefaultTimeout(8000);
  const page = await context.newPage();
  const problems = [];
  page.on('console', (m) => m.type() === 'error' && !/status of (401|409|429|503)|ERR_INTERNET_DISCONNECTED/.test(m.text()) && problems.push(m.text()));
  page.on('pageerror', (e) => problems.push(String(e)));
  const to = async (path) => {
    await page.goto(`${BASE}/#/${path}`);
    await page.getByRole('heading', { level: 1 }).waitFor();
  };
  const tap = (name) => page.getByRole('button', { name, exact: true }).click();
  const head = (name) => page.getByRole('heading', { level: 1, name, exact: true }).waitFor();
  const enter = async (code) => {
    await page.getByLabel('الرمز', { exact: true }).fill(code);
    await tap('ادخل');
  };
  const synced = () => page.getByText('كل شيء متزامن.').waitFor();
  const sync = async () => {
    await to('settings/account');
    const answered = page.waitForResponse((r) => r.url().includes('/api/rows'));
    await tap('زامن الآن');
    await answered;
    await synced();
  };
  const note = async () => {
    await to('checkin/evening');
    return page.getByLabel('ملاحظة لك').inputValue();
  };
  const checkin = async (text) => {
    await to('checkin/evening');
    await page.getByLabel('ملاحظة لك').fill(text);
    await tap('احفظ');
    await page.waitForURL(/#\/today$/);
  };
  const shot = (name) => page.screenshot({ path: `${shots}${name}.png` });
  const axe = async (name) => {
    const fits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    assert.ok(fits, `تمرّر أفقي في ${name}`);
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    assert.deepEqual(violations.map((v) => `${name}: ${v.id} ${v.nodes[0].html.slice(0, 160)}`), []);
  };
  return { page, context, problems, to, tap, head, enter, synced, sync, note, checkin, shot, axe };
}

let code = 0;
const step = (t) => console.log(`✓ ${t}`);
try {
  const phone = await device();
  await phone.page.goto(BASE);
  await phone.head('اختر رمزك');
  await phone.shot('gate-setup');
  await phone.axe('setup');
  const choose = async (a, b) => {
    await phone.page.getByLabel('الرمز', { exact: true }).fill(a);
    await phone.page.getByLabel('أعد كتابته').fill(b);
    await phone.tap('ابدأ');
  };
  await choose('123456', '123456');
  await phone.page.getByText('هذا الرمز سهل التخمين. اختر غيره.').waitFor();
  await choose(CODE, `${CODE}x`);
  await phone.page.getByText('الرمزان غير متطابقين.').waitFor();
  await choose(CODE, CODE);
  await phone.page.getByText('أحتاج مساعدة الآن').waitFor();
  await phone.page.getByText('متابعة المساء').waitFor();
  step('أول فتح يطلب اختيار رمز، ويرفض السهل وغير المتطابق');

  await phone.to('plan');
  await phone.page.getByLabel('لماذا بدأت؟').fill('سبب وهمي');
  await phone.tap('احفظ السبب');
  await phone.page.getByLabel('إذا', { exact: true }).fill('سهرت وحدي');
  await phone.page.getByLabel('فسوف', { exact: true }).fill('أقرأ صفحتين');
  await phone.tap('أضف إلى خطتي');
  await phone.page.getByText('إذا سهرت وحدي، فسوف أقرأ صفحتين', { exact: true }).waitFor();
  await phone.shot('plan');
  await phone.axe('plan');
  await phone.to('help');
  await phone.page.getByText('سبب وهمي').waitFor();
  await phone.shot('help-plan');
  await phone.axe('help');
  await phone.tap('أغلق');
  await phone.checkin('وهمي ١');
  await phone.to('money/entry/new');
  await phone.page.getByLabel('المبلغ بالريال').fill('٧٫٣٥٠');
  await phone.tap('احفظ');
  await phone.page.waitForURL(/#\/today$/); // يعود إلى حيث كان
  await phone.to('worship');
  await phone.page.getByRole('group', { name: 'الفجر' }).getByRole('button', { name: 'في جماعة' }).click();
  await phone.sync();
  step('«خطتي» تُحفظ وتظهر أول المساعدة');

  const tablet = await device(820, 1180);
  await tablet.page.goto(`${BASE}/#/week/log`);
  await tablet.head('أهلًا بك');
  await tablet.shot('gate-ipad');
  await tablet.axe('enter');
  assert.equal(await tablet.page.getByText('وهمي').count(), 0);
  await tablet.enter('غير صحيح');
  await tablet.page.getByText('الرمز غير صحيح.').waitFor();
  await tablet.enter('قهوة ٤٨٢');
  await tablet.page.getByText('متابعة المساء').waitFor();
  await tablet.sync();
  assert.equal(await tablet.note(), 'وهمي ١');
  await tablet.to('money');
  await tablet.page.getByText('7.350 ر.ع.').first().waitFor();
  await tablet.to('worship');
  await tablet.page.getByText('في جماعة: ١ من ١ سجّلتها.').waitFor();
  await tablet.to('plan');
  await tablet.page.getByText('إذا سهرت وحدي، فسوف أقرأ صفحتين', { exact: true }).waitFor();
  step('الجهاز الثاني لا يرى شيئًا قبل الرمز، وبعده تظهر البيانات');

  await phone.page.reload();
  await phone.head('أهلًا بك');
  await phone.shot('gate-locked');
  await phone.page.getByRole('link', { name: 'أحتاج مساعدة الآن' }).click();
  await phone.head('أنت هنا، وهذه خطوة');
  assert.equal(await phone.page.getByText('سبب وهمي').count(), 0, 'الخطة ظاهرة قبل الرمز');
  await phone.tap('أغلق');
  await phone.page.evaluate(() => navigator.serviceWorker.ready);
  await phone.context.setOffline(true);
  await phone.page.reload();
  await phone.head('أهلًا بك');
  await phone.enter('خطأ خطأ');
  await phone.page.getByText('الرمز غير صحيح.').waitFor();
  await phone.enter(CODE);
  assert.equal(await phone.note(), 'وهمي ١');
  // الشاشة تُطفأ ست دقائق والأذكار تعمل: التطبيق يُقفل والصوت يكمل
  await phone.to('worship/evening/listen');
  await phone.tap('شغّل');
  const remains = async () => (await phone.page.getByText(/^بقي/).innerText());
  await phone.page.getByRole('button', { name: 'أوقف', exact: true }).waitFor();
  const atLock = await remains();
  await phone.page.evaluate(() => {
    const hide = (on) => {
      Object.defineProperty(document, 'hidden', { value: on, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    };
    const real = Date.now;
    hide(true);
    Date.now = () => real() + 6 * 60_000;
    hide(false);
    Date.now = real;
  });
  await phone.head('أهلًا بك');
  await phone.page.waitForTimeout(1500);
  await phone.enter(CODE);
  await phone.page.getByRole('button', { name: 'أوقف', exact: true }).waitFor();
  assert.notEqual(await remains(), atLock, 'توقّف الصوت مع القفل');
  await phone.to('today');
  await phone.context.setOffline(false);
  step('كل فتح يطلب الرمز ولو دون إنترنت، والمساعدة متاحة قبله');

  down = true;
  await phone.checkin('وهمي من الهاتف');
  await phone.to('settings/account');
  await phone.page.getByText(/تعذّرت المزامنة/).waitFor({ timeout: 20_000 });
  down = false;
  await phone.sync();
  step('تعطّل الخادم يظهر بوضوح، والتسجيل يبقى ثم يصل');

  await tablet.context.setOffline(true);
  await tablet.checkin('وهمي من اللوحي');
  await tablet.context.setOffline(false);
  await tablet.to('settings/conflicts');
  await tablet.page.getByText('وهمي من الهاتف').waitFor();
  await tablet.tap('أبقِ نسخة هذا الجهاز');
  await tablet.page.getByText('لا شيء ينتظر اختيارك.').waitFor();
  await tablet.sync();
  await phone.sync();
  assert.equal(await phone.note(), 'وهمي من اللوحي');
  step('التعارض يعرض النسختين، والمختارة تصل إلى الجهازين');

  await phone.to('settings/account');
  await phone.shot('account');
  await phone.axe('account');
  await tablet.page.waitForTimeout(2500); // لا مزامنة مؤجّلة من الخطوة السابقة تُخفي العطل
  await phone.page.getByLabel('الرمز الجديد').fill('شاي 9173');
  await phone.tap('غيّر الرمز');
  await phone.page.getByText('تغيّر رمزك').waitFor();
  await tablet.to('settings/account');
  // السؤال الذي يلي رفض الجلسة يتعثّر مرة: يُعاد وحده ولا يعلق الجهاز
  let stumbled = false;
  await tablet.context.route('**/api/state', (r) => ((stumbled = true), r.fulfill({ status: 503, json: {} })), { times: 1 });
  await tablet.tap('زامن الآن');
  await tablet.head('أهلًا بك');
  assert.ok(stumbled);
  await tablet.enter(CODE);
  await tablet.page.getByText('الرمز غير صحيح.').waitFor();
  await tablet.enter('شاي ٩١٧٣');
  await tablet.sync();
  step('تغيير الرمز يُخرج الأجهزة الأخرى حتى تُدخل الجديد');

  await tablet.tap('اخرج من هذا الجهاز');
  await tablet.tap('نعم، اخرج');
  await tablet.head('أهلًا بك');
  const left = await tablet.page.evaluate(async () => {
    const d = await new Promise((ok) => (indexedDB.open('nafs').onsuccess = (e) => ok(e.target.result)));
    return Promise.all(['records', 'meta'].map((s) => new Promise((ok) => (d.transaction(s).objectStore(s).count().onsuccess = (e) => ok(e.target.result)))));
  });
  assert.deepEqual(left, [0, 0]);
  await tablet.enter('شاي 9173');
  await tablet.sync();
  assert.equal(await tablet.note(), 'وهمي من اللوحي');
  step('الخروج يمسح الجهاز وحده، والدخول يعيد البيانات');

  const stored = JSON.stringify(['rows', 'meta', 'sessions'].map((t) => db.prepare(`select * from ${t}`).all()));
  for (const s of ['وهمي', 'سهرت', 'checkins', 'شاي', 'قهوة']) assert.ok(!stored.includes(s), `الخادم يرى: ${s}`);
  step('الخادم لا يحمل إلا مشفّرًا');

  down = true;
  await phone.to('settings');
  await phone.tap('احذف كل بياناتي');
  await phone.tap('نعم، احذف');
  await phone.page.getByText(/لم يُحذف شيء/).waitFor({ timeout: 20_000 });
  assert.equal(await phone.note(), 'وهمي من اللوحي');
  down = false;
  await phone.to('settings');
  await phone.tap('احذف كل بياناتي');
  await phone.tap('نعم، احذف');
  await phone.head('اختر رمزك');
  assert.deepEqual(db.prepare('select * from rows').all(), []);
  await tablet.to('settings/account');
  await tablet.tap('زامن الآن');
  await tablet.head('حُذفت البيانات المشتركة');
  await tablet.shot('gate-gone');
  await tablet.axe('gone');
  await tablet.tap('أبقِ نسختي');
  await tablet.tap('نعم، أبقها');
  await tablet.head('اختر رمزك');
  await tablet.page.getByLabel('الرمز', { exact: true }).fill('حليب 5521');
  await tablet.page.getByLabel('أعد كتابته').fill('حليب 5521');
  await tablet.tap('ابدأ');
  await tablet.sync();
  await phone.page.reload();
  await phone.head('أهلًا بك');
  await phone.enter('حليب 5521');
  await phone.sync();
  assert.equal(await phone.note(), 'وهمي من اللوحي');
  step('حذف الكل يمتنع إن تعذّر الخادم، والجهاز الآخر يُسأل ولا يُمسح تلقائيًا');

  const small = await device(320, 568);
  await small.page.goto(BASE);
  await small.head('أهلًا بك');
  await small.axe('SE');
  await small.shot('gate-SE');
  for (let i = 0; i < 5; i++) {
    await small.enter(`خطأ رقم ${i}`);
    await small.page.getByRole('alert').waitFor();
    await small.page.getByRole('button', { name: 'ادخل' }).waitFor();
  }
  await small.page.getByText(/محاولات كثيرة/).waitFor();
  step('المحاولات الكثيرة تُبطَّأ');

  for (const d of [phone, tablet, small]) assert.deepEqual(d.problems, []);
  step('لا أخطاء ولا مخالفات لسياسة المحتوى');
} catch (e) {
  code = 1;
  console.error('✗', String(e.stack ?? e).slice(0, 1500));
}
await browser.close();
process.exit(code);
