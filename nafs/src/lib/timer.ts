/** مؤقّت المساعدة: يبقى إن أُغلق التطبيق أو أعاد iPhone تحميله، ولا يحفظ إلا وقتين. */
export interface HelpTimer {
  startedAt: number;
  until: number;
}
const KEY = 'nafs.timer.v1';
const STALE = 2 * 60 * 60 * 1000;

export function parseTimer(raw: string | null, now: number): HelpTimer | null {
  try {
    const t = JSON.parse(raw ?? 'null') as HelpTimer | null;
    if (!t || !Number.isFinite(t.startedAt) || !Number.isFinite(t.until)) return null;
    return now - t.startedAt < STALE && t.startedAt <= now ? { startedAt: t.startedAt, until: t.until } : null;
  } catch {
    return null;
  }
}
export function loadTimer(now = Date.now()): HelpTimer | null {
  try {
    return parseTimer(localStorage.getItem(KEY), now);
  } catch {
    return null;
  }
}
export function saveTimer(t: HelpTimer | null): void {
  try {
    if (t) localStorage.setItem(KEY, JSON.stringify(t));
    else localStorage.removeItem(KEY);
  } catch {
    /* المؤقّت يعمل في الذاكرة */
  }
}
export function clock(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(Math.floor(s / 60))}:${p(s % 60)}`.replace(/\d/g, (c) => '٠١٢٣٤٥٦٧٨٩'[+c]!);
}
