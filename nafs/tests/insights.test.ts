import { describe, expect, it } from 'vitest';
import { newProgramId, programDayId } from '../src/data/ids.ts';
import type { Tables } from '../src/data/schema.ts';
import { Store } from '../src/data/store.ts';
import { cleanPhone } from '../src/lib/contact.ts';
import { addDays, isDayKey, logicalDay, weekStart } from '../src/lib/days.ts';
import { prayersOn, prayerWeek } from '../src/lib/worship.ts';
import { lastDays, suggestSupport, weekendPattern, weekSummary } from '../src/lib/insights.ts';
import { programState } from '../src/lib/program.ts';
import { clock, parseTimer } from '../src/lib/timer.ts';

const c = (day: string, over: Partial<Tables['checkins']> = {}): Tables['checkins'] => ({
  day, kind: 'morning', mood: null, urge: null, stress: null, expects_trigger: null, intention: null,
  strong_urge: null, exposed: null, helped: [], note: null, ...over,
});
const TODAY = '2030-01-20'; // الأحد

describe('الأيام', () => {
  it('ما قبل الرابعة فجرًا يتبع اليوم السابق', () => {
    expect(logicalDay(new Date(2030, 0, 5, 1))).toBe('2030-01-04');
    expect(logicalDay(new Date(2030, 0, 1, 2))).toBe('2029-12-31');
    expect(logicalDay(new Date(2030, 0, 5, 4))).toBe('2030-01-05');
  });
  it('الحساب والتحقّق', () => {
    expect(addDays('2030-02-28', 1)).toBe('2030-03-01');
    expect(weekStart('2030-01-19')).toBe('2030-01-13');
    expect(weekStart(TODAY)).toBe(TODAY);
    expect([isDayKey('2030-02-30'), isDayKey('x'), isDayKey(undefined), isDayKey(TODAY)]).toEqual([false, false, false, true]);
  });
});

describe('المؤشّرات', () => {
  it('اليوم بلا تسجيل فراغ لا صفر', () => {
    expect(lastDays([c(TODAY, { urge: 0 })], TODAY, 2)).toEqual([
      { day: '2030-01-19', urge: null, stress: null }, { day: TODAY, urge: 0, stress: null },
    ]);
  });
  it('لا يقول شيئًا عن نهاية الأسبوع من بيانات قليلة', () => {
    expect(weekendPattern([c('2030-01-18', { urge: 3 }), c('2030-01-15', { urge: 0 })], [5, 6])).toBeNull();
    const many = Array.from({ length: 21 }, (_, i) => addDays('2030-01-01', i));
    const build = (on: number, off: number) => many.map((d) => c(d, { urge: [5, 6].includes(new Date(`${d}T12:00`).getDay()) ? on : off }));
    expect(weekendPattern(build(3, 1), [5, 6])).toBe('higher');
    expect(weekendPattern(build(1, 1), [5, 6])).toBe('similar');
  });
  it('ملخّص الأسبوع من تسجيلاته فقط', () => {
    const s = weekSummary([c('2030-01-20', { helped: ['walk', 'none'] }), c('2030-01-21', { kind: 'evening', helped: ['walk', 'talk'], exposed: true }), c('2030-01-12', { helped: ['rest'] })], TODAY);
    expect(s).toEqual({ days: 2, exposed: 1, helped: ['walk', 'talk'] });
  });
  it('اقتراح المختص لضيق متكرّر، لا ليوم واحد', () => {
    expect(suggestSupport([c(TODAY, { stress: 3 })], [], TODAY)).toBe(false);
    expect(suggestSupport([0, 1, 2].map((n) => c(addDays(TODAY, -n), { stress: 3 })), [], TODAY)).toBe(true);
    expect(suggestSupport([0, 1, 2].map((n) => c(addDays(TODAY, -n - 20), { stress: 3 })), [], TODAY)).toBe(false);
  });
});

describe('الصلاة', () => {
  it('تُحسب من المسجَّل وحده، والأذكار لا تُعدّ صلاة', () => {
    const marks = [
      { day: '2030-01-05', item: 'fajr', how: 'group' }, { day: '2030-01-05', item: 'asr', how: 'late' },
      { day: '2030-01-05', item: 'morning', how: 'done' }, { day: '2029-12-30', item: 'fajr', how: 'group' }, { day: '2029-12-29', item: 'fajr', how: 'group' },
    ] as const;
    const w = prayerWeek([...marks], '2030-01-05');
    expect([w.recorded, w.group, w.days[0], prayersOn([...marks], '2030-01-05')]).toEqual([3, 2, '2029-12-30', 2]);
    expect(w.rows[0]!.marks).toEqual(['group', null, null, null, null, null, 'group']);
  });
});

describe('البرنامج', () => {
  it('يتقدّم بلا تقويم، والتخطّي لا يعيده إلى الصفر', async () => {
    const s = new Store();
    await s.open(() => Promise.reject(new Error()));
    expect(programState(s)).toBeNull();
    const id = newProgramId();
    await s.put('programs', id, { started_on: '2030-01-01' });
    const day = (n: number, status: 'done' | 'skipped') =>
      s.put('program_days', programDayId(id, n), { program_id: id, day_number: n, status, on_day: TODAY, reflection: null });
    await day(1, 'done');
    await day(2, 'skipped');
    expect(programState(s)).toMatchObject({ current: 3, done: 1 });
    for (let n = 3; n <= 30; n++) await day(n, 'done');
    expect(programState(s)).toMatchObject({ current: null, done: 29 });
    expect(new Set(s.list('program_days').map((d) => d.id)).size).toBe(30);
  });
});

describe('المساعدة', () => {
  it('المؤقّت يُستأنف، ويُهمل القديم والتالف', () => {
    const t = { startedAt: 1000, until: 601_000 };
    expect(parseTimer(JSON.stringify(t), 5000)).toEqual(t);
    expect(parseTimer(JSON.stringify(t), 1000 + 3 * 3_600_000)).toBeNull();
    for (const bad of [null, '', '{', '{}', '{"startedAt":"x","until":1}']) expect(parseTimer(bad, 5000)).toBeNull();
    expect(clock(599_500)).toBe('١٠:٠٠');
    expect(clock(-5)).toBe('٠٠:٠٠');
  });
  it('رقم الهاتف يُنظَّف', () => {
    expect(cleanPhone('+968 ٩١٢٣-4567')).toBe('+96891234567');
    expect(cleanPhone('9123;ext=1')).toBe('91231');
  });
});
