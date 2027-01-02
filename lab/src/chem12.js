// أدوات مشتركة لتجارب كيمياء الصف الثاني عشر وأحيائه
import { T, M, ar, clamp, v3, std, mesh, box, cyl, lathe } from './stage.js';
import { board, inv, plate, tube } from './kit.js';
import { tall, n, view } from './phys11.js';
import { clear, liquid, pouch } from './chem11.js';
import { tool } from './e-chem10.js';
import { dropper, rack } from './e-acids.js';
import { txt, graph, EQ, L, F } from './phys12.js';
export const unit = 'الكيمياء، الصف الثاني عشر';
export const CV = view([15, 9, [0, .36, 1], [-.9, 2.05, 0]], [8.6, 13.2, [0, .36, 1], [0, 3.6, 0]]);
// مركز منطقة العمل: يمين السبورة على الشاشة العريضة، ووسط الطاولة على الهاتف
export const OX = tall ? 0 : 2.3;
export const cboard = G => tall ? board(G, 6.6, 2.9, 0, 5.05, -3, 768) : board(G, 6.4, 4, -5.45, 2.5, -2.6, 768);
// أداة لها عدّة أهداف: drop(رقم الهدف الأقرب)
export const multi = (S, g, home, tops, near, drop, o = {}) => { const up = o.up ?? 0; return tool(S, g, home, tops, near, p => { const q = tops().map((t, j) => [Math.min(S.gap(p, t), S.gap(p.clone().add(v3(0, up, 0)), t)), j]).sort((a, b) => a[0] - b[0])[0]; drop(q[1], p); }, o); };
// قطّارة تُقطّر ما دامت ممسوكة فوق هدف: cb(رقم الهدف)
export const dripper = (S, c, home, tops, cb, o = {}) => { const g = dropper(o.bulb); S.root.add(g); g.ink.color.set(c); const d = pouch(S, 10, c, .05); multi(S, g, home, tops, 0, () => { }, { floor: .1, pri: 1.2 }); g.cl = 0; g.run = dt => { g.back(dt); if (g.h) { const k = tops().findIndex(t => S.gap(g.position, t) < (o.near || .55)); if (k >= 0) { g.cl += dt; if (g.cl > (o.every || .3)) { g.cl = 0; d.emit(g.position.clone(), v3(0, -1, 0), c, .35); cb(k); S.update(); } } } d.run(dt, 9, 0); }; return g; };
export const beakerG = (G, r, h, x, y, z) => { const m = mesh(lathe([[0, .04], [r - .1, .04], [r, .14], [r, h], [r + .07, h + .05], [r - .04, h + .03], [r - .05, .18], [0, .12]], 56), clear(), G, x, y, z, false); m.renderOrder = 4; return m; };
export const sub = q => String(q).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
// سطر صيغة كيميائية يُقرأ من اليسار
export const chem = (k, t, x, y, s = 30, c = '#fff', a = 'center') => txt(k, t, x, y, s, c, a, 'ltr');
export { T, M, ar, clamp, v3, std, mesh, box, cyl, lathe, inv, plate, tube, tall, n, view, clear, liquid, pouch, tool, rack, txt, graph, EQ, L, F, board };
