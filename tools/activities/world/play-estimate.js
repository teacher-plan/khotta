// تحدّي التقدير: ست كمياتٍ حقيقية يراها الصف. الخيطان يعرضان جزءاً يعدّه الطلاب بأنفسهم، والكشف يملأ الكمية أمامهم مع عدّاد
import { T, PI, rnd, mat, glow, glassy, box, cyl, ball, ring, lathe, grp, heart, word, canvas, face, tree } from './parts.js';
import { fuse } from './play-school.js';
const Y = '#ffc93c', R = '#ff5a5f', B = '#4d7cfe', G = '#2fbf71', V = '#9b6bf0', O = '#ff9f43', W = '#ffffff', TQ = '#2ec4b6', PK = '#ff8fab', NV = '#2a3566', WD = '#b9743f';
const CS = [R, Y, G, B, O, PK, W, TQ].map(c => new T.Color(c));
const AR = n => String(n).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[+d]);

export function estimate({ g, kid, tick, env, S }) {
  g.slab = 1; box(g, 11, .35, 7.4, '#94a0ff', 0, -.175, 0, .17); S.game = { k: .98, e: 3 }; env.c.set('#151b4d');
  const live = o => { o.live = 1; return o; }, D = new T.Object3D(), st = [], mk = () => { const q = grp(g); q.visible = false; st.push(q); return q; };
  // عناصر متكرّرة تُملأ بالعدد: آخر ما وصل يسقط إلى مكانه
  const many = (p, geo, P, color, o = {}) => { const im = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ roughness: .4, ...o.m }), P.length); im.castShadow = !!o.sh; im.receiveShadow = true; im.frustumCulled = false; im.live = 1; p.add(im);
    const put = (i, dy = 0) => { const q = P[i]; D.position.set(q[0], q[1] + dy, q[2]); D.rotation.set(0, q[3] || 0, 0); D.scale.setScalar(1); D.updateMatrix(); im.setMatrixAt(i, D.matrix); };
    im.paint = f => { P.forEach((q, i) => im.setColorAt(i, f(q, i))); im.instanceColor.needsUpdate = true; };
    im.fill = (n, tail = 0) => { const a = Math.max(0, Math.floor(Math.min(im.seen ?? P.length, n) - tail * 2)); for (let i = Math.max(0, a); i < Math.min(P.length, Math.ceil(n)); i++) put(i, tail && n < P.length ? Math.max(0, 1 - (n - i) / tail) * 1.6 : 0); im.seen = n; im.count = Math.min(P.length, Math.ceil(n)); im.instanceMatrix.needsUpdate = true; };
    P.forEach((q, i) => put(i)); im.paint(color); im.count = P.length; return im; };
  const shade = (a, b) => [new T.Color(a), new T.Color(b)];

  // ٠ المرطبان: ٩ طبقات في كل طبقة ٣٧ كرة
  const jar = mk(), RG = [[0, 1], [.41, 6], [.82, 12], [1.23, 18]], lay = []; RG.forEach(([r, n], k) => { for (let i = 0; i < n; i++) { const a = i / n * PI * 2; lay.push([Math.cos(a) * r, 0, Math.sin(a) * r, k]); } });
  const jb = []; for (let y = 0; y < 9; y++) for (const q of lay) { const a = y * .26, c = Math.cos(a), s = Math.sin(a); jb.push([q[0] * c - q[2] * s, .3 + y * .385, q[0] * s + q[2] * c, 0, y]); }
  const jr = jb.map(() => CS[Math.floor(rnd() * 8)]), sg = new T.SphereGeometry(.2, 16, 12), jm = many(jar, sg, jb, (q, i) => jr[i], { sh: 1, m: { roughness: .25 } }); lathe(jar, [[0, .06], [1.42, .06], [1.52, .22], [1.52, 3.75], [1.36, 4.0], [1.3, 4.25]], glassy('#e8f4ff', .22).clone(), 0, 0, 0, 48); ring(jar, 1.32, .06, glassy('#ffffff', .75), 0, 4.25, 0).rotation.x = PI / 2;
  const tray = live(grp(jar, 0, 1.9, 2.4)); tray.rotation.x = 1.15; cyl(tray, 1.62, 1.62, .08, W, 0, -.22, 0, 48); const RC = [W, Y, TQ, PK].map(c => new T.Color(c)); many(tray, sg, lay.map(q => [q[0], q[1], q[2]]), (q, i) => RC[lay[i][3]], { sh: 1, m: { roughness: .25 } });

  // ١ أوراق أرضية الفصل: ٨ × ٧ أمتار، ٢٧ ورقة طولاً و٣٣ عرضاً
  const rm = mk(), U = .72; box(rm, 8 * U + .3, .12, 7 * U + .3, '#8a5a34', 0, .06, 0, .03); box(rm, 8 * U, .02, 7 * U, '#c98f5a', 0, .125, 0, .005); box(rm, 8 * U + .3, 1.7, .12, '#dfe6ff', 0, .85, -3.5 * U - .1, .03); box(rm, .12, 1.7, 7 * U + .2, '#cfd8fb', -4 * U - .1, .85, 0, .03); box(rm, 2.6, 1, .06, G, .3, 1.02, -3.5 * U, .03); box(rm, 2.74, 1.14, .04, WD, .3, 1.02, -3.5 * U - .01, .03); word(rm, 'الصف السابع', 1.9, .5, .3, 1.02, -3.5 * U + .045, { size: .6 });
  const PL = .297 * U, PW = .21 * U, pp = []; for (let i = 0; i < 27; i++) for (let j = 0; j < 33; j++) pp.push([-4 * U + PL * (i + .5), .145, -3.5 * U + PW * (j + .5), 0, i, j]);
  const pg = new T.BoxGeometry(PL * .93, .012, PW * .92), pm = many(rm, pg, pp, q => new T.Color((q[4] + q[5]) % 2 ? '#ffffff' : '#eaf0ff'), { m: { roughness: .8 } }), five = q => k => new T.Color(Math.floor(q[k] / 5) % 2 ? '#7fe0c8' : '#ffd84d');
  const rowA = many(rm, pg, pp.filter(q => q[5] === 32), q => five(q)(4), { m: { roughness: .8 } }), rowB = many(rm, pg, pp.filter(q => q[4] === 0), q => five(q)(5), { m: { roughness: .8 } });

  // ٢ مكعّبات المتر: الفصل ٨ × ٧ × ٣
  const cb = mk(), C = .62, cc = []; for (let y = 0; y < 3; y++) for (let z = 6; z >= 0; z--) for (let x = 0; x < 8; x++) cc.push([(x - 3.5) * C, .1 + C * (y + .5), (z - 3) * C, 0, x, y, z]); box(cb, 8 * C + .2, .1, 7 * C + .2, WD, 0, .05, 0, .03);
  const gl = glassy('#dff0ff', .16); for (const [w, h, d, x, y, z] of [[8 * C + .06, 3 * C, .04, 0, 1.5 * C + .1, -3.5 * C - .03], [8 * C + .06, 3 * C, .04, 0, 1.5 * C + .1, 3.5 * C + .03], [.04, 3 * C, 7 * C, -4 * C - .03, 1.5 * C + .1, 0], [.04, 3 * C, 7 * C, 4 * C + .03, 1.5 * C + .1, 0]]) box(cb, w, h, d, gl, x, y, z, .01); for (const x of [-1, 1]) for (const z of [-1, 1]) cyl(cb, .035, .035, 3 * C + .06, W, x * (4 * C + .03), 1.5 * C + .1, z * (3.5 * C + .03), 10);
  const cg = new T.BoxGeometry(C * .94, C * .94, C * .94), cm = many(cb, cg, cc, q => CS[(q[4] * 3 + q[5] * 5 + q[6]) % 8], { sh: 1 }), one = many(cb, cg, [[0, .1 + C / 2, 3.5 * C + .85]], () => new T.Color(Y), { sh: 1 }), fl8 = many(cb, cg, cc.filter(q => q[5] === 0 && (q[6] === 6 || q[4] === 0)), q => new T.Color(q[6] === 6 ? ((q[4] % 2) ? '#ffe08a' : Y) : ((q[6] % 2) ? '#8fe6d9' : TQ)), { sh: 1 }), up3 = many(cb, cg, cc.filter(q => q[4] === 0 && q[6] === 6), q => new T.Color(q[5] % 2 ? '#ffb3c6' : PK), { sh: 1 });

  // ٣ القلب: ٧٢ نبضة في الدقيقة، ٢٤ عموداً لساعات اليوم
  const hz = mk(), hb = live(grp(hz, 0, 2.35, 0)); heart(hb, 1.15, mat(R, { roughness: .25 }), 0, 0, 0, .8); ball(hb, .2, mat('#ffb0b5', { roughness: .2 }), -.62, .42, .52, 1.3, .8, .5); cyl(hz, 1.0, 1.25, .5, W, 0, .25, 0); ring(hz, 1.02, .06, Y, 0, .5, 0).rotation.x = PI / 2;
  const colm = [...Array(24)].map((_, i) => { const a = i / 24 * PI * 2 - PI / 2, x = Math.cos(a) * 3.1, z = Math.sin(a) * 2.5; cyl(hz, .2, .23, .1, NV, x, .05, z, 20); const c = live(cyl(hz, .15, .15, 1, i >= 6 && i < 18 ? Y : V, x, .1, z, 18)); c.i = i; return c; });

  // ٤ الأرز: ١٠٠ حبّة تزن غرامين، والكيس كيلوغرام
  const rz = mk(), bag = grp(rz, -2.3, 0, -.4); lathe(bag, [[0, 0], [.95, 0], [1.12, .3], [1.1, 1.5], [.85, 2.1], [.5, 2.35], [.62, 2.7]], '#f0d9a8', 0, 0, 0); ring(bag, .52, .07, R, 0, 2.35, 0).rotation.x = PI / 2; word(bag, 'أرز', 1.1, .7, 0, 1.35, 1.12, { bg: R, size: .75 }); const kg = word(bag, '١ كغ', 1, .5, 0, .72, 1.14, { bg: W, fg: NV, size: .75 }); void kg;
  box(rz, 3, .34, 2.4, W, 1.6, .17, .3, .1); box(rz, 2.6, .07, 1.75, '#c8d3f0', 1.6, .4, .1, .03); const scr = canvas(256, 80, () => {}), dig = v => { const c = scr.image.getContext('2d'); c.fillStyle = '#0f1c3f'; c.fillRect(0, 0, 256, 80); c.fillStyle = '#7dffcf'; c.font = '58px Lalezar,Tahoma'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'rtl'; c.fillText(AR(v) + ' غ', 128, 44); scr.needsUpdate = true; }; const sf = face(rz, 1.05, .3, scr, 1.6, .19, 1.51); sf.live = 1; dig(0);
  const rg = new T.SphereGeometry(.055, 8, 6); rg.scale(.62, .62, 1.75); const g100 = [], hp = []; for (let i = 0; i < 100; i++) g100.push([1.6 + (i % 10 - 4.5) * .22, .47, .1 + (Math.floor(i / 10) - 4.5) * .155, 0]); for (let i = 0; i < 1500; i++) { const u = i / 1500, h = u * 1.25, r = (1 - u) * 1.15 * (.86 + rnd() * .14), a = i * 2.39996; hp.push([1.6 + Math.cos(a) * r, .46 + h, .1 + Math.sin(a) * r * .72, a]); }
  const rw = () => new T.Color('#fffdf4').multiplyScalar(.93 + rnd() * .07), r1 = many(rz, rg, g100, (q, i) => new T.Color(Math.floor(i / 10) % 2 ? '#ffe9b0' : '#ffffff')), r2 = many(rz, rg, hp, rw);

  // ٥ الحافلة: ١٠ م × ٢٫٣ م × ٢ م، والكرة ٢٢ سم: ٤٥ × ١٠ × ٩
  const bs = mk(), K = .72, d0 = .22 * K, L0 = 10 * K, W0 = 2.3 * K, y0 = .95; box(bs, L0 + .3, .22, W0 + .16, Y, 0, y0 - .12, 0, .06); box(bs, L0 + .3, .14, W0 + .16, Y, 0, y0 + 2 * K + .1, 0, .06); for (const x of [-1, 1]) for (const z of [-1, 1]) box(bs, .12, 2 * K + .1, .1, Y, x * (L0 / 2 + .08), y0 + K, z * (W0 / 2 + .04), .02); for (const x of [-1.8, 0, 1.8]) for (const z of [1]) box(bs, .05, 2 * K, .04, Y, x, y0 + K, z * (W0 / 2 + .05), .01); box(bs, L0 + .1, 2 * K, .03, glassy('#d8f0ff', .14), 0, y0 + K, W0 / 2 + .03, .01); box(bs, L0 + .1, 2 * K, .03, glassy('#d8f0ff', .2), 0, y0 + K, -W0 / 2 - .03, .01);
  for (const x of [-2.5, 2.3]) for (const z of [-1, 1]) { const w = cyl(bs, .42, .42, .22, '#1c2242', x, .42, z * (W0 / 2 - .02), 28); w.rotation.x = PI / 2; const h = cyl(bs, .18, .18, .25, W, x, .42, z * (W0 / 2 - .02), 20); h.rotation.x = PI / 2; } box(bs, .5, .5, W0, Y, L0 / 2 + .3, y0 + .1, 0, .12); for (const z of [-.5, .5]) ball(bs, .1, glow('#fff3b0', 1), L0 / 2 + .55, y0 + .14, z);
  const bp = []; for (let y = 0; y < 9; y++) for (let x = 0; x < 45; x++) for (let z = 0; z < 10; z++) bp.push([(x - 22) * d0, y0 + d0 * (y + .5), (z - 4.5) * d0, 0, x, y, z]); const bg = new T.IcosahedronGeometry(d0 * .49, 1), bm = many(bs, bg, bp, q => CS[(q[4] * 7 + q[5] * 3 + q[6] * 5) % 8], { m: { roughness: .35 } }), fv = k => q => new T.Color(Math.floor(q[k] / 5) % 2 ? '#ff5a5f' : '#ffffff'), bx = many(bs, bg, bp.filter(q => q[5] === 0 && q[6] === 9), fv(4)), by = many(bs, bg, bp.filter(q => q[4] === 0 && q[6] === 4), fv(5)), bz = many(bs, bg, bp.filter(q => q[4] === 0 && q[5] === 0), fv(6));

  st.forEach(q => { q.visible = true; }); st.forEach(q => { fuse(q); q.visible = false; }); 
  const fans = [kid('h', O, -4.35, 0, -2.3, .45), kid('g', G, 4.35, 0, -2.3, -.45, { scarf: W })], mood = p => fans.forEach(f => { f.pose = p; });
  // لكل موضوع: P بجانب اللوحة، R أثناء الكشف، وخيطان
  const LK = [{ y: 2.05, r: .9 }, { y: .6, r: 1.12 }, { y: 1.0, r: 1.12 }, { y: 1.75, r: 1.05 }, { y: 1.2, x: .1, r: 1.02 }, { y: 1.4, r: 1.34 }], RV = [{ y: 2.1, r: 1.0 }, { y: .6, r: .86 }, { y: 1.0, r: .86 }, { y: 1.75, r: .95 }, { y: 1.25, x: .1, r: .82 }, { y: 1.45, r: .95 }], CL = [[{ y: 1.75, z: 1.8, r: .74 }, { y: 1.95, r: 1.02 }], [{ y: .2, z: 1.4, r: .7 }, { y: .2, x: -1.2, z: .3, r: .74 }], [{ y: .8, r: .82 }, { y: .95, r: .82 }], [{ y: 2.1, r: .9 }, { y: 1.75, r: .95 }], [{ y: .35, x: 1.6, z: .6, r: .46 }, { y: 1.3, x: -1.6, r: .68 }], [{ y: 1.3, z: .6, r: .82 }, { y: 1.6, x: -.9, z: 3.3, r: .56 }]];
  const A = [333, 891, 168, 103680, 50000, 4050]; let at = -1, c = 0, my = 0, beat = 0, live0 = 0, onBeat = null, fr = 0, wr = -1;
  const look = o => { S.look = { x: 0, z: 0, ...o }; };
  const calm = () => { my++; bs.rotation.y = 0; fans.forEach(f => { f.visible = true; }); onBeat = null; c = 0; tray.visible = false; jm.paint((q, i) => jr[i]); rowA.visible = rowB.visible = false; fl8.visible = up3.visible = false; one.visible = true; bx.visible = by.visible = bz.visible = false; r1.visible = false; r2.visible = false; dig(0); colm.forEach(o => { o.visible = false; }); env.goal = 0; };
  const full = k => { jm.fill(k === 0 ? 333 : 0); pm.visible = cm.visible = bm.visible = false; };
  calm();
  tick((t, dt) => { if (at === 3) { const now = performance.now(); if (!live0) live0 = now; const n = Math.floor((now - live0) / (60000 / 72)); if (n !== beat) { beat = n; fr = 1; if (onBeat) onBeat(); } fr = Math.max(0, fr - dt * 3.4); hb.scale.setScalar(1 + Math.sin(fr * PI) * .16); hb.rotation.y = Math.sin(t * .7) * .25; } if (at === 0 && tray.visible) tray.rotation.z = Math.sin(t * .6) * .05; });
  const N = { 0: (u, n) => jm.fill(n, 14), 1: (u, n) => { pm.visible = true; pm.fill(n, 24); }, 2: (u, n) => { cm.visible = true; cm.fill(n, 6); }, 3: u => { colm.forEach(o => { const v = Math.max(0, Math.min(1, u * 24 - o.i)); o.visible = v > 0; o.scale.y = Math.max(.01, v * 1.5); o.position.y = .1 + v * .75; }); env.goal = Math.cos(u * PI * 2) > 0 ? .75 : 0; }, 4: u => { r2.visible = true; r2.fill(u * 1500, 30); const v = Math.round(u * 1000); if (v !== wr) { wr = v; dig(v); } }, 5: (u, n) => { bm.visible = true; bm.fill(n, 160); } };
  return { A,
    show(k) { at = k; st.forEach((q, i) => { q.visible = i === k; }); calm(); full(k); live0 = 0; beat = 0; look(LK[k]); mood('think'); },
    // الخيط i (٠ أو ١) من الموضوع k
    clue(k, i) { calm(); full(k); one.visible = false; fans.forEach(f => { f.visible = false; }); c = i + 1; const q = CL[k][i]; look(q); if (k === 0) { tray.visible = !i; if (i) jm.paint(q2 => (q2[4] % 2 ? shade(B, W) : shade(W, B))[0]); } if (k === 1) { (i ? rowB : rowA).visible = true; } if (k === 2) { fl8.visible = !i; up3.visible = !!i; } if (k === 4 && !i) { r1.visible = true; dig(2); } if (k === 5) { bs.rotation.y = i ? 1.35 : 0; bx.visible = !i; by.visible = bz.visible = !!i; } if (k === 3 && i) { env.goal = 0; colm.forEach(o => { o.visible = true; o.scale.y = .25; o.position.y = .22; }); } },
    // عشر ثوانٍ حقيقية يعدّ فيها الصف النبضات: ١٢ نبضة
    pulse(f, done) { const m = ++my, t0 = performance.now(); live0 = t0; beat = 0; let n = 0; onBeat = () => { if (m !== my || n >= 12) return; n++; f(n); if (n === 12) { onBeat = null; S.wait(.6, () => { if (m === my) done(); }); } }; },
    reveal(k, on) { calm(); full(-1); if (k === 2) one.visible = false; look(RV[k]); mood('think'); const m = my, a = A[k]; S.wait(.5, () => S.tl(7.5, u => { if (m !== my) return; const e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; N[k](e, e * a); on('n', Math.round(e * a)); }, () => { if (m !== my) return; mood('up'); on('done', a); })); },
    // بعد الكشف: نبتعد لتسع اللوحة بجانب المشهد
    aside(k) { look(LK[k]); },
    leave() { my++; onBeat = null; at = -1; } };
}
