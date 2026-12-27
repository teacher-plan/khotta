// ساحة المناظرة: برجان من حجارة الحجّة، وميزانٌ يميل مع الأصوات، وجمهورٌ يمشي إلى الرأي الذي أقنعه
import { T, PI, mat, glow, metal, box, cyl, ball, cone, ring, pill, tube, grp, rnd } from './parts.js';
import { fuse, light } from './play-school.js';
import { lib, live, TC, INK } from './play-lib.js';
export function debate({ g, kid: kid0, tick, env, S }) {
  const L = lib({ g, S, tick }), kid = (...a) => light(kid0(...a)); g.slab = 1; S.game = { k: 1.04, e: 7 }; env.c.set('#0a1230'); const C = [TC[0], TC[1], '#8b96b5'], st = grp(g);
  box(st, 12.6, .35, 9, '#7d92d8', 0, -.175, .3, .17); for (const [i, x] of [[0, 3.9], [2, 0], [1, -3.9]]) box(st, 3.6, .05, 3.0, new T.Color(C[i]).lerp(new T.Color('#fff'), .62).getStyle(), x, .02, 2.6, .04); box(st, 11.4, .3, 2.6, '#c8d3f7', 0, .15, -2.0, .08);
  for (const s of [-1, 1]) { box(st, 1.7, .2, 1.5, '#f4f7ff', s * 3.6, .4, -1.9, .05); }
  // الميزان في الوسط
  cyl(st, .75, .9, .2, metal('#d9a93c'), 0, .4, -2.3); cyl(st, .09, .13, 3.0, metal('#d9a93c'), 0, 1.9, -2.3); ball(st, .2, metal('#ffcf33'), 0, 3.45, -2.3); fuse(st);
  const arm = live(grp(g, 0, 3.3, -2.3)); pill(arm, .07, 3.4, metal('#d9a93c'), 0, 0, 0).rotation.z = PI / 2; fuse(arm); const pan = [1, -1].map((s, i) => { const p = live(grp(g)); for (const a of [0, 2.1, 4.2]) tube(p, [[0, 0, 0], [Math.cos(a) * .55, -1.0, Math.sin(a) * .55]], .015, metal('#d9a93c'), false, 2); cyl(p, .62, .45, .12, C[i], 0, -1.05, 0); fuse(p); return p; });
  let tilt = 0, goal = 0; const panBall = [0, 1].map(i => { const im = L.coins(g, 40, () => [0, 0, 0], .13, C[i]); im.visible = false; return im; });
  // أبراج الحجّة: كل ركنٍ من أركان الحجّة حجرٌ يرفع المتحدّث
  const BH = .24, tw = [0, 1].map(i => { const x = i ? -3.6 : 3.6, im = new T.InstancedMesh(new T.BoxGeometry(1.5, BH * .92, 1.25), new T.MeshStandardMaterial({ roughness: .6 }), 14), D = new T.Object3D(), w = new T.Color(); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; im.live = 1; g.add(im); for (let k = 0; k < 14; k++) { D.position.set(x, .5 + BH * (k + .5), -1.9); D.updateMatrix(); im.setMatrixAt(k, D.matrix); im.setColorAt(k, w.set(C[i]).lerp(new T.Color('#fff'), k % 2 ? .45 : .2)); } im.count = 0; const k = kid(i ? 'g' : 'b', C[i], x, .5, -1.9, i ? .35 : -.35, i ? { scarf: '#fff' } : {}); return { x, im, k, n: 0, y: .5 }; });
  const desk = [0, 1].map(i => { const d = live(grp(g)); box(d, .8, .62, .3, C[i], 0, .31, 0, .05); box(d, .92, .07, .42, '#fff', 0, .64, 0, .03); pill(d, .02, .22, INK, .1, .8, 0); ball(d, .05, INK, .1, .94, 0); fuse(d); return d; });
  const spot = [0, 1].map(i => { const m = live(new T.Mesh(new T.ConeGeometry(1.3, 5.2, 36, 1, true), new T.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: .2, side: 2, depthWrite: false }))); m.visible = false; g.add(m); return m; });
  // الجمهور: مجسّمان متكرّران (جسم ورأس) فلا يثقل المشهد مهما كثر
  const N = 40, body = new T.InstancedMesh(new T.CapsuleGeometry(.15, .26, 5, 12), new T.MeshStandardMaterial({ roughness: .6 }), N), head = new T.InstancedMesh(new T.SphereGeometry(.15, 18, 14), new T.MeshStandardMaterial({ roughness: .6 }), N), D = new T.Object3D(), col = new T.Color(); for (const m of [body, head]) { m.castShadow = true; m.frustumCulled = false; m.live = 1; m.count = 0; g.add(m); }
  const M = [...Array(N)].map((_, i) => { head.setColorAt(i, col.set(['#f0c19a', '#dba277', '#c4875a', '#e8b48a'][i % 4])); body.setColorAt(i, col.set('#fff')); return { x: (rnd() - .5) * 8, z: 7, tx: 0, tz: 7, c: new T.Color(C[2]), g: new T.Color(C[2]), z0: 2, p: rnd() * 6, w: 0 }; }); let cnt = 0;
  const seat = (z, k) => { const per = 6; return [[3.9, -3.9, 0][z] + ((k % per) - 2.5) * .52 + (Math.floor(k / per) % 2) * .2, 1.55 + Math.floor(k / per) * .5]; };
  tick((t, dt) => {
    tilt += (goal - tilt) * Math.min(1, dt * 2); arm.rotation.z = tilt; pan.forEach((p, i) => { const s = i ? -1 : 1; p.position.set(Math.cos(tilt) * 1.7 * s, 3.3 + Math.sin(tilt) * 1.7 * s, -2.3); });
    tw.forEach((w, i) => { const y = .5 + w.n * BH; w.y += (y - w.y) * Math.min(1, dt * 5); w.im.count = w.n; w.k.position.y = w.y; desk[i].position.set(w.x + (i ? .1 : -.1), w.y, -1.42); spot[i].position.set(w.x, w.y + 2.5, -1.8); });
    for (let i = 0; i < cnt; i++) { const m = M[i], dx = m.tx - m.x, dz = m.tz - m.z, d = Math.hypot(dx, dz), v = Math.min(d, dt * 3.2); if (d > .01) { m.x += dx / d * v; m.z += dz / d * v; } m.c.lerp(m.g, Math.min(1, dt * 3)); const h = d > .05 ? Math.abs(Math.sin(t * 9 + m.p)) * .12 : Math.max(0, Math.sin(t * 2 + m.p)) * .015; D.position.set(m.x, .3 + h, m.z); D.updateMatrix(); body.setMatrixAt(i, D.matrix); body.setColorAt(i, m.c); D.position.y = .66 + h; D.updateMatrix(); head.setMatrixAt(i, D.matrix); }
    body.count = head.count = cnt; body.instanceMatrix.needsUpdate = head.instanceMatrix.needsUpdate = true; if (body.instanceColor) body.instanceColor.needsUpdate = true;
  });
  return {
    setup() { L.reset(); cnt = 0; goal = 0; M.forEach(m => { m.x = (rnd() - .5) * 8; m.z = 6.5; m.z0 = 2; }); tw.forEach(w => { w.n = 0; w.y = .5; w.k.visible = true; w.k.pose = 'idle'; }); spot.forEach(s => { s.visible = false; }); env.goal = 0; },
    wide(z = 1) { spot.forEach(s => { s.visible = false; }); tw.forEach(w => { w.k.pose = 'idle'; }); env.goal = 0; L.look({ y: 1.45, z: .5, r: 1.2 * z }); },
    // v = [مؤيّد، معارض، متردّد]: يمشي كلٌّ إلى جانبه، ومن غيّر رأيه وحده يتحرّك
    votes(v) { const want = v.slice(), sum = v[0] + v[1] + v[2]; cnt = Math.min(N, sum); const k = sum > N ? N / sum : 1; for (let i = 0; i < 3; i++) want[i] = Math.round(v[i] * k); const got = [0, 0, 0], free = []; for (let i = 0; i < cnt; i++) { const z = M[i].z0; if (got[z] < want[z]) { M[i].z0 = z; M[i].k = got[z]++; } else free.push(i); } for (const i of free) { let z = [0, 1, 2].find(q => got[q] < want[q]); if (z === undefined) z = 2; M[i].z0 = z; M[i].k = got[z]++; } for (let i = 0; i < cnt; i++) { const s = seat(M[i].z0, M[i].k); M[i].tx = s[0]; M[i].tz = s[1]; M[i].g.set(C[M[i].z0]); } goal = Math.max(-.32, Math.min(.32, (v[1] - v[0]) * .035)); },
    speak(who) { spot.forEach((s, i) => { s.visible = who === 2 || who === i; }); env.goal = .5; tw.forEach((w, i) => { w.k.pose = who === 2 ? 'think' : who === i ? 'wave' : 'idle'; }); L.look(who === 2 ? { y: 1.8, z: -.2, r: 1.14 } : { x: who ? -1.5 : 1.5, y: 1.8, z: -.3, r: 1.02 }); },
    brick(i, done) { const w = tw[i]; if (w.n < 14) w.n++; w.k.jump = .5; },
    get bricks() { return tw.map(w => w.n); },
    win(i) { spot.forEach((s, j) => { s.visible = i === 2 || i === j; }); tw.forEach((w, j) => { w.k.pose = i === 2 || i === j ? 'up' : 'wave'; if (i === 2 || i === j) w.k.jump = 1.2; }); L.look({ y: 1.5, z: .4, r: 1.36 }); },
    leave() { L.clear(); } };
}
