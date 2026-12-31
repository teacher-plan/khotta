import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COLORS } from '../src/content/money.ts';

const css = readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8');
const scenes = [...css.matchAll(/\[data-scene='(\w+)'\] \{([^}]+)\}/g)].map((m) => ({
  name: m[1]!,
  vars: Object.fromEntries([...m[2]!.matchAll(/--([\w-]+): (#\w{6})/g)].map((v) => [v[1]!, v[2]!])),
}));

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}
function ratio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

const TEXT_PAIRS = [
  ['ink', 'sky'], ['ink-soft', 'sky'], ['ink', 'surface'], ['ink-soft', 'surface'], ['ink', 'line'],
  ['on-ridge', 'ridge-near'], ['on-ridge-soft', 'ridge-near'], ['on-action', 'action'], ['on-disc', 'disc'],
] as const;

describe('التباين', () => {
  it('أربعة مشاهد بالمتغيّرات نفسها', () => {
    expect(scenes.map((s) => s.name)).toEqual(['dawn', 'day', 'dusk', 'night']);
    for (const s of scenes) expect(Object.keys(s.vars)).toEqual(Object.keys(scenes[0]!.vars));
  });
  for (const s of scenes)
    it(`${s.name}: النصوص ≥ ٤٫٥ وإطار التركيز ≥ ٣`, () => {
      for (const [fg, bg] of TEXT_PAIRS) expect(ratio(s.vars[fg]!, s.vars[bg]!), `${fg}/${bg}`).toBeGreaterThanOrEqual(4.5);
      for (const bg of ['surface', 'sky'] ) expect(ratio(s.vars.focus!, s.vars[bg]!), `focus/${bg}`).toBeGreaterThanOrEqual(3);
    });
  it('قسم المال: يعرّف كل متغيّرات المشاهد، ونصوصه وألوان أقسامه ≥ ٤٫٥', () => {
    const v = Object.fromEntries([...css.split("[data-section='money'] {")[1]!.matchAll(/--([\w-]+): (#\w{6})/g)].map((m) => [m[1]!, m[2]!]));
    for (const name of Object.keys(scenes[0]!.vars)) if (name !== 'ridge-far') expect(v, name).toHaveProperty(name);
    for (const [fg, bg] of [
      ...TEXT_PAIRS, ['ink', 'card'], ['ink-soft', 'card'], ['accent', 'surface'], ['accent', 'card'], ['on-hero-soft', 'hero'], ['ink', 'hero'], ['on-bar', 'bar'], ['on-bar-soft', 'bar'],
    ] as const) expect(ratio(v[fg]!, v[bg]!), `${fg}/${bg}`).toBeGreaterThanOrEqual(4.5);
    for (const [name, [, deep]] of Object.entries(COLORS)) expect(ratio('#ffffff', deep), name).toBeGreaterThanOrEqual(4.5);
  });
});
