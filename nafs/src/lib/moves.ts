import type { Session } from '../content/moves.ts';
import type { Tables } from '../data/schema.ts';
import { addDays, digits, weekStart } from './days.ts';

export interface Segment {
  kind: 'ready' | 'work' | 'rest';
  /** التمرين الحالي، أو القادم في الاستعداد والراحة. */
  move: string;
  round: number;
  start: number;
  end: number;
}
export const READY = 5;
type Shape = Pick<Session, 'moves' | 'work' | 'rest' | 'rounds'>;

export function segmentsOf(s: Shape): Segment[] {
  const out: Segment[] = [];
  let at = 0;
  const add = (kind: Segment['kind'], move: string, round: number, secs: number) => {
    if (secs > 0) out.push({ kind, move, round, start: at, end: (at += secs) });
  };
  for (let round = 1; round <= s.rounds; round++)
    s.moves.forEach((move, i) => {
      if (round === 1 && i === 0) add('ready', move, round, READY);
      else add('rest', move, round, s.rest);
      add('work', move, round, s.work);
    });
  return out;
}
export const totalOf = (segs: Segment[]) => segs.at(-1)?.end ?? 0;
/** null = انتهت. */
export const segmentAt = (segs: Segment[], seconds: number) => segs.find((s) => seconds < s.end) ?? null;
export const minutesOf = (seconds: number) => Math.max(1, Math.round(seconds / 60));

export const minutesName = (n: number) => (n === 1 ? 'دقيقة' : n === 2 ? 'دقيقتان' : n >= 3 && n <= 10 ? `${digits(n)} دقائق` : `${digits(n)} دقيقة`);
/** بعد «تحرّكت»: منصوبة. */
export const forMinutes = (n: number) => (n === 2 ? 'دقيقتين' : minutesName(n));
export const forDays = (n: number) => (n === 1 ? 'يومًا واحدًا' : n === 2 ? 'يومين' : n <= 10 ? `${digits(n)} أيام` : `${digits(n)} يومًا`);

/** أيام هذا الأسبوع التي تحرّك فيها. لا سلاسل ولا عدّ للانقطاع. */
export function moveWeek(log: Tables['move_log'][], today: string) {
  const start = weekStart(today);
  const days = Array.from({ length: 7 }, (_, i) => {
    const day = addDays(start, i);
    return { day, minutes: log.filter((e) => e.day === day).reduce((n, e) => n + e.minutes, 0) };
  });
  return { days, active: days.filter((d) => d.minutes > 0).length, minutes: days.reduce((n, d) => n + d.minutes, 0) };
}
