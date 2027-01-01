import { describe, expect, it } from 'vitest';
import { adhkarOf, HEARD } from '../src/content/adhkar.ts';
import { lineup, turnAt } from '../src/lib/recital.ts';

describe('مقطع الأذكار', () => {
  const items = [{ id: 'a', times: 1 }, { id: 'b', times: 3 }, { id: 'c', times: 100 }];
  const sizes = { a: 60_000, b: 12_000, c: 6000 };
  it('الترتيب والأزمنة والتكرار', () => {
    const r = lineup(items, sizes, 3000, false);
    expect(r.turns.slice(0, 5)).toEqual([
      { item: 0, time: 1, of: 1, start: 0 },
      { item: 1, time: 1, of: 3, start: 11.5 },
      { item: 1, time: 2, of: 3, start: 14 },
      { item: 1, time: 3, of: 3, start: 16.5 },
      { item: 2, time: 1, of: 10, start: 20 },
    ]);
    expect(r.turns).toHaveLength(14);
    expect(lineup(items, sizes, 3000, true).turns).toHaveLength(104);
    expect(r.files.filter((f) => f === 'b')).toHaveLength(3);
    expect(r.seconds).toBe(36);
    expect([0, 11, 11.5, 17, 999].map((s) => turnAt(r.turns, s))).toEqual([0, 0, 1, 3, 13]);
  });
  it('ملاحظات اللفظ على أذكار موجودة', () => {
    const ids = new Set([...adhkarOf('morning'), ...adhkarOf('evening')].map((d) => d.id));
    for (const id of Object.keys(HEARD)) expect(ids.has(id), id).toBe(true);
  });
});
