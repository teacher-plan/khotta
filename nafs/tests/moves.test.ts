import { describe, expect, it } from 'vitest';
import { MOVES, moveOf, SESSIONS } from '../src/content/moves.ts';
import { minutesOf, moveWeek, READY, segmentAt, segmentsOf, totalOf } from '../src/lib/moves.ts';

describe('تماريني', () => {
  it('كل وضعية إحدى عشرة نقطة داخل الرسم، وكل جلسة من تمارين موجودة', () => {
    for (const m of MOVES)
      for (const pose of [m.a, m.b]) {
        const points = pose.split(' ').map((p) => p.split(',').map(Number));
        expect(points, m.id).toHaveLength(11);
        for (const p of points) for (const n of p) expect(n > 0 && n < 96, `${m.id} ${p}`).toBe(true);
      }
    for (const s of SESSIONS) for (const m of s.moves) expect(moveOf(m), `${s.id}/${m}`).toBeDefined();
  });
  it('أطوال الأطراف لا تتغيّر كثيرًا بين الوضعيتين، فلا يتمطّط الرسم', () => {
    const bones = [[1, 2], [1, 3], [3, 4], [1, 5], [5, 6], [2, 7], [7, 8], [2, 9], [9, 10]] as const;
    for (const m of MOVES) {
      const [a, b] = [m.a, m.b].map((t) => t.split(' ').map((p) => p.split(',').map(Number) as [number, number]));
      for (const [i, j] of bones) {
        const len = (p: [number, number][]) => Math.hypot(p[i]![0] - p[j]![0], p[i]![1] - p[j]![1]);
        expect(Math.abs(len(a!) - len(b!)), `${m.id} ${i}-${j}`).toBeLessThan(5);
      }
    }
  });
  it('المقاطع: استعداد ثم تمرين وراحة، وتنتهي بتمرين', () => {
    const segs = segmentsOf({ moves: ['squat', 'plank'], work: 30, rest: 10, rounds: 2 });
    expect(segs.map((s) => s.kind)).toEqual(['ready', 'work', 'rest', 'work', 'rest', 'work', 'rest', 'work']);
    expect(totalOf(segs)).toBe(READY + 4 * 30 + 3 * 10);
    expect(segmentAt(segs, 0)!.kind).toBe('ready');
    expect(segmentAt(segs, READY)).toMatchObject({ kind: 'work', move: 'squat' });
    expect(segmentAt(segs, READY + 30)).toMatchObject({ kind: 'rest', move: 'plank' });
    expect(segmentAt(segs, totalOf(segs))).toBeNull();
    expect(minutesOf(totalOf(segmentsOf(SESSIONS[0]!)))).toBe(5);
  });
  it('الأسبوع من الأحد، واليوم يُعدّ مرة', () => {
    const e = (day: string, minutes: number) => ({ day, minutes, title: 'مشي', note: null });
    const w = moveWeek([e('2030-01-12', 9), e('2030-01-13', 10), e('2030-01-18', 5), e('2030-01-18', 5)], '2030-01-18');
    expect([w.active, w.minutes, w.days[0]!.day]).toEqual([2, 20, '2030-01-13']);
  });
});
