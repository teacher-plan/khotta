/**
 * مصدر الحقيقة للواجهة: كل البيانات في الذاكرة، وكل تغيير يُكتب على الجهاز أولًا.
 * المزامنة (sync.ts) تعمل فوقه، والتطبيق كامل بدونها.
 */
import { openDisk, type Disk } from './idb.ts';
import type { Saved } from './cloud.ts';
import type { TableName, Tables } from './schema.ts';

export interface Rec<T extends TableName = TableName> {
  key: string;
  table: T;
  id: string;
  data: Tables[T];
  /** آخر نسخة نعرفها على الخادم. null = لم يصل إليه بعد. */
  rev: number | null;
  dirty: boolean;
  deleted: boolean;
  /** نسخة الخادم المختلفة، بانتظار اختيار المستخدم. */
  conflict: { data: Tables[T]; rev: number } | null;
}

const keyOf = (table: TableName, id: string) => `${table}/${id}`;

export class Store {
  cursor = 0;
  /** false = المتصفّح منع التخزين، فالبيانات تضيع عند الإغلاق. */
  durable = true;
  version = 0;
  private records = new Map<string, Rec>();
  private listeners = new Set<() => void>();
  private disk: Disk | null = null;
  private queue: Promise<unknown> = Promise.resolve();
  onLocalChange: () => void = () => {};

  async open(disk: () => Promise<Disk> = openDisk): Promise<void> {
    try {
      this.disk = await disk();
      await this.reload();
    } catch {
      this.disk = null;
      this.durable = false;
    }
    this.emit();
  }

  /** يعيد القراءة من الجهاز، لأن نافذة أخرى قد تكون غيّرت شيئًا. */
  async reload(): Promise<void> {
    await this.queue;
    if (!this.disk) return;
    const before = this.version;
    const [rows, cursor] = await Promise.all([this.disk.all(), this.disk.getCursor()]);
    if (this.version !== before) return;
    this.records = new Map((rows as Rec[]).map((r) => [r.key, r]));
    this.cursor = cursor;
    this.emit();
  }

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => void this.listeners.delete(fn);
  };
  private emit() {
    this.version++;
    for (const fn of this.listeners) fn();
  }

  raw = <T extends TableName>(table: T, id: string) =>
    this.records.get(keyOf(table, id)) as Rec<T> | undefined;
  rawAll = (): Rec[] => [...this.records.values()];

  get<T extends TableName>(table: T, id: string): Tables[T] | undefined {
    const r = this.raw(table, id);
    return r && !r.deleted ? r.data : undefined;
  }
  list<T extends TableName>(table: T): (Tables[T] & { id: string })[] {
    const out: (Tables[T] & { id: string })[] = [];
    for (const r of this.records.values())
      if (r.table === table && !r.deleted) out.push({ ...(r.data as Tables[T]), id: r.id });
    return out;
  }

  /** يعيد true إذا كُتب على الجهاز فعلًا. */
  async put<T extends TableName>(table: T, id: string, data: Tables[T]): Promise<boolean> {
    const old = this.raw(table, id);
    const ok = this.apply([
      { key: keyOf(table, id), table, id, data, rev: old?.rev ?? null, dirty: true, deleted: false, conflict: old?.conflict ?? null },
    ]);
    this.onLocalChange();
    return ok;
  }

  async remove(table: TableName, id: string): Promise<boolean> {
    const old = this.raw(table, id);
    if (!old) return true;
    const ok =
      old.rev === null
        ? this.apply([], [old.key])
        : // المحتوى يُمحى من الجهاز فورًا، ويبقى الرقم حتى يُحذف من الخادم
          this.apply([{ ...old, data: {} as Tables[TableName], dirty: true, deleted: true, conflict: null }]);
    this.onLocalChange();
    return ok;
  }

  resolve(table: TableName, id: string, keep: 'mine' | 'theirs'): Promise<boolean> {
    const r = this.raw(table, id);
    if (!r?.conflict) return Promise.resolve(true);
    const next: Rec =
      keep === 'mine'
        ? { ...r, rev: r.conflict.rev, dirty: true, conflict: null }
        : { ...r, data: r.conflict.data, rev: r.conflict.rev, dirty: false, conflict: null };
    const ok = this.apply([next]);
    this.onLocalChange();
    return ok;
  }

  /** كتابة مجمّعة في الذاكرة ثم على الجهاز بمعاملة واحدة. */
  apply(puts: Rec[], deletes: string[] = [], cursor?: number): Promise<boolean> {
    for (const r of puts) this.records.set(r.key, r);
    for (const k of deletes) this.records.delete(k);
    if (cursor !== undefined) this.cursor = cursor;
    this.emit();
    const disk = this.disk;
    if (!disk) return Promise.resolve(false);
    const done = this.queue.then(() => disk.write(puts, deletes, cursor)).then(
      () => true,
      () => {
        this.durable = false;
        this.emit();
        return false;
      },
    );
    this.queue = done;
    return done;
  }

  getVault = async (): Promise<Saved | null> => ((await this.disk?.getVault().catch(() => null)) as Saved | null | undefined) ?? null;
  setVault = (vault: Saved | null): Promise<boolean> =>
    this.disk ? this.disk.setVault(vault).then(() => true, () => false) : Promise.resolve(false);

  /** يجهّز ما على الجهاز لخزنة جديدة: كل سجلّ كأنه لم يُرسل بعد. */
  rebase(): Promise<boolean> {
    const all = this.rawAll();
    return this.apply(
      all.filter((r) => !r.deleted).map((r) => ({ ...r, rev: null, dirty: true, conflict: null })),
      all.filter((r) => r.deleted).map((r) => r.key),
      0,
    );
  }

  async wipe(): Promise<void> {
    this.records.clear();
    this.cursor = 0;
    this.emit();
    await this.queue;
    await this.disk?.clear();
  }

  export(now = new Date()): string {
    const tables: Record<string, unknown[]> = {};
    for (const r of this.records.values()) if (!r.deleted) (tables[r.table] ??= []).push({ id: r.id, ...r.data });
    return JSON.stringify({ app: 'nafs', format: 1, exported_at: now.toISOString(), tables }, null, 2);
  }
}

export const store = new Store();
