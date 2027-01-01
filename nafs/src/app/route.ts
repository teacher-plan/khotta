import { useSyncExternalStore, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';

/**
 * أجزاء العنوان بعد #، فيعمل زرّ الرجوع دون خادم ودون مكتبة.
 * لكل صفحة رقمها في سجلّ المتصفّح، فيُعرف الذهاب من الرجوع، وتعود كل صفحة إلى موضعها.
 */
const read = () => location.hash.replace(/^#\/?/, '') || 'today';
const stamped = () => (history.state as { n?: number } | null)?.n;

let path = read();
let depth = stamped() ?? 0;
let replacing = false;
let byTab = false;
let byBack = false;
const trail: string[] = [];
const places = new Map<number, number>();
const tabs = new Map<string, number>();
const fans = new Set<() => void>();
trail[depth] = path;
if (stamped() === undefined) history.replaceState({ n: depth }, '', `#/${path}`);

const scroller = () => document.querySelector('main');
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

addEventListener('hashchange', () => {
  const next = read();
  const known = stamped();
  const to = known ?? (replacing ? depth : depth + 1);
  const kind = replacing ? 'swap' : byTab ? 'tab' : known !== undefined && known < depth ? 'pop' : 'push';
  // سحبة الرجوع من حافة iPhone لها حركتها، فلا تُضاف فوقها أخرى
  const ours = kind !== 'pop' || byBack;
  const top = scroller()?.scrollTop ?? 0;
  places.set(depth, top);
  tabs.set(path, top);
  if (known === undefined) {
    history.replaceState({ n: to }, '');
    trail.length = Math.min(trail.length, to);
    places.delete(to);
  }
  replacing = byTab = byBack = false;
  depth = to;
  trail[to] = next;
  if (next === path) return;
  const hurry = next.startsWith('help') || path.startsWith('help');
  path = next;
  const show = () => {
    flushSync(() => fans.forEach((f) => f()));
    const at = kind === 'tab' ? tabs.get(next) : known === undefined ? 0 : places.get(to);
    if (at) scroller()?.scrollTo(0, at);
  };
  // المساعدة تظهر فورًا بلا حركة
  if (!document.startViewTransition || !ours || kind === 'swap' || hurry || document.hidden || still()) return show();
  document.documentElement.dataset.nav = kind;
  const t = document.startViewTransition(show);
  t.ready.catch(() => {});
  t.finished.catch(() => {});
});

const listen = (fn: () => void) => {
  fans.add(fn);
  return () => void fans.delete(fn);
};
export const useRoute = (): string[] => useSyncExternalStore(listen, () => path).split('/');
/** الصفحة التي جاء منها، إن كانت في هذه الجلسة. */
export const before = (): string | undefined => trail[depth - 1];

function replace(to: string) {
  if (to === path) return;
  replacing = true;
  location.replace(`#/${to}`);
}
/** بعد إتمام شيء: يرجع إلى الصفحة إن مرّ بها، وإلا حلّت مكان الحالية، فلا يعود زرّ الرجوع إلى نموذج انتهى. */
export function go(to: string) {
  for (let i = depth - 1; i >= 0; i--)
    if (trail[i] === to) {
      byBack = true;
      return history.go(i - depth);
    }
  replace(to);
}
/** زرّ «رجوع»: إلى حيث كان، وإن فُتحت الصفحة مباشرة فإلى أصلها. */
export const goBack = (parent: string) => (e: MouseEvent) => {
  e.preventDefault();
  if (before() === undefined) return replace(parent);
  byBack = true;
  history.back();
};
/** التنقّل بين الأيام والأشهر يبدّل الصفحة ولا يراكمها في الرجوع. */
export const swap = (e: MouseEvent<HTMLAnchorElement>) => {
  e.preventDefault();
  replace(e.currentTarget.hash.slice(2));
};
/** ضغط القسم المفتوح يصعد إلى أعلى صفحته. */
export const openTab = (to: string) => (e: MouseEvent) => {
  if (path !== to) return void (byTab = true);
  e.preventDefault();
  scroller()?.scrollTo({ top: 0, behavior: still() ? 'auto' : 'smooth' });
};
