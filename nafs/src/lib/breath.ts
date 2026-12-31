/** دقيقة تنفّس: ست دورات، شهيق ٤ ثوانٍ وزفير ٦. */
export const INHALE = 4;
export const EXHALE = 6;
export const CYCLES = 6;
export const TOTAL = (INHALE + EXHALE) * CYCLES;

export interface BreathState {
  phase: 'in' | 'out' | 'done';
  cycle: number;
}

/** الحالة تُحسب من الزمن المنقضي لا من عدّاد، فلا تنحرف إن أبطأ الهاتف المؤقّتات. */
export function breathAt(elapsedSeconds: number): BreathState {
  if (elapsedSeconds >= TOTAL) return { phase: 'done', cycle: CYCLES };
  const t = Math.max(0, elapsedSeconds);
  const cycle = Math.floor(t / (INHALE + EXHALE)) + 1;
  return { phase: t % (INHALE + EXHALE) < INHALE ? 'in' : 'out', cycle };
}
