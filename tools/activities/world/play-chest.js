// صندوق الأسرار: لوحٌ سحريّ يطفو فوق صندوقٍ مفتوح، تغطّيه مكعّباتٌ يلمسها الطلاب فتسقط وتكشف جزءاً من السرّ
import { T, PI, mat, glow, metal, box, cyl, ball, cone, ring, pill, star, grp, rnd } from './parts.js';
import { fuse, light } from './play-school.js';
import { lib, live, TC, INK, spread } from './play-lib.js';
const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
export function chest({ g, kid: kid0, tick, env, S }) {
  const L = lib({ g, S, tick }), kid = (...a) => light(kid0(...a)); g.slab = 1; S.game = { k: 1.0, e: 3 }; env.c.set('#06302c'); const P = 3.5, CY = 3.0, CZ = -1.5;
  const st = grp(g); cyl(st, 6.3, 6.5, .35, '#bfe8dd', 0, -.135, -.4, 64); cyl(st, 5.6, 5.6, .04, '#e4f7f1', 0, .06, -.4, 64);
  for (const s of [-1, 1]) { const q = grp(st, s * 5.0, 0, -2.6); cyl(q, .3, .36, 3.6, '#ffffff', 0, 1.8, 0); box(q, .9, .25, .9, '#ffc93c', 0, 3.7, 0, .05); ball(q, .4, glow('#ffe08a', .8), 0, 4.15, 0); }
  // الصندوق
  const cb = grp(st, 0, 0, CZ + .1); box(cb, 3.2, 1.0, 1.7, '#a9632f', 0, .5, 0, .1); for (const x of [-1.35, 0, 1.35]) box(cb, .22, 1.06, 1.76, metal('#ffc93c'), x, .5, 0, .04); box(cb, .5, .5, .16, metal('#ffc93c'), 0, .75, .86, .06); box(cb, 2.9, .1, 1.4, glow('#fff0b0', .9), 0, 1.0, 0, .04);
  // الإطار
  const fr = grp(st, 0, CY, CZ); for (const s of [-1, 1]) { box(fr, P + .5, .26, .3, metal('#ffc93c'), 0, s * (P / 2 + .12), 0, .1); box(fr, .26, P + .5, .3, metal('#ffc93c'), s * (P / 2 + .12), 0, 0, .1); } box(fr, P, P, .08, '#ffffff', 0, 0, -.12, .02); fuse(st);
  const lid = live(grp(g, 0, 1.0, CZ - .75)); lid.rotation.x = -1.95; const lm = cyl(lid, .86, .86, 3.2, '#8a4a20', 0, 0, .8); lm.rotation.z = PI / 2; lm.scale.x = .55; for (const x of [-1.35, 0, 1.35]) { const b = cyl(lid, .89, .89, .22, metal('#ffc93c'), x, 0, .8); b.rotation.z = PI / 2; b.scale.x = .56; } fuse(lid);
  const pm = new T.MeshBasicMaterial({ transparent: true, toneMapped: false, visible: false }), pic = live(new T.Mesh(new T.PlaneGeometry(P * .92, P * .92), pm)); pic.position.set(0, CY, CZ + .02); g.add(pic); const ld = new T.TextureLoader();
  const rays = live(grp(g, 0, CY, CZ - .5)); for (let i = 0; i < 12; i++) { const r = new T.Mesh(new T.PlaneGeometry(.35, 4.6), new T.MeshBasicMaterial({ color: '#fff3b8', transparent: true, opacity: .32, depthWrite: false, side: 2 })); const a = i * PI / 6; r.position.set(Math.sin(a) * 2.6, Math.cos(a) * 2.6, 0); r.rotation.z = -a; rays.add(r); } rays.visible = false;
  let tiles = [], K = []; const tg = grp(g);
  const lay = n => { tiles.forEach(t => tg.remove(t.o)); tiles = []; const c = n === 9 ? 3 : 4, r = n / c, w = P / c, h = P / r; for (let i = 0; i < n; i++) { const o = live(grp(tg)); const b = box(o, w * .97, h * .97, .3, ['#2f9e8f', '#ff9f43', '#4d8dff', '#ff6b8b', '#9b6bf0'][(i + Math.floor(i / c)) % 5], 0, 0, 0, .09); b.live = 1; const t = L.tag(o, w * .62, w * .62, 0, 0, .17, { bg: null, size: .62 }); t.set(AR(i + 1)); o.pick = b.pick = t.pick = 't' + i; const x = P / 2 - w * (i % c + .5), y = CY + P / 2 - h * (Math.floor(i / c) + .5); o.position.set(x, y, CZ + .22); tiles.push({ o, x, y, on: true }); } };
  // الترقيم من اليمين إلى اليسار: أول مكعّبٍ أعلى يمين اللوح
  tick((t, dt) => { rays.rotation.z += dt * .25; tiles.forEach((q, i) => { if (q.on) q.o.position.z = CZ + .22 + Math.max(0, Math.sin(t * 1.6 - i * .5)) * .04; }); });
  const drop = (q, i, d = 0) => { if (!q.on) return; q.on = false; q.o.traverse(o => { o.pick = undefined; }); const vx = (rnd() - .5) * 2.4, y0 = q.y; L.wait(d, () => L.tl(1.0, u => { q.o.position.set(q.x + vx * u, Math.max(.2, y0 + u * 1.1 - u * u * 6.5), CZ + .22 + u * 2.6); q.o.rotation.set(u * 5, u * 2, u * vx); q.o.scale.setScalar(u > .8 ? Math.max(.01, 1 - (u - .8) * 5) : 1); }, () => { q.o.visible = false; })); };
  return {
    setup(n) { L.reset(); K.forEach(k => { k.visible = false; }); K = [...Array(n)].map((_, i) => { const s = i % 2 ? -1 : 1, x = s * (i < 2 ? 3.1 : 4.4), z = i < 2 ? .5 : -.5, k = kid(['b', 'g', 'h', 'l'][i], TC[i], x, 0, z, -s * .35, i === 1 ? { scarf: '#fff' } : {}); k.home = [x, z, -s * .35]; return k; }); env.goal = 0; },
    round(n, cp) { lay(n); rays.visible = false; pm.visible = false; pic.scale.setScalar(1); ld.load('/activities/em/' + cp + '.webp', x => { x.colorSpace = T.SRGBColorSpace; pm.map = x; pm.visible = true; pm.needsUpdate = true; }); tiles.forEach((q, i) => { q.o.scale.setScalar(.01); L.wait(i * .03, () => L.pop(q.o, 1, .35)); }); env.goal = 0; },
    all(z = 1) { L.look({ y: 2.2, z: -.6, r: 1.24 * z }); }, turn(i) { K.forEach((k, j) => { k.pose = i === j ? 'point' : 'think'; if (i === j) k.jump = .5; }); },
    open(i) { const q = tiles[i]; if (!q || !q.on) return false; drop(q, i); return true; }, get left() { return tiles.filter(q => q.on).length; }, get size() { return tiles.length; },
    win(i, done) { tiles.forEach((q, j) => drop(q, j, j * .05)); L.wait(.9, () => { rays.visible = true; env.goal = .35; L.tl(.6, u => { pic.scale.setScalar(1 + Math.sin(u * PI) * .16); }); K.forEach((k, j) => { k.pose = i < 0 || j === i ? 'up' : 'wave'; if (j === i) k.jump = 1.2; }); L.wait(.9, done); }); },
    sad(i) { if (K[i]) K[i].pose = 'think'; }, leave() { L.clear(); } };
}
