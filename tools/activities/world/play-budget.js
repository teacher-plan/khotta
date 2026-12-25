// ميزانيتي الذكية: لكل فريقٍ حصّالةٌ زجاجية ومحفظةٌ ودرّاجةٌ تكتمل قطعةً قطعة، وسوقٌ يعرض عليه المغريات
import { T, PI, mat, glow, metal, glassy, box, cyl, ball, ring, pill, tube, lathe, word, heart, grp, star } from './parts.js';
import { fuse, light } from './play-school.js';
import { lib, live, TC, INK, spread } from './play-lib.js';
export const bike = (p, c, m0) => { const P = [grp(p), grp(p), grp(p), grp(p), grp(p)], k = m0 || mat(c), d = m0 || mat('#2b3448'), s = m0 || metal('#c9d3e2');
  const wheel = (q, x) => { ring(q, .34, .055, d, x, .4, 0); ring(q, .3, .015, s, x, .4, 0); for (let i = 0; i < 4; i++) { const r = pill(q, .009, .56, s, x, .4, 0); r.rotation.z = i * PI / 4; } ball(q, .055, s, x, .4, 0); };
  tube(P[0], [[-.55, .4, 0], [-.1, .42, 0]], .035, k); tube(P[0], [[-.55, .4, 0], [-.28, .84, 0]], .035, k); tube(P[0], [[-.1, .42, 0], [-.28, .84, 0]], .04, k); tube(P[0], [[-.28, .82, 0], [.36, .86, 0]], .04, k); tube(P[0], [[-.1, .42, 0], [.36, .84, 0]], .04, k); cyl(P[0], .1, .1, .05, s, -.1, .42, .05).rotation.x = PI / 2;
  wheel(P[1], -.55); wheel(P[2], .55); tube(P[2], [[.36, .9, 0], [.55, .4, 0]], .035, k);
  tube(P[3], [[.36, .86, 0], [.32, 1.08, 0]], .03, s); tube(P[3], [[.24, 1.1, -.22], [.34, 1.08, 0], [.24, 1.1, .22]], .03, d); ball(P[3], .06, glow('#fff3b0', .8), .48, .98, 0);
  tube(P[4], [[-.28, .84, 0], [-.31, .98, 0]], .03, s); box(P[4], .3, .07, .16, d, -.32, 1.01, 0, .03); box(P[4], .3, .18, .26, '#c98a4b', .66, .92, 0, .04); return P; };

export function budget({ g, kid: kid0, tick, env, S }) {
  const L = lib({ g, S, tick }), kid = (...a) => { const k = kid0(...a); light(k); return k; }; g.slab = 1; S.game = { k: 1.0, e: 4 }; env.c.set('#0a2c1c');
  box(g, 12.4, .35, 7.6, '#8fdcae', 0, -.175, -.2, .17); const st = grp(g); box(st, 11.6, .06, 1.7, '#f3dcb1', 0, .02, 1.7, .03);
  // السوق خلفنا: منصّة العرض بمظلّةٍ مخطّطة
  box(st, 5.4, .9, 1.1, '#c98a4b', 0, .45, -2.9, .08); box(st, 5.6, .14, 1.3, '#8a5a34', 0, .95, -2.9, .05); for (const s of [-1, 1]) cyl(st, .08, .08, 3.6, '#fff', s * 2.6, 1.8, -2.5, 14); for (let i = 0; i < 9; i++) { const a = box(st, .62, .08, 1.6, i % 2 ? '#ffffff' : '#ff5a5f', -2.48 + i * .62, 3.75, -2.7, .03); a.rotation.x = .25; }
  fuse(st); const show = grp(g, 0, 1.05, -2.75), shine = live(cyl(g, .9, 1.0, .08, glow('#ffe08a', .6), 0, 1.04, -2.75)), P = {}, mk = (k, f) => { const q = grp(show); f(q); fuse(q); q.visible = false; q.live = 1; P[k] = q; };
  mk('save', q => { ball(q, .55, '#ff8fab', 0, .75, 0, 1.2, .95, .95); cyl(q, .2, .22, .14, '#ff6d92', 0, .72, .56).rotation.x = PI / 2; for (const s of [-1, 1]) { ball(q, .055, INK, s * .22, .95, .47); cyl(q, .09, .11, .3, '#ff6d92', s * .3, .18, .15); cyl(q, .09, .11, .3, '#ff6d92', s * .3, .18, -.2); ball(q, .14, '#ff6d92', s * .34, 1.22, .15, 1, 1.1, .5); } box(q, .34, .03, .09, INK, 0, 1.27, 0, .01); });
  mk('meal', q => { cyl(q, .62, .56, .24, '#e0a04f', 0, .16, 0); cyl(q, .66, .66, .1, '#6cc24a', 0, .33, 0); cyl(q, .62, .62, .16, '#7a4128', 0, .46, 0); cyl(q, .64, .64, .06, '#ffc93c', 0, .58, 0); ball(q, .62, '#e8ac5c', 0, .6, 0, 1, .7, 1); cyl(q, .24, .19, .85, '#ff5a5f', 1.0, .45, .1); pill(q, .035, .5, '#fff', 1.05, 1.05, .1); });
  mk('ruler', q => { const r = grp(q, 0, .7, 0); r.rotation.z = .5; box(r, 2.0, .36, .06, '#ffd95a', 0, 0, 0, .03); for (let i = 0; i < 17; i++) box(r, .02, i % 4 ? .1 : .18, .02, INK, -.9 + i * .1125, .1, .04, .005); });
  mk('game', q => { const c = grp(q, 0, .75, 0); pill(c, .32, 1.0, '#5a48d8', 0, 0, 0).rotation.z = PI / 2; for (const s of [-1, 1]) ball(c, .33, '#5a48d8', s * .62, -.22, 0, 1, 1.25, 1); box(c, .32, .1, .1, '#fff', -.5, .06, .3, .02); box(c, .1, .32, .1, '#fff', -.5, .06, .3, .02); [['#ff5a5f', .5, .2], ['#ffc93c', .64, .06], ['#2ec4b6', .36, .06], ['#6fb1ff', .5, -.08]].forEach(([k, x, y]) => ball(c, .07, k, x, y, .31)); });
  mk('job', q => { ['#ff5a5f', '#2ec4b6', '#ffc93c', '#5a7bff', '#ff8fab'].forEach((c, i) => { const b = box(q, 1.3 - (i % 2) * .15, .2, .8, c, (i % 2) * .06, .14 + i * .21, 0, .04); b.rotation.y = (i - 2) * .06; box(q, .06, .15, .74, '#fff', .62 - (i % 2) * .02, .14 + i * .21, 0, .01); }); });
  mk('fix', q => { ring(q, .52, .07, '#2b3448', 0, .62, 0, PI); for (const s of [-1, 1]) { ball(q, .22, '#ff5a5f', s * .52, .55, 0, .65, 1.1, 1); ball(q, .17, '#2b3448', s * .43, .55, 0, .6, 1.1, 1); } const z = tube(q, [[-.1, 1.55, .1], [.06, 1.3, .1], [-.08, 1.25, .1], [.1, .95, .1]], .045, glow('#ffc93c', 1)); z.castShadow = false; });
  mk('give', q => { box(q, 1.0, .85, .75, '#5a7bff', 0, .45, 0, .06); box(q, .42, .04, .1, INK, 0, .89, 0, .01); heart(q, .26, '#ff5a7a', 0, .42, .42); });
  const bank = grp(g), st0 = []; let n = 0, cur = null;
  const build = m => { while (bank.children.length) { const o = bank.children[0]; o.traverse(q => { if (q.isInstancedMesh) q.dispose(); if (q.live && q.material && q.material.map) { q.material.map.dispose(); q.material.dispose(); } }); bank.remove(o); } st0.length = 0; n = m;
    const sc = [1, 1, 1, 1, .95, .82][m] || 1; spread(m, 10.4, 2.7).forEach((x, i) => { const q = grp(bank, x, 0, .3), c = TC[i], o = { x, q }; q.scale.setScalar(sc);
      const base = grp(q); box(base, 1.9 * Math.min(1, 1), .5, .8, c, 0, .25, -.75, .06); cyl(base, .5, .54, .12, '#8a5a34', .42, .06, .75); box(base, .62, .1, .42, '#8a5a34', -.5, .05, 1.35, .04); fuse(base);
      const gh = grp(q, 0, .5, -.75); bike(gh, c, glassy('#ffffff', .3)); fuse(gh); o.parts = bike(grp(q, 0, .5, -.75), c); o.parts.forEach(p => { fuse(p); p.visible = false; }); o.on = 0;
      const jar = lathe(q, [[0, .02], [.42, .02], [.46, .1], [.46, .95], [.36, 1.08], [.36, 1.16]], glassy('#ffffff', .42), .42, .12, .75); jar.live = 1; ring(q, .37, .03, metal('#d9a93c'), .42, 1.28, .75).rotation.x = PI / 2;
      o.jar = L.coins(q, 63, k => { const r = k % 9, y = Math.floor(k / 9), a = r * PI / 4 + y * .4, R = r === 8 ? 0 : .3; return [.42 + Math.cos(a) * R, .19 + y * .115, .75 + Math.sin(a) * R]; }, .115);
      o.bag = L.coins(q, 60, k => [-.72 + Math.floor(k / 12) % 3 * .22, .13 + (k % 12) * .058, 1.28 + Math.floor(k / 36) * .22], .1, '#ffd766');
      o.ts = L.tag(q, .92, .36, .42, 1.55, .78, { bg: c }); o.tb = L.tag(q, .7, .3, -.5, -.02 + .2, 1.62, { bg: INK }); o.tb.position.y = .16;
      o.kid = kid(i % 2 ? 'g' : 'b', c, x - .5 * sc, 0, .3 + .55 * sc, 0, i % 2 ? { scarf: '#fff' } : {}); o.kid.scale.setScalar(sc * .92); bank.add(o.kid); st0.push(o); }); };
  const put = (o, s, GOAL) => { o.jar.set(s.v); o.bag.set(s.b); o.ts.set('حصّالة ' + s.v.toLocaleString('ar-EG')); o.tb.set(s.b.toLocaleString('ar-EG')); const k = Math.min(5, Math.floor(s.v / GOAL * 5 + .001)); for (let i = 0; i < 5; i++) { const p = o.parts[i]; if (i < k && !p.visible) L.pop(p, 1, .5); if (i >= k) p.visible = false; } o.on = k; o.kid.pose = s.h >= 8 ? 'up' : s.h >= 5 ? 'idle' : 'think'; };
  const jarAt = o => { const s = o.q.scale.x; return [o.x + .42 * s, 1.2 * s, .3 + .75 * s]; }, bagAt = o => { const s = o.q.scale.x; return [o.x - .5 * s, .5, .3 + 1.3 * s]; };
  tick((t, dt) => { show.rotation.y = Math.sin(t * .8) * .5; show.position.y = 1.1 + Math.sin(t * 2) * .05; });
  return {
    setup(m, states, GOAL) { L.reset(); if (n !== m) build(m); st0.forEach((o, i) => { o.kid.visible = true; o.q.visible = true; o.kid.position.set(o.x - .5 * o.q.scale.x, 0, .3 + .55 * o.q.scale.x); o.kid.rotation.y = 0; o.parts.forEach(p => { p.visible = false; }); put(o, states[i], GOAL); }); shine.visible = true; env.goal = 0; },
    all(z) { L.look({ y: 1.75, z: 0, r: [1, 1, 1.02, 1.08, 1.16, 1.2][n] * (z || 1) }); },
    prop(k) { if (cur === k) return; Object.values(P).forEach(p => { p.visible = false; }); cur = k; if (k) L.pop(P[k], 1.05, .5); env.goal = k === 'fix' ? .35 : 0; },
    // تتحرّك العملات بحسب قرار كل فريق: إلى الحصّالة، أو إلى السوق، أو منه
    move(L0, states, GOAL, done) { let w = st0.length; const fin = () => { if (!--w) done && done(); }; st0.forEach((o, i) => { const m = L0[i], J = jarAt(o), B = bagAt(o), M = [0, 1.9, -2.7], end = () => { put(o, states[i], GOAL); if (m.h > 0) o.kid.jump = .7; fin(); }; L.wait(i * .25, () => { if (m.s > 0) L.fly(B, J, m.s, end); else if (m.s < 0) L.fly(J, M, -m.s, end); else if (m.b > 0) L.fly(M, B, m.b, end, 1.6); else if (m.b < 0) L.fly(B, M, -m.b, end, 1.6); else L.wait(.4, end); }); }); },
    bonus(add, states, GOAL, done) { let w = 1; st0.forEach((o, i) => { if (add[i] > 0) { w++; L.fly([o.x, 4.2, 0], jarAt(o), add[i], () => { put(o, states[i], GOAL); if (!--w) done(); }); } else put(o, states[i], GOAL); }); L.wait(.9, () => { if (!--w) done(); }); },
    // الختام: من بلغ الثمن يركب درّاجته ويجوب الساحة
    ride(win, done) { this.prop(null); L.look({ y: 1.5, z: .6, r: 1.12 }); st0.forEach((o, i) => { if (!win[i]) { o.kid.pose = 'think'; return; } o.parts.forEach(p => { p.visible = true; }); const b = o.parts[0].parent, s = o.q.scale.x; L.wait(.4 + i * .5, () => { const p0 = b.position.clone(), k = o.kid, k0 = k.position.clone(); L.tl(.9, u => { b.position.set(p0.x, p0.y * (1 - u) + Math.sin(u * PI) * .5, p0.z + (2.55 - p0.z) * u); k.position.set(o.x + (k0.x - o.x) * (1 - u) - .28 * s * u, Math.sin(u * PI) * .7 + .52 * s * u, k0.z + (.3 + 2.55 * s - k0.z) * u); }, () => { k.pose = 'up'; k.jump = 0; k.rotation.y = .5; L.tl(3, u => { const d = Math.sin(u * PI * 2) * .55; b.position.x = d; k.position.x = o.x + (d - .28) * s; o.parts[1].children.concat(o.parts[2].children); }, () => {}); }); }); }); L.wait(5, done); },
    party(i) { const o = st0[i]; if (o) o.kid.jump = 1.2; },
    leave() { L.clear(); st0.forEach(o => { const b = o.parts[0].parent; b.position.set(0, .5, -.75); }); } };
}
