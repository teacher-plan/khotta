import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FEELINGS, HELPED, SITUATIONS } from '../src/content/help.ts';
import adhkar from '../src/content/adhkar.json';
import { adhkarOf, DUA_TOPICS, duaOfDay, duasIn } from '../src/content/adhkar.ts';
import data from '../src/content/library.json';
import { REMINDERS, TOPICS, visibleReminders } from '../src/content/library.ts';
import { PHASES, PROGRAM } from '../src/content/program.ts';
import { emergencyFirst } from '../src/content/support.ts';
import { ALL_TOOLS, LIMITS } from '../src/data/schema.ts';

const TANZIL = new URL('../../supabase/functions/_shared/quranText.ts', import.meta.url);

describe('المكتبة', () => {
  it.skipIf(!existsSync(TANZIL))('كل آية مطابقة حرفيًا لنصّ تنزيل', () => {
    const quran = new Map(
      [...readFileSync(TANZIL, 'utf8').matchAll(/^(?:export const QURAN_TEXT = `)?(\d+\|\d+)\|(.+)$/gm)].map((m) => [m[1]!, m[2]!]),
    );
    for (const item of data.items) {
      if (item.kind !== 'quran') continue;
      const parts = item.text.split(' ۝ ');
      expect(parts).toHaveLength(item.ayat!.length);
      parts.forEach((p, i) => {
        const full = quran.get(`${item.surah}|${item.ayat![i]}`)!;
        if (item.excerpt) expect(full).toContain(p);
        else expect(p).toBe(full);
      });
    }
  });
  it('كل حديث صحيح وله تخريج ومصدر', () => {
    const hadiths = data.items.filter((i) => i.kind === 'hadith');
    expect(hadiths.length).toBeGreaterThan(0);
    for (const h of hadiths) {
      expect(h.grade).toBe('صحيح');
      expect(h.reference).toMatch(/بخاري|مسلم/);
      expect(h.source).toMatch(/^https:\/\/hadeethenc\.com\//);
    }
  });
  it('الإخفاء يُحترم ولو أخفي كل شيء', () => {
    expect(visibleReminders(REMINDERS.map((r) => r.id), ['hope'])).toEqual([]);
    expect(visibleReminders(['zumar-53'], ['hope']).map((r) => r.id)).not.toContain('zumar-53');
    for (const r of REMINDERS) expect(TOPICS.map(([t]) => t)).toContain(r.topic);
  });
});

describe('الأذكار والأدعية', () => {
  it.skipIf(!existsSync(TANZIL))('كل آية من نصّ تنزيل', () => {
    const quran = new Map([...readFileSync(TANZIL, 'utf8').matchAll(/^(?:export const QURAN_TEXT = `)?(\d+\|\d+)\|(.+)$/gm)].map((m) => [m[1]!, m[2]!]));
    const verses = adhkar.items.filter((i) => i.kind === 'quran');
    expect(verses.length).toBeGreaterThan(15);
    for (const v of verses) {
      const full = v.ayat!.map((a) => quran.get(`${v.surah}|${a}`)!).join(' ۝ ');
      // المقتطف يمتدّ إلى آخر الآية، ولا يختلف إلا بشدّة وصلٍ في أوله
      const start = full.length - v.text.length;
      expect(full.endsWith(v.text) || (full[start - 1] === v.text[0] && full[start] === '\u0651' && full.endsWith(v.text.slice(1))), v.id).toBe(true);
    }
  });
  it('لكل نصّ مصدر ودرجة وعدد، ولا تكرار', () => {
    expect(new Set(adhkar.items.map((i) => i.id)).size).toBe(adhkar.items.length);
    for (const i of adhkar.items) {
      expect(i.source).toMatch(/^https:\/\/(tanzil\.net|hadeethenc\.com|sunnah\.com)/);
      expect(i.reference, i.id).toMatch(i.kind === 'quran' ? /^سورة .+: [٠-٩–]+$/ : /(رواه|متفق عليه).*(صحيح|حسن|حسّنه الألباني)$/);
      expect(i.text, i.id).not.toMatch(/[«»"{}\-]|\s\s|\s[ً-ْ]/);
      expect(i.times).toBeGreaterThan(0);
    }
    for (const k of ['morning', 'evening'] as const) expect(adhkarOf(k).length).toBeGreaterThan(10);
    for (const [t] of DUA_TOPICS) expect(duasIn(t).length).toBeGreaterThan(3);
    expect(adhkarOf('morning').some((d) => /أمسى الملك|هذه الليلة/.test(d.text))).toBe(false);
  });
  it('دعاء اليوم ثابت في يومه، ويتغيّر في الغد', () => {
    expect(duaOfDay('2030-01-05')).toEqual(duaOfDay('2030-01-05'));
    expect(duaOfDay('2030-01-05').dhikr.id).not.toBe(duaOfDay('2030-01-06').dhikr.id);
    expect(duaOfDay('2030-01-05').plain).not.toBe(duaOfDay('2030-01-06').plain);
  });
});

describe('البرنامج والمساعدة', () => {
  it('ثلاثون يومًا في أربع مراحل متصلة، وتذكيراتها موجودة', () => {
    expect(PROGRAM).toHaveLength(30);
    expect(PHASES.map((p) => [p.from, p.to])).toEqual([[1, 7], [8, 14], [15, 21], [22, 30]]);
    for (const d of PROGRAM) if (d.reminder) expect(REMINDERS.map((r) => r.id)).toContain(d.reminder);
    expect(new Set(PROGRAM.map((d) => d.title)).size).toBe(30);
  });
  it('لكل موقف وشعور ما يناسبه، والرموز تقبلها قاعدة البيانات', () => {
    for (const s of SITUATIONS) expect(s.lines.length).toBeGreaterThan(0);
    for (const f of FEELINGS) expect(ALL_TOOLS).toContain(f.tool);
    expect(HELPED.length).toBeLessThanOrEqual(12);
    const sql = readFileSync(new URL('../supabase/migrations/20270101000000_foundation.sql', import.meta.url), 'utf8');
    for (const [field, max] of [['note', LIMITS.note], ['intention', LIMITS.intention], ['next_step', LIMITS.next_step]] as const)
      expect(sql).toContain(`char_length(${field}) <= ${max}`);
  });
  it('اللغة بلا وصم ولا وعود', () => {
    const files = [...readdirSync(new URL('../src/content', import.meta.url)).map((f) => `content/${f}`), ...readdirSync(new URL('../src/screens', import.meta.url)).map((f) => `screens/${f}`)];
    const banned = /مدمن|إدمان|انتكاس|فشلت|فاشل|عار عليك|ذنبك|قذر|شاذ|نجس|أيام الامتناع|شفاء تام|مضمون/;
    for (const f of files) expect(readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8'), f).not.toMatch(banned);
  });
  it('رقم الطوارئ بحسب المنطقة الزمنية، وعُمان أولًا عند الجهل بها', () => {
    expect(emergencyFirst('Asia/Muscat')[0]!.number).toBe('9999');
    expect(emergencyFirst('Asia/Riyadh')[0]!.number).toBe('911');
    expect(emergencyFirst('Europe/London')[0]!.number).toBe('9999');
    expect(emergencyFirst('Asia/Riyadh')).toHaveLength(6);
  });
});
