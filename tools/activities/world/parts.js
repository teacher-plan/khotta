// قطع العوالم: موادّ وأشكال وشخصيات يُبنى منها عالم كل نشاط (بلا ملفات خارجية)
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { T };
export const PI = Math.PI, rnd = (() => { let s = 7; const f = () => (s = (s * 16807) % 2147483647) / 2147483647; f.seed = n => { s = n; }; return f; })();
const mats = new Map(), geos = new Map();
const memo = (map, k, f) => { if (!map.has(k)) map.set(k, f()); return map.get(k); };
export const clearCache = () => { mats.clear(); geos.clear(); };
export const mat = (c, o = {}) => memo(mats, c + JSON.stringify(o), () => new T.MeshStandardMaterial({ color: c, roughness: .55, metalness: 0, ...o }));
export const glow = (c, i = 1) => mat(c, { emissive: c, emissiveIntensity: i, roughness: .4 });
export const metal = c => mat(c, { metalness: .55, roughness: .28 });
export const glassy = (c, op = .32) => mat(c, { transparent: true, opacity: op, roughness: .08, depthWrite: false });
const put = (geo, m, p, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, typeof m === 'string' ? mat(m) : m); o.position.set(x, y, z); o.castShadow = !o.material.transparent; o.receiveShadow = true; p.add(o); return o; };
export const box = (p, w, h, d, m, x, y, z, r = .06) => put(memo(geos, `b${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.02, h / 2.02, d / 2.02))), m, p, x, y, z);
export const cyl = (p, a, b, h, m, x, y, z, n = 32) => put(memo(geos, `c${a},${b},${h},${n}`, () => new T.CylinderGeometry(a, b, h, n)), m, p, x, y, z);
export const ball = (p, r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = put(memo(geos, 's' + r, () => r < .1 ? new T.SphereGeometry(r, 16, 12) : new T.SphereGeometry(r, 28, 20)), m, p, x, y, z); o.scale.set(sx, sy, sz); return o; };
export const cone = (p, r, h, m, x, y, z, n = 32) => put(memo(geos, `k${r},${h},${n}`, () => new T.ConeGeometry(r, h, n)), m, p, x, y, z);
export const ring = (p, r, t, m, x, y, z, arc = PI * 2) => put(memo(geos, `t${r},${t},${arc}`, () => new T.TorusGeometry(r, t, 14, 48, arc)), m, p, x, y, z);
export const pill = (p, r, l, m, x, y, z) => put(memo(geos, `p${r},${l}`, () => new T.CapsuleGeometry(r, l, 6, 16)), m, p, x, y, z);
export const tube = (p, pts, r, m, closed = false, seg = 48) => put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q => new T.Vector3(...q)), closed), seg, r, 12, closed), m, p);
export const lathe = (p, pts, m, x, y, z, n = 40) => { const M2 = typeof m === 'string' ? mat(m, { side: 2 }) : m; return put(new T.LatheGeometry(pts.map(q => new T.Vector2(...q)), n), M2, p, x, y, z); };
export const grp = (p, x = 0, y = 0, z = 0, ry = 0) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
export const extr = (p, shape, d, m, x, y, z, bevel = .05) => { const g = new T.ExtrudeGeometry(shape, { depth: d, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 20 }); g.translate(0, 0, -d / 2); return put(g, m, p, x, y, z); };
export const poly = pts => new T.Shape(pts.map(q => new T.Vector2(...q)));

// نصّ أو رسمٌ على سطح
export function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
export const face = (p, w, h, tex, x, y, z, o = {}) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex, roughness: .7, transparent: true, ...o })); m.position.set(x, y, z); m.receiveShadow = true; p.add(m); return m; };
export const word = (p, s, w, h, x, y, z, { bg = null, fg = '#fff', size = .62, font = 'Lalezar' } = {}) => face(p, w, h, canvas(Math.round(256 * w / h), 256, (g, W, H) => {
  if (bg) { g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, W, H, 44); g.fill(); }
  g.fillStyle = fg; g.font = `${H * size}px ${font},Tahoma`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillText(s, W / 2, H * .54, W * .92); }), x, y, z);

// أشكال ثلاثية مجسّمة
export const star = (p, r, m, x, y, z, d = r * .35) => extr(p, poly([...Array(10)].map((_, i) => { const a = i * PI / 5 + PI / 2, q = i % 2 ? r * .52 : r; return [Math.cos(a) * q, Math.sin(a) * q]; })), d, m, x, y, z, r * .1);
export const heart = (p, r, m, x, y, z, d = r * .5) => { const s = new T.Shape(); s.moveTo(0, -r); s.bezierCurveTo(-r * 1.9, .1 * r, -r * 1.1, 1.35 * r, 0, r * .55); s.bezierCurveTo(r * 1.1, 1.35 * r, r * 1.9, .1 * r, 0, -r); return extr(p, s, d, m, x, y, z, r * .16); };
export const gear = (p, r, m, x, y, z, n = 10, d = .3) => { const pts = []; for (let i = 0; i < n; i++) for (const [o, q] of [[-.3, .8], [-.18, 1], [.18, 1], [.3, .8]]) { const a = (i + o) * 2 * PI / n; pts.push([Math.cos(a) * q * r, Math.sin(a) * q * r]); } const s = poly(pts), h = new T.Path(); h.absarc(0, 0, r * .32, 0, PI * 2); s.holes.push(h); return extr(p, s, d, m, x, y, z, .03); };
export const tick = (p, s, m, x, y, z) => { const g = grp(p, x, y, z); const a = pill(g, .13 * s, .42 * s, m, -.24 * s, -.12 * s, 0), b = pill(g, .13 * s, 1 * s, m, .22 * s, .1 * s, 0); a.rotation.z = PI / 4; b.rotation.z = -PI / 5; return g; };
export const cross = (p, s, m, x, y, z) => { const g = grp(p, x, y, z); for (const r of [1, -1]) pill(g, .13 * s, .85 * s, m, 0, 0, 0).rotation.z = r * PI / 4; return g; };
export const quest = (p, s, m, x, y, z) => { const g = grp(p, x, y, z); // علامة استفهام عربية (؟)
  tube(g, [[.36, .42], [.3, .72], [0, .86], [-.32, .7], [-.36, .4], [-.16, .16], [0, 0], [0, -.2]].map(([a, b]) => [-a * s, b * s, 0]), .13 * s, m).scale.x = -1; ball(g, .15 * s, m, 0, -.56 * s, 0); return g; };
export const flag = (p, c, x, y, z, h = 1.2) => { const g = grp(p, x, y, z); cyl(g, .03, .03, h, '#fff', 0, h / 2, 0, 10); const f = extr(g, poly([[0, 0], [.62, -.19], [0, -.4]]), .03, c, .02, h - .03, 0, .015); g.f = f; return g; };

// طبيعة
export const tree = (p, x, z, s = 1, c = '#3fae6a') => { const g = grp(p, x, 0, z); g.scale.setScalar(s); cyl(g, .09, .13, .6, '#9a6238', 0, .3, 0, 12); ball(g, .48, c, 0, .95, 0); ball(g, .34, c, .28, .75, .1); ball(g, .32, c, -.28, .78, .06); return g; };
export const pine = (p, x, z, s = 1, c = '#2c9470') => { const g = grp(p, x, 0, z); g.scale.setScalar(s); cyl(g, .08, .1, .3, '#9a6238', 0, .15, 0, 10); for (const [r, h, y] of [[.5, .6, .5], [.4, .55, .85], [.28, .5, 1.18]]) cone(g, r, h, c, 0, y, 0, 20); return g; };
export const palm = (p, x, z, s = 1, lean = .2) => { const g = grp(p, x, 0, z); g.scale.setScalar(s); const top = [lean, 1.9, 0]; tube(g, [[0, 0, 0], [lean * .2, .7, 0], [lean * .55, 1.35, 0], top], .1, '#a8744a', false, 20); const leaf = new T.Shape(); leaf.moveTo(0, 0); leaf.quadraticCurveTo(.5, .3, 1.1, 0); leaf.quadraticCurveTo(.5, -.3, 0, 0);
  const lg = memo(geos, 'leaf', () => { const q = new T.ExtrudeGeometry(leaf, { depth: .03, bevelEnabled: false, curveSegments: 10 }); q.rotateX(PI / 2); const a = q.attributes.position; for (let i = 0; i < a.count; i++) { const X = a.getX(i); a.setY(i, a.getY(i) + X * .35 - X * X * .62 - Math.abs(a.getZ(i)) * .5); } q.computeVertexNormals(); return q; });
  const cr = grp(g, ...top); for (let i = 0; i < 8; i++) { const l = put(lg, mat(i % 2 ? '#35a55f' : '#49bd72', { side: 2 }), cr); l.rotation.y = i * PI / 4 + .2; l.scale.setScalar(i % 2 ? .95 : 1.1); } for (let i = 0; i < 3; i++) ball(cr, .09, '#c9762e', Math.cos(i * 2.1) * .13, -.1, Math.sin(i * 2.1) * .13); g.crown = cr; return g; };
export const cloud = (p, x, y, z, s = 1) => { const g = grp(p, x, y, z); g.scale.setScalar(s); const m = mat('#ffffff', { roughness: .9 }); for (const [r, a, b, c] of [[.42, 0, 0, 0], [.32, .42, -.06, .05], [.3, -.42, -.08, 0], [.24, .72, -.14, 0], [.22, -.7, -.15, .04]]) ball(g, r, m, a, b, c).castShadow = false; return g; };
export const rock = (p, r, c, x, y, z) => { const o = put(memo(geos, 'rock' + r, () => new T.DodecahedronGeometry(r, 0)), mat(c, { flatShading: true, roughness: .9 }), p, x, y, z); o.rotation.set(rnd() * 3, rnd() * 3, 0); o.scale.y = .75; return o; };

// أشخاص: أطفال عُمانيون بأسلوب الألعاب. k: b ولد بدشداشة وكمّة، g بنت بحجاب، h ولد بشعر، l بنت بضفيرتين
const SKIN = ['#f0c19a', '#dba277', '#c4875a', '#e8b48a'];
export function kid(p, k, c, x, y, z, ry = 0, o = {}) {
  const g = grp(p, x, y, z, ry); g.scale.setScalar(o.s || 1); const sk = SKIN[(o.skin ?? Math.floor(rnd() * 4)) % 4], body = grp(g);
  const robe = k === 'b' ? (o.robe || '#ffffff') : c;
  lathe(body, [[0, .16], [.31, .16], [.33, .2], [.27, .5], [.2, .78], [.12, .88], [0, .9]], robe, 0, 0, 0, 28);
  if (k === 'h' || k === 'l') { cyl(body, .29, .325, .22, o.pants || '#33507e', 0, .27, 0); }
  for (const s of [-1, 1]) { ball(body, .11, o.shoe || '#5a3b2a', s * .13, .09, .06, 1, .75, 1.35); }
  const head = grp(body, 0, 1.18, 0); ball(head, .36, sk, 0, 0, 0, 1, .96, .96);
  for (const s of [-1, 1]) { ball(head, .047, mat('#2a1a14', { roughness: .15 }), s * .135, .01, .325, 1, 1.25, .6); ball(head, .055, '#f08f80', s * .22, -.1, .275, 1, .7, .4).castShadow = false; }
  const sm = ring(head, .075, .016, '#8c3b2e', 0, -.1, .335, PI); sm.rotation.z = PI; sm.rotation.x = -.15;
  if (k === 'b') { cyl(head, .3, .335, .24, '#ffffff', 0, .25, -.01); ring(head, .323, .022, c, 0, .2, -.01).rotation.x = PI / 2; for (let i = 0; i < 10; i++) { const a = i * PI / 5; ball(head, .035, c, Math.cos(a) * .315, .29, Math.sin(a) * .315 - .01); } }
  else if (k === 'g') { ball(head, .405, o.scarf || '#fff', 0, .035, -.07, 1, 1.03, .97); lathe(body, [[.1, 1.0], [.26, .92], [.33, .78], [.3, .72]], o.scarf || '#fff', 0, 0, 0, 28); }
  else { ball(head, .385, o.hair || '#33211a', 0, .07, -.055, 1, .95, .95); if (k === 'l') for (const s of [-1, 1]) { ball(head, .13, o.hair || '#33211a', s * .4, .1, -.08); ball(head, .055, c, s * .33, .14, -.05); } }
  if (o.hat) o.hat(head, body);
  const arms = [-1, 1].map(s => { const a = grp(body, s * .2, .74, 0); pill(a, .068, .3, robe, 0, -.19, 0); ball(a, .08, sk, 0, -.4, 0); a.rotation.z = s * .35; a.s = s; a.base = s * .35; return a; });
  g.body = body; g.head = head; g.arms = arms; g.ph = rnd() * 6; g.jump = 0; g.pose = o.pose || 'idle';
  g.tick = (t, dt) => { const w = Math.sin(t * 2.1 + g.ph); if (g.jump > 0) g.jump = Math.max(0, g.jump - dt); const j = g.jump > 0 ? Math.abs(Math.sin(g.jump * PI * 2.2)) : 0;
    body.position.y = j * .45; body.scale.y = 1 + w * .012 - (g.jump > 0 && j < .15 ? .06 : 0); head.rotation.z = w * .05; const up = Math.min(1, g.jump * 3);
    arms.forEach((a, i) => { let z = a.base + a.s * w * .05, X = 0; const P = g.pose;
      if (P === 'up') z = a.s * (2.5 + w * .12); else if (P === 'wave' && i) z = 2.45 + Math.sin(t * 7 + g.ph) * .25; else if (P === 'point' && i) { X = -1.45; z = .15; } else if (P === 'think' && i) { X = -2.2; z = -.35; } else if (P === 'hold') { X = -1.25 + w * .03; z = -a.s * .12; } else if (P === 'side') z = a.s * 1.5; else if (P === 'run') X = Math.sin(t * 11 + i * PI) * 1.1;
      a.rotation.z = z + (a.s * 2.6 - z) * up; a.rotation.x = X * (1 - up); }); };
  return g;
}
export const capHat = c => h => { ball(h, .39, c, 0, .1, -.02, 1, .85, 1); box(h, .5, .05, .32, c, 0, .17, .4, .02); };
export const hardHat = c => h => { ball(h, .41, c, 0, .12, 0, 1, .82, 1); cyl(h, .5, .5, .045, c, 0, .14, .04); box(h, .1, .1, .7, c, 0, .43, 0, .04); };

// نفخة قصاصات عند الفوز
export function burst(scene) {
  const N = 150, geo = new T.BoxGeometry(.13, .13, .02), im = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ roughness: .5 }), N), d = new T.Object3D(), P = [];
  const cs = ['#ff5a5f', '#ffc93c', '#2ec4b6', '#4d7cfe', '#ff8fab', '#ffffff'].map(c => new T.Color(c));
  for (let i = 0; i < N; i++) { im.setColorAt(i, cs[i % 6]); P.push({ p: new T.Vector3(0, -99, 0), v: new T.Vector3(), r: rnd() * 6 }); }
  im.frustumCulled = false; im.visible = false; scene.add(im); let life = 0;
  return { fire(big) { life = 3.2; im.visible = true; for (const q of P) { const a = Math.random() * PI * 2, s = Math.random() * (big ? 4.2 : 2.4); q.p.set((Math.random() - .5) * 2, 1.4, (Math.random() - .5) * 2); q.v.set(Math.cos(a) * s, (big ? 6 : 4) + Math.random() * 4, Math.sin(a) * s); } },
    tick(dt) { if (life <= 0) return; life -= dt; if (life <= 0) { im.visible = false; return; } P.forEach((q, i) => { q.v.y -= 9 * dt; q.v.multiplyScalar(1 - 1.1 * dt); q.p.addScaledVector(q.v, dt); if (q.p.y < .05) { q.p.y = .05; q.v.set(0, 0, 0); } q.r += dt * 6; d.position.copy(q.p); d.rotation.set(q.r, q.r * .7, i); d.scale.setScalar(Math.min(1, life)); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); im.instanceMatrix.needsUpdate = true; } };
}
