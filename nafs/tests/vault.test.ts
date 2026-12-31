import { afterEach, describe, expect, it, vi } from 'vitest';
import { makeLock, newMaster, rowCipher, tryCode } from '../src/data/crypto.ts';
import { checkinId, newId } from '../src/data/ids.ts';
import { weakCode } from '../src/screens/Gate.tsx';
import { browserOn, client, FAST, HOST } from './vault.ts';

const NOTE = 'ملاحظة وهمية سرية';
const DAY = '2030-01-05';
afterEach(() => void vi.useRealTimers());

describe('التشفير', () => {
  it('الرمز الصحيح وحده يفتح، والأرقام العربية كالإنجليزية', async () => {
    const master = newMaster();
    const lock = await makeLock('482915', master, FAST);
    expect(await (await tryCode(' ٤٨٢٩١٥ ', lock)).open(lock.wrapped)).toEqual(master);
    expect(await (await tryCode('482916', lock)).open(lock.wrapped)).toBeNull();
  });
  it('ما يتحقّق به الخادم لا يفتح المفتاح، والملح والتشفير يختلفان كل مرة', async () => {
    const master = newMaster();
    const [a, b] = [await makeLock('482915', master, FAST), await makeLock('482915', master, FAST)];
    expect(new Set([a.salt, b.salt]).size + new Set([a.auth, b.auth]).size + new Set([a.wrapped, b.wrapped]).size).toBe(6);
    expect(await (await tryCode(a.auth, a)).open(a.wrapped)).toBeNull();
  });
  it('لا يستطيع الخادم تبديل محتوى صفّين ولا تعديله', async () => {
    const c = await rowCipher(newMaster());
    const [n1, n2] = [await c.name('goals', 'a'), await c.name('goals', 'b')];
    const blob = await c.seal(n1, { x: 1 });
    expect(await c.open(n1, blob)).toEqual({ x: 1 });
    await expect(c.open(n2, blob)).rejects.toThrow();
    await expect((await rowCipher(newMaster())).open(n1, blob)).rejects.toThrow();
  });
  it('الرموز السهلة تُرفض', () => {
    for (const bad of ['', '12345', '١٢٣٤٥٦', '987654', '111111', 'aaaaaaa']) expect(weakCode(bad)).not.toBe('');
    for (const good of ['482915', 'قهوة الصباح']) expect(weakCode(good)).toBe('');
  });
});

describe('الخزنة', () => {
  it('لا يصل إلى الخادم نصّ ولا تاريخ ولا اسم جدول ولا رمز', async () => {
    const c = await client('رمز-سرّي-٧٧');
    let wire = '';
    const real = c.vault.fetch.bind(c.vault);
    vi.spyOn(c.vault, 'fetch').mockImplementation(async (r) => {
      wire += r.url + (await r.clone().text());
      return real(r);
    });
    await c.remote.insert('checkins', checkinId(DAY, 'evening'), { day: DAY, note: NOTE } as never);
    const stored = JSON.stringify(['rows', 'meta', 'sessions'].map((t) => c.db.prepare(`select * from ${t}`).all()));
    expect(stored.length).toBeGreaterThan(200);
    expect(wire.length).toBeGreaterThan(200);
    for (const s of [NOTE, DAY, '20300105', 'checkins', 'رمز-سرّي', c.lock.auth, c.jar.cookie.split('=')[1]!]) expect(stored + wire).not.toContain(s);
  });
  it('من لم يدخل لا يقرأ ولا يكتب ولا يحذف', async () => {
    const c = await client();
    await c.remote.insert('goals', newId(), { title: 'أ', done: false });
    const s = browserOn(c.vault);
    for (const [path, init] of [['rows?after=0', {}], ['row?id=x', {}], ['write', { method: 'POST', body: '{"id":"x","blob":"y"}' }], ['erase', { method: 'POST', body: '{}' }], ['passcode', { method: 'POST', body: '{}' }]] as [string, RequestInit][])
      expect((await s.send(path, { ...init, headers: { 'x-n': '1' } })).status, path).toBe(401);
    // ولا يستولي عليها بإنشاء جديد
    expect((await s.send('create', { method: 'POST', headers: { 'x-n': '1' }, body: JSON.stringify(await makeLock('zzzzzz', newMaster(), FAST)) })).status).toBe(409);
    expect(await s.api.state()).toEqual({ exists: true, vid: expect.any(String), salt: c.lock.salt, iterations: FAST, signedIn: false });
  });
  it('صفحة أخرى لا تستعمل جلستك', async () => {
    const c = await client();
    expect((await c.send('rows?after=0')).status).toBe(403);
    expect((await c.send('rows?after=0', { headers: { 'x-n': '1', origin: 'https://evil.test' } })).status).toBe(403);
    expect((await c.send('rows?after=0', { headers: { 'x-n': '1', origin: HOST } })).status).toBe(200);
  });
  it('ملف الجلسة لا تقرؤه الصفحة', async () => {
    const c = await client();
    const r = await c.send('enter', { method: 'POST', headers: { 'x-n': '1' }, body: JSON.stringify({ auth: c.lock.auth }) });
    expect(r.headers.get('set-cookie')).toMatch(/^__Host-.*Secure; HttpOnly; SameSite=Strict/);
  });
  it('التخمين يُبطّأ حتى ساعة، والمتزامن يُحسب، والصحيح يُصفّره', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: 1_000_000_000_000 });
    const c = await client();
    const s = browserOn(c.vault);
    const tries = await Promise.all(Array.from({ length: 12 }, () => s.api.enter('wrong')));
    expect(tries.filter((t) => 'wait' in t && t.wait === 0)).toHaveLength(4);
    // حتى الصحيح ينتظر
    expect(await s.api.enter(c.lock.auth)).toEqual({ wait: 30 });
    let last = 0;
    for (let i = 0; i < 10; i++) {
      vi.setSystemTime(Date.now() + 3_600_001);
      last = ((await s.api.enter('wrong')) as { wait: number }).wait;
    }
    expect(last).toBe(3600);
    vi.setSystemTime(Date.now() + 3_600_001);
    expect(await s.api.enter(c.lock.auth)).toMatchObject({ wrapped: c.lock.wrapped });
    expect(await s.api.enter('wrong')).toEqual({ wait: 0 });
    // الجهاز الداخل أصلًا لا يتأثر
    expect((await c.api.rows(0)).rows).toEqual([]);
  });
  it('تغيير الرمز: القديم لا يدخل، والأجهزة الأخرى تخرج، والبيانات تُقرأ كما هي', async () => {
    const c = await client('old-code-1');
    const id = newId();
    await c.remote.insert('goals', id, { title: 'هدف وهمي', done: false });
    const other = browserOn(c.vault);
    await other.api.enter(c.lock.auth);
    const next = await makeLock('new-code-2', c.master, FAST);
    await c.api.passcode(next);
    await expect(other.api.rows(0)).rejects.toThrow('vault:401');
    expect(await other.api.enter(c.lock.auth)).toEqual({ wait: 0 });
    const r = (await other.api.enter(next.auth)) as { wrapped: string };
    expect(await (await tryCode('new-code-2', next)).open(r.wrapped)).toEqual(c.master);
    expect((await c.remote.get('goals', id))?.data).toEqual({ title: 'هدف وهمي', done: false });
  });
  it('الحذف يمحو كل شيء من الخادم', async () => {
    const c = await client();
    await c.remote.insert('goals', newId(), { title: 'أ', done: false });
    await c.api.erase();
    for (const t of ['rows', 'meta', 'sessions']) expect(c.db.prepare(`select * from ${t}`).all(), t).toEqual([]);
    expect(await c.api.state()).toEqual({ exists: false });
  });
  it('المدخلات الشاذّة تُرفض', async () => {
    const c = await client();
    const post = (path: string, body: string) => c.send(path, { method: 'POST', headers: { 'x-n': '1' }, body }).then((r) => r.status);
    expect(await post('write', '{')).toBe(400);
    expect(await post('write', 'null')).toBe(400);
    expect(await post('write', JSON.stringify({ id: 'a', blob: 1 }))).toBe(400);
    expect(await post('write', JSON.stringify({ id: 'a', blob: 'x'.repeat(20_000) }))).toBe(413);
    expect(await post('nope', '{}')).toBe(404);
  });
  it('الصفحات الكثيرة تُقرأ كلها', async () => {
    const c = await client();
    for (let i = 0; i < 620; i++) await c.remote.insert('goals', newId(), { title: String(i), done: false });
    expect(await c.remote.deletions(0)).toEqual([]);
    expect(await c.remote.changes('goals', 0)).toHaveLength(620);
  });
});
