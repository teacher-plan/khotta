/** المبالغ أعداد صحيحة بالبيسة، فلا كسور تتراكم. */
import type { Tables } from '../data/schema.ts';
import { addDays, dayKey, digits, toDate } from './days.ts';

export type Entry = Tables['money_entries'];
export type Fixed = Tables['money_fixed'];
export type Move = Tables['money_moves'];
export interface Books {
  entries: Entry[];
  fixed: Fixed[];
  moves: Move[];
}
export const MAX = 1_000_000_000;

/** يقبل الأرقام العربية، والفاصلة هنا عشرية دائمًا لأن الريال ألف بيسة. null = ليس مبلغًا. */
export function parseAmount(text: string): number | null {
  const t = text.trim().replace(/[٠-٩]/g, (c) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace(/[,،٫]/g, '.');
  const m = /^(\d{0,7})(?:\.(\d{0,3}))?$/.exec(t);
  if (!m || !/\d/.test(t)) return null;
  const n = Number(m[1] || 0) * 1000 + Number((m[2] ?? '').padEnd(3, '0'));
  return n > 0 && n <= MAX ? n : null;
}
export function money(n: number): string {
  const a = Math.abs(n);
  const whole = String(Math.floor(a / 1000)).replace(/\B(?=(\d{3})+$)/g, '٬');
  const rest = a % 1000;
  return digits(whole + (rest ? `٫${String(rest).padStart(3, '0')}` : ''));
}
export const rial = (n: number) => `${money(n)} ر.ع`;
/** للكتابة في خانة التعديل. */
export const plain = (n: number) => String(n / 1000);

export interface Period {
  start: string;
  /** أول يوم في الشهر المالي التالي. */
  end: string;
}
/** الشهر المالي يبدأ يوم الراتب. ويوم ٣١ في شهر أقصر هو آخر أيامه. */
export function periodOf(day: string, payday: number): Period {
  const d = toDate(day);
  const pay = (m: number) => {
    const last = new Date(d.getFullYear(), m + 1, 0).getDate();
    return dayKey(new Date(d.getFullYear(), m, Math.min(payday, last)));
  };
  const m = d.getMonth();
  return day >= pay(m) ? { start: pay(m), end: pay(m + 1) } : { start: pay(m - 1), end: pay(m) };
}
export const previous = (p: Period, payday: number) => periodOf(addDays(p.start, -1), payday);
export const daysBetween = (a: string, b: string) => Math.round((toDate(b).getTime() - toDate(a).getTime()) / 86_400_000);

export const inPeriod = (day: string, p: Period) => day >= p.start && day < p.end;
export const activeIn = (f: Fixed, p: Period) => f.from < p.end && (f.until === null || f.until > p.start);
/** أثر الدفعة في المتبقي: سداد الدين والادخار يخرجان، وما يُردّ إليك يدخل. */
export const effect = (m: Move) => (!m.counted ? 0 : m.kind === 'owed' ? m.amount : -m.amount);

const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);

export function report(b: Books, p: Period) {
  const fixed = b.fixed.filter((f) => activeIn(f, p));
  const entries = b.entries.filter((e) => inPeriod(e.day, p));
  const real = entries.filter((e) => e.category !== 'adjust');
  const income = sum(fixed.filter((f) => f.kind === 'in').map((f) => f.amount)) + sum(real.filter((e) => e.kind === 'in').map((e) => e.amount));
  const commitments = sum(fixed.filter((f) => f.kind === 'out').map((f) => f.amount));
  const byCategory = new Map<string, number>();
  for (const e of real) if (e.kind === 'out') byCategory.set(e.category, (byCategory.get(e.category) ?? 0) + e.amount);
  const spent = sum([...byCategory.values()]);
  const adjust = sum(entries.filter((e) => e.category === 'adjust').map((e) => (e.kind === 'in' ? e.amount : -e.amount)));
  const moved = sum(b.moves.filter((m) => inPeriod(m.day, p)).map(effect));
  return { income, commitments, spent, byCategory, adjust, moved, left: income - commitments - spent + adjust + moved, planned: fixed.some((f) => f.kind === 'in') || adjust !== 0 };
}
/** ما يُصرف في اليوم حتى الراتب القادم، واليوم محسوب. */
export const perDay = (left: number, today: string, p: Period) => Math.max(0, Math.floor(left / daysBetween(today, p.end)));

/** المقارنة عادلة: الشهر الجاري يُقارن بالأيام نفسها من السابق، لا به كاملًا. */
export function compare(b: Books, p: Period, today: string, payday: number) {
  const before = previous(p, payday);
  const partial = inPeriod(today, p);
  const cut = partial ? addDays(before.start, daysBetween(p.start, today) + 1) : before.end;
  const span = { start: before.start, end: cut < before.end ? cut : before.end };
  const old = report(b, span);
  return { partial, known: b.entries.some((e) => e.category !== 'adjust' && inPeriod(e.day, before)), spent: old.spent, byCategory: old.byCategory };
}
