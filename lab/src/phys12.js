// أدوات مشتركة لتجارب فيزياء الصف الثاني عشر
import { T, M, ar, small, clamp, v3, std, mesh, box, cyl } from './stage.js';
import { board, axes, canvas2, inv } from './kit11.js';
import { view, tall, lsq, n } from './phys11.js';
// عبارة تُقرأ من اليسار داخل نصّ عربي (كسر أو أُسّ)
export const L = s => '\u2066' + s + '\u2069';
// معادلة بأرقام عربية تُقرأ من اليسار كما في الكتاب
export const EQ = s => s.replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]).replace(/[×÷=−+()]/g, c => '\u200e' + c + '\u200e');
// طاولة صغيرة ترفع الأجهزة h عن السطح
export const riser = (S, h, w, d, x, z) => { const g = new T.Group(); g.position.y = h; S.root.add(g); if (h) [mesh(box(w, .1, d, .03), M.walnut, S.root, x, h - .05, z), mesh(box(w - .3, h - .1, d - .3, .03), std(0x8a6238, .8), S.root, x, (h - .1) / 2, z)]; return g; };
export const unit = 'الفيزياء، الصف الثاني عشر';
export const VIEW = view([14.6, 8.4, [0, .3, 1], [-.9, 2.75, 0]], [8.6, 13.2, [0, .3, 1], [0, 4.4, 0]]);
// السبورة يساراً على الشاشة العريضة، وخلف الأدوات تحت بطاقة الخطوة على الهاتف
export const chalk = G => tall ? board(G, 6.2, 3.2, 0, 5.75, -3, 768) : board(G, 6.4, 4, -5.45, 2.55, -2.6, 768);
export const F = (k, s, w = 700) => { k.font = `${w} ${s}px "Readex Pro"`; };
export const txt = (k, t, x, y, s = 26, c = '#fff', a = 'center', d = 'rtl') => { F(k, s); k.fillStyle = c; k.textAlign = a; k.direction = d; k.fillText(t, x, y); };
// رسم بياني في جزء من السبورة: نقاط، وخطّ ملاءمة (org: يمرّ بالأصل)
export const graph = (k, [ox, oy, w, h], ax, P, o = {}) => { k.save(); k.translate(ox, oy); const [X, Y] = axes(k, w, h, { B: 80, Tp: 54, ...ax }); if (P.length >= (o.min || 3) && !o.free) { const [m, b] = o.org ? [P.reduce((a, p) => a + p[0] * p[1], 0) / P.reduce((a, p) => a + p[0] ** 2, 0), 0] : lsq(P), a = o.from ?? (ax.x0 || 0); k.save(); k.beginPath(); k.rect(X(ax.x0 || 0), 54, X(ax.x1) - X(ax.x0 || 0), h - 134); k.clip(); k.strokeStyle = '#86f0d3'; k.lineWidth = 5; k.beginPath(); k.moveTo(X(a), Y(m * a + b)); k.lineTo(X(ax.x1), Y(m * ax.x1 + b)); k.stroke(); k.restore(); if (o.note) txt(k, o.note(m, b), o.nx || w * .6, o.ny || 90, 26, '#86f0d3'); } P.forEach(p => { if (p[2]) { k.strokeStyle = '#ffe1a6'; k.lineWidth = 3; k.beginPath(); k.moveTo(X(p[0]), Y(p[1] - p[2])); k.lineTo(X(p[0]), Y(p[1] + p[2])); k.stroke(); } k.fillStyle = '#ffc864'; k.beginPath(); k.arc(X(p[0]), Y(p[1]), 9, 0, 7); k.fill(); }); o.more?.(k, X, Y); k.restore(); };
// جهاز بشاشة رقمية
export const meter = (G, name, x, y, z, s = 1, col = 0xe6b42c) => { const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(s); G.add(g); mesh(box(1.8, 1.35, .5, .1), std(col, .5), g, 0, .68); const [m, d] = canvas2(1.5, .95, 360, 228); m.position.set(0, .72, .256); g.add(m); let last; g.set = (t, u = '') => { if (t + u === last) return; last = t + u; d((k, w, h) => { k.fillStyle = '#0b1512'; k.fillRect(0, 0, w, h); txt(k, t, w / 2, 122, 84, '#9df2b0', 'center', 'ltr'); txt(k, name + (u ? ' (' + u + ')' : ''), w / 2, 196, 40, '#cfe3e2'); }); }; g.set('0'); return g; };
// صندوق جهاز عام بشاشة يُرسم عليها
export const device = (G, x, y, z, [w, h, d], col, [sw, sh, sx, sy], W = 512) => { const g = new T.Group(); g.position.set(x, y, z); G.add(g); mesh(box(w, h, d, .09), std(col, .5, .1), g, 0, h / 2); const [m, dr] = canvas2(sw, sh, W, Math.round(W * sh / sw)); m.position.set(sx, sy, d / 2 + .006); g.add(m); g.draw = dr; return g; };
// قرص تدوير يُدار بالسحب الأفقي
export const dial = (S, p, x, y, z, r, turn) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); const c = mesh(cyl(r, r * 1.08, .18, 36), M.black, g); c.rotation.x = Math.PI / 2; mesh(box(.05, r * .8, .06, .01), std(0xffffff, .5), g, 0, r * .5, .1); mesh(new T.SphereGeometry(r * 1.9, 12, 8), inv(), g, 0, 0, 0, false); if (turn) S.grab(g, { raw: dx => turn(dx) }); return g; };
// نغمة مسموعة، ولا تعمل إلا حين يطلبها المعلّم
export const tone = S => { let o, v; const T0 = { set(f, a) { try { if (!o) { if (!(a > 0)) return; const A = S.ac ||= new (window.AudioContext || window.webkitAudioContext)(); o = A.createOscillator(); v = A.createGain(); v.gain.value = 0; o.connect(v).connect(A.destination); o.start(); } const t = S.ac.currentTime; o.frequency.setTargetAtTime(f, t, .03); v.gain.setTargetAtTime(document.hidden ? 0 : a, t, .04); } catch { } } }; document.addEventListener('visibilitychange', () => document.hidden && T0.set(440, 0)); return T0; };
export const click = S => { try { const A = S.ac ||= new (window.AudioContext || window.webkitAudioContext)(), t = A.currentTime, o = A.createOscillator(), g = A.createGain(); o.type = 'square'; o.frequency.value = 1400; g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.0005, t + .02); o.connect(g).connect(A.destination); o.start(t); o.stop(t + .03); } catch { } };
// لون الضوء من طوله الموجي (نانومتر)
export const nm = l => { let r = 0, g = 0, b = 0; if (l < 440) { r = (440 - l) / 60; b = 1; } else if (l < 490) { g = (l - 440) / 50; b = 1; } else if (l < 510) { g = 1; b = (510 - l) / 20; } else if (l < 580) { r = (l - 510) / 70; g = 1; } else if (l < 645) { r = 1; g = (645 - l) / 65; } else r = 1; const f = l < 380 || l > 750 ? 0 : l < 420 ? .35 + .65 * (l - 380) / 40 : l > 700 ? .35 + .65 * (750 - l) / 50 : 1; return [r, g, b].map(c => Math.round(255 * Math.pow(clamp(c, 0, 1) * f, .8))); };
export const hex = l => { const [r, g, b] = nm(l); return r << 16 | g << 8 | b; };
export const packet = (G, c = 0xffffff, f = 4, L = .7) => { const p = Array.from({ length: 49 }, (_, i) => { const u = i / 48 - .5; return v3(u * L, Math.sin(u * 6.2832 * f) * .12 * Math.cos(u * Math.PI), 0); }); return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), 60, .024, 6), new T.MeshBasicMaterial({ color: c, toneMapped: false }), G, 0, 0, 0, false); };
export const line3 = (G, c, r = .03, op = .9) => { const m = mesh(new T.CylinderGeometry(1, 1, 1, 10), new T.MeshBasicMaterial({ color: c, toneMapped: false, transparent: op < 1, opacity: op, depthWrite: op >= 1 }), G, 0, 0, 0, false), U = v3(0, 1, 0), d = v3(0, 0, 0); m.span = (a, b) => { d.copy(b).sub(a); const L = d.length(); m.visible = L > .01; if (!m.visible) return m; m.position.copy(a).addScaledVector(d, .5); m.scale.set(r, L, r); m.quaternion.setFromUnitVectors(U, d.divideScalar(L)); return m; }; return m; };
export { T, M, ar, small, clamp, v3, std, mesh, box, cyl, tall, n, canvas2, inv, axes };
