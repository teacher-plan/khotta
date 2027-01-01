/**
 * التذكيرات داخل الخزنة: تجلب المواقيت مرتين في اليوم، وتضبط منبّهًا واحدًا لأقرب تذكير.
 * تعرف المدينة ومواعيد التذكير، ولا تعرف ما سُجّل، لأنه مشفّر.
 */
import { DEFAULTS, dayAt, eventsOn, parsePage, plusDays, PRAYERS, SOURCE } from './prayer.mjs';
import { newVapid, pushRequest, validSub } from './push.mjs';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const AHEAD = 7;
const KEEP = 30;

export class Alerts {
  /** place: «رقم:اسم» مدينة البداية، من إعداد النشر لا من المستودع. */
  constructor(ctx, vault, net, place) {
    this.ctx = ctx;
    this.sql = ctx.storage.sql;
    this.vault = vault;
    this.net = net;
    this.busy = null;
    const [id, name] = (place ?? '').split(':');
    this.place = name ? { id: Number(id), name } : null;
    this.sql.exec('create table if not exists push (endpoint text primary key, p256dh text not null, auth text not null, session text not null)');
  }
  read(k, none) {
    const v = this.vault.get(k);
    return v === null ? none : JSON.parse(v);
  }
  write(k, v) {
    this.vault.set(k, JSON.stringify(v));
  }
  get cfg() {
    return { ...DEFAULTS, city: this.place, ...this.read('remind', {}) };
  }
  subs() {
    return this.sql.exec('select * from push').toArray();
  }

  /** يعيد [الحالة، المحتوى]، أو null إن لم يكن الطلب له. */
  async handle(route, body, session, origin) {
    if (route === 'GET alerts') {
      const today = dayAt(Date.now());
      // أول مرة ينتظر المواقيت، وبعدها يعرض المحفوظ ويحدّثه وراءه
      if (this.cfg.city && !this.read('times', {})[today]) await this.refresh();
      else if (this.stale()) void this.refresh();
      return [200, await this.view(session)];
    }
    if (route === 'POST alerts/set') {
      const cfg = this.clean(body);
      if (!cfg) return [400, { error: 'bad_request' }];
      const moved = cfg.city.name !== this.cfg.city?.name;
      this.write('remind', cfg);
      if (moved) {
        this.write('times', {});
        this.write('fetched', { at: 0, tried: 0 });
        await this.refresh();
      }
      this.restart();
      await this.schedule();
      return [200, await this.view(session)];
    }
    if (route === 'POST alerts/on') {
      if (!validSub(body)) return [400, { error: 'bad_request' }];
      this.sql.exec('delete from push where session = ?', session);
      this.sql.exec('insert or replace into push (endpoint, p256dh, auth, session) values (?, ?, ?, ?)', body.endpoint, body.p256dh, body.auth, session);
      this.write('contact', origin);
      this.restart();
      await this.schedule();
      return [200, await this.view(session)];
    }
    if (route === 'POST alerts/off') {
      this.sql.exec('delete from push where session = ?', session);
      await this.schedule();
      return [200, await this.view(session)];
    }
    if (route === 'POST alerts/test') {
      const mine = this.subs().filter((s) => s.session === session);
      const ok = await this.send(mine, { title: 'الإشعارات تعمل', body: 'ستصلك التذكيرات هكذا.', tag: 'test', url: 'worship' }, 60);
      return [200, { sent: ok > 0 }];
    }
    return null;
  }
  clean(b) {
    const { id, name } = b.city ?? {};
    if (!Number.isInteger(id) || id < 0 || id > 999 || typeof name !== 'string' || !name.trim() || name.length > 40) return null;
    const cfg = { city: { id, name }, adjust: {} };
    for (const k of ['before20', 'before10', 'at', 'morning', 'evening', 'night']) cfg[k] = b[k] !== false;
    for (const p of PRAYERS) {
      const n = b.adjust?.[p] ?? 0;
      if (!Number.isInteger(n) || Math.abs(n) > 30) return null;
      if (n) cfg.adjust[p] = n;
    }
    return cfg;
  }
  async view(session) {
    const subs = this.subs();
    return {
      key: (await this.vapid()).key, remind: this.cfg, on: subs.some((s) => s.session === session), devices: subs.length,
      times: this.read('times', {}), fetched: this.read('fetched', { at: 0 }).at,
    };
  }
  async vapid() {
    const made = this.read('vapid', null);
    if (made) return made;
    const fresh = await newVapid();
    // طلبان متزامنان: يبقى الأول
    if (!this.read('vapid', null)) this.write('vapid', fresh);
    return this.read('vapid', null);
  }

  nextRefresh() {
    const { at = 0, tried = 0 } = this.read('fetched', {});
    return tried > at ? tried + HOUR : at + 12 * HOUR;
  }
  stale() {
    return Boolean(this.cfg.city) && this.nextRefresh() <= Date.now();
  }
  refresh() {
    this.busy ??= this.fetchTimes().finally(() => (this.busy = null));
    return this.busy;
  }
  /** اليوم وغدًا يُجلبان كل مرة ليصل أي تعديل، والأيام بعدهما مرة واحدة احتياطًا لانقطاع الموقع. */
  async fetchTimes() {
    const now = Date.now();
    const today = dayAt(now);
    const had = this.read('times', {});
    const got = {};
    let ok = true;
    for (let i = 0; i < AHEAD && ok; i++) {
      const day = plusDays(today, i);
      if (i > 1 && had[day]) continue;
      const times = await this.ask(day).catch(() => null);
      if (times) got[day] = times;
      else ok = false;
    }
    const all = { ...this.read('times', {}), ...got };
    const oldest = plusDays(today, -KEEP);
    this.write('times', Object.fromEntries(Object.entries(all).filter(([d]) => d >= oldest)));
    this.write('fetched', { at: ok ? now : (this.read('fetched', {}).at ?? 0), tried: now });
  }
  async ask(day, again = true) {
    const { city } = this.cfg;
    const [year, month, d] = day.split('-').map(Number);
    const res = await this.net(SOURCE, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ year, month, day: d, CityID: city.id, B1: 'x' }).toString(),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) return null;
    const r = parsePage(await res.text(), city.name, day);
    if (r?.id !== undefined && again) {
      this.write('remind', { ...this.cfg, city: { ...city, id: r.id } });
      return this.ask(day, false);
    }
    return r?.times ?? null;
  }

  /** ما قبل هذه اللحظة لا يُرسل: بداية التفعيل، أو آخر ما أُرسل. */
  restart() {
    this.write('cursor', Date.now());
  }
  upcoming(now) {
    const day = dayAt(now);
    const [all, cfg] = [this.read('times', {}), this.cfg];
    return [-1, 0, 1].flatMap((i) => eventsOn(plusDays(day, i), all, cfg));
  }
  async schedule() {
    if (!this.cfg.city || !this.subs().length) return this.ctx.storage.deleteAlarm();
    const now = Date.now();
    const cursor = this.read('cursor', now);
    const next = this.upcoming(now).find((e) => e.t > cursor)?.t ?? Infinity;
    await this.ctx.storage.setAlarm(Math.max(now + 1000, Math.min(next, this.nextRefresh())));
  }
  async alarm() {
    try {
      const now = Date.now();
      const cursor = this.read('cursor', now);
      const due = this.upcoming(now).filter((e) => e.t > cursor && e.t <= now);
      // يُعلَّم قبل الإرسال: الفائت أهون من المكرّر
      if (due.length) this.write('cursor', due.at(-1).t);
      for (const { t, late, ...e } of due) if (now - t <= late * MINUTE) await this.send(this.subs(), e, late * 60);
      if (this.stale()) await this.refresh();
    } finally {
      await this.schedule();
    }
  }
  async send(subs, message, ttl) {
    const vapid = await this.vapid();
    const contact = this.read('contact', '');
    const done = await Promise.all(subs.map(async (s) => {
      for (let attempt = 0; attempt < 2; attempt++) {
        const res = await this.net(s.endpoint, { ...(await pushRequest(s, JSON.stringify(message), vapid, contact, ttl)), signal: AbortSignal.timeout(10_000) }).catch(() => null);
        if (res?.ok) return true;
        // الجهاز ألغى الإشعارات أو حذف التطبيق
        if (res?.status === 404 || res?.status === 410) {
          this.sql.exec('delete from push where endpoint = ?', s.endpoint);
          return false;
        }
        if (res && res.status < 500 && res.status !== 429) return false;
      }
      return false;
    }));
    return done.filter(Boolean).length;
  }
}
