import { PRAYERS } from '../content/adhkar.ts';
import type { Prayer, Tables } from '../data/schema.ts';
import { addDays } from './days.ts';

type Mark = Tables['worship'];
const isPrayer = (m: Mark) => PRAYERS.some(([p]) => p === m.item);

export const prayersOn = (marks: Mark[], day: string) => marks.filter((m) => m.day === day && isPrayer(m)).length;

/** آخر سبعة أيام حتى هذا اليوم. ما لم يُسجَّل null، ولا يُحسب تقصيرًا. */
export function prayerWeek(marks: Mark[], day: string) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(day, i - 6));
  const rows = PRAYERS.map(([prayer, label]) => ({
    prayer: prayer as Prayer, label, marks: days.map((d) => marks.find((m) => m.day === d && m.item === prayer)?.how ?? null),
  }));
  const all = rows.flatMap((r) => r.marks).filter(Boolean);
  return { days, rows, recorded: all.length, group: all.filter((h) => h === 'group').length };
}
