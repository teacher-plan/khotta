// الحارس الرقمي: حصنٌ سوره كلمة المرور (كل قطعةٍ صفّ حجارة) تضربه آلة التخمين، ثم بوّابةٌ يصل إليها حملة الرسائل
import { T, PI, rnd, mat, glow, metal, box, cyl, ball, grp, pill, tube, word, face, canvas } from './parts.js';
import { fuse } from './play-school.js';
const Y = '#ffc93c', R = '#ff5a5f', G = '#2fbf71', V = '#9b6bf0', O = '#ff9f43', W = '#ffffff', TQ = '#2ec4b6', NV = '#12324a', SD = '#e9c995', SD2 = '#d9b27a', WD = '#8a5a34';
const KIND = { name: O, year: '#f27c7c', seq: '#f27c7c', word: '#1b7f8f', sym: V, mix: '#3d5afe' }, H = .46, N = 7, BW = .66;

export function guard({ g, kid, tick, env, S }) {
  g.slab = 1; box(g, 11, .35, 7.4, '#2a8b9c', 0, -.175, 0, .17); S.game = { k: .98, e: 3 }; env.c.set('#04222c');
  const live = o => { o.live = 1; return o; }, st = grp(g), wallG = grp(g), gateG = grp(g), D = new T.Object3D();
  // الحصن: برجان وبيتٌ خلف السور، ونوافذه ما نحميه
  for (const s of [-1, 1]) { const q = grp(st, s * 3.05, 0, -.1); cyl(q, .82, .98, 3.1, SD, 0, 1.55, 0); cyl(q, .92, .84, .3, SD2, 0, 3.2, 0); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; box(q, .3, .34, .24, SD, Math.cos(a) * .78, 3.5, Math.sin(a) * .78, .05).rotation.y = -a + PI / 2; } box(q, .16, .55, .1, NV, 0, 2.1, .9, .04); }
  box(st, 5.0, 4.3, 1.7, '#f3dcb1', 0, 2.15, -2.3, .06); box(st, 5.3, .22, 1.95, SD2, 0, 4.3, -2.3, .05); for (let i = 0; i < 9; i++) box(st, .32, .34, .26, SD, -2.4 + i * .6, 4.56, -1.5, .05);
  const TR = ['صوري', 'حساباتي', 'رسائلي', 'ألعابي', 'نقودي'], win = TR.map((n, i) => { const x = -1.9 + i * .95; box(st, .78, .92, .08, WD, x, 3.45, -1.45, .06); const m = glow('#ffd97a', .75).clone(), o = live(box(st, .64, .78, .06, m, x, 3.45, -1.41, .05)); live(word(st, n, .62, .3, x, 3.45, -1.37, { fg: NV, size: .7 })); o.own = m; return o; });
  const lit = (i, on) => { const m = win[i].own; m.color.set(on ? '#ffd97a' : '#5b2230'); m.emissive.set(on ? '#ffd97a' : '#ff2d3f'); m.emissiveIntensity = on ? .75 : .18; };

  // السور: صفّ حجارةٍ لكل قطعة ولوحةٌ باسمها
  const im = new T.InstancedMesh(new T.BoxGeometry(BW * .96, H * .93, .62), new T.MeshStandardMaterial({ roughness: .85 }), 5 * N); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; wallG.add(im); box(wallG, 4.7, .14, .9, SD2, 0, .07, 0, .03);
  const B = [...Array(5 * N)].map((_, i) => { const r = Math.floor(i / N), k = i % N; return { r, x: (k - 3) * BW, y: .37 + r * H, z: 0, h: new T.Vector3((k - 3) * BW, .37 + r * H, 0), v: new T.Vector3(), rot: new T.Vector3(), w: new T.Vector3(), c: .9 + rnd() * .16 }; });
  let rows = [], plq = [], drop = [], fall = false, shake = 0; const col = new T.Color();
  const paint = () => { B.forEach((b, i) => { im.setColorAt(i, col.set(b.r % 2 ? '#a98a6b' : '#ba9a78').multiplyScalar(b.c)); }); im.instanceColor.needsUpdate = true; };
  const lay = () => { im.count = rows.length * N; B.forEach((b, i) => { if (b.r >= rows.length) return; D.position.set(b.x + (fall ? 0 : Math.sin(i * 7 + performance.now() * .06) * shake * .05), b.y + (fall ? 0 : drop[b.r] || 0), b.z); D.rotation.set(b.rot.x, b.rot.y, b.rot.z); D.updateMatrix(); im.setMatrixAt(i, D.matrix); }); im.instanceMatrix.needsUpdate = true; if (!fall) plq.forEach((p, r) => { p.position.set(0, .37 + r * H + (drop[r] || 0), .36); p.rotation.set(0, 0, 0); }); };
  const wipe = () => { plq.forEach(p => { wallG.remove(p); p.material.map.dispose(); p.material.dispose(); }); plq = []; };
  const sign = (r, t, k) => { const w = Math.min(3.6, .75 + t.length * .27); if (plq[r]) { wallG.remove(plq[r]); plq[r].material.map.dispose(); } plq[r] = word(wallG, t, w, .4, 0, .37 + r * H, .36, { bg: k, size: .78 }); };
  const reset = () => { fall = false; shake = 0; B.forEach(b => { b.x = b.h.x; b.y = b.h.y; b.z = 0; b.rot.set(0, 0, 0); }); };

  // آلة التخمين: كبشٌ آلي بعينين حمراوين
  const ram = grp(g, 0, 0, 3.0), rb = grp(ram); box(rb, 1.3, .62, 1.1, '#3a2147', 0, .62, .25, .14); box(rb, 1.0, .42, .7, '#573168', 0, 1.1, .35, .12); for (const s of [-1, 1]) { for (const z of [-.15, .65]) { const w = cyl(rb, .24, .24, .16, '#1a1022', s * .68, .24, z, 24); w.rotation.z = PI / 2; } const e = ball(rb, .1, glow('#ff3b4e', 1.6), s * .24, 1.16, -.02); e.castShadow = false; } pill(rb, .02, .3, '#b9a4c7', 0, 1.45, .4); ball(rb, .07, glow('#ff3b4e', 1.6), 0, 1.65, .4); word(rb, 'آلة التخمين', 1.15, .34, 0, .66, .815, { fg: '#ffd9de', size: .72 });
  fuse(rb); const rod = grp(ram, 0, .66, -.35); const p0 = pill(rod, .13, .8, '#8b93a7', 0, 0, -.2); p0.rotation.x = PI / 2; ball(rod, .24, metal('#ffcf33'), 0, 0, -.7);

  // الحشرات: ما يدخل حين نُخدع
  const bug = () => { const b = grp(g); ball(b, .26, '#ff4d5e', 0, 0, 0, 1, .7, 1.25); ball(b, .15, '#33161c', 0, .02, .32); for (const s of [-1, 1]) { ball(b, .045, W, s * .07, .08, .44); for (let j = 0; j < 3; j++) tube(b, [[s * .2, 0, -.18 + j * .18], [s * .38, .08, -.2 + j * .2], [s * .48, -.14, -.22 + j * .22]], .022, '#33161c', false, 6); } fuse(b, true); b.visible = false; return b; }, bugs = [0, 1, 2, 3, 4].map(bug), boss = bug(); boss.scale.setScalar(2.1);
  const swarm = (z0, done) => { bugs.forEach((b, i) => { b.visible = true; b.rotation.set(0, PI, 0); b.userData.x = (i - 2) * .55; }); S.tl(2.2, u => bugs.forEach((b, i) => { const v = Math.max(0, Math.min(1, u * 1.5 - i * .1)); b.position.set(b.userData.x * (1 + v * 1.4) + Math.sin(v * 20 + i) * .06, .22 + (v > .6 ? (v - .6) * 7.4 : 0), z0 + (-1.3 - z0) * Math.min(1, v / .6)); if (v > .6) b.rotation.x = -PI / 2; }), () => { S.wait(.5, () => bugs.forEach(b => { b.visible = false; b.rotation.x = 0; })); done && done(); }); };

  // البوّابة
  for (const s of [-1, 1]) box(gateG, 1.35, 2.6, .7, SD, s * 1.65, 1.3, 0, .05); box(gateG, 2.1, .7, .7, SD, 0, 2.27, 0, .05); for (let i = 0; i < 7; i++) box(gateG, .34, .3, .5, SD2, -2.0 + i * .667, 2.76, 0, .05); box(gateG, 1.98, .1, .5, WD, 0, 1.92, .12, .02);
  const door = live(grp(gateG, 0, 0, .1)); for (let i = 0; i < 6; i++) box(door, .3, 1.88, .12, i % 2 ? '#7a4a28' : WD, -.8 + i * .32, .96, 0, .03); for (const y of [.5, 1.4]) box(door, 1.94, .12, .16, metal('#b98a3c'), 0, y, .02, .03); for (let i = 0; i < 6; i++) for (const y of [.5, 1.4]) ball(door, .05, Y, -.8 + i * .32, y, .11); fuse(door);
  const lamp = [-1, 1].map(s => { const m = glow(Y, .5).clone(), o = live(ball(gateG, .15, m, s * 1.2, 2.05, .48)); o.own = m; return o; }), lampC = c => lamp.forEach(l => { l.own.color.set(c); l.own.emissive.set(c); l.own.emissiveIntensity = c === Y ? .5 : 1.4; });
  fuse(st); fuse(gateG);
  const men = [kid('b', TQ, 0, 0, 0, PI), kid('g', V, 0, 0, 0, PI, { scarf: '#ffe3ef' }), kid('h', O, 0, 0, 0, PI), kid('b', G, 0, 0, 0, PI)], reals = [kid('b', '#4d7cfe', 0, 0, 0, 0), kid('g', '#ffb347', 0, 0, 0, 0, { scarf: '#dff3ff' })], env0 = grp(g); men.concat(reals).forEach(m => { m.visible = false; });
  box(env0, .95, .62, .08, W, 0, 0, 0, .04); face(env0, .93, .6, canvas(256, 166, (c, w, h) => { c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c9b890'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, 0); c.lineTo(w / 2, h * .58); c.lineTo(w, 0); c.stroke(); }), 0, 0, .05); ball(env0, .09, R, 0, -.03, .07, 1, 1, .4); fuse(env0); env0.visible = false;
  let who = null, mode = '', hit = 0, my = 0, walk = 0;
  const at = (x, z) => { who.position.set(x, 0, z); env0.position.set(x, 2.15, z + .1); };
  tick((t, dt) => {
    if (mode === 'wall') { shake = Math.max(0, shake - dt * 3.5); drop = drop.map(d => Math.max(0, d - dt * 9)); if (fall) { B.forEach(b => { if (b.r >= rows.length) return; b.v.y -= 9.5 * dt; b.x += b.v.x * dt; b.y += b.v.y * dt; b.z += b.v.z * dt; b.rot.x += b.w.x * dt; b.rot.y += b.w.y * dt; b.rot.z += b.w.z * dt; if (b.y < .23) { b.y = .23; b.v.multiplyScalar(.35); b.v.y = Math.abs(b.v.y) < .4 ? 0 : Math.abs(b.v.y); b.w.multiplyScalar(.4); } }); } lay(); hit = Math.max(0, hit - dt * 4); rod.position.z = -.35 - Math.sin(hit * PI) * .75; rb.position.y = ram.visible ? Math.abs(Math.sin(t * 9)) * .02 : 0; }
    if (who) { who.position.y = walk ? Math.abs(Math.sin(t * 9)) * .09 : 0; env0.position.y = 2.15 + Math.sin(t * 2.4) * .06; env0.rotation.y = Math.sin(t * 1.6) * .18; }
  });
  const look = o => { S.look = { x: 0, z: 0, ...o }; }, base = m => { mode = m; my++; wallG.visible = m === 'wall'; gateG.visible = m === 'gate'; ram.visible = false; boss.visible = env0.visible = false; reals.forEach(q => { q.visible = false; }); bugs.forEach(b => { b.visible = false; }); men.forEach(x => { x.visible = false; }); who = null; walk = 0; env.goal = 0; };
  const guardTl = (d, f, done) => { const m = my; S.tl(d, u => { if (m === my) f(u); }, () => { if (m === my && done) done(); }); };
  paint(); base('wall');
  return {
    fort() { win.forEach((_, i) => lit(i, true)); },
    lit,
    // السور كما بناه الفريق، والقطعة الجديدة تهبط في مكانها
    wall(p) { if (mode !== 'wall') base('wall'); const grew = p.length > rows.length; if (fall || !p.length) reset(); ram.visible = false; env.goal = 0; rows = p.slice(); wipe(); p.forEach((q, r) => sign(r, q.t, KIND[q.k])); drop = p.map((_, r) => grew && r === p.length - 1 ? 1.6 : 0); look({ y: 2.25, r: 1.2 }); lay(); },
    // تضرب الآلة، والزمن يتسارع حتى زمن الكسر أو مئة سنة
    attack(secs, max, on, done) { const m = ++my, fell = secs < max, A = -1, Z = Math.log10(max), E = Math.max(A + .5, Math.min(Z, Math.log10(Math.max(secs, 1e-9)))), dur = 1.4 + (E - A) / (Z - A) * 7; ram.visible = true; ram.position.z = 5.2; env.goal = .45; look({ y: 2.0, z: .4, r: 1.2 });
      S.tl(1.3, u => { if (m === my) ram.position.z = 5.2 - u * 3.35; }, () => { if (m !== my) return; let beat = 0; S.tl(dur, u => { if (m !== my) return; const n = Math.floor(u * dur / .5); if (n !== beat) { beat = n; hit = 1; shake = 1; on('hit'); } on('t', Math.pow(10, A + (E - A) * u)); }, () => { if (m !== my) return; if (!fell) { ram.rotation.y = 0; S.tl(1.6, u => { if (m !== my) return; ram.position.z = 1.85 + u * 3.8; ram.rotation.z = Math.sin(u * 20) * .08; }, () => { ram.visible = false; ram.rotation.z = 0; }); env.goal = 0; done(false); return; }
        hit = 1; fall = true; B.forEach(b => { b.v.set((rnd() - .5) * 3, 1 + rnd() * 2.4, -1 - rnd() * 2.2); b.w.set(rnd() * 6 - 3, rnd() * 4 - 2, rnd() * 6 - 3); }); plq.forEach((p, i) => { const v = 1.5 + i * .4; S.tl(1, u => { if (m !== my) return; p.position.y = Math.max(.12 + i * .02, .37 + i * H + v * u - 5 * u * u); p.position.z = .36 + u * (.5 + i * .16); p.rotation.x = -u * 1.4; }); }); env.goal = .8; win.forEach((_, i) => lit(i, false)); on('fall'); ram.visible = false; swarm(1.6, () => { if (m === my) done(true); }); }); }); },
    hide() { rows.forEach((_, r) => sign(r, '؟', '#5d7480')); look({ y: 2.25, r: 1.2 }); }, showRow(r) { sign(r, rows[r].t, G); drop[r] = .12; },
    // حامل رسالةٍ يصل إلى البوّابة
    come(i, done) { base('gate'); door.position.y = 0; lampC(Y); who = men[i % men.length]; who.visible = env0.visible = true; who.rotation.y = 0; who.scale.setScalar(1); who.pose = 'hold'; env0.scale.setScalar(1); walk = 1; look({ y: 2.1, z: .4, r: 1.22 }); at(0, 6); guardTl(1.8, u => at(0, 6 - u * 4.1), () => { walk = 0; done && done(); }); },
    // bad: ندخل المخادع، فيخلع قناعه ويخسر الحصن نافذة
    open(bad, i, done) { lampC(bad ? R : G); guardTl(.8, u => { door.position.y = -u * 2.05; }, () => { walk = 1; look({ y: 2.2, r: 1.2 }); guardTl(1.5, u => { at(0, 1.9 - u * 2.5); }, () => { walk = 0; if (!bad) { who.visible = env0.visible = false; guardTl(.7, u => { door.position.y = -2.05 * (1 - u); }, done); return; } who.visible = env0.visible = false; env.goal = .8; swarm(-.4, () => { lit(i, false); guardTl(.7, u => { door.position.y = -2.05 * (1 - u); }, done); }); }); }); },
    // bad: نمنعه فيظهر على حقيقته ويهرب، وإلا فقد رددنا رسالةً سليمة
    block(bad, done) { lampC(bad ? G : R); if (!bad) { who.pose = 'think'; guardTl(.9, () => {}, () => { walk = 1; who.rotation.y = PI; guardTl(1.8, u => at(0, 1.9 + u * 4.2), () => { who.visible = env0.visible = false; done && done(); }); }); return; }
      guardTl(.6, u => { who.rotation.y = u * PI * 4; who.scale.setScalar(1 - u * .7); env0.scale.setScalar(1 - u * .9); }, () => { who.visible = env0.visible = false; boss.visible = true; boss.position.set(0, .4, 1.9); boss.rotation.set(0, 0, 0); guardTl(2.8, u => { const v = Math.max(0, u - .6) / .4; boss.scale.setScalar(2.1 * Math.min(1, u * 5)); boss.position.set(-v * v * 7.5, .4 + Math.abs(Math.sin(u * 16)) * .25, 1.9 + v * .8); boss.rotation.y = v ? -PI / 2 * Math.min(1, v * 4) : Math.sin(u * 34) * .15; }, () => { boss.visible = false; done && done(); }); }); },
    // نسأل صاحب الاسم الحقيقي: يطلّ بجانب البوّابة
    ask(girl, done) { const real = reals[girl ? 1 : 0]; real.visible = true; real.pose = 'wave'; real.rotation.y = .2; real.position.set(-1.75, 0, 1.7); real.scale.setScalar(.01); guardTl(.5, u => real.scale.setScalar(Math.max(.01, u)), () => guardTl(2.2, () => {}, done)); },
    party() { base('gate'); door.position.y = -2.05; lampC(G); men.forEach((k, i) => { k.visible = true; k.scale.setScalar(1); k.position.set(-1.8 + i * 1.2, 0, 1.7); k.rotation.y = 0; k.pose = 'up'; }); look({ y: 2.0, z: .5, r: 1.22 }); },
    leave() { base('wall'); fall = false; } };
}
