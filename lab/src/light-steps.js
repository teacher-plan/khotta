// خطوات العمل لتجربة «الضوء والمرايا» (light.html). تقرأ حالة التجربة من window.LAB3 والصفحة، ولا تحمّل Three.js
// المهمة صفر هي التجربة الحرة، وبعدها التحدّيات. خطوات التحدّي تدلّ على طريقة التحريك ولا تكشف الحلّ
import { guide } from './guide.js';
const L = window.LAB3, $ = i => document.getElementById(i), D = Math.PI / 180, W = document.body.classList, at = (x, z, y) => L.V([x, z], y);
const find = t => L.items.find(i => i.t === t), sel = () => { const r = L.ring; return r.visible ? L.items.find(i => i.t !== 'eye' && i.x === r.position.x && i.z === r.position.z) : null; };
const knob = (d = 0) => { const i = sel(), a = (i.a + d) * D; return at(i.x + Math.cos(a) * 1.89, i.z + Math.sin(a) * 1.89, .2); }, body = i => at(i.x, i.z, 1.1);
const rows = () => [...$('rows').querySelectorAll('.a')].map(e => +e.textContent.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace('°', '')), angles = () => L.mode + ':' + L.items.map(i => i.a).join();
let start = angles(), mode = L.mode; const hits = () => L.res.hits, press = (btn, t) => ({ btn, t });
const touch = { t: 'المس المرآة لتظهر حولها دائرة التدوير.', from: () => body(find('mirror')) };
const turn = t => ({ t, from: () => knob(), to: () => { const i = sel(), d = i.t === 'mirror' ? (([20, -18, 32][rows().length] ?? 0) - i.a + 540) % 360 - 180 : 8; return knob(Math.abs(d) < 4 ? 8 : d); } });
const free = () => {
  const s = sel(), n = rows();
  if (n.length > 2) return find('eye') ? press('انظر من مكان العين', 'اضغط «انظر من مكان العين»، ثم انظر في المرآة.') : press('العين', 'اختر «العين» من الصندوق لتضعها على المنضدة.');
  if ($('torch').getAttribute('aria-pressed') !== 'true') return press('المصباح', 'اضغط «المصباح» لتضيئه.');
  if (!find('mirror')) return press('مرآة', 'اختر «مرآة» من الصندوق لتضعها على المنضدة.');
  if (!s) return touch;
  if (!hits().length) return turn(s.t === 'mirror' ? 'أدر المرآة من الكرة البيضاء حتى يسقط الضوء على وجهها.' : 'أدر المصباح من الكرة البيضاء حتى يسقط الضوء على المرآة.');
  if (angles() === start || n.includes(Math.round(hits()[0].ang))) return turn(s.t === 'mirror' ? 'اسحب الكرة البيضاء حول المرآة لتدور، وراقب الشعاع المنعكس.' : 'اسحب الكرة البيضاء حول المصباح لتغيّر اتجاه الضوء.');
  return press('دوّن الزاوية', 'اضغط «دوّن الزاوية» لتسجّل زاوية السقوط وزاوية الانعكاس.');
};
const goal = name => ({ steps: [{ ...touch, ok: () => !!sel() || L.won }, { t: `اسحب المرآة لتنقلها، وأدرها من الكرة البيضاء، حتى يصل الضوء إلى ${name}.`, ok: () => L.won, from: () => sel() && body(sel()), to: () => sel() && knob() }] });
const plan = [{ steps: [{ ok: () => false, do: free }] }, goal('السفينة'), goal('الدلّة'), goal('الفانوس')], S = { cam: L.cam, get looking() { return W.contains('look'); } }, G = guide(S, { missions: plan }, plan, () => L.mode + 1);
let held = false; $('gl').addEventListener('pointerdown', () => { held = true; }); ['pointerup', 'pointercancel'].forEach(k => addEventListener(k, () => { held = false; }));
$('hint').hidden = true; L.how = () => S.how(); L.rows = rows;
(function frame(t) { requestAnimationFrame(frame); if (document.hidden) return; if (mode !== L.mode) { mode = L.mode; start = angles(); } G(t || 0, held, L.won); })();
