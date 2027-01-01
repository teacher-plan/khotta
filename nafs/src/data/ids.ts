/**
 * أرقام ثابتة لما لا يتكرّر (تسجيل صباح يومٍ بعينه مثلًا)، فإن سُجّل على جهازين
 * دون اتصال ظهر تعارضًا يُحلّ، لا صفّين مكرّرين. الشكل UUID صحيح (الإصدار ٨).
 */
import type { CheckinKind, Tables } from './schema.ts';

export const newId = (): string => crypto.randomUUID();

const fixed = (day: string, type: number, n = 0) =>
  `${day.replaceAll('-', '')}-${String(type).padStart(4, '0')}-8000-8000-${String(n).padStart(12, '0')}`;

export const SETTINGS_ID = fixed('00000000', 1);
export const REASON_ID = fixed('00000000', 4);
export const MONEY_ID = fixed('00000000', 6);
export const MOVE_ID = fixed('00000000', 8);
/** تعديل قسم جاهز، بترتيبه في SECTIONS. */
export const sectionId = (n: number) => fixed('00000000', 7, n + 1);
export const checkinId = (day: string, kind: CheckinKind) => fixed(day, 2, kind === 'morning' ? 1 : 2);
const WORSHIP = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha', 'morning', 'evening', 'quran'] as const;
export const worshipId = (day: string, item: Tables['worship']['item']) => fixed(day, 5, WORSHIP.indexOf(item) + 1);
export const reviewId = (weekStart: string) => fixed(weekStart, 3);

/** رقم البرنامج ينتهي بـ 00، ورقم كل يوم منه هو نفسه منتهيًا برقم اليوم. */
export const newProgramId = () => `${newId().slice(0, -2)}00`;
export const programDayId = (programId: string, day: number) =>
  programId.slice(0, -2) + day.toString(16).padStart(2, '0');
