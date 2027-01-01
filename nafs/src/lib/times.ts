import type { Prayer } from '../data/schema.ts';
import { digits } from './days.ts';

interface Known {
  times: Record<string, Partial<Record<string, string>>>;
  adjust: Partial<Record<Prayer, number>>;
}
/** دقائق اليوم لأذان صلاة بعد تعديل المسجد، أو null. */
export function minutesOf(known: Known | null, day: string, prayer: Prayer): number | null {
  const t = known?.times[day]?.[prayer];
  return t ? Number(t.slice(0, 2)) * 60 + Number(t.slice(3)) + (known!.adjust[prayer] ?? 0) : null;
}
export const clock = (minutes: number) => digits(`${Math.floor(minutes / 60) % 12 || 12}:${String(minutes % 60).padStart(2, '0')}`);

/** الصلاة القادمة، وكم بقي لها. بعد العشاء: فجر الغد. */
export function nextPrayer(known: Known | null, today: string, tomorrow: string, now: number) {
  for (const p of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const) {
    const at = minutesOf(known, today, p);
    if (at !== null && at > now) return { prayer: p, at, left: at - now };
  }
  const fajr = minutesOf(known, tomorrow, 'fajr');
  return fajr === null ? null : { prayer: 'fajr' as const, at: fajr, left: fajr + 1440 - now };
}
export const leftText = (m: number) => {
  const [h, r] = [Math.floor(m / 60), m % 60];
  const minutes = r ? `${digits(r)} د` : '';
  return h ? `${digits(h)} س${minutes && ` و${minutes}`}` : minutes;
};
