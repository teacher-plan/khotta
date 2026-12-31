/** قراءة التسجيلات: أعداد بسيطة ممّا كُتب فقط، بلا تشخيص ولا سبب. */
import type { Tables } from '../data/schema.ts';
import { addDays, weekday } from './days.ts';

type Checkin = Tables['checkins'];
export interface DayPoint {
  day: string;
  urge: number | null;
  stress: number | null;
}
/** أقلّ عدد أيام نعرض معه اتجاهًا. */
export const ENOUGH = 4;

export function lastDays(checkins: Checkin[], today: string, count: number): DayPoint[] {
  const mornings = new Map(checkins.filter((c) => c.kind === 'morning').map((c) => [c.day, c]));
  return Array.from({ length: count }, (_, i) => {
    const day = addDays(today, i - count + 1);
    const c = mornings.get(day);
    return { day, urge: c?.urge ?? null, stress: c?.stress ?? null };
  });
}

const average = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

/** هل الرغبة المسجّلة في نهاية الأسبوع أعلى من بقيته؟ null = التسجيلات لا تكفي للقول. */
export function weekendPattern(checkins: Checkin[], weekend: number[]): 'higher' | 'similar' | 'lower' | null {
  const rated = checkins.filter((c) => c.kind === 'morning' && c.urge !== null);
  const [on, off] = [true, false].map((w) => rated.filter((c) => weekend.includes(weekday(c.day)) === w).map((c) => c.urge!));
  if (on!.length < 4 || off!.length < 6) return null;
  const diff = average(on!) - average(off!);
  return diff >= 0.6 ? 'higher' : diff <= -0.6 ? 'lower' : 'similar';
}

export interface WeekSummary {
  days: number;
  exposed: number;
  helped: string[];
}
export function weekSummary(checkins: Checkin[], start: string): WeekSummary {
  const end = addDays(start, 6);
  const mine = checkins.filter((c) => c.day >= start && c.day <= end);
  const counts = new Map<string, number>();
  for (const c of mine) for (const h of c.helped) if (h !== 'none') counts.set(h, (counts.get(h) ?? 0) + 1);
  return {
    days: new Set(mine.map((c) => c.day)).size,
    exposed: mine.filter((c) => c.exposed).length,
    helped: [...counts].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([h]) => h),
  };
}

/** متى نقترح بلطف الحديث مع مختص: ضيق متكرّر أو تعثّر متكرّر، لا يوم سيّئ واحد. */
export function suggestSupport(checkins: Checkin[], moments: Tables['moments'][], today: string): boolean {
  const from7 = addDays(today, -6);
  const from14 = addDays(today, -13);
  const heavy = new Set(checkins.filter((c) => c.day >= from7 && (c.stress === 3 || c.mood === 1)).map((c) => c.day));
  const lapses = moments.filter((m) => m.kind === 'lapse' && m.day >= from14);
  return heavy.size >= 3 || lapses.length >= 4;
}
