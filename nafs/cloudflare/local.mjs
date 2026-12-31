/** الخزنة نفسها فوق SQLite في Node، للاختبارات. */
import { DatabaseSync } from 'node:sqlite';
import { Vault } from './vault.mjs';

export function localVault() {
  const db = new DatabaseSync(':memory:');
  const exec = (sql, ...params) => {
    const rows = db.prepare(sql).all(...params);
    return { toArray: () => rows.map((r) => ({ ...r })) };
  };
  const vault = new Vault({ storage: { sql: { exec } } });
  return { vault, db, env: { VAULT: { idFromName: (n) => n, get: () => vault } } };
}
