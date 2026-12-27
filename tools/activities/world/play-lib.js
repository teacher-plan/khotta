// أدوات مشتركة لعوالم اللعب: خطّ زمنيّ يُلغى عند تبدّل المشهد، ومشيٌ وقفز، وعملاتٌ تطير، ولافتاتٌ تتغيّر
import { T, PI, rnd, metal, mat, grp, canvas } from './parts.js';
export const TC = ['#2f6bff', '#e2620e', '#0b8f83', '#d62a63', '#8146e0', '#4d7a12'];
export const INK = '#12324a';
export const live = o => { o.live = 1; return o; };
const back = u => { const c = 1.70158, v = u - 1; return 1 + (c + 1) * v * v * v + c * v * v; };
export const io = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
export const spread = (n, w = 8.2, max = 2.3) => { const s = Math.min(max, w / n); return [...Array(n)].map((_, i) => (i - (n - 1) / 2) * s); };
export function lib({ g, S, tick }) {
  let my = 0;
  const tl = (d, f, done) => { const m = my; S.tl(d, u => { if (m === my) f(u); }, () => { if (m === my && done) done(); }); };
  const L = { tl, wait: (d, f) => tl(d, () => {}, f), reset() { my++; }, look(o) { S.look = { x: 0, z: 0, ...o }; },
    pop(o, s = 1, d = .4, done) { o.visible = true; o.scale.setScalar(.01); tl(d, u => o.scale.setScalar(Math.max(.01, s * back(u))), done); },
    out(o, d = .3, done) { const s = o.scale.x; tl(d, u => o.scale.setScalar(Math.max(.01, s * (1 - u))), () => { o.visible = false; o.scale.setScalar(s); done && done(); }); },
    hop(o, to, h = 1, d = .7, done) { const a = o.position.clone(); tl(d, u => { o.position.set(a.x + (to[0] - a.x) * u, a.y + (to[1] - a.y) * u + Math.sin(u * PI) * h, a.z + (to[2] - a.z) * u); }, done); },
    // يمشي الطفل إلى موضعٍ ثم يلتفت إلى الصف
    walk(k, x, z, d = 1.2, done, face = 0) { const a = k.position.clone(); k.visible = true; if (Math.hypot(x - a.x, z - a.z) < .05) { k.rotation.y = face; done && done(); return; } k.rotation.y = Math.atan2(x - a.x, z - a.z); k.pose = 'run'; tl(d, u => { k.position.set(a.x + (x - a.x) * u, a.y, a.z + (z - a.z) * u); }, () => { k.pose = 'idle'; k.rotation.y = face; done && done(); }); },
    // لافتةٌ يتغيّر نصّها دون بناء مجسّمٍ جديد
    tag(p, w, h, x, y, z, { bg = INK, fg = '#fff', size = .66 } = {}) { let last = null; const W = Math.round(192 * w / h), tex = canvas(W, 192, () => {}), m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false })); m.position.set(x, y, z); p.add(m); m.live = 1;
      m.set = (s, b = bg, f = fg) => { const k = s + b + f; if (k === last) return m; last = k; const c = tex.image.getContext('2d'); c.clearRect(0, 0, W, 192); if (b) { c.fillStyle = b; c.beginPath(); c.roundRect(2, 2, W - 4, 188, 60); c.fill(); } c.fillStyle = f; c.font = `${192 * size}px Lalezar,Tahoma`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'rtl'; c.fillText(s, W / 2, 104, W * .9); tex.needsUpdate = true; return m; }; return m; },
    // كومة عملات: صفوفٌ من عشر أو دوائر داخل حصّالة
    coins(p, max, at, r = .13, c = '#ffc93c') { const im = new T.InstancedMesh(new T.CylinderGeometry(r, r, r * .42, 18), metal(c), max), d = new T.Object3D(); im.castShadow = true; im.frustumCulled = false; im.live = 1; p.add(im); for (let i = 0; i < max; i++) { const q = at(i); d.position.set(q[0], q[1], q[2]); d.rotation.set(q[3] || 0, 0, q[4] || 0); d.updateMatrix(); im.setMatrixAt(i, d.matrix); } im.count = 0; im.n = 0; im.set = n => { im.n = im.count = Math.max(0, Math.min(max, Math.round(n))); }; return im; },
  };
  // عملاتٌ تطير من موضعٍ إلى آخر
  const N = 48, fl = new T.InstancedMesh(new T.CylinderGeometry(.13, .13, .055, 16), metal('#ffc93c'), N), D = new T.Object3D(), F = []; fl.frustumCulled = false; fl.count = 0; fl.live = 1; g.add(fl);
  tick((t, dt) => { if (!F.length) { fl.count = 0; return; } let n = 0; for (const c of F.slice()) { c.t += dt; if (c.t >= c.d) { F.splice(F.indexOf(c), 1); c.last && c.last(); continue; } if (c.t < 0 || n >= N) continue; const u = c.t / c.d; D.position.set(c.a[0] + (c.b[0] - c.a[0]) * u, c.a[1] + (c.b[1] - c.a[1]) * u + Math.sin(u * PI) * c.h, c.a[2] + (c.b[2] - c.a[2]) * u); D.rotation.set(c.t * 9, 0, c.t * 6); D.updateMatrix(); fl.setMatrixAt(n++, D.matrix); } fl.count = n; fl.instanceMatrix.needsUpdate = true; });
  L.fly = (a, b, n, done, h = 1.2) => { n = Math.max(1, Math.min(14, Math.round(n))); const m = my; for (let i = 0; i < n; i++) F.push({ a: [a[0] + (rnd() - .5) * .2, a[1], a[2]], b, h: h + rnd() * .3, t: -i * .07, d: .75, last: i === n - 1 ? () => { if (m === my && done) done(); } : null }); };
  L.clear = () => { my++; F.length = 0; fl.count = 0; };
  return L;
}
