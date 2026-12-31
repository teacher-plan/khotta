// جهازان في متصفّح حقيقي مع خادم محلي يحاكي Supabase فوق Postgres حقيقي (PGlite) بالترحيل نفسه.
// يثبت أن الدخول والمزامنة والتعارض والحذف تعمل من الواجهة، ومع سياسة المحتوى. لا اتصال خارجي.
// ناتج البناء يوضع في مجلد مؤقت من مجلدات النظام، فلا يمسّ dist.
process.env.TZ = 'Asia/Muscat';
process.env.VITE_SUPABASE_URL = 'http://localhost:4190';
process.env.VITE_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { chromium } from 'playwright';
import { build, preview } from 'vite';
import { as, freshDb, OWNER, STRANGER } from '../tests/db.ts';

const db = await freshDb();
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const USERS = { 'owner@example.test': OWNER, 'other@example.test': STRANGER };
const shots = new URL('./shots/', import.meta.url).pathname;
mkdirSync(shots, { recursive: true });
let down = false;

/** ما يستعمله التطبيق من PostgREST فقط، ويُنفَّذ بدور المتصل كما هناك. */
async function rest(req, url, body) {
  const auth = req.headers.authorization?.split(' ')[1] ?? '';
  const user = auth.includes('.') ? JSON.parse(Buffer.from(auth.split('.')[1], 'base64url')).sub : null;
  const name = url.pathname.replace('/rest/v1/', '');
  assert.match(name, /^(rpc\/)?[a-z_]+$/);
  if (name.startsWith('rpc/')) {
    await as(db, user, `select public.${name.slice(4)}()`);
    return null;
  }
  const params = [];
  const where =
    [...url.searchParams]
      .filter(([k]) => ['id', 'rev'].includes(k))
      .map(([k, v]) => `${k} ${v.startsWith('gt.') ? '>' : '='} $${params.push(v.slice(3))}`)
      .join(' and ') || 'true';
  const cols = url.searchParams.get('select') ?? '*';
  let sql;
  if (req.method === 'GET') {
    sql = `select ${cols} from public.${name} where ${where} order by rev limit ${Number(url.searchParams.get('limit') ?? 1000)}`;
  } else if (req.method === 'POST' || req.method === 'PATCH') {
    const keys = Object.keys(body).filter((k) => /^[a-z_]+$/.test(k));
    const source = `json_populate_record(null::public.${name}, $${params.push(JSON.stringify(body))}::json)`;
    sql =
      req.method === 'POST'
        ? `insert into public.${name} (${keys}) select ${keys} from ${source} returning ${cols === '*' && name === 'technical_events' ? 'id' : cols}`
        : `update public.${name} set (${keys}) = (select ${keys} from ${source}) where ${where} returning ${cols}`;
  } else {
    sql = `delete from public.${name} where ${where} returning ${cols}`;
  }
  const rows = await as(db, user, sql, params);
  return rows.map((r) =>
    Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v instanceof Date ? v.toISOString().slice(0, 10) : v])),
  );
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const send = (status, body) => {
    res.writeHead(status, {
      'content-type': 'application/json',
      'access-control-allow-origin': '*',
      'access-control-allow-headers': '*, authorization',
      'access-control-allow-methods': '*',
    });
    res.end(body === undefined ? '' : JSON.stringify(body));
  };
  if (req.method === 'OPTIONS') return send(204);
  if (down) return send(503, { message: 'down' });
  let raw = '';
  for await (const c of req) raw += c;
  const body = raw ? JSON.parse(raw) : null;
  if (url.pathname === '/auth/v1/token') {
    const sub = USERS[body.email];
    if (!sub || body.password !== 'test-password') return send(400, { code: 'invalid_credentials', message: 'Invalid login credentials' });
    const exp = Math.floor(Date.now() / 1000) + 3600;
    return send(200, {
      access_token: `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub, exp, role: 'authenticated' })}.${b64('x')}`,
      token_type: 'bearer', expires_in: 3600, expires_at: exp, refresh_token: 'r',
      user: { id: sub, email: body.email, aud: 'authenticated' },
    });
  }
  if (url.pathname.startsWith('/auth/')) return send(204);
  try {
    send(200, await rest(req, url, body));
  } catch (e) {
    send(e.code === '23505' ? 409 : e.code === '42501' ? 403 : 400, { code: e.code, message: e.message });
  }
}).listen(4190);

const outDir = mkdtempSync(`${tmpdir()}/nafs-e2e-`);
await build({ logLevel: 'error', build: { outDir, emptyOutDir: false } });
await preview({ logLevel: 'error', build: { outDir }, preview: { port: 4191, strictPort: true } });
const browser = await chromium.launch();

async function device() {
  const context = await browser.newContext({ viewport: { width: 393, height: 852 }, locale: 'ar', timezoneId: 'Asia/Muscat' });
  context.setDefaultTimeout(8000);
  const page = await context.newPage();
  const problems = [];
  // أخطاء الشبكة المقصودة في هذا الاختبار لا تُحسب
  page.on('console', (m) => m.type() === 'error' && !/status of (400|403|503)|ERR_INTERNET_DISCONNECTED/.test(m.text()) && problems.push(m.text()));
  page.on('pageerror', (e) => problems.push(String(e)));
  const to = async (path) => {
    await page.goto(`http://localhost:4191/#/${path}`);
    await page.getByRole('heading', { level: 1 }).waitFor();
  };
  const tap = (name) => page.getByRole('button', { name, exact: true }).click();
  const signIn = async (email, password = 'test-password') => {
    await to('settings/account');
    await page.getByLabel('البريد').fill(email);
    await page.getByLabel('كلمة المرور').fill(password);
    await tap('سجّل الدخول');
  };
  const synced = () => page.getByText('كل شيء متزامن.').waitFor();
  const sync = async () => {
    await to('settings/account');
    const answered = page.waitForResponse((r) => r.url().includes('/deletions'));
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
  return { page, context, problems, to, tap, signIn, synced, sync, checkin, note };
}

let code = 0;
const step = (t) => console.log(`✓ ${t}`);
try {
  const phone = await device();
  await phone.checkin('وهمي ١');
  await phone.signIn('owner@example.test', 'wrong');
  await phone.page.getByText('البريد أو كلمة المرور غير صحيحة.').waitFor();
  await phone.signIn('owner@example.test');
  await phone.synced();
  step('كلمة مرور خاطئة تُرفض، والصحيحة ترفع ما سُجّل قبلها');

  const tablet = await device();
  await tablet.signIn('owner@example.test');
  await tablet.synced();
  assert.equal(await tablet.note(), 'وهمي ١');
  step('الجهاز الثاني يستلم التسجيل');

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
  await tablet.page.getByText('وهمي من اللوحي').waitFor();
  await tablet.page.screenshot({ path: `${shots}conflict.png` });
  await tablet.tap('أبقِ نسخة هذا الجهاز');
  await tablet.page.getByText('لا شيء ينتظر اختيارك.').waitFor();
  await tablet.sync();
  await phone.sync();
  assert.equal(await phone.note(), 'وهمي من اللوحي');
  step('التعارض يعرض النسختين، والمختارة تصل إلى الجهازين');

  const stranger = await device();
  await stranger.signIn('other@example.test');
  await stranger.synced();
  assert.equal(await stranger.note(), '');
  step('حساب غير المالك لا يرى شيئًا');

  down = true;
  await phone.to('settings');
  await phone.tap('احذف كل بياناتي');
  await phone.tap('نعم، احذف');
  await phone.page.getByText(/لم يُحذف شيء/).waitFor({ timeout: 20_000 });
  assert.equal(await phone.note(), 'وهمي من اللوحي');
  down = false;
  await phone.sync();
  await phone.to('settings');
  await phone.tap('احذف كل بياناتي');
  await phone.tap('نعم، احذف');
  await phone.page.getByText('حُذفت بياناتك').waitFor();
  assert.deepEqual((await db.query('select * from public.checkins')).rows, []);
  await tablet.sync();
  assert.equal(await tablet.note(), '');
  step('حذف الكل: يمتنع إن تعذّر الخادم، ثم يفرّغ الخادم والجهازين');

  for (const d of [phone, tablet, stranger]) assert.deepEqual(d.problems, []);
  step('لا أخطاء ولا مخالفات لسياسة المحتوى');
} catch (e) {
  code = 1;
  console.error('✗', String(e.stack ?? e).slice(0, 1500));
}
await browser.close();
process.exit(code);
