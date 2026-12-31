// «خطوات العمل»: خطوة واحدة في كل مرة، ويد متحركة تبيّن من أين تُمسك الأداة وإلى أين تُنقل
// الخطوات في steps-*.js (أو في missions[i].steps داخل التجربة): قائمة لكل مهمة، وكل خطوة (أو do: S => هذه الحقول حين تتغيّر):
// { t: نص أو S => نص, ok: S => تمّت؟, from: S => نقطة, to: S => نقطة (بلا to: لمسة), btn: نص الزرّ أو الخيار, sl: اسم المنزلق, low: البطاقة أسفل الشاشة على الهاتف }
// fix: [{ when: S => خطأ؟, t, btn }] لما يخرج عن الخطوات. وللفاحص tools/lab-steps.cjs: v قيمة المنزلق، hold ثواني الإمساك، auto ما يُضغط ولا يُكشف للمعلّم
const $ = i => document.getElementById(i), ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const HAND = '<svg viewBox="0 0 48 60" aria-hidden="true"><path d="M17 5c3 0 5 2 5 5v17l3-1c3-1 5 0 6 2 3-1 5 0 6 3 3 0 5 2 5 5v7c0 9-5 14-13 14h-4c-5 0-8-2-11-6L4 38c-2-3-1-5 1-6s4-1 6 1l1 1V10c0-3 2-5 5-5z" fill="#fff" stroke="#0B5C56" stroke-width="3" stroke-linejoin="round"/></svg>';
export function guide(S, E, my, cur) {
  const mis = $('mis') || $('card'), ins = () => document.getElementById('inset'), ms = E.missions || [], plan = ms.map((m, i) => my ? my[i] || {} : m), full = plan.some(m => m.steps);
  const el = document.createElement('div'); el.id = 'how'; el.className = 'ui'; el.innerHTML = '<b></b><p role="status" aria-live="polite"></p><button type="button" class="hw-x"></button>';
  const [n, p, x] = el.children; mis.after(el); const under = () => mis.getBoundingClientRect().bottom || document.getElementById('modes')?.getBoundingClientRect().bottom || 72, put = () => { el.style.top = under() + 8 + 'px'; };
  // على الهاتف: الدفتر تحت البطاقة، فلا يغطّي نصّ الخطوة
  const nb = () => { if (mis.id === 'mis') bk.style.top = innerWidth > 860 ? '' : (el.hidden || low === 1 ? mis : el).getBoundingClientRect().bottom + 8 + 'px'; };
  // وعلى الهاتف أيضاً: الشاشة الجانبية (المخطّط، سماء مسقط) فوق شريط الأزرار، فلا تغطّي البطاقة
  const side = () => { const e = ins(); if (!e) return; if (innerWidth > 860) { e.style.top = ''; return; } const t = low === 1 ? under() + 8 : Math.max((el.hidden ? under() : el.getBoundingClientRect().bottom) + 8, $('say').getBoundingClientRect().top - e.offsetHeight - 10); if (Math.abs(t - (parseFloat(e.style.top) || 0)) > 1) e.style.top = t + 'px'; };
  const lay = document.createElement('div'); lay.id = 'path'; lay.setAttribute('aria-hidden', 'true'); lay.innerHTML = '<svg><path/></svg><i class="a"></i><i class="z"></i><span>' + HAND + '</span>'; $('tags').after(lay);
  const svg = lay.children[0], line = svg.firstChild, ra = lay.children[1], rz = lay.children[2], hand = lay.children[3];
  const bk = $('book'); let low = 0, on = true, key = '', step = null, t0 = 0, lit = null, base = 0, bm = -1; const v = S.cam.position.clone();
  try { on = localStorage.getItem('khlab:how') !== '0'; } catch { }
  const light = b => { if (lit !== b) { lit?.classList.remove('do'); lit = b; b?.classList.add('do'); if (b?.closest('#tray')) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); } };
  const btn = s => s?.sl ? [...document.querySelectorAll('#acts .sl')].find(b => b.firstChild.textContent === s.sl) : s?.btn ? [...document.querySelectorAll('#acts button,#tray button,.tools button')].find(b => b.textContent === s.btn) : null;
  x.onclick = () => { on = !on; try { localStorage.setItem('khlab:how', on ? '1' : '0'); } catch { } key = ''; };
  const px = q => { v.copy(q).project(S.cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
  const say = s => { const q = { ...s, ...s.do?.(S) }; ['t', 'btn'].forEach(k => { if (typeof q[k] === 'function') q[k] = q[k](S); }); return q; };
  const find = () => { const k = cur(), m = plan[k]; if (!full) return k === 0 && E.hint ? { t: E.hint + '.', hint: 1 } : null; if (!m?.steps) return null; const f = (m.fix || []).find(q => q.when(S)); if (f) return { ...say(f), fix: 1 }; const i = m.steps.findIndex(q => !q.ok(S)); if (i < 0) return null; if (bm !== k) { bm = k; base = i; } base = Math.min(base, i); return { ...say(m.steps[i]), i: i - base, n: m.steps.length - base }; };
  addEventListener('resize', () => { key = ''; }); S.how = () => step;
  return (now, held, rest) => {
    let s = rest ? null : find(); if (S.looking && s?.btn !== 'ارجع إلى التجربة') s = null; const k = [on, s && s.t, s && s.btn, s && s.i, cur()].join('|'); if (k === key && s) step = s;
    if (k !== key) { key = k; step = s; t0 = now; bk.classList.remove('aside'); low = 0; el.hidden = !s; el.classList.toggle('off', !on); document.body.classList.toggle('guided', full && on && !!s); put(); el.classList.toggle('fix', !!s?.fix); x.textContent = on ? 'أخفِ الخطوات' : 'أرني الخطوات'; if (s) { n.textContent = s.fix ? 'انتبه' : s.hint ? 'ابدأ هكذا' : s.n > 1 ? 'الخطوة ' + ar(s.i + 1) + ' من ' + ar(s.n) : 'الخطوة'; p.textContent = s.t; if (s.low && innerWidth < 760) { low = 1; el.style.top = $('bot').getBoundingClientRect().top - el.offsetHeight - 10 + 'px'; } } nb(); light(on ? btn(s) : null); }
    side(); const er = el.hidden ? null : el.getBoundingClientRect(); S.card = er && er.top < innerHeight / 2 ? er : null; // تُزاح عناوين المشهد من تحت البطاقة (stage.js)
    const from = on && step?.from?.(S), to = on && step?.to?.(S); lay.hidden = !from; if (lay.hidden) return;
    const a = px(from), z = to ? px(to) : a; const in4 = (e, m) => { const r = e.getBoundingClientRect(); return [a, z].some(q => q[0] > r.left - m && q[0] < r.right + m && q[1] > r.top - m && q[1] < r.bottom + m); }; if (!bk.hidden && !bk.classList.contains('aside') && in4(bk, 30)) bk.classList.add('aside'); if (!held && low === 1 && in4(el, 0)) { low = 2; put(); nb(); } else if (!held && !low && in4(el, 20)) { low = 1; el.style.top = $('bot').getBoundingClientRect().top - el.offsetHeight - 10 + 'px'; if (in4(el, 0)) { low = 2; put(); } nb(); } // الدفتر والبطاقة لا يغطّيان الأداة المطلوبة
    const c = [(a[0] + z[0]) / 2, Math.min(a[1], z[1]) - 40], at = u => [0, 1].map(j => (1 - u) ** 2 * a[j] + 2 * u * (1 - u) * c[j] + u * u * z[j]);
    line.setAttribute('d', to ? `M${a}Q${c} ${z}` : ''); rz.hidden = !to; ra.style.transform = `translate(${a[0]}px,${a[1]}px)`; rz.style.transform = `translate(${z[0]}px,${z[1]}px)`; lay.classList.toggle('held', held);
    const w = ((now - t0) / 2600) % 1, u = Math.min(1, Math.max(0, (w - .18) / .6)), e = u * u * (3 - 2 * u), h = to ? at(e) : a; hand.style.transform = `translate(${h[0] - 13}px,${h[1] - 4}px) scale(${to ? (w < .18 ? 1.12 - w * .7 : 1) : 1.06 + .08 * Math.sin(w * 12.6)})`; hand.style.opacity = held ? 0 : to ? (w > .92 ? (1 - w) / .08 : Math.min(1, w / .08)) : 1;
  };
}
