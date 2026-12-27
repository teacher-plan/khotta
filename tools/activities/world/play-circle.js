// القائد الصامت: صفٌّ مجسّم يقلّد حركةً، وأحدهم يسبق الجميع بلحظة. من يكشفه؟
import { T, PI, mat, glow, metal, glassy, box, cyl, ball, ring, pill, star, grp, rnd, capHat } from './parts.js';
import { fuse, light } from './play-school.js';
import { lib, live, TC } from './play-lib.js';
export function circle({ g, kid: kid0, tick, env, S }) {
  const L = lib({ g, S, tick }), kid = (...a) => light(kid0(...a)); g.slab = 1; S.game = { k: 1.02, e: 5 }; env.c.set('#1a0d38'); const st = grp(g);
  cyl(st, 6.1, 6.3, .35, '#d3c2f5', 0, -.175, -.2, 64); cyl(st, 5.0, 5.0, .05, '#efe8ff', 0, .01, -.2, 64); for (const [x, z, h] of [[0, -2.7, .55]]) box(st, 9.6, h, 1.5, '#a98be8', x, h / 2, z, .1); cyl(st, 1.0, 1.1, .2, '#ffc93c', 1.15, .1, 2.4, 40); fuse(st);
  const KD = ['b', 'g', 'h', 'l'], SC = ['#fff', '#ffe3ef', '#e3f0ff'], pos = [...[-4, -2, 0, 2, 4].map(x => [x, .55, -2.6]), ...[-3.3, -1.1, 1.1, 3.3].map(x => [x, 0, -.5])], K = pos.map((p, i) => { const k = kid(KD[(i * 3 + 1) % 4], TC[i % 6], p[0], p[1], p[2], -p[0] * .04, (i * 3 + 1) % 4 === 1 ? { scarf: SC[i % 3] } : {}); k.pick = 'k' + i; k.traverse(o => { o.pick = 'k' + i; }); return k; });
  // المحقّق وعدسته
  const dt0 = kid('h', '#8a5a34', 1.15, .2, 2.4, PI, { pants: '#6b4526', hat: h => { capHat('#8a5a34')(h); } }), lens = live(grp(g, 1.77, 1.35, 1.95)); ring(lens, .34, .06, metal('#ffcf33'), 0, 0, 0); cyl(lens, .32, .32, .03, glassy('#bfe8ff', .4), 0, 0, 0).rotation.x = PI / 2; pill(lens, .05, .35, '#8a5a34', 0, -.52, 0);
  const cone = live(new T.Mesh(new T.ConeGeometry(.95, 5, 36, 1, true), new T.MeshBasicMaterial({ color: '#fff1a8', transparent: true, opacity: .32, side: 2, depthWrite: false }))); cone.visible = false; g.add(cone); const cr = live(star(g, .3, metal('#ffcf33'), 0, 0, 0)); cr.visible = false;
  const PS = ['up', 'wave', 'point', 'think', 'hold', 'side']; let lead = 0, lag = .8, run = false, next = 0, cur = 'idle', Q = [];
  const beat = (p, l) => { Q = []; K.forEach((k, i) => { Q.push([i === lead ? 0 : l + rnd() * .3, k, p, i === lead]); }); };
  tick((t, dt) => { for (const q of Q.slice()) { q[0] -= dt; if (q[0] <= 0) { q[1].pose = q[2]; q[1].jump = q[3] ? 0 : .12; Q.splice(Q.indexOf(q), 1); } } if (run) { next -= dt; if (next <= 0) { let p; do p = PS[Math.floor(rnd() * 6)]; while (p === cur); cur = p; beat(p, lag); next = 1.7 + lag * 1.5 + rnd() * .5; } } dt0.rotation.y = PI + Math.sin(t * 1.1) * .5; lens.position.x = -Math.sin(Math.sin(t * 1.1) * .5) * .5 + 1.35; lens.rotation.y = Math.sin(t * 1.1) * .4; if (cr.visible) cr.rotation.y = t * 2; });
  const off = () => { cone.visible = cr.visible = false; };
  return {
    setup() { L.reset(); run = false; Q = []; off(); K.forEach(k => { k.pose = 'idle'; }); env.goal = 0; }, all(z = 1) { L.look({ y: 1.45, z: -.4, r: 1.04 * z }); },
    start(l) { off(); lag = l; lead = Math.floor(rnd() * K.length); cur = 'idle'; K.forEach(k => { k.pose = 'idle'; }); env.goal = 0; next = .8; run = true; }, stop() { run = false; }, get lead() { return lead; },
    aim(i) { const k = K[i]; cone.visible = true; cone.position.set(k.position.x, k.position.y + 2.4, k.position.z); env.goal = .5; },
    reveal(ok, done) { run = false; Q = []; K.forEach(k => { k.pose = 'idle'; }); this.aim(lead); const k = K[lead]; k.pose = 'up'; k.jump = 1.2; cr.visible = true; cr.position.set(k.position.x, k.position.y + 2.0, k.position.z); K.forEach((q, i) => { if (i !== lead) q.pose = 'wave'; }); L.wait(1.5, done); },
    // عرض حركةٍ على الصف الحقيقي
    move(p) { run = false; off(); env.goal = 0; lead = 6; beat(p, .35); }, get n() { return K.length; }, leave() { L.clear(); run = false; } };
}
