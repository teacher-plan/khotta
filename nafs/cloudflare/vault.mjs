/**
 * خزنة شخص واحد (Durable Object بقاعدة SQLite).
 * لا تعرف ما بداخلها: الصفوف تصل مشفّرة، والرمز لا يصل أبدًا، بل قيمة مشتقّة منه لا يُستخرج منها المفتاح.
 * لا يُكتب شيء في السجلّات.
 */
import { Alerts } from './alerts.mjs';

const COOKIE = '__Host-n';
const FREE_TRIES = 5;
const MAX_BLOB = 16_000;
const MAX_ROWS = 50_000;
const PAGE = 500;

const b64 = (bytes) => btoa(String.fromCharCode(...bytes));
const hash = async (text) => b64(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))));
const text = (v, max) => typeof v === 'string' && v.length > 0 && v.length <= max;
const validLock = (l) => l && text(l.salt, 64) && text(l.auth, 64) && text(l.wrapped, 200) && Number.isInteger(l.iterations) && l.iterations >= 100_000;

export class Vault {
  constructor(ctx, env, net = (...a) => fetch(...a)) {
    this.ctx = ctx;
    this.sql = ctx.storage.sql;
    this.sql.exec('create table if not exists meta (k text primary key, v text not null)');
    this.sql.exec('create table if not exists sessions (hash text primary key)');
    this.sql.exec('create table if not exists rows (id text primary key, rev integer not null unique, blob text not null)');
    this.alerts = new Alerts(ctx, this, net, env?.CITY);
  }
  alarm() {
    return this.alerts.alarm();
  }

  get(k) {
    return this.sql.exec('select v from meta where k = ?', k).toArray()[0]?.v ?? null;
  }
  set(k, v) {
    this.sql.exec('insert into meta (k, v) values (?, ?) on conflict (k) do update set v = excluded.v', k, String(v));
  }
  setLock(lock, authHash) {
    this.set('salt', lock.salt);
    this.set('iterations', lock.iterations);
    this.set('wrapped', lock.wrapped);
    this.set('auth', authHash);
  }
  nextRev() {
    const rev = Number(this.get('rev') ?? 0) + 1;
    this.set('rev', rev);
    return rev;
  }

  async fetch(request) {
    const url = new URL(request.url);
    const reply = (status, body, headers = {}) =>
      new Response(JSON.stringify(body), {
        status,
        headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...headers },
      });

    // الطلبات من صفحة أخرى لا تستطيع إرسال هذه الترويسة
    if (request.headers.get('x-n') !== '1') return reply(403, { error: 'forbidden' });
    const origin = request.headers.get('origin');
    if (origin && origin !== url.origin) return reply(403, { error: 'forbidden' });

    let body = {};
    if (request.method === 'POST') {
      const raw = await request.text();
      if (raw.length > MAX_BLOB + 1000) return reply(413, { error: 'too_large' });
      try {
        body = JSON.parse(raw);
      } catch {
        return reply(400, { error: 'bad_request' });
      }
      if (!body || typeof body !== 'object') return reply(400, { error: 'bad_request' });
    }

    const token = (request.headers.get('cookie') ?? '').match(/(?:^|;\s*)__Host-n=([\w-]{20,})/)?.[1];
    const session = token ? await hash(token) : '';
    const signedIn = Boolean(session) && this.sql.exec('select 1 as x from sessions where hash = ?', session).toArray().length > 0;
    const route = `${request.method} ${url.pathname.replace(/^\/api\//, '')}`;

    const open = async () => {
      const fresh = `${crypto.randomUUID()}${crypto.randomUUID()}`;
      this.sql.exec('insert into sessions (hash) values (?)', await hash(fresh));
      return { 'set-cookie': `${COOKIE}=${fresh}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=34560000` };
    };

    if (route === 'GET state') {
      const vid = this.get('vid');
      return reply(200, vid ? { exists: true, vid, salt: this.get('salt'), iterations: Number(this.get('iterations')), signedIn } : { exists: false });
    }

    if (route === 'POST create') {
      if (!validLock(body)) return reply(400, { error: 'bad_request' });
      const authHash = await hash(body.auth);
      if (this.get('vid')) return reply(409, { error: 'exists' });
      const vid = crypto.randomUUID();
      this.set('vid', vid);
      this.setLock(body, authHash);
      return reply(200, { vid }, await open());
    }

    if (route === 'POST enter') {
      if (!this.get('vid') || !text(body.auth, 64)) return reply(400, { error: 'bad_request' });
      const left = Number(this.get('until') ?? 0) - Date.now();
      if (left > 0) return reply(429, { wait: Math.ceil(left / 1000) });
      // تُحسب المحاولة قبل التحقّق، فلا تنفع محاولات متزامنة
      const fails = Number(this.get('fails') ?? 0) + 1;
      const wait = fails < FREE_TRIES ? 0 : Math.min(3600, 30 * 2 ** (fails - FREE_TRIES));
      this.set('fails', fails);
      this.set('until', Date.now() + wait * 1000);
      if ((await hash(body.auth)) !== this.get('auth')) return reply(401, { wait });
      this.set('fails', 0);
      this.set('until', 0);
      return reply(200, { vid: this.get('vid'), wrapped: this.get('wrapped') }, await open());
    }

    if (!signedIn) return reply(401, { error: 'signed_out' });

    if (route === 'POST passcode') {
      if (!validLock(body)) return reply(400, { error: 'bad_request' });
      this.setLock(body, await hash(body.auth));
      this.sql.exec('delete from sessions where hash <> ?', session);
      this.sql.exec('delete from push where session <> ?', session);
      return reply(200, {});
    }
    if (route === 'POST leave') {
      this.sql.exec('delete from sessions where hash = ?', session);
      this.sql.exec('delete from push where session = ?', session);
      await this.alerts.schedule();
      return reply(200, {});
    }
    if (route === 'POST erase') {
      for (const t of ['rows', 'sessions', 'meta', 'push']) this.sql.exec(`delete from ${t}`);
      await this.ctx.storage.deleteAlarm();
      return reply(200, {});
    }
    if (route === 'GET rows') {
      const after = Number(url.searchParams.get('after') ?? 0);
      if (!Number.isInteger(after)) return reply(400, { error: 'bad_request' });
      return reply(200, { rows: this.sql.exec('select id, rev, blob from rows where rev > ? order by rev limit ?', after, PAGE).toArray(), page: PAGE });
    }
    if (route === 'GET row') {
      return reply(200, { row: this.sql.exec('select id, rev, blob from rows where id = ?', url.searchParams.get('id') ?? '').toArray()[0] ?? null });
    }
    if (route === 'POST write') {
      if (!text(body.id, 64) || !text(body.blob, MAX_BLOB)) return reply(400, { error: 'bad_request' });
      const row = this.sql.exec('select id, rev, blob from rows where id = ?', body.id).toArray()[0] ?? null;
      // يُكتب فقط فوق النسخة التي بُني عليها التعديل
      if ((row?.rev ?? null) !== (body.base ?? null)) return reply(409, { row });
      if (!row && this.sql.exec('select count(*) as n from rows').toArray()[0].n >= MAX_ROWS) return reply(507, { error: 'full' });
      const rev = this.nextRev();
      this.sql.exec('insert into rows (id, rev, blob) values (?, ?, ?) on conflict (id) do update set rev = excluded.rev, blob = excluded.blob', body.id, rev, body.blob);
      return reply(200, { rev });
    }
    const alerts = await this.alerts.handle(route, body, session, url.origin);
    if (alerts) return reply(...alerts);
    return reply(404, { error: 'not_found' });
  }
}

export default { fetch: () => new Response(null, { status: 404 }) };
