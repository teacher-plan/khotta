// أدوات مشتركة لتجارب كيمياء الصف الحادي عشر
import { T, M, ar, clamp, v3, std, mesh, box, cyl, lathe } from './stage.js';
import { inv, plate, clear, liquid, pouch } from './kit.js';
export { clear, liquid, pouch } from './kit.js';
export const unit = 'الكيمياء، الصف الحادي عشر';
// ألوان الذرات كما في الجدول ٨-٢
export const AT = { H: [0xf5f5f0, .27], C: [0x23272b, .42], O: [0xd8281f, .38], N: [0x2f5fd0, .38], F: [0xc9e04a, .34], Cl: [0x2fae4a, .46], Br: [0xb5601f, .5], I: [0x6a3fa8, .55] };
const mats = {}, matOf = k => mats[k] ||= new T.MeshPhysicalMaterial({ color: AT[k][0], roughness: .3, clearcoat: .7 }); let sg; const sph = () => sg ||= new T.SphereGeometry(1, 36, 26);
export const atom = (k, p, x = 0, y = 0, z = 0) => { const m = mesh(sph(), matOf(k), p, x, y, z); m.scale.setScalar(AT[k][1]); m.k = k; return m; };
const Y = v3(0, 1, 0), bm = () => mats.b ||= std(0xb8bfc4, .4, .3);
export const bond = (p, a, b, r = .075, off = null) => { const d = b.clone().sub(a), L = d.length(), m = mesh(cyl(r, r, 1, 14), bm(), p); m.scale.y = L; m.position.copy(a).lerp(b, .5); if (off) m.position.add(off); m.quaternion.setFromUnitVectors(Y, d.divideScalar(L)); return m; };
// جزيء من قائمة ذرات [الرمز، س، ص، ع] وروابط [من، إلى، رتبة]
export const mol = (G, A, B) => { const g = new T.Group(); G.add(g); g.a = A.map(q => atom(q[0], g, q[1], q[2], q[3] || 0)); B.forEach(([i, j, n = 1]) => { const a = g.a[i].position, b = g.a[j].position; if (n === 1) bond(g, a, b); else [-1, 1].forEach(s => bond(g, a, b, .055, v3(0, 0, .12 * s))); }); return g; };
export const TD = [v3(0, -1, 0), v3(.943, .333, 0), v3(-.471, .333, .816), v3(-.471, .333, -.816)];
export const hitBall = (g, r = 1) => { const m = mesh(new T.SphereGeometry(r, 12, 8), inv(), g, 0, 0, 0, false); return m; };
// سحب حرّ في مستوى الشاشة
export const free = (S, g, o = {}) => S.grab(g, { pri: o.pri || 0, normal: v3(0, 0, 1), start: () => { g.h = 1; o.start?.(); }, move: p => { if (g.h) { g.position.set(clamp(p.x, -7, 7), clamp(p.y, o.lo ?? .4, 7.5), g.position.z); o.move?.(); } }, up: () => { if (g.h) { g.h = 0; o.up?.(); } } });
export const cup = (G, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); G.add(g); mesh(lathe([[0, .1], [.72, .1], [1, 2.1], [1.08, 2.14], [.9, 2.12], [.66, .2], [0, .2]], 48), clear(0xf5f5f0, .16), g, 0, 0, 0, false); mesh(lathe([[0, 0], [1.16, 0], [1.24, .08], [1.24, 2], [1.3, 2.04], [1.18, 2.02], [1.18, .1], [0, .08]], 48), clear(), g, 0, 0, 0, false); g.lq = mesh(cyl(1, .8, 1, 44).translate(0, .5, 0), liquid(0x9fd2e6, .55), g, 0, .22, 0, false); g.fill = f => { g.lq.scale.set(.86 + f * .06, f * 1.6, .86 + f * .06); }; g.fill(.6); return g; };
export const spoonful = (p, c, r = .2) => mesh(new T.SphereGeometry(r, 20, 10, 0, 6.2832, 0, 1.57), std(c, .95), p);
export const smoke = (S, n, c, s = .5) => { const L = Array.from({ length: n }, () => { const g = S.glow(s, c); g.visible = false; g.material.blending = T.NormalBlending; g.k = 0; return g; }); let i = 0; return { emit(p, v, k = 1) { const g = L[i = (i + 1) % n]; g.position.copy(p); g.v = v; g.k = k; }, run(dt, box) { L.forEach(g => { if (g.k <= 0) { g.visible = false; return; } g.visible = true; g.k -= dt * .45; g.position.addScaledVector(g.v, dt); if (box) box(g.position); g.material.opacity = Math.min(1, g.k) * .3; g.scale.setScalar(s * (1.8 - g.k)); }); }, clear() { L.forEach(g => { g.k = 0; }); } }; };
