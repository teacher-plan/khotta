/** الاتصال بالخزنة: ينفّذ ما تحتاجه المزامنة، ولا يرسل إلا مشفّرًا. */
import type { DayTimes, Remind } from '../../cloudflare/prayer.mjs';
import type { Lock, rowCipher } from './crypto.ts';
import type { TableName, Tables } from './schema.ts';
import type { Remote, RemoteRow } from './sync.ts';

/** رمز الحالة فقط، بلا أي محتوى. */
export class VaultError extends Error {
  status: number;
  constructor(status: number) {
    super(`vault:${status}`);
    this.status = status;
  }
}
export type VaultState = { exists: false } | { exists: true; vid: string; salt: string; iterations: number; signedIn: boolean };
/** ما يعرفه الخادم عن التذكيرات. on: هذا الجهاز مفعّل. */
export interface AlertsView {
  key: string;
  remind: Remind;
  on: boolean;
  devices: number;
  times: Record<string, DayTimes>;
  fetched: number;
}
interface Row {
  id: string;
  rev: number;
  blob: string;
}
type Fetcher = (path: string, init: RequestInit) => Promise<Response>;

const browser: Fetcher = (path, init) => fetch(`./api/${path}`, { ...init, credentials: 'same-origin', cache: 'no-store' });

export function vaultApi(send: Fetcher = browser) {
  const call = async (path: string, body?: object, ms = 15_000) => {
    const res = await send(path, {
      method: body ? 'POST' : 'GET',
      headers: { 'x-n': '1', ...(body && { 'content-type': 'application/json' }) },
      ...(body && { body: JSON.stringify(body) }),
      signal: AbortSignal.timeout(ms),
    });
    // استضافة بلا خزنة تعيد صفحة HTML
    if (!res.headers.get('content-type')?.includes('json')) throw new VaultError(res.ok ? 404 : res.status);
    return { status: res.status, data: (await res.json()) as Record<string, unknown> };
  };
  const must = async (path: string, body?: object, ms?: number) => {
    const r = await call(path, body, ms);
    if (r.status !== 200) throw new VaultError(r.status);
    return r.data;
  };
  return {
    state: async (ms?: number) => (await must('state', undefined, ms)) as unknown as VaultState,
    create: async (lock: Lock & { auth: string }) => (await must('create', lock)).vid as string,
    /** wait: ثوانٍ قبل المحاولة التالية. */
    async enter(auth: string): Promise<{ vid: string; wrapped: string } | { wait: number }> {
      const r = await call('enter', { auth });
      if (r.status === 200) return r.data as { vid: string; wrapped: string };
      if (r.status === 401 || r.status === 429) return { wait: Number(r.data.wait ?? 0) };
      throw new VaultError(r.status);
    },
    passcode: async (lock: Lock & { auth: string }) => void (await must('passcode', lock)),
    leave: async () => void (await must('leave', {})),
    erase: async () => void (await must('erase', {})),
    alerts: async () => (await must('alerts', undefined, 30_000)) as unknown as AlertsView,
    alertsSet: async (remind: Remind) => (await must('alerts/set', remind, 30_000)) as unknown as AlertsView,
    alertsOn: async (sub: { endpoint: string; p256dh: string; auth: string }) => (await must('alerts/on', sub)) as unknown as AlertsView,
    alertsOff: async () => (await must('alerts/off', {})) as unknown as AlertsView,
    alertsTest: async () => Boolean((await must('alerts/test', {})).sent),
    rows: async (after: number) => (await must(`rows?after=${after}`)) as unknown as { rows: Row[]; page: number },
    row: async (id: string) => (await must(`row?id=${encodeURIComponent(id)}`)).row as Row | null,
    async write(id: string, base: number | null, blob: string): Promise<{ rev: number } | { row: Row | null }> {
      const r = await call('write', { id, base, blob });
      if (r.status !== 200 && r.status !== 409) throw new VaultError(r.status);
      return r.data as { rev: number } | { row: Row | null };
    },
  };
}
export type VaultApi = ReturnType<typeof vaultApi>;

/** t الجدول، i الرقم، d المحتوى. المحذوف d = null، فلا يعرف الخادم أنه حذف. */
interface Payload {
  t: TableName;
  i: string;
  d: Tables[TableName] | null;
}

export function vaultRemote(api: VaultApi, cipher: Awaited<ReturnType<typeof rowCipher>>): Remote {
  const read = async (row: Row) => ({ rev: row.rev, ...((await cipher.open(row.id, row.blob)) as Payload) });
  const write = async (table: TableName, id: string, base: number | null, data: Tables[TableName] | null) => {
    const name = await cipher.name(table, id);
    return api.write(name, base, await cipher.seal(name, { t: table, i: id, d: data } satisfies Payload));
  };
  let batch: Awaited<ReturnType<typeof read>>[] = [];

  return {
    async insert(table, id, data) {
      let r = await write(table, id, null, data);
      // حُذف سابقًا: يعود فوق أثره
      if ('row' in r && r.row && (await read(r.row)).d === null) r = await write(table, id, r.row.rev, data);
      return 'rev' in r ? r.rev : null;
    },
    async update(table, id, base, data) {
      const r = await write(table, id, base, data);
      return 'rev' in r ? r.rev : null;
    },
    async delete(table, id, base) {
      return 'rev' in (await write(table, id, base, null));
    },
    async get(table, id) {
      const row = await api.row(await cipher.name(table, id));
      const p = row && (await read(row));
      return p?.d ? { id, rev: p.rev, data: p.d } : null;
    },
    /** تُسأل أولًا دائمًا، فتجلب الدفعة كلها مرة واحدة ثم تُقسَّم على الجداول. */
    async deletions(after) {
      batch = [];
      for (let last = after; ; ) {
        const { rows, page } = await api.rows(last);
        batch.push(...(await Promise.all(rows.map(read))));
        if (rows.length < page) break;
        last = rows.at(-1)!.rev;
      }
      return batch.filter((p) => p.d === null).map((p) => ({ row_id: p.i, rev: p.rev }));
    },
    changes: async (table) => batch.filter((p) => p.t === table && p.d).map((p): RemoteRow => ({ id: p.i, rev: p.rev, data: p.d! })),
    log: async () => {},
  };
}
