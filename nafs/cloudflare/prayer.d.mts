export type Prayer = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
export type DayTimes = Record<Prayer | 'sunrise', string>;
export interface Remind {
  city: { id: number; name: string } | null;
  before20: boolean; before10: boolean; at: boolean; morning: boolean; evening: boolean; night: boolean;
  adjust: Partial<Record<Prayer, number>>;
}
export interface Alert { t: number; tag: string; title: string; body: string; url: string; late: number }
export const DEFAULTS: Remind;
export const SOURCE: string;
export function dayAt(ms: number): string;
export function parsePage(html: string, city: string, day: string): { times: DayTimes } | { id: number } | null;
export function timesOn(all: Record<string, DayTimes>, day: string): DayTimes | null;
export function eventsOn(day: string, all: Record<string, DayTimes>, cfg: Remind): Alert[];
