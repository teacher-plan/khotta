// أدوات مشتركة لتجارب أحياء الصف الثاني عشر
import { T, M, v3, std, mesh, cyl, box, lathe, clear, inv } from './chem12.js';
export * from './chem12.js';
export { glassBox, interp, leafGeo, leafMat, inst } from './bio11.js';
export { meter } from './phys12.js';
export { stand, clampArm } from './phys11.js';
export const unit = 'الأحياء، الصف الثاني عشر';
export const iso = s => '\u2066' + s + '\u2069';
// مصباح طاولة يضيء نحو اليسار (-س)، وشعاعه يُخفى ويظهر بـ on
export const deskLamp = (G, L = 3) => { const g = new T.Group(); G.add(g); mesh(cyl(.55, .6, .12, 40), M.dark, g, 0, .06); mesh(cyl(.06, .06, 1.5, 16), M.steel, g, .1, .8); const h = new T.Group(); h.position.set(0, 1.55, 0); h.rotation.z = Math.PI / 2; g.add(h); mesh(lathe([[.16, -.55], [.3, -.5], [.72, .45], [.76, .45], [.34, -.56], [.16, -.62]], 44), std(0x2f6f8f, .45, .2, { side: T.DoubleSide }), h); const b = mesh(new T.SphereGeometry(.26, 24, 18), new T.MeshBasicMaterial({ color: 0xfff3c4 }), h, 0, .1, 0, false); const bm = new T.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: .2, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }), c = mesh(new T.CylinderGeometry(1.25, .7, L, 40, 1, true).translate(0, L / 2 + .45, 0), bm, h, 0, 0, 0, false); mesh(box(1.6, 2.4, 1.5, .05), inv(), g, 0, 1.2, 0, false); g.on = (v, k = 1) => { b.material.color.set(v ? 0xfff3c4 : 0x77736a); c.visible = !!v; bm.opacity = .2 * k; }; g.beam = c; return g; };
// غصن نبات مائي
export const weed = (p, h = 1.4, n = 9) => { const g = new T.Group(); p.add(g); const m = std(0x3c9a4c, .6, 0, { side: T.DoubleSide }); mesh(cyl(.035, .045, h, 10), m, g, 0, h / 2); for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const l = mesh(new T.PlaneGeometry(.09, .32).translate(0, .16, 0), m, g, 0, .12 + i * (h - .15) / n, 0); l.rotation.set(0, j * 1.57 + i * .5, 0); l.rotateX(1); } return g; };
