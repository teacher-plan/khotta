// الإشعارات والتنقّل والفتح بالوجه، في متصفّح حقيقي مع العامل والخزنة فوق SQLite محلي.
// موقع المواقيت وخدمة الإشعارات وهميّان هنا، فلا اتصال خارجي. يلزم npm run build قبله.
process.env.TZ = 'Asia/Muscat';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import AxeBuilder from '@axe-core/playwright';
import { chromium } from 'playwright';
import { localVault } from '../cloudflare/local.mjs';
import { pack } from '../cloudflare/pack.mjs';
import { toB64 } from '../cloudflare/push.mjs';
import { site } from '../cloudflare/site.mjs';

const shots = new URL('./shots/', import.meta.url).pathname;
const { files, headers } = pack(new URL('../dist/', import.meta.url).pathname);
const worker = site(files, headers);
const sent = [];
const { env, db, clock } = localVault(async (url, init) => {
  if (url.startsWith('https://web.push.apple.com/')) return sent.push(init), new Response('', { status: 201 });
  const q = new URLSearchParams(String(init.body));
  const cells = ['05:28', '06:49', '12:15', '03:16', '05:36', '06:52'].map((c) => `<td>${c}</td>`).join('');
  return new Response(`<h2>مدينة مسقط</h2><table><tr><td>${q.get('day')}/${q.get('month')}/${q.get('year')}</td>${cells}</tr></table>`);
});
const BASE = 'http://localhost:4191';
createServer(async (req, res) => {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const r = await worker.fetch(new Request(BASE + req.url, { method: req.method, headers: req.headers, ...(chunks.length && { body: Buffer.concat(chunks) }) }), env);
  res.writeHead(r.status, Object.fromEntries(r.headers)).end(Buffer.from(await r.arrayBuffer()));
}).listen(4191);

// المتصفّح الكامل: النسخة المختصرة لا تعرض الإشعارات
const browser = await chromium.launch({ channel: 'chromium' });
const context = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'ar', timezoneId: 'Asia/Muscat', permissions: ['notifications'] });
context.setDefaultTimeout(8000);
// المتصفّح الآلي بلا خدمة إشعارات: اشتراك وهمي بمفاتيح صحيحة الشكل
const keys = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
const p256dh = [...new Uint8Array(await crypto.subtle.exportKey('raw', keys.publicKey))];
await context.addInitScript((pub) => {
  let now = null;
  PushManager.prototype.getSubscription = async () => now;
  PushManager.prototype.subscribe = async (o) => {
    if (!o.userVisibleOnly || new Uint8Array(o.applicationServerKey).length !== 65) throw new Error('bad');
    return (now = { endpoint: 'https://web.push.apple.com/dummy', getKey: (k) => (k === 'auth' ? new Uint8Array(16) : new Uint8Array(pub)).buffer, unsubscribe: async () => ((now = null), true) });
  };
}, p256dh);
const page = await context.newPage();
const problems = [];
page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
page.on('pageerror', (e) => problems.push(String(e)));
const head = (name) => page.getByRole('heading', { level: 1, name, exact: true }).waitFor();
const tap = (name, role = 'button') => page.getByRole(role, { name, exact: true }).click();
const tab = (name) => page.getByRole('navigation', { name: 'التنقّل الرئيسي' }).getByRole('link', { name }).click();
const shot = (name) => page.screenshot({ path: `${shots}${name}.png` });
const axe = async (name) => {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  assert.deepEqual(violations.map((v) => `${name}: ${v.id} ${v.nodes[0].html.slice(0, 160)}`), []);
};
const settled = () => page.waitForFunction(() => !document.getAnimations().some((a) => a.effect?.pseudoElement?.includes('view-transition')));
const scrolled = () => page.evaluate(() => document.querySelector('main').scrollTop);

let code = 0;
const step = (t) => console.log(`✓ ${t}`);
try {
  await page.goto(BASE);
  await page.getByLabel('الرمز', { exact: true }).fill('قهوة 482');
  await page.getByLabel('أعد كتابته').fill('قهوة 482');
  await tap('ابدأ');
  await page.getByText('متابعة المساء').waitFor();

  // ---- التنقّل
  await page.evaluate(() => document.querySelector('main').scrollTo(0, 260));
  await page.getByRole('link', { name: /^تماريني/ }).click();
  await head('تماريني');
  assert.equal(await page.evaluate(() => document.documentElement.dataset.nav), 'push');
  await page.getByRole('link', { name: /كل التمارين/ }).click();
  await head('كل التمارين');
  await settled();
  await page.evaluate(() => document.querySelector('main').scrollTo(0, 1500));
  await page.getByRole('link', { name: 'رجوع', exact: true }).waitFor();
  await shot('nav-scrolled');
  await page.locator('main li a').nth(14).click();
  await page.getByText('اسحب لتلفّه، واضغطه ليقف.').waitFor();
  const top = 1500;
  await tap('رجوع', 'link');
  await head('كل التمارين');
  assert.equal(await page.evaluate(() => document.documentElement.dataset.nav), 'pop');
  assert.ok(Math.abs((await scrolled()) - top) < 400 && (await scrolled()) > 800, `الموضع ${await scrolled()}`);
  await settled();
  await tap('رجوع', 'link');
  await head('تماريني');
  await settled();
  await tap('رجوع', 'link');
  await page.getByText('أحتاج مساعدة الآن').waitFor();
  assert.ok(Math.abs((await scrolled()) - 260) < 60, `اليوم ${await scrolled()}`);
  await settled();
  step('الرجوع يعيد كل صفحة إلى موضعها');

  // نموذج انتهى لا يعود إليه زرّ الرجوع
  await tab('أموالي');
  await page.getByRole('link', { name: 'أضف مصروفًا' }).click();
  await page.getByLabel('المبلغ بالريال').fill('2.500');
  await shot('entry-new');
  await tap('احفظ');
  await page.waitForURL(/#\/money$/);
  await page.getByText('حُفظ على هذا الجهاز').waitFor();
  await settled();
  await page.goBack();
  await page.waitForURL(/#\/today$|4191\/$/);
  await settled();
  // الضغط أثناء الحركة لا يضيع
  await page.getByRole('link', { name: /^تماريني/ }).evaluate((a) => a.click());
  await tab('المزيد');
  await head('المزيد');
  await settled();
  await shot('more');
  await tab('صلاتي');
  await head('صلاتي وأذكاري');
  await settled();
  await page.evaluate(() => document.querySelector('main').scrollTo(0, 200));
  await tab('صلاتي');
  await page.waitForFunction(() => document.querySelector('main').scrollTop === 0);
  step('بعد الحفظ يرجع إلى الصفحة، والشريط السفلي يتنقّل ويصعد إلى الأعلى');

  // ---- الإشعارات
  await page.getByRole('link', { name: /مواقيت الصلاة والتذكير بها/ }).click();
  await head('الإشعارات');
  await page.getByLabel('مدينتك').waitFor();
  await tap('فعّل الإشعارات');
  await page.getByText('اختر مدينتك أولًا').waitFor();
  await page.getByLabel('مدينتك').selectOption('مسقط');
  await page.getByText('٥:٢٨').waitFor();
  await page.getByText('مواقيت اليوم').waitFor();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await tap('فعّل الإشعارات');
  await page.getByText('مفعّلة على هذا الجهاز', { exact: true }).waitFor();
  assert.ok(clock.alarm > Date.now(), 'المنبّه مضبوط');
  await tap('أرسل إشعارًا تجريبيًا');
  await page.getByText('أُرسل، ويصلك خلال ثوانٍ').waitFor();
  assert.equal(sent.length, 1);
  assert.match(sent[0].headers.authorization, new RegExp(`k=${JSON.parse(db.prepare("select v from meta where k='vapid'").get().v).key}$`));
  for (let i = 0; i < 3; i++) await tap('أخّر العصر دقيقة');
  await page.getByText('بعد الموعد الرسمي بـ ٣ د').waitFor();
  await page.getByRole('switch', { name: /عند الأذان/ }).click();
  await axe('alerts');
  await shot('alerts-on');
  await page.getByText('مواقيت اليوم').scrollIntoViewIfNeeded();
  await shot('alerts-times');
  await page.waitForTimeout(400);
  await page.reload();
  await page.getByLabel('الرمز', { exact: true }).fill('قهوة 482');
  await tap('ادخل');
  await page.getByText('بعد الموعد الرسمي بـ ٣ د').waitFor();
  assert.equal(await page.getByRole('switch', { name: /عند الأذان/ }).getAttribute('aria-checked'), 'false');
  step('التفعيل والتجربة وفرق المسجد، والاختيارات محفوظة');

  await tab('صلاتي');
  await page.getByText('الصلاة القادمة').waitFor();
  await page.getByText('٣:١٩').waitFor();
  await tap('ورد القرآن', 'checkbox').catch(() => page.getByRole('checkbox', { name: /ورد القرآن/ }).click());
  await page.getByText('قرأت ما تيسّر').waitFor();
  await settled();
  await axe('worship');
  await shot('worship-times');
  await tab('اليوم');
  await settled();
  await axe('today');
  await shot('today-times');
  step('المواقيت في «صلاتي» و«اليوم»، وورد القرآن يُسجَّل');

  // ---- وصول إشعار وفتحه
  const cdp = await context.newCDPSession(page);
  const versions = [];
  cdp.on('ServiceWorker.workerRegistrationUpdated', (e) => versions.push(...e.registrations));
  await cdp.send('ServiceWorker.enable');
  await page.waitForTimeout(300);
  await cdp.send('ServiceWorker.deliverPushMessage', { origin: BASE, registrationId: versions[0].registrationId, data: JSON.stringify({ title: 'أذكار المساء', body: 'اختبار', tag: 'evening', url: 'worship/evening' }) });
  const shown = await page.evaluate(async () => {
    const r = await navigator.serviceWorker.ready;
    for (let i = 0; i < 40; i++) {
      const [n] = await r.getNotifications();
      if (n) return { title: n.title, body: n.body, url: n.data.url };
      await new Promise((f) => setTimeout(f, 50));
    }
  });
  assert.deepEqual(shown, { title: 'أذكار المساء', body: 'اختبار', url: 'worship/evening' });
  const [sw] = context.serviceWorkers();
  await sw.evaluate(async () => {
    const [n] = await self.registration.getNotifications();
    const [c] = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    // ضغطة المستخدم لا تُصطنع، فيُستدعى المعالج نفسه والتركيز بديل
    c.focus = async () => c;
    self.clients.matchAll = async () => [c];
    self.dispatchEvent(Object.assign(new ExtendableEvent('notificationclick'), { notification: n }));
  });
  await head('أذكار المساء');
  step('الإشعار يصل ويفتح صفحته');

  // ---- الوجه أو البصمة
  await cdp.send('WebAuthn.enable');
  const { authenticatorId } = await cdp.send('WebAuthn.addVirtualAuthenticator', { options: { protocol: 'ctap2', transport: 'internal', hasUserVerification: true, hasResidentKey: true, isUserVerified: true, automaticPresenceSimulation: true } });
  await page.goto(`${BASE}/#/settings/account`);
  await page.getByRole('switch', { name: /افتح بالوجه/ }).click();
  await page.waitForFunction(() => document.querySelector('main [role=switch]')?.getAttribute('aria-checked') === 'true');
  await tap('اقفل الآن');
  await head('أهلًا بك');
  await shot('gate-face');
  await axe('gate-face');
  await cdp.send('WebAuthn.setUserVerified', { authenticatorId, isUserVerified: false });
  await tap('افتح بالوجه أو البصمة');
  await page.getByText(/لم يكتمل التعرّف/).waitFor({ timeout: 70_000 });
  await cdp.send('WebAuthn.setUserVerified', { authenticatorId, isUserVerified: true });
  await tap('افتح بالوجه أو البصمة');
  await head('الرمز والمزامنة');
  await page.getByText('كل شيء متزامن.').waitFor();
  step('الفتح بالوجه أو البصمة، ومن لا يتعرّف عليه الجهاز لا يدخل');

  await page.goto(`${BASE}/#/settings/alerts`);
  await tap('أوقفها على هذا الجهاز');
  await page.getByText('غير مفعّلة على هذا الجهاز').waitFor();
  assert.equal(clock.alarm, null);
  step('الإيقاف يوقف المنبّه');
  assert.deepEqual(problems, []);
} catch (e) {
  code = 1;
  await shot('app-failed');
  console.error('✗', String(e.stack ?? e).slice(0, 1500), problems);
}
await browser.close();
process.exit(code);
