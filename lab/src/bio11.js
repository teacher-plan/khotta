// أدوات مشتركة لتجارب أحياء الصف الحادي عشر
import { T, M, ar, clamp, v3, std, mesh, box, cyl, lathe } from './stage.js';
import { inv, clear, liquid } from './kit.js';
import { canvas } from './models.js';
export const unit = 'الأحياء، الصف الحادي عشر';
export const interp = (P, x) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const [a, b] = P[i - 1], [c, d] = P[i]; return b + (d - b) * (x - a) / (c - a); } return P.at(-1)[1]; };
// جهد ماء محلول السكروز (كيلو باسكال) من الشكل ٥-٢
export const psi = c => Math.round(interp([[0, 0], [.2, -530], [.4, -1120], [.6, -1800], [.8, -2580], [1, -3500]], c) / 10) * 10;
export const glassBox = (p, w, h, d, x, y, z, c = 0xdcf2f8) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); mesh(box(w, .06, d, .02), clear(c, .3), g, 0, .03, 0, false); [[0, d / 2, w, .05], [0, -d / 2, w, .05], [w / 2, 0, .05, d], [-w / 2, 0, .05, d]].forEach(([a, b, q, r]) => { mesh(new T.BoxGeometry(q, h, r), clear(c, .15), g, a, h / 2, b, false).renderOrder = 4; }); return g; };
export const cupGlass = (p, r, h, x, y, z) => { const m = mesh(lathe([[0, .04], [r - .08, .04], [r, .12], [r, h], [r + .06, h + .05], [r - .04, h + .03], [r - .05, .16], [0, .1]], 52), clear(), p, x, y, z, false); m.renderOrder = 4; return m; };
let LT; export const leafMat = () => std(0xffffff, .55, 0, { side: T.DoubleSide, map: LT ||= canvas(256, 256, (g, w) => { g.fillStyle = '#3f9a4a'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(220,240,190,.7)'; g.lineWidth = 7; g.beginPath(); g.moveTo(w / 2, w); g.lineTo(w / 2, 0); g.stroke(); g.lineWidth = 3; for (let i = 0; i < 7; i++) [-1, 1].forEach(s => { g.beginPath(); g.moveTo(w / 2, 240 - i * 34); g.quadraticCurveTo(w / 2 + s * 60, 215 - i * 34, w / 2 + s * 128, 150 - i * 34); g.stroke(); }); }) });
export const leafGeo = (l, w) => { const q = new T.PlaneGeometry(w, l, 8, 10), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const u = (p.getY(i) + l / 2) / l, x = p.getX(i) * Math.sin(Math.PI * Math.pow(clamp(u, .001, .999), .75)) ** .8; p.setXYZ(i, x, u * l, -.35 * l * u * u + Math.abs(x) * .22); } q.computeVertexNormals(); return q; };
// كرية دم حمراء مقعّرة الوجهين
export const rbcGeo = r => lathe([[0, -.09], [.35, -.12], [.75, -.24], [1, -.1], [1, .1], [.75, .24], [.35, .12], [0, .09]].map(q => [q[0] * r, q[1] * r]), 28);
export const inst = (p, geo, mat, n) => { const m = new T.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.castShadow = true; p.add(m); const o = new T.Object3D(); m.put = (i, x, y, z, s = 1, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); typeof s === 'number' ? o.scale.setScalar(s) : o.scale.set(...s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }; m.done = () => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }; return m; };
