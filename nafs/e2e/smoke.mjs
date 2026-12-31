// يفتح ناتج البناء في متصفّح حقيقي. شغّل npm run build قبله.
// اللقطات تُحفظ في e2e/shots (خارج المستودع). كل البيانات وهمية.
process.env.TZ = 'Asia/Muscat';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { chromium } from 'playwright';
import { preview } from 'vite';

const shots = new URL('./shots/', import.meta.url).pathname;
mkdirSync(shots, { recursive: true });
const server = await preview({ preview: { port: 4179, strictPort: true }, logLevel: 'error' });
const url = 'http://localhost:4179/';
const browser = await chromium.launch();
const SECRET = 'نص-وهمي-سري';
let passed = 0;
let failed = 0;

async function open({ width = 393, height = 852, at = new Date(2030, 0, 18, 10), fixed = true, ...options } = {}) {
  const context = await browser.newContext({
    viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'ar', timezoneId: 'Asia/Muscat', ...options,
  });
  context.setDefaultTimeout(6000);
  const page = await context.newPage();
  const problems = [];
  const logs = [];
  page.on('console', (m) => {
    logs.push(m.text());
    if (['error', 'warning'].includes(m.type())) problems.push(m.text());
  });
  page.on('pageerror', (e) => problems.push(String(e)));
  page.on('request', (r) => ['blob:', 'data:'].some((s) => r.url().startsWith(s)) || new URL(r.url()).origin === new URL(url).origin || problems.push(`طلب خارجي: ${r.url()}`));
  if (fixed) await page.clock.install({ time: at });
  await page.goto(url);
  await page.getByRole('heading', { level: 1 }).waitFor();
  const to = async (path) => {
    await page.goto(`${url}#/${path}`);
    await page.getByRole('heading', { level: 1 }).waitFor();
  };
  const tap = (name, role = 'button') => page.getByRole(role, { name, exact: true }).click();
  const saved = () => page.getByText('حُفظ على هذا الجهاز').waitFor();
  /** يضغط زرّ حفظ يغادر الشاشة، وينتظر المغادرة. */
  const leaveBy = async (name) => {
    const from = page.url();
    await tap(name);
    await page.waitForFunction((u) => location.href !== u, from);
  };
  const shot = (name) => page.screenshot({ path: `${shots}${name}.png` });
  return { context, page, problems, logs, to, tap, saved, shot, leaveBy };
}

const jobs = [];
const check = (name, run) => jobs.push([name, run]);
const clean = (t) => assert.deepEqual(t.problems, []);

const ROUTES = ['today', 'checkin/morning', 'checkin/evening', 'moment', 'lapse', 'program', 'program/9', 'plan', 'worship', 'worship/morning', 'worship/evening', 'worship/duas', 'money', 'money/fixed', 'money/goals', 'money/month', 'week', 'week/activities', 'week/review', 'week/log', 'help', 'support', 'settings', 'settings/help', 'settings/reminders', 'settings/account', 'settings/conflicts'];

for (const [name, width, height, large] of [['SE1', 320, 568, true], ['SE3', 375, 667, false], ['15', 393, 852, false], ['ProMax', 440, 956, true], ['landscape', 852, 393, false]])
  check(`المقاس ${name} ${width}×${height}${large ? ' بالخط الكبير' : ''}: كل الشاشات`, async () => {
    const t = await open({ width, height });
    if (large) {
      await t.to('settings');
      await t.page.getByText('كبير', { exact: true }).click();
    }
    for (const route of ROUTES) {
      await t.to(route);
      const r = await t.page.evaluate(() => {
        const scroller = document.querySelector('main');
        return {
          over: Math.max(document.documentElement.scrollWidth - innerWidth, scroller.scrollWidth - scroller.clientWidth),
          small: [...document.querySelectorAll('button, a, label, summary')]
            .filter((e) => !e.closest('p') && !e.htmlFor && e.getBoundingClientRect().height > 0 && e.getBoundingClientRect().height < 43.5)
            .map((e) => e.textContent),
        };
      });
      assert.ok(r.over <= 0, `تمرّر أفقي ${r.over}px في ${route}`);
      assert.deepEqual(r.small, [], `أزرار أصغر من ٤٤ في ${route}`);
      await t.shot(`${name}-${route.replaceAll('/', '_')}`);
    }
    clean(t);
    await t.context.close();
  });

for (const [hour, scene] of [[5, 'dawn'], [10, 'day'], [18, 'dusk'], [22, 'night']])
  check(`إمكانية الوصول (axe) في مشهد ${scene}`, async () => {
    const t = await open({ at: new Date(2030, 0, 18, hour) });
    assert.equal(await t.page.locator('html').getAttribute('data-scene'), scene);
    await t.shot(`scene-${scene}`);
    for (const route of ROUTES) {
      await t.to(route);
      const { violations } = await new AxeBuilder({ page: t.page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      assert.deepEqual(violations.map((v) => `${route}: ${v.id} ${v.nodes.slice(0, 2).map((n) => n.html.slice(0, 140) + (n.any[0]?.message ?? ''))}`), []);
    }
    await t.context.close();
  });

check('الصفحة عربية من اليمين والخطوط المحلية محمّلة', async () => {
  const t = await open();
  assert.deepEqual(await t.page.evaluate(() => [document.documentElement.lang, getComputedStyle(document.body).direction]), ['ar', 'rtl']);
  await t.page.evaluate(() => document.fonts.ready);
  const fonts = await t.page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replaceAll('"', '')));
  assert.ok(fonts.includes('IBM Plex Sans Arabic') && fonts.includes('Reem Kufi Variable'), fonts.join());
  await t.context.close();
});

check('دقيقة التنفّس: تبدأ وتنتهي، ويمكن إيقافها', async () => {
  const t = await open();
  const disc = t.page.getByRole('button', { name: /دقيقة تنفّس|للتوقف/ }).first();
  await disc.click();
  const word = t.page.getByText('شهيق', { exact: true });
  await word.waitFor();
  assert.ok(await word.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === el;
  }), 'الكلمة مختفية خلف القرص');
  await t.page.clock.runFor(4500);
  await t.page.getByText('زفير', { exact: true }).waitFor();
  await t.page.clock.runFor(56000);
  await t.page.getByText('أحسنت', { exact: true }).waitFor();
  await disc.click();
  await t.page.getByText('شهيق', { exact: true }).waitFor();
  await disc.click();
  await t.page.getByText('نَفْس', { exact: true }).waitFor();
  await t.context.close();
});

check('الصلاة والأذكار والأدعية: تسجيل وإلغاء ويوم سابق وعدّ ودعاء خاص', async () => {
  const t = await open(); // جمعة
  await t.to('worship');
  const mark = (prayer, how) => t.page.getByRole('group', { name: prayer, exact: true }).getByRole('button', { name: how });
  await mark('الفجر', 'في جماعة').click();
  await mark('الجمعة', 'في جماعة').click();
  await mark('العصر', 'منفردًا').click();
  await t.page.getByText('في جماعة: ٢ من ٣ سجّلتها.').waitFor();
  await mark('العصر', 'منفردًا').click();
  await t.page.getByText('في جماعة: ٢ من ٢ سجّلتها.').waitFor();
  await t.tap('اليوم السابق', 'link');
  await mark('الظهر', 'قضاءً').click();
  await t.tap('اليوم التالي', 'link');
  await t.page.getByText('في جماعة: ٢ من ٣ سجّلتها.').waitFor();
  assert.equal(await t.page.getByRole('link', { name: 'اليوم التالي' }).count(), 0);
  await t.page.getByText('سبعة أيام').scrollIntoViewIfNeeded();
  await t.shot('worship-week');
  await t.to('today');
  await t.page.getByText('سجّلت ٢ من ٥ صلوات').waitFor();
  await t.to('worship/morning');
  await t.page.getByRole('button', { name: 'مرة واحدة' }).first().click();
  const three = t.page.getByRole('button', { name: '٠ من ٣', exact: true }).first();
  await three.click();
  await t.page.getByRole('button', { name: '١ من ٣' }).click();
  await t.page.getByRole('button', { name: '٢ من ٣' }).click();
  assert.equal(await t.page.getByRole('button', { name: 'قرأته' }).count(), 2);
  await t.shot('adhkar-count');
  await t.leaveBy('أتممت أذكار الصباح');
  await t.page.getByText('أتممتها اليوم').waitFor();
  await t.to('worship/duas');
  await t.page.getByLabel('اكتب دعاءك').fill(SECRET);
  await t.tap('احفظ الدعاء');
  await t.saved();
  await t.page.getByRole('button', { name: /المغفرة/ }).click();
  await t.page.getByText('سورة الأعراف: ٢٣').waitFor();
  await t.page.reload();
  await t.page.getByText(SECRET).first().waitFor();
  await t.tap(`احذف ${SECRET}`);
  await t.page.getByText(SECRET).first().waitFor({ state: 'detached' });
  await t.to('help');
  await t.tap('خذني إلى الأدوات مباشرة');
  await t.page.getByRole('button', { name: /تذكير/ }).click();
  await t.tap('أريد دعاءً للصبر');
  await t.page.getByRole('heading', { name: 'ادعُ الله' }).waitFor();
  await t.shot('help-dua');
  clean(t);
  await t.context.close();
});

check('أموالي: راتب والتزام ومصروف وتصحيح ودين وادخار وملخّص', async () => {
  const t = await open(); // ١٨ يناير
  const fill = (label, v) => t.page.getByLabel(label, { exact: true }).fill(v);
  const sees = (text) => t.page.getByText(text).first().waitFor();
  await t.to('money');
  await sees('صرفت هذا الشهر');
  await t.tap('أضف الراتب والالتزامات', 'link');
  await fill('المبلغ كل شهر', '٩٠٠');
  await sees('٩٠٠ ر.ع');
  await t.tap('أضف');
  await t.saved();
  await fill('الاسم', 'إيجار');
  await fill('المبلغ كل شهر', '200');
  await t.tap('أضف');
  await sees('إيجار');
  await fill('يوم نزول الراتب من الشهر', '٢٥');
  await t.tap('احفظ اليوم');
  await sees('شهرك المالي الآن من الثلاثاء، ٢٥ ديسمبر');
  await t.shot('money-fixed');
  await t.to('money');
  await sees('٧٠٠ ر.ع');
  await sees('أي نحو ١٠٠ ر.ع لليوم');
  await t.tap('احفظ المصروف');
  await sees('اكتب المبلغ بالأرقام');
  await fill('المبلغ بالريال', '٢٫٥');
  await sees('٢٫٥٠٠ ر.ع');
  await t.tap('الأكل');
  await fill('ملاحظة، إن أردت', SECRET);
  await t.shot('money-new');
  await t.tap('احفظ المصروف');
  await t.saved();
  await sees('٦٩٧٫٥٠٠ ر.ع');
  await t.shot('money-home');
  await t.page.getByRole('link', { name: /الأكل/ }).click();
  await t.page.getByRole('heading', { level: 1, name: 'عدّل التسجيل' }).waitFor();
  await fill('المبلغ بالريال', '10');
  await t.leaveBy('احفظ');
  await sees('٦٩٠ ر.ع');
  await t.tap('الرقم لا يطابق ما معي');
  await fill('المتبقي معك فعلًا', '600');
  await t.tap('صحّح');
  await sees('٦٠٠ ر.ع');
  await t.to('money/entry/new');
  await t.tap('مصروف');
  await fill('المبلغ بالريال', '40');
  await t.tap('الوقود والسيارة');
  await fill('اليوم', '2029-12-10');
  await t.leaveBy('احفظ');
  await t.to('money/goals');
  await fill('الاسم', 'قسط');
  await fill('المبلغ الباقي الآن', '1000');
  await t.tap('أضف');
  await t.page.getByRole('link', { name: /قسط/ }).click();
  await t.page.getByRole('heading', { level: 1, name: 'قسط' }).waitFor();
  await fill('المبلغ بالريال', '100');
  await t.tap('سجّل دفعة');
  await sees('بقي عليك ٩٠٠ ر.ع');
  await t.page.getByRole('switch').click();
  await fill('المبلغ بالريال', '50');
  await t.tap('سجّل دفعة');
  await sees('بقي عليك ٨٥٠ ر.ع');
  await t.shot('money-goal');
  await t.to('money/goals');
  await t.shot('money-goals');
  await t.to('money');
  await sees('٥٠٠ ر.ع');
  await t.to('money/month');
  await sees('أقل بـ ٣٠ ر.ع من الأيام نفسها من الشهر السابق');
  await t.shot('money-month');
  await t.tap('الشهر السابق', 'link');
  await sees('الوقود والسيارة');
  assert.equal(await t.page.getByText('الالتزامات').locator('..').innerText().then((x) => /٢٠٠/.test(x)), false, 'التزام جديد غيّر شهرًا مضى');
  await t.page.reload();
  await t.to('today');
  assert.equal(await t.page.getByText('ر.ع').count(), 0, 'المبالغ ظاهرة في الشاشة الأولى');
  await t.to('settings');
  clean(t);
  await t.context.close();
});

check('متابعة الصباح: حفظ وتعديل وإلغاء إجابة وحذف، وتبقى بعد إعادة الفتح', async () => {
  const t = await open();
  await t.to('checkin/morning');
  await t.tap('جيد');
  await t.tap('خفيفة');
  await t.tap('قليل');
  await t.page.getByLabel('شيء صغير يحمي يومك').fill(SECRET);
  await t.shot('checkin-filled');
  await t.leaveBy('احفظ');
  await t.saved();
  await t.page.reload();
  await t.page.getByText('سُجّلت، ويمكنك تعديلها').waitFor();
  assert.equal(await t.page.getByText(SECRET).count(), 0, 'النصّ الخاص ظاهر في الشاشة الأولى');
  assert.equal(await t.page.getByText('بدأت يومك').count(), 0, 'الملخّص ظاهر دون طلب');
  await t.tap('أظهر ملخّص اليوم');
  await t.page.getByText('بدأت يومك وأنت جيد').waitFor();
  await t.to('checkin/morning');
  assert.equal(await t.page.getByRole('button', { name: 'جيد' }).getAttribute('aria-pressed'), 'true');
  await t.tap('جيد');
  await t.leaveBy('احفظ');
  await t.saved();
  await t.to('checkin/morning');
  assert.equal(await t.page.getByRole('button', { name: 'جيد' }).getAttribute('aria-pressed'), 'false');
  await t.tap('احذف هذا التسجيل');
  await t.tap('نعم، احذف');
  await t.page.getByRole('heading', { name: 'صباح الخير' }).waitFor();
  await t.to('week/log');
  await t.page.getByText('لا تسجيلات بعد.').waitFor();
  clean(t);
  await t.context.close();
});

check('نموذج فارغ كله يُحفظ: لا سؤال إلزاميًا', async () => {
  const t = await open({ at: new Date(2030, 0, 18, 21) });
  await t.to('checkin/evening');
  await t.leaveBy('احفظ');
  await t.saved();
  await t.context.close();
});

check('فتح المساعدة وسط الكتابة لا يضيّع المسوّدة', async () => {
  const t = await open();
  await t.to('checkin/evening');
  await t.page.getByLabel('ملاحظة لك').fill('مسوّدة وهمية');
  await t.page.getByRole('link', { name: 'مساعدة', exact: true }).click();
  await t.page.getByRole('heading', { name: 'أنت هنا، وهذه خطوة' }).waitFor();
  await t.leaveBy('أغلق');
  await t.to('checkin/evening');
  assert.equal(await t.page.getByLabel('ملاحظة لك').inputValue(), 'مسوّدة وهمية');
  await t.context.close();
});

check('البرنامج: بدء وإكمال وتخطٍّ وتأمّل وتراجع، والتقدّم باقٍ', async () => {
  const t = await open();
  await t.to('program');
  await t.tap('ابدأ البرنامج');
  await t.to('program/1');
  await t.page.getByLabel('ما أول شيء خطر لك؟').fill('تأمّل وهمي');
  await t.leaveBy('أكملت الخطوة');
  await t.page.getByText('خطوة اليوم اكتملت').waitFor();
  await t.to('program/2');
  await t.leaveBy('لا تناسبني، أتخطّاها');
  await t.page.getByText('أكملت ١ من ثلاثين خطوة.').waitFor();
  assert.equal(await t.page.locator('[aria-current=step]').getAttribute('href'), '#/program/3');
  await t.shot('program-progress');
  await t.to('program/2');
  await t.leaveBy('أعدها إلى غير مكتملة');
  await t.page.locator('[aria-current=step][href="#/program/2"]').waitFor();
  await t.page.reload();
  await t.page.getByText('أكملت ١ من ثلاثين خطوة.').waitFor();
  await t.page.getByLabel('هدف جديد').fill('هدف وهمي');
  await t.tap('أضف الهدف');
  await t.tap('هدف وهمي', 'checkbox');
  assert.equal(await t.page.getByRole('checkbox', { name: 'هدف وهمي' }).getAttribute('aria-checked'), 'true');
  clean(t);
  await t.context.close();
});

check('الأسبوع: أنشطة ومراجعة واتجاه بعد أربعة أيام لا قبلها', async () => {
  const t = await open();
  await t.to('week/activities');
  await t.tap('مشي في مكان مفتوح');
  await t.tap('أضف');
  await t.saved();
  await t.page.getByRole('button', { name: 'عدّل مشي في مكان مفتوح' }).click();
  await t.tap('السبت');
  await t.tap('احفظ التعديل');
  await t.page.getByText('السبت مساءً').waitFor();
  await t.to('week');
  await t.page.getByText(/يظهر هنا اتجاه بسيط/).waitFor();
  for (const [day, urge, stress] of [['18', 'قوية', 'شديد'], ['17', 'خفيفة', 'قليل'], ['15', 'متوسطة', 'متوسط'], ['11', 'لا توجد', 'هادئ']]) {
    await t.to(`checkin/morning/2030-01-${day}`);
    await t.tap(urge);
    await t.tap(stress);
    await t.leaveBy('احفظ');
    await t.saved();
  }
  await t.to('week');
  await t.page.getByRole('img', { name: /الرغبة\. الجمعة ١١: لا توجد/ }).waitFor();
  await t.page.getByRole('img', { name: /التوتر/ }).scrollIntoViewIfNeeded();
  await t.shot('week-trends');
  await t.to('week/review');
  await t.page.getByLabel('ما الذي سار جيدًا؟').fill('سطر وهمي');
  await t.leaveBy('احفظ');
  await t.saved();
  await t.to('week/review');
  assert.equal(await t.page.getByLabel('ما الذي سار جيدًا؟').inputValue(), 'سطر وهمي');
  clean(t);
  await t.context.close();
});

check('المساعدة: كل موقف يصل إلى الأدوات بنصّه', async () => {
  const t = await open();
  const seen = new Set();
  for (const label of ['ظهر أمامي شيء بالصدفة', 'عادت ذكرى أو خيال', 'رغبة قوية، وكأن لا بدّ من التخلّص منها', 'سمعت حديثًا أثارني', 'متوتر أو متضايق وأريد أن أهدأ']) {
    await t.to('today');
    await t.page.getByRole('link', { name: 'أحتاج مساعدة الآن' }).click();
    await t.tap('أغلقته');
    await t.page.getByText(/أجّل أي قرار عشر دقائق/).waitFor();
    await t.tap('غيّرت مكاني');
    await t.tap(label);
    if (label.startsWith('متوتر')) await t.tap('غاضب');
    await t.page.getByRole('heading', { name: 'خذها خطوة خطوة' }).waitFor();
    seen.add(await t.page.locator('main section p').first().textContent());
    await t.page.getByRole('timer').waitFor();
    await t.shot(`help-hub-${seen.size}`);
    await t.leaveBy('أغلق');
  }
  assert.equal(seen.size, 5);
  clean(t);
  await t.context.close();
});

check('المساعدة: التخطّي من أول خطوة إلى آخرها، ولا يُحفظ شيء', async () => {
  const t = await open();
  await t.to('help');
  await t.tap('أغلقته');
  await t.tap('لا أستطيع الآن');
  await t.tap('أتخطّى السؤال');
  await t.tap('أكتفي الآن');
  await t.tap('أتخطّى السؤال');
  await t.leaveBy('أنهِ دون حفظ');
  await t.to('week/log');
  await t.page.getByText('لا تسجيلات بعد.').waitFor();
  assert.equal(await t.page.evaluate(() => localStorage.getItem('nafs.timer.v1')), null);
  await t.context.close();
});

check('المساعدة: كل أداة تُفتح وتُكمَل، والنتائج الثلاث، والحفظ بالموافقة', async () => {
  const t = await open();
  await t.to('help');
  await t.tap('خذني إلى الأدوات مباشرة');
  const tool = (name) => t.page.getByRole('button', { name: new RegExp(`^${name}`) }).click();
  await tool('دقيقة تنفّس');
  await t.page.getByText('شهيق', { exact: true }).waitFor();
  await t.shot('help-breath');
  await t.tap('رجوع إلى الخيارات');
  for (const name of ['ما حولي الآن', 'ركوب الموجة']) {
    await tool(name);
    for (let i = 0; i < 4; i++) await t.tap('التالي');
    if (name === 'ركوب الموجة') await t.shot('help-wave');
    await t.tap('انتهيت');
  }
  await tool('شيء آخر أفعله');
  await t.tap('رجعت');
  await tool('أكلّم شخصًا أثق به');
  await t.page.getByText(/لم تضف رقمًا بعد/).waitFor();
  await t.tap('رجوع إلى الخيارات');
  await tool('تذكير');
  const first = await t.page.locator('blockquote').textContent();
  await t.shot('help-reminder');
  await t.tap('تذكير آخر');
  assert.notEqual(await t.page.locator('blockquote').textContent(), first);
  await t.tap('رجوع إلى الخيارات');
  for (const [answer, heading] of [['كما هي', 'بقيتَ معها ولم تتبعها'], ['أشدّ', 'لا بأس، ابقَ قريبًا']]) {
    await t.tap('أكتفي الآن');
    await t.tap(answer);
    await t.page.getByRole('heading', { name: heading }).waitFor();
    await t.tap('أبقى عشر دقائق أخرى');
  }
  await t.tap('أكتفي الآن');
  await t.tap('أخفّ من قبل');
  await t.shot('help-end');
  await t.leaveBy('احفظ أنني استعملت المساعدة');
  await t.saved();
  await t.to('week/log');
  await t.page.getByText('هدأت الرغبة').waitFor();
  clean(t);
  await t.context.close();
});

check('المؤقّت: يعدّ ويُمدَّد ويبقى بعد إعادة التحميل وينتهي بلا وعد', async () => {
  const t = await open();
  await t.to('help');
  await t.tap('خذني إلى الأدوات مباشرة');
  const timer = t.page.getByRole('timer');
  await t.page.clock.runFor(60_000);
  const minutes = async () => Number((await timer.textContent()).slice(0, 2).replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660));
  assert.ok([8, 9].includes(await minutes()), await timer.textContent());
  await t.tap('مدّد خمس دقائق');
  assert.ok([13, 14].includes(await minutes()), await timer.textContent());
  await t.page.reload();
  assert.ok([13, 14].includes(await minutes()), 'لم يُستأنف');
  await t.page.clock.runFor(15 * 60_000);
  await t.page.getByText('انتهت المدة. خذ وقتك.').waitFor();
  await t.context.close();
});

check('التخصيص: المدة والأدوات والشخص الموثوق وإخفاء التذكيرات', async () => {
  const t = await open();
  await t.to('settings/help');
  await t.page.getByText('٢٠', { exact: true }).click();
  await t.tap('ركوب الموجة');
  await t.page.getByLabel('الاسم').fill('شخص وهمي');
  await t.page.getByLabel('رقم الهاتف').fill('٩٠٠٠ ٠٠٠٠');
  await t.tap('احفظ الرقم');
  await t.to('settings/reminders');
  await t.page.getByRole('switch').first().click();
  await new Promise((r) => setTimeout(r, 200)); // كتابة الجهاز لا متزامنة
  await t.page.reload();
  await t.page.getByRole('switch').first().waitFor();
  assert.equal(await t.page.getByRole('switch').count(), 1);
  await t.to('help');
  await t.tap('أغلقته');
  await t.page.getByText(/أجّل أي قرار ٢٠ دقيقة/).waitFor();
  await t.tap('لا أستطيع الآن');
  await t.tap('أتخطّى السؤال');
  assert.equal(await t.page.getByRole('button', { name: /^ركوب الموجة|^تذكير/ }).count(), 0);
  await t.page.getByRole('button', { name: /^أكلّم شخصًا/ }).click();
  assert.equal(await t.page.getByRole('link', { name: 'اتصل بـ شخص وهمي' }).getAttribute('href'), 'tel:90000000');
  clean(t);
  await t.context.close();
});

check('الخطر المباشر: رقم عُمان ظاهر من المساعدة ومن الإعدادات', async () => {
  const t = await open();
  await t.to('help');
  await t.tap('خذني إلى الأدوات مباشرة');
  await t.tap('أخشى على نفسي أو على غيري');
  await t.page.locator('a[href="tel:9999"]').first().waitFor();
  await t.shot('danger');
  await t.to('support');
  await t.page.locator('a[href="tel:9999"]').first().waitFor();
  await t.context.close();
});

check('التعثّر: مسار هادئ يمكن تجاوزه، ولا يمسّ التقدّم', async () => {
  const t = await open();
  await t.to('program/1');
  await t.leaveBy('أكملت الخطوة');
  await t.to('lapse');
  await t.shot('lapse');
  await t.leaveBy('أكتفي بهذا');
  await t.to('week/log');
  await t.page.getByText('لا تسجيلات بعد.').waitFor();
  await t.to('lapse');
  await t.tap('أكمل');
  await t.tap('سهر');
  await t.tap('أكمل');
  await t.tap('أفتح المساعدة مبكرًا');
  await t.tap('أكمل');
  await t.leaveBy('احفظ وارجع إلى يومي');
  await t.saved();
  await t.to('program');
  await t.page.getByText('أكملت ١ من ثلاثين خطوة.').waitFor();
  await t.to('week/log');
  await t.page.getByText('موقف صعب').waitFor();
  await t.tap('احذف');
  await t.tap('نعم، احذف');
  await t.page.getByText('لا تسجيلات بعد.').waitFor();
  clean(t);
  await t.context.close();
});

check('الخصوصية: لا نصوص خاصة في السجلّات ولا التخزين المكشوف ولا العنوان، ولا إشعارات', async () => {
  const t = await open();
  const asked = [];
  await t.page.exposeFunction('__asked', () => asked.push(1));
  await t.page.evaluate(() => (Notification.requestPermission = async () => (window.__asked(), 'denied')));
  await t.to('checkin/evening');
  await t.page.getByLabel('ملاحظة لك').fill(SECRET);
  await t.leaveBy('احفظ');
  await t.saved();
  await t.to('help');
  await t.tap('خذني إلى الأدوات مباشرة');
  await t.page.clock.runFor(11 * 60_000);
  assert.deepEqual(asked, []);
  assert.ok(!t.logs.join().includes(SECRET));
  assert.ok(!(await t.page.evaluate(() => JSON.stringify(localStorage) + document.title + location.href)).includes(SECRET));
  assert.equal(await t.page.title(), 'نَفْس');
  // الغطاء عند الذهاب إلى الخلفية
  await t.page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await t.page.getByTestId('cover').waitFor();
  await t.context.close();
});

check('التصدير يحمل البيانات دون رقم الشخص، وحذف الكل يفرّغ الجهاز', async () => {
  const t = await open({ acceptDownloads: true });
  await t.to('settings/help');
  await t.page.getByLabel('رقم الهاتف').fill('90001234');
  await t.tap('احفظ الرقم');
  await t.to('checkin/evening');
  await t.page.getByLabel('ملاحظة لك').fill(SECRET);
  await t.leaveBy('احفظ');
  await t.saved();
  await t.to('settings');
  const [download] = await Promise.all([t.page.waitForEvent('download'), t.tap('صدّر نسخة من بياناتي')]);
  const chunks = [];
  for await (const c of await download.createReadStream()) chunks.push(c);
  const file = Buffer.concat(chunks).toString();
  assert.equal(JSON.parse(file).tables.checkins[0].note, SECRET);
  assert.ok(!file.includes('90001234') && !download.suggestedFilename().includes('nafs'));
  await t.tap('احذف كل بياناتي');
  await t.tap('نعم، احذف');
  await t.page.getByText('حُذفت بياناتك').waitFor();
  await t.page.reload();
  await t.to('week/log');
  await t.page.getByText('لا تسجيلات بعد.').waitFor();
  assert.equal(await t.page.evaluate(() => localStorage.getItem('nafs.contact.v1')), null);
  clean(t);
  await t.context.close();
});

check('لوحة المفاتيح: المساعدة تُبلغ وتُكمَل بلا لمس', async () => {
  const t = await open();
  const focused = () => t.page.evaluate(() => document.activeElement.textContent);
  await t.page.keyboard.press('Tab');
  await t.page.keyboard.press('Tab');
  assert.equal(await focused(), 'أحتاج مساعدة الآن');
  await t.page.keyboard.press('Enter');
  await t.page.getByRole('heading', { name: 'أنت هنا، وهذه خطوة' }).waitFor();
  assert.equal(await focused(), 'أنت هنا، وهذه خطوة');
  await t.page.keyboard.press('Tab');
  await t.page.keyboard.press('Enter');
  assert.equal(await focused(), 'غيّر مكانك');
  await t.context.close();
});

check('دون إنترنت: فتح جديد، ثم مساعدة كاملة وتسجيل يبقى', async () => {
  const t = await open({ fixed: false });
  await t.page.evaluate(() => navigator.serviceWorker.ready);
  await t.context.setOffline(true);
  await t.page.close();
  const page = await t.context.newPage();
  await page.goto(`${url}#/help`);
  assert.equal(await page.evaluate(() => fetch('/no-such-file?x').then(() => true, () => false)), false, 'الاتصال لم ينقطع فعلًا');
  const tap = (name) => page.getByRole('button', { name, exact: true }).click();
  await tap('أغلقته');
  await tap('غيّرت مكاني');
  await tap('عادت ذكرى أو خيال');
  await page.getByRole('button', { name: /^تذكير/ }).click();
  await page.locator('blockquote').waitFor();
  await tap('رجوع إلى الخيارات');
  await tap('أكتفي الآن');
  await tap('أخفّ من قبل');
  await tap('احفظ أنني استعملت المساعدة');
  await page.waitForURL(/#\/today$/);
  await page.goto(`${url}#/checkin/evening`);
  await tap('احفظ');
  await page.waitForURL(/#\/today$/);
  await page.reload();
  await page.goto(`${url}#/week/log`);
  await page.getByText('هدأت الرغبة').waitFor();
  await page.getByText('متابعة المساء').waitFor();
  await t.context.close();
});

// أربعة مسارات متوازية
const queue = [...jobs];
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let job; (job = queue.shift()); ) {
    try {
      await job[1]();
      passed++;
      console.log(`✓ ${job[0]}`);
    } catch (e) {
      failed++;
      console.error(`✗ ${job[0]}\n  ${String(e.message).slice(0, 900)}`);
    }
  }
}));
await browser.close();
await new Promise((r) => server.httpServer.close(r));
console.log(`نجح ${passed} من ${passed + failed}`);
process.exit(failed ? 1 : 0);
