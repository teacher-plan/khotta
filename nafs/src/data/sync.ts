/**
 * المزامنة: نسحب الجديد، ثم ندفع تغييراتنا.
 * كل تعديل يُرسل مشروطًا بالنسخة التي بُني عليها، فإن سبقه تعديل من جهاز آخر
 * لا يُكتب فوقه: نحتفظ بالنسختين ونسأل المستخدم.
 */
import type { Rec, Store } from './store.ts';
import { TABLES, type TableName, type Tables } from './schema.ts';

export interface RemoteRow {
  id: string;
  rev: number;
  data: Tables[TableName];
}
export interface Remote {
  /** null = يوجد صفّ بالرقم نفسه. */
  insert(table: TableName, id: string, data: Tables[TableName]): Promise<number | null>;
  /** null = تغيّرت النسخة أو حُذف الصف. */
  update(table: TableName, id: string, base: number, data: Tables[TableName]): Promise<number | null>;
  delete(table: TableName, id: string, base: number): Promise<boolean>;
  get(table: TableName, id: string): Promise<RemoteRow | null>;
  changes(table: TableName, after: number): Promise<RemoteRow[]>;
  deletions(after: number): Promise<{ row_id: string; rev: number }[]>;
  log(code: 'sync_failed' | 'conflict' | 'conflict_resolved' | 'export'): Promise<void>;
}

const same = (a: object, b: object) => {
  const sorted = (o: object) => JSON.stringify(Object.entries(o).sort(([x], [y]) => (x < y ? -1 : 1)));
  return sorted(a) === sorted(b);
};

/** يعيد عدد التعارضات الجديدة. */
export async function syncOnce(store: Store, remote: Remote): Promise<number> {
  const conflicts = (await pull(store, remote)) + (await push(store, remote));
  if (conflicts) await remote.log('conflict').catch(() => {});
  return conflicts;
}

async function pull(store: Store, remote: Remote): Promise<number> {
  const after = store.cursor;
  // الحذف يُقرأ أولًا: صفّ حُذف ثم أُعيد إنشاؤه يعود من قائمة التغييرات
  const gone = await remote.deletions(after);
  const changed = await Promise.all(TABLES.map(async (t) => [t, await remote.changes(t, after)] as const));

  const puts: Rec[] = [];
  const deletes: string[] = [];
  let cursor = after;
  let conflicts = 0;

  const byId = new Map(store.rawAll().map((r) => [r.id, r]));
  const revived = new Set(changed.flatMap(([, rows]) => rows.map((r) => r.id)));
  for (const d of gone) {
    cursor = Math.max(cursor, d.rev);
    const local = byId.get(d.row_id);
    if (!local || revived.has(d.row_id) || (local.rev ?? Infinity) > d.rev) continue;
    // عُدّل هنا بعد أن حُذف هناك: لا نُضيّع ما كُتب، بل يعود صفًّا جديدًا
    if (local.dirty && !local.deleted) puts.push({ ...local, rev: null, conflict: null });
    else deletes.push(local.key);
  }
  for (const [table, rows] of changed)
    for (const row of rows) {
      cursor = Math.max(cursor, row.rev);
      const next = merge(store.raw(table, row.id), table, row);
      if (!next) continue;
      if (next.conflict) conflicts++;
      puts.push(next);
    }
  await store.apply(puts, deletes, cursor);
  return conflicts;
}

/** يقرّر مصير صفّ وصل من الخادم. null = لا شيء يتغيّر. */
function merge(local: Rec | undefined, table: TableName, row: RemoteRow): Rec | null {
  const clean: Rec = {
    key: `${table}/${row.id}`, table, id: row.id, data: row.data, rev: row.rev, dirty: false, deleted: false, conflict: null,
  };
  if (!local) return clean;
  if (local.rev === row.rev) return null;
  // حُذف هنا وعُدّل هناك: التعديل أحدث، فيعود ولا يضيع
  if (!local.dirty || local.deleted || same(local.data, row.data)) return clean;
  // الإعدادات وعلامات الصلاة ليست نصوصًا تضيع: آخر اختيار على هذا الجهاز يكفي
  if (['settings', 'worship', 'money_setup', 'move_setup'].includes(table)) return { ...local, rev: row.rev };
  return { ...local, conflict: { data: row.data, rev: row.rev } };
}

async function push(store: Store, remote: Remote): Promise<number> {
  const waiting = store.rawAll().filter((r) => r.dirty && !r.conflict);
  const order = (r: Rec) => (r.deleted ? TABLES.length + (TABLES.length - TABLES.indexOf(r.table)) : TABLES.indexOf(r.table));
  waiting.sort((a, b) => order(a) - order(b));

  let conflicts = 0;
  for (const sent of waiting) {
    if (sent.deleted) {
      const done = sent.rev === null || (await remote.delete(sent.table, sent.id, sent.rev));
      if (store.raw(sent.table, sent.id) !== sent) continue; // تغيّر أثناء الإرسال؛ دوره في المرة القادمة
      const row = done ? null : await remote.get(sent.table, sent.id);
      if (row) await store.apply([merge(sent, sent.table, row) ?? sent]);
      else await store.apply([], [sent.key]);
      continue;
    }
    const rev =
      sent.rev === null
        ? await remote.insert(sent.table, sent.id, sent.data)
        : await remote.update(sent.table, sent.id, sent.rev, sent.data);
    const now = store.raw(sent.table, sent.id);
    if (rev !== null) {
      // إن عدّل المستخدم أثناء الإرسال يبقى تعديله منتظرًا فوق النسخة الجديدة
      if (now) await store.apply([{ ...now, rev, dirty: now !== sent }]);
      continue;
    }
    const row = await remote.get(sent.table, sent.id);
    if (!now || now.deleted) continue;
    const next = row ? merge(now, sent.table, row) : { ...now, rev: null };
    if (!next) continue;
    if (next.conflict) conflicts++;
    await store.apply([next]);
  }
  return conflicts;
}
