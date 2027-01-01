import { afterEach, describe, expect, it, vi } from 'vitest';
import { localVault } from '../cloudflare/local.mjs';
import { DEFAULTS, eventsOn, parsePage, type DayTimes, type Remind } from '../cloudflare/prayer.mjs';
import { fromB64, seal, toB64, validSub } from '../cloudflare/push.mjs';
import { makeLock, newMaster } from '../src/data/crypto.ts';
import { clock, leftText, nextPrayer } from '../src/lib/times.ts';
import { prayersOn } from '../src/lib/worship.ts';
import { browserOn, FAST } from './vault.ts';

const DAY = '2030-01-17'; // خميس
const page = (city: string, date: string, cells = ['05:28', '06:49', '12:15', '03:16', '05:36', '06:52']) =>
  `<select><option value =0 Selected>&#1605;&#1587;&#1602;&#1591;</option><option value =7 >صحار</option></select><h2>مدينة ${city} </h2><table><tr><td>${date}</td>${cells.map((c) => `<td>${c}</td>`).join('')}</tr></table>`;
const TIMES: DayTimes = { fajr: '05:28', sunrise: '06:49', dhuhr: '12:15', asr: '15:16', maghrib: '17:36', isha: '18:52' };
const muscat = (day: string, time: string) => Date.parse(`${day}T${time}:00+04:00`);
afterEach(() => void vi.useRealTimers());

describe('قراءة صفحة المواقيت', () => {
  it('تقرأ المدينة واليوم المطلوبين وتحوّل إلى ٢٤ ساعة', () => {
    expect(parsePage(page('&#1605;&#1587;&#1602;&#1591;', '17/1/2030'), 'مسقط', DAY)).toEqual({ times: TIMES });
  });
  it('ترفض يومًا آخر ووقتًا خارج المعقول وصفحة مختلفة، وتجد المدينة إن تغيّر رقمها', () => {
    expect(parsePage(page('مسقط', '18/1/2030'), 'مسقط', DAY)).toBeNull();
    expect(parsePage(page('مسقط', '17/1/2030', ['05:28', '06:49', '12:15', '09:16', '05:36', '06:52']), 'مسقط', DAY)).toBeNull();
    expect(parsePage(page('مسقط', '17/1/2030', ['05:28', '06:49', '12:15']), 'مسقط', DAY)).toBeNull();
    expect(parsePage('<h1>صيانة</h1>', 'مسقط', DAY)).toBeNull();
    expect(parsePage(page('مسقط', '17/1/2030'), 'صحار', DAY)).toEqual({ id: 7 });
  });
});

describe('مواعيد التذكير', () => {
  const at = (cfg: Partial<Remind>, day = DAY) => eventsOn(day, { [DAY]: TIMES }, { ...DEFAULTS, ...cfg }).map((e) => [new Date(e.t + 4 * 3_600_000).toISOString().slice(11, 16), e.title]);
  it('قبل ٢٠ و١٠ وعند الأذان، والأذكار والعاشرة', () => {
    const list = at({});
    expect(list).toHaveLength(18);
    expect(list).toEqual(expect.arrayContaining([
      ['05:08', 'الفجر بعد ٢٠ دقيقة'], ['05:18', 'الفجر بعد ١٠ دقائق'], ['05:28', 'حان وقت صلاة الفجر'], ['05:58', 'أذكار الصباح'],
      ['12:15', 'حان وقت صلاة الظهر'], ['15:46', 'أذكار المساء'], ['18:52', 'حان وقت صلاة العشاء'], ['22:00', 'قبل أن تنام'],
    ]));
  });
  it('تعديل المسجد والجمعة والإيقاف، وأقرب يوم محفوظ إن غاب اليوم', () => {
    expect(at({ adjust: { asr: 5 } })).toContainEqual(['15:21', 'حان وقت صلاة العصر']);
    expect(at({}, '2030-01-18')).toContainEqual(['12:15', 'حان وقت صلاة الجمعة']);
    expect(at({ before20: false, before10: false, at: false, morning: false, evening: false })).toEqual([['22:00', 'قبل أن تنام']]);
    expect(eventsOn(DAY, {}, DEFAULTS)).toHaveLength(1);
  });
});

it('التشفير يطابق مثال المعيار RFC 8291 حرفًا بحرف', async () => {
  const pub = 'BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8';
  const raw = fromB64(pub);
  const jwk = { kty: 'EC', crv: 'P-256', x: toB64(raw.slice(1, 33)), y: toB64(raw.slice(33)) };
  const curve = { name: 'ECDH', namedCurve: 'P-256' };
  const pair = {
    privateKey: await crypto.subtle.importKey('jwk', { ...jwk, d: 'yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw' }, curve, true, ['deriveBits']),
    publicKey: await crypto.subtle.importKey('jwk', jwk, curve, true, []),
  };
  const sub = { p256dh: 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4', auth: 'BTBZMqHH6r4Tts7J_aSIgg' };
  expect(toB64(await seal(sub, 'When I grow up, I want to be a watermelon', { pair, salt: fromB64('DGv6ra1nlYgDCS1FRnbzlw') }))).toBe(
    'DGv6ra1nlYgDCS1FRnbzlwAAEABB' + pub.slice(0, -1) + '_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN',
  );
});
it('لا إرسال إلا إلى خدمات الإشعارات المعروفة', () => {
  const s = { p256dh: 'A'.repeat(87), auth: 'A'.repeat(22) };
  expect(validSub({ ...s, endpoint: 'https://web.push.apple.com/x' })).toBe(true);
  for (const endpoint of ['http://web.push.apple.com/x', 'https://evil.test/web.push.apple.com/', 'https://web.push.apple.com.evil.test/x', 'https://web.push.apple.com@evil.test/'])
    expect(validSub({ ...s, endpoint }), endpoint).toBe(false);
});

/** جهاز وهمي يفكّ ما يصله، وموقع مواقيت وهمي يمكن تغييره أو تعطيله. */
async function world() {
  vi.useFakeTimers({ toFake: ['Date'], now: muscat(DAY, '10:00') });
  const source = { asr: '03:16', down: false, asked: 0 };
  const keys = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const auth = crypto.getRandomValues(new Uint8Array(16));
  const sub = { endpoint: 'https://web.push.apple.com/dummy', p256dh: toB64(await crypto.subtle.exportKey('raw', keys.publicKey)), auth: toB64(auth) };
  const inbox: { title: string; url: string }[] = [];
  const answer = { status: 201 };
  const net = async (url: string, init: RequestInit) => {
    if (url.includes('mara.gov.om')) {
      source.asked++;
      if (source.down) throw new Error('down');
      const q = new URLSearchParams(String(init.body));
      return new Response(page('مسقط', `${q.get('day')}/${q.get('month')}/${q.get('year')}`, ['05:28', '06:49', '12:15', source.asr, '05:36', '06:52']));
    }
    expect(url).toBe(sub.endpoint);
    if (answer.status >= 400) return new Response('', { status: answer.status });
    const b = init.body as Uint8Array<ArrayBuffer>;
    const from = b.slice(21, 86);
    const hkdf = async (ikm: BufferSource, salt: BufferSource, info: string | Uint8Array<ArrayBuffer>, n: number) =>
      crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info: typeof info === 'string' ? new TextEncoder().encode(info) : info }, await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), n * 8);
    const shared = await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', from, { name: 'ECDH', namedCurve: 'P-256' }, false, []) }, keys.privateKey, 256);
    const ikm = await hkdf(shared, auth, new Uint8Array([...new TextEncoder().encode('WebPush: info\0'), ...fromB64(sub.p256dh), ...from]), 32);
    const key = await crypto.subtle.importKey('raw', await hkdf(ikm, b.slice(0, 16), 'Content-Encoding: aes128gcm\0', 16), 'AES-GCM', false, ['decrypt']);
    const text = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: await hkdf(ikm, b.slice(0, 16), 'Content-Encoding: nonce\0', 12) }, key, b.slice(86)));
    inbox.push(JSON.parse(new TextDecoder().decode(text.slice(0, -1))));
    // التوقيع صحيح
    const [, t, k] = /^vapid t=(\S+), k=(\S+)$/.exec((init.headers as Record<string, string>).authorization!)!;
    const [h, p, s] = t!.split('.');
    const signer = await crypto.subtle.importKey('raw', fromB64(k!), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    expect(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, signer, fromB64(s!), new TextEncoder().encode(`${h}.${p}`))).toBe(true);
    expect(JSON.parse(atob(p!.replace(/-/g, '+').replace(/_/g, '/'))).aud).toBe('https://web.push.apple.com');
    return new Response('', { status: 201 });
  };
  const { vault, clock, db } = localVault(net);
  const b = browserOn(vault);
  await b.api.create(await makeLock('رمز-وهمي-1', newMaster(), FAST));
  const call = async (path: string, body?: object) => {
    const r = await b.send(path, { ...(body && { method: 'POST', body: JSON.stringify(body) }), headers: { 'x-n': '1' } });
    return { status: r.status, data: (await r.json()) as { on: boolean; sent?: boolean; times: Record<string, DayTimes>; fetched: number; remind: Remind } };
  };
  /** يمرّر الوقت منبّهًا منبّهًا، كما يفعل Cloudflare. */
  const until = async (t: number) => {
    for (let n = 0; clock.alarm !== null && clock.alarm <= t; n++) {
      if (n > 500) throw new Error('المنبّه يدور بلا توقّف');
      vi.setSystemTime(clock.alarm);
      clock.alarm = null;
      await vault.alarm();
    }
    vi.setSystemTime(t);
  };
  const city = { id: 0, name: 'مسقط' };
  return { vault, clock, db, b, call, until, source, inbox, answer, sub, city };
}

describe('التذكيرات كاملة', () => {
  it('يوم كامل يصل بترتيبه بلا تكرار ولا نقص، ويستمرّ بعده', async () => {
    const w = await world();
    expect((await w.call('alerts/set', { ...DEFAULTS, city: w.city })).data.times[DAY]).toEqual(TIMES);
    expect(w.clock.alarm, 'لا منبّه قبل تفعيل جهاز').toBeNull();
    expect((await w.call('alerts/on', w.sub)).data.on).toBe(true);
    await w.until(muscat('2030-01-18', '10:00'));
    expect(w.inbox.map((m) => m.title)).toEqual([
      'الظهر بعد ٢٠ دقيقة', 'الظهر بعد ١٠ دقائق', 'حان وقت صلاة الظهر',
      'العصر بعد ٢٠ دقيقة', 'العصر بعد ١٠ دقائق', 'حان وقت صلاة العصر', 'أذكار المساء',
      'المغرب بعد ٢٠ دقيقة', 'المغرب بعد ١٠ دقائق', 'حان وقت صلاة المغرب',
      'العشاء بعد ٢٠ دقيقة', 'العشاء بعد ١٠ دقائق', 'حان وقت صلاة العشاء', 'قبل أن تنام',
      'الفجر بعد ٢٠ دقيقة', 'الفجر بعد ١٠ دقائق', 'حان وقت صلاة الفجر', 'أذكار الصباح',
    ]);
    w.inbox.length = 0;
    await w.until(muscat('2030-01-25', '10:00'));
    expect(w.inbox).toHaveLength(7 * 18);
  });
  it('تعديل الوزارة يصل في اليوم نفسه، وتعطّل موقعها لا يوقف التذكير', async () => {
    const w = await world();
    await w.call('alerts/set', { ...DEFAULTS, city: w.city, before20: false, before10: false, morning: false, evening: false, night: false });
    await w.call('alerts/on', w.sub);
    w.source.asr = '03:25';
    await w.until(muscat('2030-01-18', '12:00'));
    expect((await w.call('alerts')).data.times['2030-01-18']!.asr).toBe('15:25');
    w.source.down = true;
    w.inbox.length = 0;
    w.source.asked = 0;
    await w.until(muscat('2030-01-28', '12:00'));
    expect(w.inbox).toHaveLength(50);
    expect(w.source.asked, 'محاولة كل ساعة لا أكثر').toBeLessThan(250);
    w.source.down = false;
    await w.until(muscat('2030-01-28', '14:00'));
    expect((await w.call('alerts')).data.fetched).toBeGreaterThan(muscat('2030-01-28', '11:00'));
  });
  it('الإيقاف والخروج والحذف توقف الإرسال، والجهاز الملغى يُنسى', async () => {
    const w = await world();
    await w.call('alerts/set', { ...DEFAULTS, city: w.city });
    await w.call('alerts/on', w.sub);
    expect((await w.call('alerts/test', {})).data.sent).toBe(true);
    expect((await w.call('alerts/off', {})).data.on).toBe(false);
    expect(w.clock.alarm).toBeNull();
    await w.call('alerts/on', w.sub);
    w.answer.status = 410;
    expect((await w.call('alerts/test', {})).data.sent).toBe(false);
    expect((await w.call('alerts')).data.on).toBe(false);
    await w.call('alerts/on', w.sub);
    await w.call('erase', {});
    expect(w.clock.alarm).toBeNull();
    expect(w.db.prepare('select count(*) n from push').get()).toEqual({ n: 0 });
  });
  it('تأخّر الخادم ساعة لا يرسل تذكيرًا فات وقته', async () => {
    const w = await world();
    await w.call('alerts/set', { ...DEFAULTS, city: w.city });
    await w.call('alerts/on', w.sub);
    vi.setSystemTime(muscat(DAY, '12:50'));
    await w.vault.alarm();
    expect(w.inbox).toEqual([]);
    await w.until(muscat(DAY, '15:00'));
    expect(w.inbox.map((m) => m.title)).toEqual(['العصر بعد ٢٠ دقيقة']);
  });
  it('من لم يدخل لا يرى شيئًا، والمدخلات التالفة تُرفض', async () => {
    const w = await world();
    const stranger = browserOn(w.vault);
    for (const [path, body] of [['alerts'], ['alerts/set', '{}'], ['alerts/on', '{}'], ['alerts/test', '{}']] as [string, string?][])
      expect((await stranger.send(path, { ...(body && { method: 'POST', body }), headers: { 'x-n': '1' } })).status, path).toBe(401);
    expect((await w.call('alerts/set', { ...DEFAULTS })).status).toBe(400);
    expect((await w.call('alerts/set', { ...DEFAULTS, city: w.city, adjust: { asr: 90 } })).status).toBe(400);
    expect((await w.call('alerts/on', { ...w.sub, endpoint: 'https://evil.test/' })).status).toBe(400);
  });
});

describe('المواقيت في الواجهة', () => {
  const known = { times: { [DAY]: TIMES, '2030-01-18': { ...TIMES, fajr: '05:29' } }, adjust: { asr: 3 } };
  const next = (now: number) => nextPrayer(known, DAY, '2030-01-18', now);
  it('القادمة بعد تعديل المسجد، وبعد العشاء فجر الغد، ولا شيء بلا مواقيت', () => {
    expect(next(15 * 60 + 17)).toEqual({ prayer: 'asr', at: 15 * 60 + 19, left: 2 });
    expect(next(18 * 60 + 52)).toEqual({ prayer: 'fajr', at: 5 * 60 + 29, left: 10 * 60 + 37 });
    expect(nextPrayer(null, DAY, DAY, 600)).toBeNull();
  });
  it('الصياغة', () => {
    expect([clock(0), clock(12 * 60 + 15), clock(18 * 60 + 2)]).toEqual(['١٢:٠٠', '١٢:١٥', '٦:٠٢']);
    expect([leftText(40), leftText(60), leftText(125)]).toEqual(['٤٠ د', '١ س', '٢ س و٥ د']);
  });
  it('ورد القرآن لا يُعدّ صلاة', () => {
    expect(prayersOn([{ day: DAY, item: 'quran', how: 'done' }, { day: DAY, item: 'fajr', how: 'group' }], DAY)).toBe(1);
  });
});
