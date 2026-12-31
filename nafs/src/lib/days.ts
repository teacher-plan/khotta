/** الأيام نصوص بصيغة 2030-01-05 بتوقيت الجهاز. */
export function dayKey(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
/** ما قبل الرابعة فجرًا يتبع اليوم السابق: من يسجّل مساءه بعد منتصف الليل يقصد يومه. */
export const logicalDay = (now: Date): string => dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours() - 4));

export const toDate = (key: string): Date => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y!, m! - 1, d!);
};
export function addDays(key: string, n: number): string {
  const d = toDate(key);
  d.setDate(d.getDate() + n);
  return dayKey(d);
}
export const weekday = (key: string) => toDate(key).getDay();
export const weekStart = (key: string) => addDays(key, -weekday(key));
export const isDayKey = (s: string | undefined): s is string =>
  !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && dayKey(toDate(s)) === s;
export const digits = (n: number | string) => String(n).replace(/\d/g, (c) => '٠١٢٣٤٥٦٧٨٩'[+c]!);
