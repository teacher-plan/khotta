/** حالة الاتصال كما تراها الواجهة، ومتى تعمل المزامنة. */
import type { Connection } from './supabase.ts';
import { store } from './store.ts';
import { syncOnce } from './sync.ts';

export type CloudState = 'off' | 'signed-out' | 'syncing' | 'synced' | 'offline' | 'failed';

const URL_ = import.meta.env.VITE_SUPABASE_URL?.trim();
const KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

class Cloud {
  state: CloudState = URL_ && KEY ? 'signed-out' : 'off';
  private connection: Connection | null = null;
  private listeners = new Set<() => void>();
  private running: Promise<void> | null = null;
  private again = false;
  private timer = 0;

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => void this.listeners.delete(fn);
  };
  private set(state: CloudState) {
    this.state = state;
    for (const fn of this.listeners) fn();
  }

  async start(): Promise<void> {
    if (!URL_ || !KEY) return;
    const { connect } = await import('./supabase.ts');
    this.connection = connect(URL_, KEY);
    store.onLocalChange = () => this.later(1500);
    addEventListener('online', () => void this.sync());
    document.addEventListener('visibilitychange', () => document.hidden || void this.sync());
    await this.sync();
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
    const c = this.connection;
    if (!c) return;
    if (!(await c.signedIn())) return this.set('signed-out');
    if (!navigator.onLine) return this.set('offline');
    this.set('syncing');
    try {
      await syncOnce(store, c.remote);
      this.set('synced');
    } catch {
      this.set(navigator.onLine ? 'failed' : 'offline');
      void c.remote.log('sync_failed').catch(() => {});
      this.later(60_000);
    }
  }

  async signIn(email: string, password: string): Promise<'ok' | 'wrong' | 'unreachable'> {
    if (!this.connection) return 'unreachable';
    try {
      if (!(await this.connection.signIn(email, password))) return 'wrong';
    } catch {
      return 'unreachable';
    }
    await this.sync();
    return 'ok';
  }
  async signOut(): Promise<void> {
    await this.connection?.signOut();
    if (this.connection) this.set('signed-out');
  }

  log(code: 'export' | 'conflict_resolved') {
    if (this.connection && this.state === 'synced') void this.connection.remote.log(code).catch(() => {});
  }

  /** يحذف من الخادم أولًا؛ إن تعذّر لا يُمسح الجهاز، فلا يظنّ المستخدم أن كل شيء حُذف. */
  async deleteEverything(): Promise<boolean> {
    clearTimeout(this.timer);
    await this.running;
    try {
      if (this.connection && (await this.connection.signedIn())) await this.connection.deleteAll();
    } catch {
      return false;
    }
    await store.wipe();
    for (const k of Object.keys(localStorage)) if (k.startsWith('nafs.') && k !== 'nafs.session') localStorage.removeItem(k);
    return true;
  }
}
export const cloud = new Cloud();
