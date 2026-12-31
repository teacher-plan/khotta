// أدوات مشتركة لتجارب فيزياء الصف الحادي عشر
import { T, M, ar, small, clamp, v3, std, mesh, box, cyl, lathe, fit } from './stage.js';
import { board, axes, inv, plate, canvas2 } from './kit11.js';
export const unit = 'الفيزياء، الصف الحادي عشر', tall = small && innerWidth < innerHeight, g0 = 9.81;
export const n = (v, d = 2) => ar((Math.abs(v) < .5 * 10 ** -d ? 0 : v).toFixed(d));
export const view = (d, t) => a => a < 1 ? fit(a, t[0], t[1], v3(...t[2]), v3(...t[3])) : fit(a, d[0], d[1], v3(...d[2]), v3(...d[3]));
// لوحة الرسم: يساراً على الشاشة العريضة (الدفتر يميناً)، وأعلى المشهد على الهاتف
export const sideBoard = (G, o = {}) => tall ? board(G, 6.6, 3.9, 0, o.ty || 6.9, -3, 768) : board(G, 6.4, 4, o.x || -4.6, o.y || 3.5, -2.6, 768);
export const stand = (G, x, z, h) => { const g = new T.Group(); g.position.set(x, 0, z); G.add(g); mesh(box(1.7, .16, 1.1, .05), std(0x2a3238, .45, .5), g, 0, .08); mesh(cyl(.06, .06, h, 20), M.steel, g, 0, h / 2 + .1); return g; };
export const clampArm = (p, x, y, z, L) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); mesh(box(.26, .3, .26, .04), M.black, g); const r = mesh(cyl(.045, .045, L, 16), M.steel, g, 0, 0, L / 2); r.rotation.x = Math.PI / 2; return g; };
// ثقل مشقوق أسطواني يُعلَّق على الخطّاف
export const slot = (G, t, r = .34, h = .2, c = 0xc9973f) => { const g = new T.Group(); G.add(g); mesh(cyl(r, r, h, 40), std(c, .3, .85), g, 0, h / 2); mesh(cyl(r * .5, r * .5, .02, 30), std(0x8a6420, .5, .6), g, 0, h + .005); const p = plate(g, t, r * 1.15, h * .8, 0, h / 2, r + .012, 150, '#f6eeda', '#2a2116'); p.castShadow = false; g.hit = mesh(box(r * 2.5, Math.max(.6, h * 2), r * 2.5, .05), inv(), g, 0, h / 2, 0, false); return g; };
// ساعة إيقاف رقمية
export const watch = (G, x, y, z, s = 1) => { const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(s); G.add(g); mesh(box(1.7, .95, .3, .12), std(0xe6b42c, .5), g, 0, .55); [-.45, .45].forEach(k => mesh(cyl(.12, .12, .14, 20), std(k < 0 ? 0xc23b2e : 0x23282c, .4), g, k, 1.08)); const [m, d] = canvas2(1.4, .6, 336, 144); m.position.set(0, .52, .155); g.add(m); let last; g.set = (t, c = '#9df2b0') => { if (t + c === last) return; last = t + c; d((k, w, h) => { k.fillStyle = '#0b1512'; k.fillRect(0, 0, w, h); k.fillStyle = c; k.font = '700 86px "Readex Pro"'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.direction = 'ltr'; k.fillText(t, w / 2, h / 2 + 6); }); }; g.set('٠٫٠'); return g; };
export const lsq = P => { const N = P.length, mx = P.reduce((a, p) => a + p[0], 0) / N, my = P.reduce((a, p) => a + p[1], 0) / N, sx = P.reduce((a, p) => a + (p[0] - mx) ** 2, 0), m = sx ? P.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0) / sx : 0; return [m, my - m * mx]; };
// رسم نقاط القراءات وخط الملاءمة بعد ثلاث نقاط
export const plot = (bd, ax, P, o = {}) => bd.draw((k, w, h) => { const [x, y] = axes(k, w, h, ax); if (P.length >= (o.min || 3)) { const [m, b] = lsq(P), a = o.from ?? (ax.x0 || 0), c = ax.x1; k.save(); k.beginPath(); k.rect(x(ax.x0 || 0), 62, x(c) - x(ax.x0 || 0), h - 62 - 92); k.clip(); k.strokeStyle = '#86f0d3'; k.lineWidth = 5; k.beginPath(); k.moveTo(x(a), y(m * a + b)); k.lineTo(x(c), y(m * c + b)); k.stroke(); k.restore(); if (o.note) { k.fillStyle = '#86f0d3'; k.font = '700 28px "Readex Pro"'; k.textAlign = 'center'; k.direction = 'rtl'; k.fillText(o.note(m, b), w * .56, o.ny || 96); } } P.forEach(p => { k.fillStyle = '#ffc864'; k.beginPath(); k.arc(x(p[0]), y(p[1]), 11, 0, 7); k.fill(); }); o.more?.(k, x, y, w, h); });
export const has = (L, f) => L.some(q => f(q));
