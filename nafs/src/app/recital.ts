/**
 * مشغّل الأذكار. خارج الشاشات عمدًا: قفل الرمز يزيل الشاشة بعد دقائق في الخلفية، والصوت يجب أن يكمل.
 * المقطع كله ملف واحد في الذاكرة، فيكمل والشاشة مطفأة دون أن يحتاج إلى كود يعمل في الخلفية.
 */
import { ADHKAR_TITLE, adhkarOf } from '../content/adhkar.ts';
import type { CheckinKind } from '../data/schema.ts';
import { lineup, turnAt, type Turn } from '../lib/recital.ts';

interface State {
  status: 'loading' | 'ready' | 'failed';
  playing: boolean;
  ended: boolean;
  turn: number;
  turns: Turn[];
  seconds: number;
  at: number;
}
const EMPTY: State = { status: 'loading', playing: false, ended: false, turn: 0, turns: [], seconds: 0, at: 0 };

class Recital {
  private audio: HTMLAudioElement | null = null;
  private key = '';
  private url = '';
  private state = EMPTY;
  private fans = new Set<() => void>();

  subscribe = (fn: () => void) => {
    this.fans.add(fn);
    return () => void this.fans.delete(fn);
  };
  read = () => this.state;
  private set(change: Partial<State>) {
    this.state = { ...this.state, ...change };
    this.fans.forEach((f) => f());
  }

  /** يجهّز المقطع قبل الضغط، لأن iPhone يرفض التشغيل إن تأخّر عن الضغطة. */
  async open(kind: CheckinKind, full: boolean) {
    const key = `${kind}-${full}`;
    if (this.key === key && this.state.status !== 'failed') return;
    // تبديل العدد أثناء الاستماع يكمل من الذكر نفسه
    const resume = this.key.startsWith(kind) && this.state.turns.length ? { item: this.state.turns[this.state.turn]!.item, playing: this.state.playing } : null;
    this.key = key;
    this.audio?.pause();
    this.set({ ...EMPTY });
    try {
      const items = adhkarOf(kind);
      const names = ['gap', ...items.map((d) => d.id)];
      const parts = Object.fromEntries(await Promise.all(names.map(async (n) => {
        const r = await fetch(`./adhkar/${n}.mp3`);
        if (!r.ok) throw new Error(`${r.status}`);
        return [n, await r.arrayBuffer()] as const;
      })));
      if (this.key !== key) return;
      const sizes = Object.fromEntries(names.map((n) => [n, parts[n]!.byteLength]));
      const { turns, files, seconds } = lineup(items, sizes, sizes.gap!, full);
      const audio = this.element();
      URL.revokeObjectURL(this.url);
      this.url = URL.createObjectURL(new Blob(files.map((f) => parts[f]!), { type: 'audio/mpeg' }));
      audio.src = this.url;
      this.set({ status: 'ready', turns, seconds });
      this.describe(kind);
      if (resume) {
        this.seek(turns.find((t) => t.item === resume.item)?.start ?? 0);
        if (resume.playing) this.play();
      }
    } catch {
      if (this.key === key) this.set({ status: 'failed' });
    }
  }
  play = () => void this.audio?.play().catch(() => this.set({ playing: false }));
  pause = () => this.audio?.pause();
  seek(seconds: number) {
    if (!this.audio) return;
    this.audio.currentTime = seconds;
    this.follow(seconds);
  }
  /** الذكر التالي أو السابق، لا المرة. والسابق بعد ثوانٍ من البدء يعيد الحالي. */
  step = (by: 1 | -1) => {
    const { turns, turn, at } = this.state;
    const first = (item: number) => turns.find((t) => t.item === item);
    const now = turns[turn];
    if (!now) return;
    const start = first(now.item)!.start;
    const to = by === 1 ? first(now.item + 1) : at - start > 4 ? first(now.item) : (first(now.item - 1) ?? first(now.item));
    if (to) this.seek(to.start);
  };
  close() {
    if (!this.audio) return;
    this.key = '';
    this.audio.pause();
    this.audio.removeAttribute('src');
    this.audio.load();
    this.audio = null;
    URL.revokeObjectURL(this.url);
    this.set(EMPTY);
    if ('mediaSession' in navigator) navigator.mediaSession.metadata = null;
  }

  private follow(at: number) {
    this.set({ at, turn: turnAt(this.state.turns, at), ended: false });
  }
  private element() {
    if (this.audio) return this.audio;
    const a = new Audio();
    a.addEventListener('timeupdate', () => a.src && !a.ended && this.follow(a.currentTime));
    a.addEventListener('play', () => this.set({ playing: true, ended: false }));
    a.addEventListener('pause', () => this.set({ playing: false }));
    a.addEventListener('ended', () => this.set({ playing: false, ended: true }));
    this.audio = a;
    return a;
  }
  /** أزرار شاشة القفل وسمّاعة السيارة. */
  private describe(kind: CheckinKind) {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({ title: ADHKAR_TITLE[kind], artwork: [{ src: './icons/icon-512.png', sizes: '512x512', type: 'image/png' }] });
    const on = (action: MediaSessionAction, run: () => void) => {
      try {
        navigator.mediaSession.setActionHandler(action, run);
      } catch {
        /* زرّ لا يدعمه هذا المتصفّح */
      }
    };
    on('play', this.play);
    on('pause', () => this.pause());
    on('nexttrack', () => this.step(1));
    on('previoustrack', () => this.step(-1));
  }
}
export const recital = new Recital();
// مغادرة صفحة الاستماع توقف الصوت، أما القفل والخروج من التطبيق فلا يغيّران العنوان
addEventListener('hashchange', () => /^#\/worship\/(morning|evening)\/listen$/.test(location.hash) || recital.close());
