// مختبر الجسور: وادٍ يُبنى فوقه جسرٌ من ورقٍ وأكواب، ويُختبر بأحمالٍ متدرّجة. الانهيار محسوب: عزم الحمل في الفجوة مقابل قوّة السطح
import { T, PI, rnd, mat, glow, metal, box, cyl, ball, cone, ring, pill, lathe, grp, flag, tree, pine, rock, cloud, star, hardHat } from './parts.js';
import { flakes } from './play.js';
const Y = '#ffc93c', R = '#ff5a5f', B = '#4d7cfe', G = '#2fbf71', V = '#9b6bf0', O = '#ff9f43', W = '#ffffff', TQ = '#2ec4b6', PK = '#ff8fab', NV = '#2a3566';
const X0 = -2.4, SP = .8, TOP = 1.72, N = 30;

export function bridge({ g, kid, tick, S }) {
  g.slab = 1; const water = box(g, 5.4, .3, 6, mat('#39b8f0', { roughness: .12 }), 0, .02, 0, .04); void water;
  for (const s of [-1, 1]) { const c = grp(g, s * 4.05, 0, 0); box(c, 3.2, 1.9, 6, '#e08a4e', 0, .72, 0, .16); box(c, 3.3, .26, 6.1, '#7fd06a', 0, 1.6, 0, .1); for (let i = 0; i < 5; i++) rock(g, .22 + rnd() * .16, '#c8753d', s * (2.35 + rnd() * .15), .2, -2.4 + i * 1.2); }
  tree(g, -4.9, -2, 1.1).position.y = 1.7; pine(g, 4.9, -2.1, 1.05).position.y = 1.7; pine(g, 3.9, -2.4, .85, '#3aa67c').position.y = 1.7; tree(g, -3.9, -2.4, .85, '#5fcf80').position.y = 1.7; cloud(g, -3, 5.2, -4, 1.1); cloud(g, 3.4, 5.6, -4.4, 1.3); flag(g, G, -2.75, 1.7, -1.3, 1.3);
  const fans = [kid('h', TQ, -4.2, 1.72, 1.1, .5, { hat: hardHat(Y) }), kid('g', PK, -3.3, 1.72, 1.5, .4, { scarf: '#fff' }), kid('b', B, 3.15, 1.72, -1.35, -.3), kid('l', V, 4.15, 1.72, -1.5, -.4)], mood = p => fans.forEach(f => { f.pose = p; });
  const waves = [...Array(6)].map((_, i) => { const w = box(g, .9 + rnd() * .7, .03, .07, '#a8e4ff', -1.8 + rnd() * 3.6, .18, -2.4 + i * .95, .014); w.castShadow = false; return w; });
  // المواضع الخمسة للأكواب
  const deep = [...Array(5)].map((_, i) => { const d = cyl(g, .36, .36, .02, mat('#1877b8', { roughness: .1 }), X0 + SP * (i + 1), .18, 0, 32); const r = ring(d, .36, .035, '#ffffff', 0, .02, 0); r.rotation.x = PI / 2; d.wh = r; return d; });
  const cup = i => { const c = grp(g, X0 + SP * (i + 1), 0, 0); for (let k = 0; k < 3; k++) { const o = grp(c, 0, .12 + k * .5, 0), up = k % 2; cyl(o, up ? .3 : .22, up ? .22 : .3, .5, [R, W, R][k], 0, .25, 0); const rr = ring(o, .3, .025, k === 1 ? Y : W, 0, up ? .5 : 0, 0); rr.rotation.x = PI / 2; } c.visible = false; c.v = 0; return c; };
  const cups = [0, 1, 2, 3, 4].map(cup);
  // السطح: ثلاثون شريحة
  const dk = grp(g), seg = [...Array(N)].map((_, i) => { const o = grp(dk); o.m = new T.MeshStandardMaterial({ color: W, roughness: .7 }); const w = 4.8 / N; const a = box(o, w + .012, .035, 1.25, o.m, 0, 0, 0, .008); const b = box(o, w + .012, .045, 1.25, o.m, 0, -.055, 0, .008); const f1 = box(o, w * 1.32, .03, 1.25, o.m, 0, -.02, 0, .006); f1.rotation.z = (i % 2 ? 1 : -1) * .72; o.k = [a, b, f1]; o.v = new T.Vector3(); o.w = 0; o.x = X0 + (i + .5) * w; return o; });
  // الأحمال على زلاجة بعجلات
  const cart = grp(g); const pl = grp(cart); box(pl, .85, .07, .7, NV, 0, .22, 0, .03); for (const x of [-.27, .27]) for (const z of [-.32, .32]) { const q = cyl(pl, .11, .11, .07, '#1c2242', x, .11, z, 18); q.rotation.x = PI / 2; }
  const ld = [grp(cart, 0, .26, 0), grp(cart, 0, .26, 0), grp(cart, 0, .26, 0), grp(cart, 0, .26, 0)];
  { const p = pill(ld[0], .06, .6, Y, 0, .07, 0); p.rotation.z = PI / 2; const t = cone(ld[0], .06, .13, '#ffe2b0', -.42, .07, 0, 12); t.rotation.z = PI / 2; ball(ld[0], .06, PK, .36, .07, 0); }
  { box(ld[1], .62, .34, .5, G, 0, .18, 0, .05); [R, B, Y, V, O].forEach((c, i) => pill(ld[1], .045, .22, c, -.22 + i * .11, .42, 0)); }
  { const t = ld[2]; pl.k = pl; box(t, .5, .5, .56, W, .16, .32, 0, .06); box(t, .32, .4, .54, R, -.3, .26, 0, .08); box(t, .06, .17, .42, '#bfe8ff', -.45, .33, 0, .02); box(t, .4, .3, .58, O, .16, .3, 0, .05); }
  { const e = ld[3], c = '#8fa6d8'; ball(e, .46, c, .08, .62, 0, 1.12, .92, .9); ball(e, .32, c, -.42, .8, 0); for (const z of [-1, 1]) { const q = ball(e, .27, '#7b93c9', -.34, .84, z * .3, .5, 1.1, .3); q.rotation.y = z * .5; ball(e, .04, NV, -.68, .88, z * .13); for (const x of [-.2, .34]) cyl(e, .13, .14, .34, c, x, .17, z * .2, 16); const tk = pill(e, .03, .12, W, -.66, .6, z * .14); tk.rotation.z = 1; } const tr = [[-.68, .78], [-.82, .6], [-.84, .4], [-.96, .32]]; tr.forEach(([x, y], i) => ball(e, .11 - i * .012, c, x, y, 0)); box(e, .5, .05, .62, R, .1, 1.04, 0, .02); star(e, .1, Y, .1, 1.09, 0, .03).rotation.x = -PI / 2; }
  const drops = flakes(g, 60, new T.SphereGeometry(.06, 8, 6), mat('#bfeaff', { roughness: .1 }), [1, 1, 1], () => {}); const DP = [...Array(60)].map(() => ({ p: new T.Vector3(), v: new T.Vector3() })), D = new T.Object3D(); let spl = 0;
  const splash = x => { spl = 1.6; drops.visible = true; DP.forEach(q => { const a = rnd() * PI * 2, s = rnd() * 2.2; q.p.set(x, .2, 0); q.v.set(Math.cos(a) * s, 3 + rnd() * 4, Math.sin(a) * s); }); };
  let deck = 0, sup = [0, 0, 0, 0, 0], ban = [], run = null, ghost = 0; const cRed = new T.Color('#ff3b30'), cBase = ['#ffffff', '#ffe7ae', '#ffd23e'].map(c => new T.Color(c));
  const CAP = [3, 7, 21], P = [1, 3, 6, 10];
  const spans = () => { const e = [0, ...sup.map((v, i) => v ? i + 1 : 0).filter(Boolean), 6]; return e.slice(1).map((b, i) => [e[i], b]); };
  const xOf = u => X0 + u * SP, uOf = x => (x - X0) / SP;
  // العزم النسبيّ عند الموضع u للحمل p: ١ يعني الانهيار
  const stress = (p, u) => { if (u <= 0 || u >= 6) return 0; const s = spans().find(q => u >= q[0] && u <= q[1]); return 4 * p * (u - s[0]) * (s[1] - u) / (s[1] - s[0]) / CAP[deck]; };
  const worst = p => Math.max(...spans().map(([a, b]) => p * (b - a) / CAP[deck]));
  const lay = () => seg.forEach(o => { o.k[0].visible = true; o.k[1].visible = deck === 1; o.k[2].visible = deck === 2; o.v.set(0, 0, 0); o.w = 0; o.fall = false; o.rotation.set(0, 0, 0); o.position.set(o.x, TOP + (deck === 2 ? .04 : 0), 0); o.m.color.copy(cBase[deck]); });
  lay(); cart.visible = false; ld.forEach(l => { l.visible = false; });
  let drop = 0;
  tick((t, dt) => { waves.forEach((w, i) => { w.position.x = Math.sin(t * .5 + i * 1.7) * 1.6; });
    cups.forEach((c, i) => { const on = sup[i] && !c.fall; c.v += ((sup[i] ? 1 : 0) - c.v) * Math.min(1, dt * 7); c.visible = c.v > .02; if (on) { c.position.y = (1 - c.v) * 3; c.rotation.z = 0; } else if (c.fall) { c.rotation.z += (c.fall * 1.45 - c.rotation.z) * Math.min(1, dt * 3); c.position.y = Math.max(-.2, c.position.y - dt * .3); } else c.position.y = (c.v - 1) * 1.2; });
    deep.forEach((d, i) => { d.visible = !sup[i] && !run; d.wh.scale.setScalar(ban.includes(i) ? .8 : 1 + Math.sin(t * 4 + i) * .08); d.scale.set(ban.includes(i) ? 1.15 : 1, 1, ban.includes(i) ? 1.15 : 1); });
    drop = Math.max(0, drop - dt * 2.2);
    const lp = run && !run.down ? { u: uOf(run.x), p: run.p } : null, sp = spans(), th = [.12, .08, .05][deck];
    seg.forEach(o => { if (o.fall) { o.v.y -= 9 * dt; o.position.addScaledVector(o.v, dt); o.rotation.z += o.w * dt; if (o.position.y < .22) { o.position.y = .22 + Math.sin(t * 2 + o.x * 3) * .03; o.v.set(o.v.x * .9, 0, o.v.z * .9); o.w *= .9; } return; }
      const u = uOf(o.x), q = sp.find(z => u >= z[0] && u <= z[1]), L = q[1] - q[0], k = Math.sin(PI * (u - q[0]) / L); let s = th * L * L / 14, hot = 0; if (lp && lp.u > q[0] && lp.u < q[1]) { const m = stress(lp.p, lp.u); s += Math.min(1, m) * .34 * Math.sqrt(L / 3); hot = Math.max(0, m - .3) * k; }
      o.position.y = TOP - k * s + drop * 2; o.rotation.z = -Math.cos(PI * (u - q[0]) / L) * s * PI / (L * SP); if (o.red == null) o.red = 0; o.red += (Math.min(1, hot) - o.red) * Math.min(1, dt * 8); o.m.color.copy(cBase[deck]).lerp(cRed, o.red * .85); });
    if (ghost > 0) { ghost -= dt; }
    if (run) { const r = run, dy = x => { const u = uOf(x); if (u <= 0 || u >= 6) return TOP + .02; let b = seg[0]; for (const o of seg) if (Math.abs(o.x - x) < Math.abs(b.x - x)) b = o; return b.position.y + .03; };
      if (!r.down) { const m = stress(r.p, uOf(r.x)); r.max = Math.max(r.max, m); r.x -= dt * r.speed * (m > .6 ? .62 : 1); cart.position.set(r.x, dy(r.x), 0); cart.rotation.z = r.x > X0 && r.x < -X0 ? (dy(r.x + .2) - dy(r.x - .2)) / .4 : 0; if (m > .62) { cart.rotation.z += Math.sin(t * 38) * .03; if (!r.creak) { r.creak = 1; r.on('creak'); } } else r.creak = 0;
        if (m >= 1) { r.down = 1; r.vy = 0; const u = uOf(r.x), q = sp.find(z => u >= z[0] && u <= z[1]); r.span = q; seg.forEach(o => { const v = uOf(o.x); if (v > q[0] && v < q[1]) { o.fall = true; o.v.set((o.x - r.x) * .8, 1 - rnd() * 1.5, (rnd() - .5) * 1.8); o.w = (rnd() - .5) * 9; } }); [q[0], q[1]].forEach((e, i) => { if (e > 0 && e < 6) cups[e - 1].fall = i ? 1 : -1; }); S.shake = .9; mood('side'); r.on('crack'); }
        else if (r.x < -3.7) { const cb = r.on, mx = r.max; run = null; mood('up'); fans.forEach((f, i) => setTimeout(() => { f.jump = 1.2; }, i * 90)); S.wait(1.1, () => { cart.visible = false; mood('idle'); }); cb('ok', mx); } }
      else { r.vy -= 9.5 * dt; cart.position.y += r.vy * dt; cart.rotation.z += dt * 2.2; if (cart.position.y < .1 && !r.wet) { r.wet = 1; splash(cart.position.x); r.on('splash'); S.wait(1.3, () => { const cb = r.on, sp2 = r.span; run = null; cart.visible = false; mood('idle'); cb('fail', sp2); }); } if (r.wet) { cart.position.y = Math.max(-.9, cart.position.y); } } }
    if (spl > 0) { spl -= dt; DP.forEach((q, i) => { q.v.y -= 11 * dt; q.p.addScaledVector(q.v, dt); D.position.copy(q.p); D.scale.setScalar(q.p.y > .1 ? Math.min(1, spl) : 0); D.updateMatrix(); drops.setMatrixAt(i, D.matrix); }); drops.instanceMatrix.needsUpdate = true; if (spl <= 0) drops.visible = false; }
  });
  return { CAP, P, worst, spans, near(on) { S.look = on ? { x: 0, y: 1.1, r: .62 } : null; },
    set(o) { if (o.sup) { sup = o.sup.slice(); } if (o.ban) { ban = o.ban; deep.forEach((d, i) => { d.material = mat(ban.includes(i) ? '#0b3f73' : '#1877b8', { roughness: .1 }); d.wh.material = mat(ban.includes(i) ? '#ff5a5f' : '#ffffff'); }); } if (o.deck != null && o.deck !== deck) { deck = o.deck; drop = 1; lay(); } if (o.fresh) { run = null; cart.visible = false; cups.forEach(c => { c.fall = 0; }); lay(); mood('idle'); } },
    slot: i => [X0 + SP * (i + 1), .3, .5], mid: q => [xOf((q[0] + q[1]) / 2), 1.0, .7],
    go(i, on) { ld.forEach((l, k) => { l.visible = k === i; }); cart.visible = true; cart.rotation.z = 0; mood('think'); run = { p: P[i], x: 3.7, speed: 1.35, max: 0, on }; }, get busy() { return !!run; }, leave() { run = null; } };
}
