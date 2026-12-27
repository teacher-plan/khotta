// سوق المشاريع الناشئة: كشكٌ لكل فريق يُبنى مع كل خانةٍ من نموذج العمل، ومنصّة عرض، ومستثمرون يرمون عملاتهم
import { T, PI, mat, glow, metal, glassy, box, cyl, ball, cone, ring, pill, tube, lathe, gear, heart, star, face, canvas, grp } from './parts.js';
import { fuse, light } from './play-school.js';
import { lib, live, TC, INK } from './play-lib.js';
export function souq({ g, kid: kid0, tick, env, S }) {
  const L = lib({ g, S, tick }), kid = (...a) => light(kid0(...a)); g.slab = 1; S.game = { k: 1.02, e: 5 }; env.c.set('#180a3a');
  const st = grp(g); cyl(st, 6.4, 6.5, .35, '#cbb6f6', 0, -.175, -.4, 64); cyl(st, 5.9, 5.9, .04, '#e9defd', 0, .01, -.4, 64); cyl(st, 1.25, 1.35, .3, '#ffffff', 0, .15, 1.9, 48); ring(st, 1.27, .05, glow('#ffc93c', .7), 0, .3, 1.9).rotation.x = PI / 2; fuse(st);
  const beam = live(new T.Mesh(new T.ConeGeometry(1.5, 5.6, 40, 1, true), new T.MeshBasicMaterial({ color: '#fff1b8', transparent: true, opacity: .2, side: 2, depthWrite: false }))); beam.position.set(0, 3, 1.9); beam.visible = false; g.add(beam);
  // ما يبيعه الكشك
  const PROP = { app: q => { box(q, .56, 1.0, .08, INK, 0, .55, 0, .07); box(q, .48, .84, .03, glow('#7fd8ff', .5), 0, .55, .04, .04); for (let i = 0; i < 4; i++) box(q, .16, .16, .03, ['#ff5a5f', '#ffc93c', '#2ec4b6', '#9b6bf0'][i], -.11 + (i % 2) * .22, .7 - Math.floor(i / 2) * .24, .065, .04); },
    tool: q => { gear(q, .42, '#ffc93c', -.12, .55, 0, 9, .2); gear(q, .26, '#ff7a59', .38, .85, .05, 7, .2); },
    help: q => { heart(q, .4, '#ff5a7a', 0, .6, 0); for (const s of [-1, 1]) { const a = pill(q, .1, .5, '#f0c19a', s * .42, .26, .1); a.rotation.z = s * .9; } },
    voice: q => { const m = grp(q, 0, .55, 0, -.5); const c = cone(m, .42, .7, '#ff7a59', .1, 0, 0); c.rotation.z = PI / 2; cyl(m, .13, .13, .3, '#fff', -.36, 0, 0).rotation.z = PI / 2; for (let i = 1; i < 4; i++) ring(m, .16 * i, .025, glow('#ffc93c', .8), .5 + i * .1, 0, 0, PI * .7).rotation.set(0, PI / 2, -.3); } };
  let B = []; const all = grp(g);
  const rk = live(grp(g)); lathe(rk, [[.02, 1.5], [.16, 1.3], [.3, .8], [.32, .3], [.24, 0]], '#fff', 0, 0, 0); cone(rk, .2, .4, '#ff5a5f', 0, 1.42, 0); ball(rk, .12, glow('#7fd8ff', .5), 0, .85, .26, 1, 1, .5); for (let i = 0; i < 3; i++) { const f = box(rk, .06, .4, .3, '#ff5a5f', Math.sin(i * 2.1) * .32, .15, Math.cos(i * 2.1) * .32, .02); f.rotation.y = i * 2.1; } const fire = cone(rk, .17, .6, glow('#ffb02e', 1.4), 0, -.3, 0); fire.rotation.x = PI; fuse(rk); rk.visible = false;
  function build(n) { B.forEach(b => all.remove(b.q)); B = []; const R = 4.7; for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * Math.min(.62, 2.3 / n), x = -Math.sin(a) * R * -1, z = .9 - Math.cos(a) * R * .82, c = TC[i], q = grp(all, x, 0, z + .3, -a * .75), P = [...Array(6)].map(() => grp(q)), s = n > 4 ? .88 : 1; q.scale.setScalar(s);
      box(P[0], 1.7, .8, .6, '#c98a4b', 0, .4, .1, .05); box(P[0], 1.8, .1, .74, '#8a5a34', 0, .84, .1, .03);
      for (const k of [-1, 1]) cyl(P[1], .05, .05, 2.5, '#fff', k * .8, 1.25, -.25, 12); box(P[1], 1.7, 1.5, .06, '#f7efff', 0, 1.6, -.3, .03);
      for (let k = 0; k < 6; k++) { const o = box(P[2], .31, .07, 1.15, k % 2 ? '#fff' : c, -.78 + k * .31, 2.5, .15, .03); o.rotation.x = .3; }
      box(P[3], 1.5, .42, .1, c, 0, 2.92, .1, .1); star(P[3], .17, '#ffd95a', -.55, 2.92, .2); star(P[3], .17, '#ffd95a', .55, 2.92, .2);
      for (const k of [-1, 1]) { ball(P[4], .12, glow('#ffe08a', 1), k * .75, 2.12, .62); pill(P[4], .012, .16, INK, k * .75, 2.28, .62); } for (let k = 0; k < 7; k++) { const f = box(P[4], .13, .13, .02, TC[k % 6], -.6 + k * .2, 2.17 - Math.sin(k / 6 * PI) * .12, .68, .02); f.rotation.z = PI / 4; }
      cyl(P[5], .34, .4, .12, '#fff', 0, .95, .15); P.forEach(p => { fuse(p); p.visible = false; });
      const nm = L.tag(q, 1.0, .34, 0, 2.93, .22, { bg: c }); nm.set(String(i + 1).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d])); nm.visible = false; const it = grp(q, 0, 1.0, .15), items = {}; for (const k in PROP) { const o = grp(it); PROP[k](o); fuse(o); o.visible = false; items[k] = o; }
      const pile = L.coins(q, 60, k => [-.62 + (k % 5) * .31, .05 + Math.floor(k / 5) % 6 * .07, .78 + Math.floor(k / 30) * .3], .14), tv = L.tag(q, 1.0, .36, 0, .42, .42, { bg: '#fff', fg: INK }); tv.visible = false;
      const kd = kid(i % 2 ? 'g' : 'b', c, 0, 0, 0, 0, i % 2 ? { scarf: '#fff' } : {}); const hx = x + Math.sin(-a * .75) * -.2 + 1.0 * s * Math.cos(a), hz = z + 1.1; kd.position.set(hx, 0, hz); B.push({ q, P, nm, items, pile, tv, kd, home: [hx, hz], x, z: z + .3, it, k: 0 }); } }
  const mouth = i => [B[i].x, 1.6, B[i].z + .7];
  tick(t => { B.forEach((b, i) => { b.it.rotation.y = Math.sin(t * .9 + i) * .45; }); if (rk.visible) fire.scale && 0; });
  return {
    setup(n) { L.reset(); if (B.length !== n) { B.forEach(b => { b.kd.visible = false; }); build(n); } B.forEach(b => { b.P.forEach(p => { p.visible = false; }); b.k = 0; b.nm.visible = b.tv.visible = false; b.pile.set(0); Object.values(b.items).forEach(o => { o.visible = false; }); b.kd.visible = true; b.kd.pose = 'think'; b.kd.position.set(b.home[0], 0, b.home[1]); b.kd.rotation.y = 0; b.q.position.y = 0; }); rk.visible = beam.visible = false; env.goal = 0; },
    all(z = 1) { env.goal = 0; beam.visible = false; L.look({ y: 1.55, z: -.6, r: 1.1 * z }); },
    // تكتمل خانةٌ في نموذج العمل فتُضاف قطعةٌ إلى كل كشك
    part(k) { B.forEach((b, i) => { L.wait(i * .08, () => { L.pop(b.P[k], 1, .45); b.kd.jump = .5; if (k === 3) { b.nm.visible = true; } }); }); },
    item(i, k) { Object.values(B[i].items).forEach(o => { o.visible = false; }); L.pop(B[i].items[k], .95, .5); },
    // العارض يمشي إلى المنصّة وتُخفت الأضواء حوله
    pitch(i, done) { B.forEach((b, j) => { if (j !== i && Math.abs(b.kd.position.z - b.home[1]) + Math.abs(b.kd.position.x - b.home[0]) > .1) { b.kd.position.y = 0; L.walk(b.kd, ...b.home, 1); } b.kd.pose = 'idle'; }); const k = B[i].kd; env.goal = .55; L.look({ x: 0, y: 1.6, z: .6, r: .84 }); L.walk(k, 0, 1.9, 1.3, () => { k.position.y = .3; k.pose = 'wave'; beam.visible = true; done && done(); }); },
    talk(i, on) { B[i].kd.pose = on ? 'hold' : 'wave'; },
    home() { beam.visible = false; env.goal = 0; B.forEach(b => { b.kd.position.y = 0; L.walk(b.kd, ...b.home, .9); }); },
    invest(a, b, v) { L.fly([B[a].kd.position.x, 1.1, B[a].kd.position.z], mouth(b), 4, () => { B[b].pile.set(v / 50); B[b].tv.visible = true; B[b].tv.set(v.toLocaleString('ar-EG')); B[b].kd.jump = .4; }); },
    back(b, v) { B[b].pile.set(v / 50); B[b].tv.set(v.toLocaleString('ar-EG')); },
    // الفائز يُطلق صاروخ شركته
    launch(i, done) { const b = B[i]; L.look({ x: b.x * .5, y: 2.2, z: -.6, r: 1.15 }); rk.visible = true; rk.position.set(b.x, 3.1, b.z); b.kd.pose = 'up'; S.shake = .4; L.tl(1.0, u => { rk.position.x = b.x + Math.sin(u * 60) * .03; }, () => L.tl(2.4, u => { rk.position.y = 3.1 + u * u * 9; }, () => { rk.visible = false; done && done(); })); B.forEach((q, j) => { if (j !== i) q.kd.pose = 'wave'; }); },
    leave() { L.clear(); } };
}
