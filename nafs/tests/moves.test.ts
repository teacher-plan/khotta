import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { Pack, Skin, type ClipHead, type RigHead } from '../src/body/body.ts';
import { MOVES, moveOf, SESSIONS } from '../src/content/moves.ts';
import { minutesOf, moveWeek, READY, segmentAt, segmentsOf, totalOf } from '../src/lib/moves.ts';

describe('تماريني', () => {
  const open = <H>(name: string) => {
    const b = gunzipSync(readFileSync(new URL(`../public/moves/${name}.bin`, import.meta.url)));
    return new Pack<H>(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer);
  };
  it('لكل تمرين مجسّم يتحرّك سليمًا وصورة، وكل جلسة من تمارين موجودة', () => {
    expect(new Set(MOVES.map((m) => m.id)).size).toBe(MOVES.length);
    for (const m of MOVES) {
      expect(existsSync(new URL(`../public/moves/${m.id}.webp`, import.meta.url)), m.id).toBe(true);
      const clip = open<ClipHead>(m.clip);
      const skin = new Skin(open<RigHead>(`body-${clip.head.body}`), clip);
      let moved = 0;
      let before: Float32Array | null = null;
      for (const part of [0, 0.25, 0.5, 0.75]) {
        skin.pose(part * skin.frames);
        const y = skin.points.filter((_, i) => i % 3 === 1);
        // لا يغوص في الأرض ولا يتفكّك
        expect(Math.min(...y), m.id).toBeGreaterThan(-0.05);
        expect(Math.max(...skin.points.map(Math.abs)), m.id).toBeLessThan(3);
        if (before) moved = Math.max(moved, ...skin.points.map((v, i) => Math.abs(v - before![i]!)));
        before = skin.points.slice();
      }
      expect(moved, `${m.id} لا يتحرّك`).toBeGreaterThan(0.001);
    }
    for (const s of SESSIONS) for (const m of s.moves) expect(moveOf(m), `${s.id}/${m}`).toBeDefined();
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
