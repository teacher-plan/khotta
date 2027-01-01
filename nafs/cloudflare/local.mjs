/** الخزنة نفسها فوق SQLite في Node، للاختبارات. */
import { DatabaseSync } from 'node:sqlite';
import { Vault } from './vault.mjs';

/** net: بديل الاتصال الخارجي، فلا تخرج الاختبارات إلى الشبكة. */
export function localVault(net = async () => new Response('', { status: 503 })) {
  const db = new DatabaseSync(':memory:');
  const exec = (sql, ...params) => {
    const rows = db.prepare(sql).all(...params);
    return { toArray: () => rows.map((r) => ({ ...r })) };
  };
  const clock = { alarm: null };
  const storage = { sql: { exec }, setAlarm: async (t) => void (clock.alarm = t), deleteAlarm: async () => void (clock.alarm = null) };
  const vault = new Vault({ storage }, {}, net);
  return { vault, db, clock, env: { VAULT: { idFromName: (n) => n, get: () => vault } } };
}
