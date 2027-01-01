/** مقطع الأذكار المتصل: ترتيبه وأزمنته. ملفات الصوت ٤٨ كيلوبت ثابتة، فالزمن من الحجم. */
import type { Dhikr } from '../content/adhkar.ts';

export const BYTES_PER_SECOND = 6000;
/** المئة تُقال عشرًا في المقطع المختصر. */
export const SHORT = 10;

export interface Turn {
  item: number;
  /** المرة، من ١. */
  time: number;
  of: number;
  start: number;
}
/** sizes: حجم ملف كل ذكر بالبايت. */
export function lineup(items: Pick<Dhikr, 'id' | 'times'>[], sizes: Record<string, number>, gap: number, full: boolean) {
  const turns: Turn[] = [];
  const files: string[] = [];
  let bytes = 0;
  const add = (file: string, size: number) => {
    files.push(file);
    bytes += size;
  };
  items.forEach(({ id, times }, item) => {
    const of = full ? times : Math.min(times, SHORT);
    for (let time = 1; time <= of; time++) {
      turns.push({ item, time, of, start: bytes / BYTES_PER_SECOND });
      add(id, sizes[id]!);
      add('gap', gap);
    }
    // سكتة أطول قبل الذكر التالي
    add('gap', gap);
    add('gap', gap);
  });
  return { turns, files, seconds: bytes / BYTES_PER_SECOND };
}
export function turnAt(turns: Turn[], seconds: number): number {
  let i = turns.length - 1;
  while (i > 0 && turns[i]!.start > seconds + 0.05) i--;
  return i;
}
