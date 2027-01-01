import { describe, expect, it, vi } from 'vitest';
import { checkServer } from '../src/lib/api.ts';
import { breathAt, TOTAL } from '../src/lib/breath.ts';
import { DEFAULTS, parsePreferences } from '../src/lib/preferences.ts';
import { arabicDate, resolveScene, sceneAt } from '../src/lib/scene.ts';

describe('المشهد', () => {
  it.each([[3, 'night'], [4, 'dawn'], [7, 'day'], [16, 'day'], [17, 'dusk'], [19, 'night'], [0, 'night']] as const)(
    'الساعة %i ← %s',
    (h, s) => expect(sceneAt(h)).toBe(s),
  );
  it('اختيار المستخدم يغلب الساعة', () => {
    expect(resolveScene('light', 23)).toBe('day');
    expect(resolveScene('dark', 12)).toBe('night');
  });
  it('التاريخ عربي ميلادي', () => expect(arabicDate(new Date(2030, 0, 5))).toMatch(/السبت.*٥.*يناير/));
});

describe('التنفّس', () => {
  it('ينتقل بين الشهيق والزفير وينتهي عند الدقيقة', () => {
    expect(TOTAL).toBe(60);
    expect(breathAt(0)).toEqual({ phase: 'in', cycle: 1 });
    expect(breathAt(4)).toEqual({ phase: 'out', cycle: 1 });
    expect(breathAt(10)).toEqual({ phase: 'in', cycle: 2 });
    expect(breathAt(59.9).phase).toBe('out');
    expect(breathAt(60).phase).toBe('done');
  });
});

describe('التفضيلات', () => {
  it.each([null, '', '{تالف', 'null', '[]', '{"appearance":"x","textSize":9}'])('قيمة تالفة %j ← الافتراضي', (raw) =>
    expect(parsePreferences(raw)).toEqual(DEFAULTS),
  );
  it('لا تُبقي حقولًا غير معروفة', () =>
    expect(parsePreferences('{"appearance":"dark","note":"x"}')).toEqual({ appearance: 'dark', textSize: 'normal', showSummary: false, fullCount: false }));
});

describe('حالة الخادم', () => {
  it('لا يرسل أي طلب ما دام غير مربوط', async () => {
    const f = vi.fn();
    expect(await checkServer('', f)).toBe('not-linked');
    expect(f).not.toHaveBeenCalled();
  });
  it('يميّز المتصل من المتعذّر', async () => {
    expect(await checkServer('https://x.test/', async () => Response.json({ ok: true }))).toBe('ok');
    expect(await checkServer('https://x.test', async () => new Response('<html>'))).toBe('unreachable');
    expect(await checkServer('https://x.test', () => Promise.reject(new Error()))).toBe('unreachable');
  });
});
