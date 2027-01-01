/** بوابة الرمز وحالة المزامنة كما تراهما الواجهة. */
import { makeLock, newMaster, rowCipher, tryCode, type Lock } from './crypto.ts';
import { face } from './face.ts';
import { store } from './store.ts';
import { syncOnce, type Remote } from './sync.ts';
import { vaultApi, vaultRemote, VaultError } from './vault.ts';

export type CloudState = 'off' | 'syncing' | 'synced' | 'offline' | 'failed';
/**
 * setup: لا خزنة بعد. enter: توجد خزنة وهذا الجهاز ليس داخلها. locked: الجهاز داخلها ومقفل.
 * gone: حُذفت الخزنة من جهاز آخر.
 */
export type Gate = 'loading' | 'setup' | 'enter' | 'locked' | 'gone' | 'open';
export type Tried = 'ok' | 'wrong' | 'unreachable' | { wait: number };

export interface Saved extends Lock {
  vid: string;
  master: Uint8Array<ArrayBuffer>;
}

const LOCK_AFTER = 5 * 60_000;

class Cloud {
  state: CloudState = 'off';
  gate: Gate = 'loading';
  private saved: Saved | null = null;
  private remote: Remote | null = null;
  private api = vaultApi();
  /** الاستضافة بلا خزنة: التطبيق يعمل على الجهاز وحده. */
  private absent = false;
  private listeners = new Set<() => void>();
  private running: Promise<void> | null = null;
  private again = false;
  private timer = 0;
  private hiddenAt = 0;
  private misses = 0;
  private notBefore = 0;

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => void this.listeners.delete(fn);
  };
  private set(change: { state?: CloudState; gate?: Gate }) {
    Object.assign(this, change);
    for (const fn of this.listeners) fn();
  }
  get linked() {
    return this.saved !== null;
  }

  async start(): Promise<void> {
    store.onLocalChange = () => this.later(1500);
    addEventListener('online', () => void (this.saved ? this.sync() : this.look()));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.hiddenAt = Date.now();
        return;
      }
      if (this.saved && this.gate === 'open' && this.hiddenAt && Date.now() - this.hiddenAt >= LOCK_AFTER) this.lock();
      else void this.sync();
    });
    this.saved = await store.getVault();
    if (this.saved) this.set({ gate: 'locked' });
    else await this.look();
  }

  /** جهاز بلا رمز محفوظ: هل توجد خزنة؟ إن تعذّر السؤال يعمل التطبيق على الجهاز، ويُعاد السؤال عند الاتصال. */
  private async look(): Promise<void> {
    if (this.absent) return this.set({ gate: 'open', state: 'off' });
    try {
      if (!navigator.onLine) throw new VaultError(0);
      this.set({ gate: (await this.api.state(5000)).exists ? 'enter' : 'setup' });
    } catch (e) {
      this.absent = e instanceof VaultError && e.status === 404;
      this.set({ gate: 'open', state: 'off' });
      if (!this.absent) setTimeout(() => void (this.saved || this.look()), 30_000);
    }
  }

  lock() {
    if (this.saved) this.set({ gate: 'locked' });
  }

  private async adopt(saved: Saved): Promise<void> {
    if (this.saved?.vid !== saved.vid) await store.rebase();
    this.saved = saved;
    await store.setVault(saved);
    await this.unlock();
    void this.sync();
  }
  private async unlock(): Promise<void> {
    this.remote = vaultRemote(this.api, await rowCipher(this.saved!.master));
    this.misses = 0;
    this.set({ gate: 'open' });
  }

  async create(code: string): Promise<Tried> {
    try {
      const master = newMaster();
      const { auth, ...lock } = await makeLock(code, master);
      const vid = await this.api.create({ ...lock, auth });
      await this.adopt({ ...lock, vid, master });
      return 'ok';
    } catch (e) {
      if (e instanceof VaultError && e.status === 409) this.set({ gate: 'enter' });
      return 'unreachable';
    }
  }

  /** يفتح القفل على الجهاز دون إنترنت، أو يدخل جهازًا جديدًا. */
  async open(code: string): Promise<Tried> {
    const s = this.saved;
    if (this.gate !== 'locked' || !s) return this.enter(code);
    const wait = Math.ceil((this.notBefore - Date.now()) / 1000);
    if (wait > 0) return { wait };
    const t = await tryCode(code, s);
    if (await t.open(s.wrapped)) {
      await this.unlock();
      void this.resume(t.auth);
      return 'ok';
    }
    // قد يكون الرمز تغيّر من جهاز آخر
    const now = navigator.onLine ? await this.api.state().catch(() => null) : null;
    if (now?.exists && now.vid === s.vid && now.salt !== s.salt) return this.enter(code);
    if (++this.misses >= 5) this.notBefore = Date.now() + Math.min(600, 15 * 2 ** (this.misses - 5)) * 1000;
    return 'wrong';
  }

  /** الوجه أو البصمة بدل كتابة الرمز، على جهاز داخل الخزنة أصلًا. */
  async openByFace(): Promise<boolean> {
    if (this.gate !== 'locked' || !this.saved || !(await face.verify())) return false;
    await this.unlock();
    void this.sync();
    return true;
  }

  private async enter(code: string): Promise<Tried> {
    try {
      const now = await this.api.state();
      if (!now.exists) {
        this.set({ gate: this.saved ? 'gone' : 'setup' });
        return 'unreachable';
      }
      const t = await tryCode(code, now);
      const r = await this.api.enter(t.auth);
      if ('wait' in r) return r.wait ? { wait: r.wait } : 'wrong';
      const master = await t.open(r.wrapped);
      if (!master) return 'wrong';
      await this.adopt({ vid: r.vid, salt: now.salt, iterations: now.iterations, wrapped: r.wrapped, master });
      return 'ok';
    } catch {
      return 'unreachable';
    }
  }

  /** بعد فتح القفل: يتأكّد أن الجلسة قائمة، ويجدّدها بالرمز نفسه إن انتهت. */
  private async resume(auth: string): Promise<void> {
    if (navigator.onLine) {
      const now = await this.api.state().catch(() => null);
      if (now?.exists && now.vid === this.saved?.vid && !now.signedIn) await this.api.enter(auth).catch(() => null);
    }
    await this.sync();
  }

  async changeCode(code: string): Promise<boolean> {
    const s = this.saved;
    if (!s) return false;
    try {
      const { auth, ...lock } = await makeLock(code, s.master);
      await this.api.passcode({ ...lock, auth });
      this.saved = { ...s, ...lock };
      return await store.setVault(this.saved);
    } catch {
      return false;
    }
  }

  private later(ms: number) {
    clearTimeout(this.timer);
    this.timer = window.setTimeout(() => void this.sync(), ms);
  }

  sync(): Promise<void> {
    if (this.running) {
      this.again = true;
      return this.running;
    }
    this.running = this.run().finally(() => {
      this.running = null;
      if (this.again) {
        this.again = false;
        void this.sync();
      }
    });
    return this.running;
  }

  private async run(): Promise<void> {
    if (!this.remote || this.gate !== 'open') return;
    if (!navigator.onLine) return this.set({ state: 'offline' });
    this.set({ state: 'syncing' });
    try {
      await syncOnce(store, this.remote);
      this.set({ state: 'synced' });
    } catch (e) {
      this.set({ state: navigator.onLine ? 'failed' : 'offline' });
      if (e instanceof VaultError && e.status === 401) await this.expelled();
      else this.later(60_000);
    }
  }
  /** الخادم لم يعد يعرف هذا الجهاز: تغيّر الرمز، أو حُذفت الخزنة. لا يُمسح شيء دون سؤال. */
  private async expelled(): Promise<void> {
    const now = await this.api.state().catch(() => null);
    if (now) this.set({ gate: now.exists && now.vid === this.saved?.vid ? 'enter' : 'gone' });
    else this.later(3000);
  }

  /** بعد حذف الخزنة من جهاز آخر: يبقي نسخة هذا الجهاز لخزنة جديدة، أو يمسحها. */
  async afterGone(keep: boolean): Promise<void> {
    if (keep) await store.setVault(null);
    else await this.wipe();
    this.saved = null;
    this.remote = null;
    await this.look();
  }

  /** يخرج من هذا الجهاز ويمسح نسخته. false = فيه ما لم يصل إلى الخزنة بعد. */
  async leave(): Promise<boolean> {
    await this.sync();
    if (this.state !== 'synced' || store.rawAll().some((r) => r.dirty || r.conflict)) return false;
    await this.api.leave().catch(() => {});
    await this.forget();
    return true;
  }

  /** يحذف من الخزنة أولًا؛ إن تعذّر لا يُمسح الجهاز، فلا يظنّ المستخدم أن كل شيء حُذف. */
  async deleteEverything(): Promise<boolean> {
    clearTimeout(this.timer);
    await this.running;
    try {
      if (this.saved) await this.api.erase();
    } catch {
      return false;
    }
    await this.forget();
    return true;
  }

  private async forget(): Promise<void> {
    await this.wipe();
    this.saved = null;
    this.remote = null;
    this.set({ state: 'off' });
    await this.look();
  }
  private async wipe(): Promise<void> {
    clearTimeout(this.timer);
    await store.wipe();
    for (const k of Object.keys(localStorage)) if (k.startsWith('nafs.')) localStorage.removeItem(k);
  }
}
export const cloud = new Cloud();
