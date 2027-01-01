/** التذكيرات كما تراها الواجهة. المواقيت تُحفظ على الجهاز لتظهر دون إنترنت. */
import type { DayTimes, Remind } from '../../cloudflare/prayer.mjs';
import { cloud } from './cloud.ts';
import { vaultApi, type AlertsView } from './vault.ts';

export type Blocked = 'unsupported' | 'denied' | 'failed';
interface Times {
  city: string;
  times: Record<string, DayTimes>;
  adjust: Remind['adjust'];
  fetched: number;
}
const KEY = 'nafs.times.v1';
const fromB64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const toB64 = (b: ArrayBuffer | null) => btoa(String.fromCharCode(...new Uint8Array(b!))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

export const canPush = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

class Alerts {
  view: AlertsView | null = null;
  times: Times | null = null;
  failed = false;
  private api = vaultApi();
  private fans = new Set<() => void>();
  private asked = 0;
  private turn = 0;
  private queue: Promise<unknown> = Promise.resolve();
  version = 0;

  constructor() {
    try {
      this.times = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Times | null;
    } catch {
      /* تالف أو ممنوع */
    }
  }
  subscribe = (fn: () => void) => {
    this.fans.add(fn);
    return () => void this.fans.delete(fn);
  };
  private changed() {
    this.version++;
    this.fans.forEach((f) => f());
  }
  private take(view: AlertsView) {
    this.view = view;
    this.failed = false;
    this.times = view.remind.city && { city: view.remind.city.name, times: view.times, adjust: view.remind.adjust, fetched: view.fetched };
    try {
      localStorage.setItem(KEY, JSON.stringify(this.times));
    } catch {
      /* تبقى في الذاكرة */
    }
    this.changed();
  }

  /** عند فتح التطبيق وكل نصف ساعة من استعماله. */
  async load(force = false) {
    if (!cloud.linked) {
      // خرج من الخزنة أو حذفها
      if (this.view) {
        this.view = this.times = null;
        this.changed();
      }
      return;
    }
    if ((!force && Date.now() - this.asked < 30 * 60_000)) return;
    this.asked = Date.now();
    try {
      this.take(await this.api.alerts());
      // الجهاز مفعّل والخادم نسيه، كأن يخرج ثم يعود بالرمز
      if (!this.view!.on && canPush() && Notification.permission === 'granted') {
        const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
        if (sub) await this.register(sub);
      }
    } catch {
      this.asked = 0;
      this.failed = true;
      this.changed();
    }
  }
  private async register(sub: PushSubscription) {
    this.take(await this.api.alertsOn({ endpoint: sub.endpoint, p256dh: toB64(sub.getKey('p256dh')), auth: toB64(sub.getKey('auth')) }));
  }

  /** يُستدعى من ضغطة مباشرة، فالإذن أول ما يُطلب. */
  async enable(): Promise<Blocked | null> {
    if (!canPush()) return 'unsupported';
    try {
      if ((await Notification.requestPermission()) !== 'granted') return 'denied';
      const key = fromB64(this.view!.key);
      const { pushManager } = await navigator.serviceWorker.ready;
      // اشتراك بمفتاح خزنة سابقة لا ينفع مع هذه
      await (await pushManager.getSubscription())?.unsubscribe();
      await this.register(await pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }));
      return null;
    } catch {
      return 'failed';
    }
  }
  async disable(): Promise<boolean> {
    try {
      this.take(await this.api.alertsOff());
      await (await (await navigator.serviceWorker.ready).pushManager.getSubscription())?.unsubscribe();
      return true;
    } catch {
      return false;
    }
  }
  async change(part: Partial<Remind>): Promise<boolean> {
    const before = this.view;
    if (!before) return false;
    // يظهر فورًا، ويعود كما كان إن لم يصل
    const remind = { ...before.remind, ...part };
    this.view = { ...before, remind };
    this.changed();
    // ضغطات متتابعة تُرسل بترتيبها، ولا يمحو ردّ قديم ما ضُغط بعده
    const turn = ++this.turn;
    const sent = this.queue.then(() => this.api.alertsSet(remind));
    this.queue = sent.catch(() => {});
    try {
      const view = await sent;
      if (turn === this.turn) this.take(view);
      return true;
    } catch {
      if (turn !== this.turn) return true;
      this.view = before;
      this.changed();
      return false;
    }
  }
  test = () => this.api.alertsTest().catch(() => false);
}
export const alerts = new Alerts();
