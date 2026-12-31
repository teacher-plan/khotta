import { describe, expect, it } from 'vitest';
import { SECTIONS, COLORS, ICON_NAMES } from '../src/content/money.ts';
import { sectionId } from '../src/data/ids.ts';
import { compare, countName, entryName, fold, money, parseAmount, perDay, periodName, periodOf, plain, previous, report, sectionOf, sectionsOf, type Books } from '../src/lib/money.ts';

const out = (day: string, amount: number, category = 'food') => ({ day, kind: 'out', amount, category, note: null }) as Books['entries'][number];
const empty: Books = { entries: [], fixed: [], moves: [] };

describe('المبالغ', () => {
  it('تُقرأ بالأرقام العربية والإنجليزية وبأي فاصلة عشرية', () => {
    for (const t of ['2.5', '٢٫٥', '2,500', '٢،٥٠٠', ' 2.500 ']) expect(parseAmount(t), t).toBe(2500);
    expect([parseAmount('٠٫٠٠٥'), parseAmount('.25'), parseAmount('12'), parseAmount('1200')]).toEqual([5, 250, 12_000, 1_200_000]);
    for (const t of ['', '.', '0', 'abc', '-5', '1.2.3', '1.2345', '99999999', '5 ريال']) expect(parseAmount(t), t).toBeNull();
  });
  it('تُعرض كاملة، وتعود كما كانت عند التعديل', () => {
    expect([money(2500), money(12_000), money(1_234_567_050), money(5)]).toEqual(['2.500', '12.000', '1,234,567.050', '0.005']);
    for (const n of [1, 5, 250, 1100, 12_345, 999_999_999]) expect(parseAmount(plain(n))).toBe(n);
  });
});

describe('الشهر المالي', () => {
  it('يبدأ يوم الراتب، ويقصر مع الأشهر القصيرة', () => {
    expect(periodOf('2030-01-24', 25)).toEqual({ start: '2029-12-25', end: '2030-01-25' });
    expect(periodOf('2030-01-25', 25)).toEqual({ start: '2030-01-25', end: '2030-02-25' });
    expect(periodOf('2030-02-27', 31)).toEqual({ start: '2030-01-31', end: '2030-02-28' });
    expect(periodOf('2030-02-28', 31)).toEqual({ start: '2030-02-28', end: '2030-03-31' });
  });
  it('الأشهر متصلة لكل يوم راتب بلا فجوة ولا تداخل', () => {
    for (let payday = 1; payday <= 31; payday++) {
      let p = periodOf('2032-04-10', payday);
      for (let i = 0; i < 30; i++) {
        const b = previous(p, payday);
        expect(b.end).toBe(p.start);
        p = b;
      }
    }
  });
});

describe('الحساب', () => {
  const p = periodOf('2030-01-10', 1);
  it('المتبقي = الدخل − الالتزامات − المصروف ± الديون والادخار والتصحيح', () => {
    const b: Books = {
      entries: [out('2030-01-02', 10_000), out('2030-01-03', 5000, 'car'), out('2029-12-31', 99_000), { ...out('2030-01-04', 20_000, 'income'), kind: 'in' }, out('2030-01-05', 1000, 'adjust')],
      fixed: [
        { title: 'أ', kind: 'in', amount: 500_000, from: '2030-01-01', until: null },
        { title: 'ب', kind: 'out', amount: 200_000, from: '2029-11-01', until: null },
        { title: 'ج', kind: 'out', amount: 70_000, from: '2029-11-01', until: '2030-01-01' },
      ],
      moves: [
        { goal_id: 'x', kind: 'owe', day: '2030-01-06', amount: 30_000, counted: true },
        { goal_id: 'x', kind: 'owe', day: '2030-01-06', amount: 40_000, counted: false },
        { goal_id: 'y', kind: 'owed', day: '2030-01-06', amount: 8000, counted: true },
        { goal_id: 'z', kind: 'save', day: '2030-01-06', amount: 50_000, counted: true },
        { goal_id: 'z', kind: 'save', day: '2030-01-07', amount: -5000, counted: true },
      ],
    };
    const r = report(b, p);
    expect([r.income, r.commitments, r.spent, r.adjust, r.moved]).toEqual([520_000, 200_000, 15_000, -1000, -67_000]);
    expect(r.left).toBe(237_000);
    expect(report(b, previous(p, 1)).commitments).toBe(270_000);
    expect(perDay(220_000, '2030-01-10', p)).toBe(10_000);
    expect(perDay(-5, '2030-01-31', p)).toBe(0);
  });
  it('الشهر الجاري يُقارن بالأيام نفسها، والماضي بالشهر كاملًا', () => {
    const b = { ...empty, entries: [out('2029-12-05', 1000), out('2029-12-10', 2000), out('2029-12-20', 4000), out('2030-01-02', 500)] };
    expect(compare(b, p, '2030-01-10', 1)).toMatchObject({ partial: true, known: true, spent: 3000 });
    expect(compare(b, p, '2030-03-01', 1)).toMatchObject({ partial: false, spent: 7000 });
    expect(compare(empty, p, '2030-01-10', 1).known).toBe(false);
  });
});

describe('الأقسام', () => {
  const row = (id: string, name: string, at: number, shown = true) => ({ id, name, icon: 'star', color: 'teal', shown, at });
  it('التعديل يغلب الجاهز، والجديد بعده بترتيبه، والمحذوف يعود إلى «أخرى»', () => {
    const list = sectionsOf([row('b', 'ب', 2), row('a', 'أ', 1), row(sectionId(0), 'بيتي', 9, false)]);
    expect(list).toHaveLength(SECTIONS.length + 2);
    expect(list[0]).toMatchObject({ id: 'home', name: 'بيتي', shown: false, custom: false });
    expect(list.slice(-2).map((s) => s.id)).toEqual(['a', 'b']);
    expect([sectionOf(list, 'gone').id, entryName(list, 'income'), entryName(list, 'a')]).toEqual(['other', 'دخل إضافي', 'أ']);
  });
  it('لكل قسم جاهز لون ورمز موجودان', () => {
    for (const s of SECTIONS) {
      expect(COLORS[s.color], s.id).toBeDefined();
      expect(ICON_NAMES.map(([i]) => i)).toContain(s.icon);
    }
  });
  it('الأسماء والعدد والبحث', () => {
    expect([1, 2, 5, 11].map(countName)).toEqual(['مصروف واحد', 'مصروفان', '5 مصاريف', '11 مصروفًا']);
    expect(periodName(periodOf('2030-01-10', 1))).toBe('يناير 2030');
    expect(periodName(periodOf('2030-01-10', 25))).toBe('25 ديسمبر – 24 يناير');
    expect(fold('قهوة أحمد ٢')).toContain(fold('قهوه احمد 2'));
  });
});
