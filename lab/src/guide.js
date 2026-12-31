// «خطوات العمل»: خطوة واحدة في كل مرة، ويد متحركة تبيّن من أين تُمسك الأداة وإلى أين تُنقل
// في التجربة: missions[i].steps = [{ t: 'النص', ok: S => تمّت؟, from: S => نقطة, to: S => نقطة, btn: 'نص الزرّ' }]
// وmissions[i].fix = [{ when: S => خطأ؟, t, btn }] لما يخرج عن الخطوات
import { T, $, ar } from './stage.js';
const HAND = '<svg viewBox="0 0 48 60" aria-hidden="true"><path d="M17 5c3 0 5 2 5 5v17l3-1c3-1 5 0 6 2 3-1 5 0 6 3 3 0 5 2 5 5v7c0 9-5 14-13 14h-4c-5 0-8-2-11-6L4 38c-2-3-1-5 1-6s4-1 6 1l1 1V10c0-3 2-5 5-5z" fill="#fff" stroke="#0B5C56" stroke-width="3" stroke-linejoin="round"/></svg>';
export function guide(S, ms, cur) {
  if (!ms.some(m => m.steps)) return null;
  const el = document.createElement('div'); el.id = 'how'; el.className = 'ui'; el.innerHTML = '<b></b><p role="status" aria-live="polite"></p><button type="button" class="hw-x"></button>';
  const [n, p, x] = el.children; $('mis').after(el); const put = () => { const r = $('mis').getBoundingClientRect(); el.style.top = r.bottom + 8 + 'px'; };
  const lay = document.createElement('div'); lay.id = 'path'; lay.setAttribute('aria-hidden', 'true'); lay.innerHTML = '<svg><path/></svg><i class="a"></i><i class="z"></i><span>' + HAND + '</span>'; $('tags').after(lay);
  const svg = lay.children[0], line = svg.firstChild, ra = lay.children[1], rz = lay.children[2], hand = lay.children[3];
  let on = true, key = '', step = null, t0 = 0, lit = null; const v = new T.Vector3();
  try { on = localStorage.getItem('khlab:how') !== '0'; } catch { }
  const light = b => { if (lit !== b) { lit?.classList.remove('do'); lit = b; b?.classList.add('do'); } };
  x.onclick = () => { on = !on; try { localStorage.setItem('khlab:how', on ? '1' : '0'); } catch { } key = ''; };
  const px = q => { v.copy(q).project(S.cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
  const find = () => { const m = ms[cur()]; if (!m?.steps) return null; const f = (m.fix || []).find(q => q.when(S)); if (f) return { ...f, fix: 1 }; const i = m.steps.findIndex(q => !q.ok(S)); return i < 0 ? null : { ...m.steps[i], i, n: m.steps.length }; };
  addEventListener('resize', () => { key = ''; });
  return (now, held, rest) => {
    const s = rest || S.looking ? null : find(), k = [on, s && s.t, s && s.i, cur()].join('|');
    if (k !== key) { key = k; step = s; t0 = now; el.hidden = !s; el.classList.toggle('off', !on); document.body.classList.toggle('guided', on && !!s); put(); el.classList.toggle('fix', !!s?.fix); x.textContent = on ? 'أخفِ الخطوات' : 'أرني الخطوات'; if (s) { n.textContent = s.fix ? 'انتبه' : 'الخطوة ' + ar(s.i + 1) + ' من ' + ar(s.n); p.textContent = s.t; } light(on && s?.btn ? [...$('acts').querySelectorAll('button')].find(b => b.textContent === s.btn) || null : null); }
    const from = on && step?.from?.(S), to = on && step?.to?.(S); lay.hidden = !from || !to; if (lay.hidden) return;
    const a = px(from), z = px(to), c = [(a[0] + z[0]) / 2, Math.min(a[1], z[1]) - 40], at = u => [0, 1].map(j => (1 - u) ** 2 * a[j] + 2 * u * (1 - u) * c[j] + u * u * z[j]);
    line.setAttribute('d', `M${a}Q${c} ${z}`); ra.style.transform = `translate(${a[0]}px,${a[1]}px)`; rz.style.transform = `translate(${z[0]}px,${z[1]}px)`; lay.classList.toggle('held', held);
    const w = ((now - t0) / 2600) % 1, u = Math.min(1, Math.max(0, (w - .18) / .6)), e = u * u * (3 - 2 * u), h = at(e); hand.style.transform = `translate(${h[0] - 13}px,${h[1] - 4}px) scale(${w < .18 ? 1.12 - w * .7 : 1})`; hand.style.opacity = held ? 0 : w > .92 ? (1 - w) / .08 : Math.min(1, w / .08);
  };
}
