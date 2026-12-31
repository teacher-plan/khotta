// يفتح ناتج البناء في متصفّح حقيقي. شغّل npm run build قبله.
// اللقطات تُحفظ في e2e/shots (خارج المستودع).
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { preview } from 'vite';

const shots = new URL('./shots/', import.meta.url).pathname;
mkdirSync(shots, { recursive: true });
const server = await preview({ preview: { port: 4179, strictPort: true }, logLevel: 'error' });
const url = 'http://localhost:4179/';
const browser = await chromium.launch();
const passed = [];
let failed = false;

async function open({ width = 393, height = 852, hour = 10, ...options } = {}) {
  const context = await browser.newContext({
    viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'ar', ...options,
  });
  const page = await context.newPage();
  const problems = [];
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && problems.push(m.text()));
  page.on('pageerror', (e) => problems.push(String(e)));
  page.on('request', (r) => new URL(r.url()).origin === new URL(url).origin || problems.push(`طلب خارجي: ${r.url()}`));
  await page.clock.install({ time: new Date(2030, 0, 5, hour, 0) });
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  return { context, page, problems };
}

async function check(name, run) {
  try {
    await run();
    passed.push(name);
    console.log(`✓ ${name}`);
  } catch (e) {
    failed = true;
    console.error(`✗ ${name}\n  ${e.message}`);
  }
}

const SIZES = [['SE1', 320, 568], ['SE3', 375, 667], ['15', 393, 852], ['ProMax', 440, 956], ['landscape', 852, 393]];
await Promise.all(SIZES.map(([name, width, height]) => check(`المقاس ${name} ${width}×${height}`, async () => {
  const { context, page, problems } = await open({ width, height });
  for (const route of ['today', 'settings']) {
    await page.goto(`${url}#/${route}`);
    if (route === 'settings') await page.getByText('كبير', { exact: true }).click();
    for (const pass of route === 'settings' ? ['large'] : ['normal']) {
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(over <= 0, `تمرّر أفقي ${over}px في ${route} ${pass}`);
      const small = await page.$$eval('button, a, label', (els) => els.filter((e) => e.getBoundingClientRect().height < 44).map((e) => e.textContent));
      assert.deepEqual(small, [], 'أزرار أصغر من ٤٤');
      await page.screenshot({ path: `${shots}${name}-${route}.png` });
    }
  }
  await page.goto(`${url}#/today`);
  await page.screenshot({ path: `${shots}${name}-today-large.png` });
  const button = page.getByRole('button', { name: 'خذ دقيقة تنفّس' });
  await button.scrollIntoViewIfNeeded();
  const b = await button.boundingBox();
  const nav = await page.getByRole('navigation').boundingBox();
  assert.ok(b.y + b.height <= nav.y, 'الزرّ تحت شريط التنقّل');
  assert.deepEqual(problems, []);
  await context.close();
})));

for (const [hour, scene, greeting] of [[5, 'dawn', 'صباح الخير'], [18, 'dusk', 'مساء الخير'], [22, 'night', 'ليلتك هادئة']])
  await check(`مشهد ${scene}`, async () => {
    const { context, page } = await open({ hour });
    assert.equal(await page.locator('html').getAttribute('data-scene'), scene);
    await page.getByRole('heading', { name: greeting }).waitFor();
    await page.screenshot({ path: `${shots}scene-${scene}.png` });
    await context.close();
  });

await check('الصفحة عربية من اليمين والخطوط المحلية محمّلة', async () => {
  const { context, page } = await open();
  assert.deepEqual(await page.evaluate(() => [document.documentElement.lang, getComputedStyle(document.body).direction]), ['ar', 'rtl']);
  const fonts = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replaceAll('"', '')));
  assert.ok(fonts.includes('IBM Plex Sans Arabic') && fonts.includes('Reem Kufi Variable'), fonts.join());
  await context.close();
});

await check('دقيقة التنفّس: تبدأ وتنتهي، ويمكن إيقافها', async () => {
  const { context, page } = await open();
  await page.getByRole('button', { name: 'خذ دقيقة تنفّس' }).click();
  const word = page.getByText('شهيق', { exact: true });
  await word.waitFor();
  assert.ok(
    await word.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === el;
    }),
    'الكلمة مختفية خلف القرص',
  );
  await page.clock.runFor(4500);
  await page.getByText('زفير', { exact: true }).waitFor();
  await page.clock.runFor(56000);
  await page.getByText('أحسنت').waitFor();
  await page.getByRole('button', { name: 'دقيقة أخرى' }).click();
  await page.getByRole('button', { name: 'أتوقف هنا' }).click();
  await page.getByRole('button', { name: 'خذ دقيقة تنفّس' }).waitFor();
  await context.close();
});

await check('التفضيلات تبقى بعد إعادة الفتح، ولا يُحفظ غيرها', async () => {
  const { context, page } = await open();
  await page.goto(`${url}#/settings`);
  await page.getByText('داكن').click();
  await page.getByText('كبير', { exact: true }).click();
  await page.reload();
  assert.deepEqual(await page.evaluate(() => [document.documentElement.dataset.scene, document.documentElement.dataset.text]), ['night', 'large']);
  assert.deepEqual(await page.evaluate(() => Object.keys(localStorage)), ['nafs.preferences.v1']);
  await page.screenshot({ path: `${shots}settings-dark-large.png` });
  await context.close();
});

await check('لوحة المفاتيح تصل إلى كل شيء', async () => {
  const { context, page } = await open();
  const seen = [];
  for (let i = 0; i < 3; i++) {
    await page.keyboard.press('Tab');
    seen.push(await page.evaluate(() => document.activeElement.textContent));
  }
  assert.deepEqual(seen, ['خذ دقيقة تنفّس', 'اليوم', 'الإعدادات']);
  await page.keyboard.press('Enter');
  await page.getByRole('heading', { name: 'الإعدادات' }).waitFor();
  await page.keyboard.press('Shift+Tab');
  await context.close();
});

await check('يفتح دون إنترنت بعد أول زيارة', async () => {
  const context = await browser.newContext({ viewport: { width: 393, height: 852 }, locale: 'ar' });
  const page = await context.newPage();
  await page.goto(url);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.close();
  const again = await context.newPage();
  await again.goto(`${url}#/settings`);
  await again.getByText('جاهز', { exact: true }).waitFor({ timeout: 5000 });
  assert.equal(await again.evaluate(() => fetch('/no-such-file?x').then(() => true, () => false)), false, 'الاتصال لم ينقطع فعلًا');
  await again.goto(`${url}#/today`);
  await again.getByRole('button', { name: 'خذ دقيقة تنفّس' }).click();
  await again.getByText('شهيق', { exact: true }).waitFor();
  await context.close();
});

await browser.close();
await new Promise((r) => server.httpServer.close(r));
console.log(`${passed.length} نجح${failed ? '، ويوجد ما فشل' : ''}`);
process.exit(failed ? 1 : 0);
