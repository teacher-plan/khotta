/** غلاف صغير لـ IndexedDB: مخزن للسجلات ومخزن لمؤشّر المزامنة. */
import { TABLES } from './schema.ts';

const NAME = 'nafs';

const wait = <T>(r: IDBRequest<T>) =>
  new Promise<T>((ok, no) => {
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });

export interface Disk {
  all(): Promise<unknown[]>;
  getCursor(): Promise<number>;
  getVault(): Promise<unknown>;
  setVault(vault: object | null): Promise<void>;
  write(puts: { key: string }[], deletes: string[], cursor?: number): Promise<void>;
  clear(): Promise<void>;
}

export async function openDisk(): Promise<Disk> {
  const open = indexedDB.open(NAME, 1);
  open.onupgradeneeded = () => {
    open.result.createObjectStore('records', { keyPath: 'key' });
    open.result.createObjectStore('meta');
  };
  const db = await wait(open);
  // نسخة أحدث من التطبيق في نافذة أخرى تحتاج إلى الترقية
  db.onversionchange = () => db.close();

  const commit = (run: (tx: IDBTransaction) => void) =>
    new Promise<void>((ok, no) => {
      const tx = db.transaction(['records', 'meta'], 'readwrite');
      tx.oncomplete = () => ok();
      tx.onerror = tx.onabort = () => no(tx.error);
      run(tx);
    });

  return {
    all: () => wait(db.transaction('records').objectStore('records').getAll()),
    getCursor: async () => {
      const meta = db.transaction('meta').objectStore('meta');
      const [cursor, tables] = await Promise.all([wait(meta.get('cursor')), wait(meta.get('tables'))]);
      // النسخة السابقة تجاهلت صفوف الجداول التي لا تعرفها، فنقرأ من البداية بعد إضافة جدول
      return tables === TABLES.length ? ((cursor as number | undefined) ?? 0) : 0;
    },
    getVault: async () => (await wait(db.transaction('meta').objectStore('meta').get('vault'))) ?? null,
    setVault: (vault) => commit((tx) => void (vault ? tx.objectStore('meta').put(vault, 'vault') : tx.objectStore('meta').delete('vault'))),
    write: (puts, deletes, cursor) =>
      commit((tx) => {
        const s = tx.objectStore('records');
        for (const p of puts) s.put(p);
        for (const k of deletes) s.delete(k);
        if (cursor !== undefined) {
          tx.objectStore('meta').put(cursor, 'cursor');
          tx.objectStore('meta').put(TABLES.length, 'tables');
        }
      }),
    clear: () =>
      commit((tx) => {
        tx.objectStore('records').clear();
        tx.objectStore('meta').clear();
      }),
  };
}
