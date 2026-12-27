// إنقاذ المدرسة: مدرسةٌ متعطّلة بأربعة مواضع، ولكل موضع ثلاثة أسباب. الخطة تُختبر بأسبوعٍ كامل، والسبب الذي لم يُعالَج يعود أمام الصف
import { T, PI, rnd, mat, glow, metal, glassy, box, cyl, ball, cone, ring, pill, tube, lathe, grp, extr, poly, canvas, face, word, star, heart, tree, cloud, rock } from './parts.js';
import { io } from './play.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const Y = '#ffc93c', R = '#ff5a5f', B = '#4d7cfe', G = '#2fbf71', V = '#9b6bf0', O = '#ff9f43', W = '#ffffff', TQ = '#2ec4b6', PK = '#ff8fab', WD = '#b9743f', NV = '#2a3566', CR = '#ffe3b0', RF = '#ef6a4c';

// دمج القطع الثابتة: كل ما تحت المجموعة (عدا ما وُسم live) يصير قطعةً لكل مادة، والألوان الصمّاء كلّها قطعةٌ واحدة بألوانٍ على الرؤوس
const flat = {}, plain = m => m.isMeshStandardMaterial && !m.map && !m.transparent && !m.flatShading && !m.metalness && !m.userData.own && m.emissive.getHex() === 0;
export function fuse(root, deep = true) {
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), sets = new Map(), gone = [];
  const walk = o => { for (const c of o.children) { if (c.live) continue; if (c.isMesh && !c.isInstancedMesh && !c.children.length && c.visible) { const m = c.material, k = plain(m) ? 'p' + m.side : m.uuid; if (!sets.has(k)) sets.set(k, { m, plain: plain(m), L: [], sh: false }); const q = sets.get(k); let e = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone(); for (const a of Object.keys(e.attributes)) if (!['position', 'normal', 'uv'].includes(a)) e.deleteAttribute(a); e.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, c.matrixWorld)); if (q.plain) { const n = e.attributes.position.count, A = new Float32Array(n * 3); for (let i = 0; i < n; i++) A.set([m.color.r, m.color.g, m.color.b], i * 3); e.setAttribute('color', new T.BufferAttribute(A, 3)); } q.L.push(e); q.sh = q.sh || c.castShadow; gone.push(c); } else if (deep) walk(c); } };
  walk(root); gone.forEach(c => c.parent.remove(c));
  for (const q of sets.values()) { const e = mergeGeometries(q.L), m = q.plain ? (flat[q.m.side] = flat[q.m.side] || new T.MeshStandardMaterial({ vertexColors: true, roughness: .55, side: q.m.side })) : q.m, o = new T.Mesh(e, m); o.castShadow = q.sh; o.receiveShadow = true; root.add(o); }
  return root;
}
export const light = k => { k.arms.forEach(a => fuse(a)); fuse(k.head); fuse(k.body, false); return k; };

export function school({ g: world, kid: kid0, tick, env, S }) {
  const g = grp(world), kid = (...a) => { const k = kid0(...a); g.add(k); light(k); k.live = 1; return k; }, stat = o => { o.live = 1; return fuse(o); };
  env.c.set('#232a5e'); S.game = { k: 1.06, e: 2 };
  box(g, 13.4, .35, 9, '#8fdc9a', 0, -.175, 0, .17); box(g, 8.6, .04, 4.6, '#f3d9a4', -.6, .01, 1.5, .02); box(g, 3, .05, 1.9, '#f7e6c4', 0, .015, -.6, .02);
  for (const s of [-1, 1]) box(g, .06, .02, 3.9, W, s * 3.2 - .6, .04, 1.5, .008);
  const own = (c, o = {}) => { const m = new T.MeshStandardMaterial({ color: c, roughness: .5, ...o }); m.userData.own = 1; return m; }, pop = (o, v, dt, k = 7) => { o.v = (o.v || 0) + (v - (o.v || 0)) * Math.min(1, dt * k); o.visible = o.v > .02; o.scale.setScalar(Math.max(.001, o.v)); };
  // المبنى: جناحٌ أيسر عليه المغاسل، وبرجٌ فيه الباب والساعة، وجناحٌ أيمن مفتوح فيه ركن القراءة
  const b = grp(g, 0, 0, -2.7), win = own('#3d4a78', { emissive: '#ffd873', emissiveIntensity: 0 });
  box(b, 4, 2.6, 2, CR, -4, 1.3, 0, .08); box(b, 4.2, .24, 2.25, RF, -4, 2.7, 0, .08);
  for (const x of [-5.3, -4, -2.7]) { box(b, .86, .62, .06, W, x, 2.0, 1.01, .04); box(b, .72, .48, .06, win, x, 2.0, 1.03, .03); }
  box(b, 3.2, 3.9, 2.2, '#fff0d0', 0, 1.95, .05, .1); extr(b, poly([[-1.85, 0], [1.85, 0], [0, 1.25]]), 2.35, RF, 0, 3.88, .05, .05);
  for (const s of [-1, 1]) { box(b, .5, .8, .06, W, s * 1.15, 1.2, 1.16, .04); box(b, .38, .66, .06, win, s * 1.15, 1.2, 1.18, .03); }
  { const f = '#f6e7cd', x = 4; box(b, 4, .12, 2, '#d9a066', x, .06, 0, .03); box(b, 4, 2.6, .14, '#cfe6f5', x, 1.3, -.95, .03); box(b, .16, 2.6, 2, f, 5.95, 1.3, 0, .04); box(b, .16, 2.6, 2, f, 2.06, 1.3, 0, .04); box(b, 4.2, .24, 2.25, RF, x, 2.7, 0, .08); }
  // الساعة والجرس
  const ck = grp(b, 0, 3.1, 1.2), dial = cyl(ck, .56, .56, .1, W, 0, 0, 0); dial.rotation.x = PI / 2; ring(ck, .56, .06, NV, 0, 0, .04); for (let i = 0; i < 12; i++) box(ck, .035, .1, .02, NV, Math.sin(i * PI / 6) * .45, Math.cos(i * PI / 6) * .45, .06, .008).rotation.z = -i * PI / 6;
  const hh = grp(ck, 0, 0, .08), mh = grp(ck, 0, 0, .1); box(hh, .06, .28, .03, NV, 0, .12, 0, .01); box(mh, .045, .4, .03, R, 0, .18, 0, .01); hh.rotation.z = 2.4; mh.rotation.z = -2.7;
  // الباب: مصراعان وألواحٌ مسمّرة
  box(b, 1.3, 1.72, .08, W, 0, .86, 1.13, .04); const inn = own('#1d2350', { emissive: '#ffcf66', emissiveIntensity: 0 }); box(b, 1.14, 1.6, .06, inn, 0, .82, 1.15, .02);
  const dr = [-1, 1].map(s => { const h = grp(b, s * .57, .82, 1.2); box(h, .56, 1.58, .07, '#3d8bfd', -s * .28, 0, 0, .03); box(h, .3, .5, .03, '#bfe0ff', -s * .28, .35, .045, .02); ball(h, .05, Y, -s * .48, -.05, .07); h.s = s; return h; });
  const bd = [.42, -.38].map((r, i) => { const o = box(b, 1.75, .2, .07, WD, 0, .7 + i * .42, 1.3, .03); o.rotation.z = r; for (const s of [-1, 1]) { const n = ball(o, .035, '#5b616e', s * .75, 0, .05); void n; } return o; });
  // العلم: يرتفع على ساريته
  const pole = grp(g, -2.35, 0, -.75); cyl(pole, .3, .36, .16, W, 0, .08, 0); cyl(pole, .045, .05, 4.3, metal('#dfe6f5'), 0, 2.2, 0, 14); ball(pole, .09, Y, 0, 4.4, 0);
  const ftex = canvas(384, 220, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#db161b'; c.fillRect(0, h / 3, w, h / 3); c.fillStyle = '#008000'; c.fillRect(0, h * 2 / 3, w, h / 3 + 1); c.fillStyle = '#db161b'; c.fillRect(0, 0, w / 4, h);
    c.strokeStyle = c.fillStyle = '#fff'; c.lineWidth = 5; c.lineCap = 'round'; const x = w / 8, y = 36; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x - s * 26, y - 20); c.quadraticCurveTo(x + s * 6, y - 2, x + s * 24, y + 22); c.stroke(); } c.beginPath(); c.moveTo(x - 7, y - 26); c.lineTo(x + 7, y - 26); c.lineTo(x + 5, y + 6); c.quadraticCurveTo(x + 4, y + 22, x + 16, y + 26); c.quadraticCurveTo(x - 8, y + 30, x - 5, y + 6); c.fill(); });
  const fg = new T.PlaneGeometry(1.5, .86, 14, 4); fg.translate(.79, 0, 0); const fl = new T.Mesh(fg, new T.MeshStandardMaterial({ map: ftex, side: 2, roughness: .8 })); fl.castShadow = true; pole.add(fl); const fx = Float32Array.from(fg.attributes.position.array); let lift = 0;
  // أعمدة إنارة وحبل مصابيح
  const lampM = own('#7a83a8', { emissive: '#ffdf80', emissiveIntensity: 0 }); for (const [x, z] of [[-6.2, .6], [6.2, .2]]) { cyl(g, .05, .07, 2.3, NV, x, 1.15, z, 14); ball(g, .2, lampM, x, 2.4, z); } for (let i = 0; i < 13; i++) { const u = i / 12; ball(g, .075, lampM, -6 + 4.3 * u, 2.55 - Math.sin(u * PI) * .32, -1.5); if (i < 12) ball(g, .075, lampM, 1.75 + 4.2 * u, 2.62 - Math.sin(u * PI) * .2, -1.5); }
  tree(g, -6.1, -.7, 1.1); tree(g, 6.15, -.9, 1, '#2f9f6c'); const cl = [cloud(g, -5, 5.1, -4.4, 1), cloud(g, 4.8, 5.4, -4.6, 1.2)];

  // نقطة لمسٍ واسعة حول كل دليل، وحلقةٌ تنبض عند التلميح
  const spots = [[[-5.2, 1.05, -1.2], [-3.15, .5, -.55], [-4.1, 1.05, -1.2]], [[-3.9, .25, 2.7], [-1.9, .3, 1.5], [.3, .3, 2.5]], [[3.05, 1.35, -3.2], [4.15, .6, -2.5], [5.2, 1.75, -3.2]], [[2.5, .75, 2.2], [5.1, .9, 1.8], [5.1, 2.0, 1.7]]];
  const hits = [], arm = z => hits.forEach(h => { h.pick = h.zone === z ? h.key : null; });
  const rings = spots.map((q, z) => q.map((p, i) => { const h = new T.Mesh(new T.SphereGeometry(z === 1 ? .75 : .55, 10, 8), mat('#fff')); h.visible = false; h.position.set(...p); h.zone = z; h.key = 'z' + z + i; g.add(h); hits.push(h); const r = new T.Mesh(new T.TorusGeometry(.5, .045, 10, 40), new T.MeshBasicMaterial({ color: Y, depthTest: false, transparent: true })); r.renderOrder = 9; r.visible = false; r.position.set(...p); g.add(r); return r; }));
  let hint = null;

  // ١ الماء ------------------------------------------------------------
  const wt = mat('#5cc8ff', { transparent: true, opacity: .75, roughness: .08 }), wz = grp(g, 0, 0, 0); box(wz, 3, .3, .55, W, -4.35, .62, -1.38, .08); box(wz, 2.8, .1, .38, '#bfe0ee', -4.35, .75, -1.36, .04); for (const x of [-5.6, -3.1]) box(wz, .22, .5, .4, '#e6ecf5', x, .25, -1.4, .04); box(wz, 3, .55, .05, '#8fd6e8', -4.35, 1.15, -1.66, .03);
  const tapM = metal('#d5deee'), rust = own('#9a5a34', { roughness: .8 }), tap = (x, m) => { const t = grp(wz, x, 1.2, -1.6); const q = cyl(t, .05, .05, .3, m, 0, 0, .13, 14); q.rotation.x = PI / 2; cyl(t, .045, .045, .16, m, 0, -.06, .28, 14); box(t, .2, .05, .05, m, 0, .1, .12, .02); return t; };
  tap(-5.2, tapM); tap(-4.1, rust); tap(-3.35, tapM); const jet = cyl(wz, .05, .065, .36, wt, -5.2, .93, -1.32, 12), drip = [0, 1, 2].map(() => ball(wz, .05, wt, -4.1, 1, -1.32, 1, 1.4, 1));
  const pud = [cyl(wz, 1, 1, .02, wt, -5.1, .05, -.75, 40), cyl(wz, 1, 1, .02, wt, -3.2, .055, -.3, 40), cyl(wz, 1, 1, .02, wt, -4.1, .06, -.7, 40)], bk = grp(wz, -3.15, .03, -.55); lathe(bk, [[.18, 0], [.2, 0], [.29, .42], [.27, .42], [.18, .04]], B, 0, 0, 0); const bw = cyl(bk, .26, .26, .03, wt, 0, .4, 0), spr = [...Array(9)].map(() => ball(bk, .045, wt, 0, .4, 0)); void bw;
  const wk = kid('h', O, -2.5, .02, -.35, -1.1, { pose: 'hold' });
  const wp = [grp(wz), grp(wz), grp(wz)]; [[-5.35, 'أغلقني جيداً', B], [-3.35, 'كم كوباً يضيع؟', G]].forEach(([x, s, c]) => { const p = grp(wp[0], x, 1.62, -1.6); box(p, 1.35, .42, .04, W, 0, 0, 0, .04); word(p, s, 1.25, .34, 0, 0, .03, { bg: c, size: .56 }); });
  { const v = (x, k) => { const q = kid(k, G, x, .02, .35, .3, { scarf: W, pose: 'wave' }); wp[1].add(q); return q; }; v(-5.7, 'b'); v(-1.75, 'g'); }
  { const q = grp(wp[2], -4.1, 1.42, -1.25); star(q, .13, Y, 0, 0, 0, .04); }

  // ٢ الساحة ------------------------------------------------------------
  const bin = (p, x, z, c) => { const q = grp(p, x, 0, z); lathe(q, [[0, .02], [.25, .02], [.32, .72], [.28, .72], [.22, .1]], c, 0, 0, 0); ring(q, .31, .035, W, 0, .72, 0).rotation.x = PI / 2; return q; }; bin(g, -5.9, 3.5, '#7d8aa5');
  const trash = spots[1].map((p, k) => [...Array(8)].map((_, i) => { const a = i * 2.4 + k, r = .22 + (i % 4) * .2, q = grp(g, p[0] + Math.cos(a) * r * 1.25, .05, p[2] + Math.sin(a) * r, a), t = i % 4; if (t === 0) { box(q, .17, .27, .12, [O, R, V][k], 0, .13, 0, .02); cyl(q, .012, .012, .14, W, .04, .32, 0, 8); } else if (t === 1) { const c = cyl(q, .07, .07, .22, metal([TQ, B, G][k]), 0, .07, 0, 18); c.rotation.z = PI / 2; } else if (t === 2) { const c = box(q, .3, .03, .2, [Y, PK, O][k], 0, .03, 0, .012); c.rotation.z = .16; box(q, .1, .035, .21, W, 0, .035, 0, .012).rotation.z = .16; } else rock(q, .12, W, 0, .09, 0); q.v = 1; return q; }));
  const bl = grp(g, -1.75, .22, .95); ball(bl, .22, W, 0, 0, 0); for (let i = 0; i < 6; i++) { const a = [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]][i]; ball(bl, .09, NV, a[0] * .15, a[1] * .15, a[2] * .15); } const pot = grp(g, .75, 0, 2.95); lathe(pot, [[0, 0], [.24, 0], [.34, .36], [.28, .36]], '#e07a4a', 0, 0, 0); const leaf = own('#3fae6a'); for (let i = 0; i < 5; i++) ball(pot, .15, leaf, Math.cos(i * 1.3) * .16, .48, Math.sin(i * 1.3) * .16, 1, 1.2, 1); const blo = [R, Y, PK].map((c, i) => ball(pot, .075, c, -.16 + i * .16, .66, .08));
  const rn = [kid('h', TQ, -1.1, .02, .55, -.7), kid('b', R, -2.6, .02, .5, .8)];
  const lp = [grp(g), grp(g), grp(g)]; bin(lp[0], -3.3, 1.75, G); bin(lp[0], -.95, 2.75, B); bin(lp[0], .95, 1.7, O); { const q = kid('g', V, -3.1, .02, 3.25, .4, { scarf: W, pose: 'up' }), c = grp(lp[1], -2.1, 1.05, 3.1); lp[1].add(q); cyl(lp[1], .04, .04, .8, W, -2.1, .4, 3.1, 10); const d = cyl(c, .36, .36, .08, W, 0, 0, 0); d.rotation.x = PI / 2; ring(c, .36, .05, G, 0, 0, .03); box(c, .04, .25, .02, NV, 0, .11, .06, .01); box(c, .16, .04, .02, NV, .07, 0, .06, .01); } { const q = grp(lp[2], -.2, 0, 3.3); cyl(q, .2, .26, .4, W, 0, .2, 0); star(q, .28, Y, 0, .74, 0, .1); }

  // ٣ ركن القراءة ---------------------------------------------------------
  const rz = grp(g, 0, 0, 0), sh = grp(rz, 3.15, .12, -3.4); box(sh, 1.5, 1.75, .1, WD, 0, .9, -.14, .03); for (const s of [-1, 1]) box(sh, .08, 1.8, .42, WD, s * .74, .9, .04, .02); for (let i = 0; i < 4; i++) box(sh, 1.5, .07, .42, WD, 0, .06 + i * .56, .04, .02);
  const grey = new T.Color('#8d8a86'), bks = [], bm = {}; for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const c = [R, B, Y, G, V, O, TQ, PK][(i * 3 + r * 5) % 8], m = bm[c] = bm[c] || own('#8d8a86', { roughness: .9 }), h = .34 + ((i * 7 + r) % 4) * .035, o = box(sh, .115, h, .28, m, -.6 + i * .15, .1 + r * .56 + h / 2, .06, .015); if (i % 5 === 4) o.rotation.z = -.2; m.c1 = new T.Color(c); if (!bks.includes(m)) bks.push(m); }
  const web = [0, 1, 2, 3].map(i => { const w = tube(sh, [[-.7, 1.72 - i * .11, .27], [-.55 + i * .03, 1.68 - i * .07, .28], [-.42 + i * .1, 1.76, .27]], .008, mat('#f2f2f2'), false, 10); w.castShadow = false; return w; });
  const chair = grp(rz, 4.15, .12, -2.45); chair.rotation.set(0, -.4, .28); box(chair, .5, .07, .5, '#9b8a78', 0, .42, 0, .02); box(chair, .5, .55, .06, '#9b8a78', 0, .74, -.23, .02); for (const [x, z, h] of [[-.2, -.2, .42], [.2, -.2, .42], [-.2, .2, .42], [.2, .2, .2]]) cyl(chair, .03, .03, h, '#7a6b5b', x, .42 - h / 2, z, 10);
  const cz = grp(rz, 4.3, .14, -2.4), rug = cyl(cz, .98, .98, .03, PK, 0, 0, 0, 40); void rug; ring(cz, .8, .03, W, 0, .02, 0).rotation.x = PI / 2; [[-.5, .1, Y], [.45, .2, TQ], [0, -.4, V]].forEach(([x, z, c]) => ball(cz, .32, c, x, .13, z, 1, .45, 1));
  const cl2 = grp(rz, 5.2, 1.78, -3.55), d2 = cyl(cl2, .34, .34, .07, W, 0, 0, 0); d2.rotation.x = PI / 2; ring(cl2, .34, .045, V, 0, 0, .03); const h2 = grp(cl2, 0, 0, .06); box(h2, .035, .24, .02, NV, 0, .1, 0, .01); const slice = face(cl2, .6, .6, canvas(128, 128, c => { c.fillStyle = 'rgba(47,191,113,.65)'; c.beginPath(); c.moveTo(64, 64); c.arc(64, 64, 60, -PI / 2, 0); c.fill(); }), 0, 0, .05);
  const rl = own('#6b7192', { emissive: '#ffd873', emissiveIntensity: 0 }); cyl(rz, .015, .015, .4, NV, 4.2, 2.4, -2.7, 8); const shd = cone(rz, .3, .25, rl, 4.2, 2.13, -2.7); void shd;
  const rp = [grp(rz), grp(rz), grp(rz)], rd = (p, k, c, x, z, ry, sk) => { const q = kid(k, c, x, .06, z, ry, { scarf: W, pose: 'hold', s: .82, skin: sk }), bo = grp(q, 0, .62, .42); for (const s of [-1, 1]) { const f = box(bo, .2, .26, .03, s > 0 ? R : R, s * .1, 0, 0, .01); f.rotation.y = -s * .4; } bo.rotation.x = -.5; p.add(q); return q; }; rd(rp[0], 'g', TQ, 3.85, -2.2, .35, 1); rd(rp[0], 'b', B, 4.8, -2.15, -.35, 0);
  for (let i = 0; i < 9; i++) { const c = extr(rp[1], poly([[-.13, 0], [.13, 0], [0, -.24]]), .02, [R, Y, G, B][i % 4], 2.4 + i * .4, 2.42 - Math.sin(i / 8 * PI) * .16, -1.75, .008); void c; } { const p = grp(rp[1], 4.2, 1.6, -3.55); box(p, 1.2, .36, .03, W, 0, 0, 0, .03); word(p, 'اقرأ وارتح', 1.1, .3, 0, 0, .025, { bg: V, size: .6 }); }
  { const q = rd(rp[2], 'l', O, 2.75, -2.2, .4, 2); q.pose = 'wave'; }

  // ٤ الزميل -------------------------------------------------------------
  const bn = grp(g, 5.15, 0, 1.75); box(bn, 1.5, .1, .5, WD, 0, .42, 0, .03); box(bn, 1.5, .3, .08, WD, 0, .82, -.24, .03); for (const s of [-1, 1]) { box(bn, .1, .42, .42, NV, s * .6, .21, 0, .02); box(bn, .08, .6, .08, NV, s * .6, .65, -.24, .02); }
  const pal = kid('h', '#7f93c9', 5.1, .24, 1.85, -.15, { skin: 1, pants: '#4b5a86' }), knees = grp(pal, 0, 0, 0); for (const s of [-1, 1]) { const k = pill(knees, .1, .2, '#4b5a86', s * .13, .27, .28); k.rotation.x = PI / 2; pill(knees, .085, .16, '#4b5a86', s * .13, .08, .42); }
  const gl = grp(g, 5.1, 2.12, 1.75), gm = mat('#8c97b8', { roughness: .95 }); for (const [r, x, y] of [[.24, 0, 0], [.19, .25, -.03], [.18, -.25, -.04]]) ball(gl, r, gm, x, y, 0); const gr = [0, 1, 2, 3].map(i => pill(gl, .018, .08, mat('#8fc4ff'), -.24 + i * .16, -.3, .05));
  const circ = [[1.75, 1.75, 'b', V, 1.0], [3.2, 1.55, 'h', G, -.9], [2.45, 3.15, 'b', O, 2.9]].map(([x, z, k, c, r]) => kid(k, c, x, .02, z, r)), fb = grp(g, 2.45, .2, 2.2); ball(fb, .2, Y, 0, 0, 0); ring(fb, .2, .02, R, 0, 0, 0);
  const fp = [grp(g), grp(g), grp(g)]; let board; { const q = board = grp(fp[0], 3.35, 1.95, 1.5); box(q, 1.7, .46, .05, W, 0, 0, 0, .1); word(q, 'ينقصنا لاعب!', 1.55, .38, 0, 0, .03, { bg: G, size: .58 }); } { const q = kid('b', TQ, 5.7, .02, 2.25, -.7, { skin: 0 }); fp[1].add(q); } { const q = kid('g', '#6a4c93', 6.2, .02, 2.6, -.8, { s: 1.24, scarf: '#ffe9f0', pose: 'think' }); fp[2].add(q); } const hrt = heart(g, .2, glow(R, .5), 5.1, 2.1, 1.75), PP = [[5.1, .24, 1.85, -.15], [3.6, .02, 2.75, -1.2]]; let join = 0, joinTo = 0;

  const props0 = [wp, lp, rp, fp];
  // ما يتحرّك أو يظهر ويختفي يبقى قطعةً مستقلّة، وما عداه يُدمج
  dr.forEach(stat); bd.forEach(o => { o.live = 1; }); hh.live = mh.live = 1; stat(ck); pole.live = 1; fl.live = 1; fuse(pole); cl.forEach(stat); [jet, ...drip, ...pud, ...spr].forEach(o => { o.live = 1; }); trash.flat().forEach(stat); [bl, fb, gl].forEach(q => { if (q === gl) gr.forEach(o => { o.live = 1; }); stat(q); });
  leaf.userData.own = 1; blo.forEach(o => { o.live = 1; }); web.forEach(o => { o.live = 1; }); stat(chair); stat(cz); h2.live = slice.live = 1; hrt.live = 1; hits.forEach(h => { h.live = 1; }); rings.flat().forEach(q => { q.live = 1; }); board.live = 1; fuse(board); props0.flat().forEach(q => { q.live = 1; fuse(q); }); knees.live = 1; fuse(knees); fuse(g);

  // الحالة ----------------------------------------------------------------
  const props = props0, lv = [...Array(4)].map(() => [1, 1, 1]), cur = [...Array(4)].map(() => [1, 1, 1]), on = [...Array(4)].map(() => [0, 0, 0]), sv = [0, 0, 0, 0]; let fixed = 0, zone = -1, run = null; const E = { light: 0, door: 0, flag: 0, clock: 0 };
  const LOOK = [{ x: -4.2, y: .95, z: -1, r: .5 }, { x: -1.9, y: .55, z: 2, r: .6 }, { x: 4.1, y: 1.25, z: -2.4, r: .47 }, { x: 3.9, y: .95, z: 2, r: .55 }];
  const base = () => .8 - fixed * .2, sky = k => { env.goal = Math.max(0, k); };
  props.flat().forEach(p => { p.visible = false; });

  tick((t, dt) => {
    rn.forEach(q => { q.visible = zone < 2 && zone !== 0; }); bl.visible = zone < 2 && zone !== 0; circ.forEach(q => { q.visible = zone !== 2; }); fb.visible = pal.visible = zone !== 2;
    const e = Math.min(1, dt * 2.6); for (let z = 0; z < 4; z++) for (let i = 0; i < 3; i++) { cur[z][i] += (lv[z][i] - cur[z][i]) * e; const p = props[z][i]; p.v = (p.v || 0) + (on[z][i] - (p.v || 0)) * Math.min(1, dt * 5); p.visible = p.v > .02; p.position.y = (1 - p.v) * 1.4; }
    cl.forEach((c, i) => { c.position.x += dt * .12; if (c.position.x > 8) c.position.x = -8; void i; });
    // ماء
    const [a, w, d] = cur[0]; jet.visible = a > .06; jet.scale.set(a, 1, a); jet.position.x = -5.2 + Math.sin(t * 30) * .004; pud[0].scale.set(.05 + a * 1.15, 1, .05 + a * .62); pud[1].scale.set(.05 + w * .95, 1, .05 + w * .6); pud[2].scale.set(.05 + d * .8, 1, .05 + d * .5); pud.forEach((p, i) => { p.visible = cur[0][i] > .05; });
    drip.forEach((o, i) => { const u = (t * 1.3 + i / 3) % 1; o.visible = d > .08; o.position.y = 1.08 - u * u * .34; o.scale.setScalar(.6 + d * .5); }); spr.forEach((o, i) => { const u = (t * 1.1 + i / 9) % 1, q = i * 2.3; o.visible = w > .1; o.position.set(Math.cos(q) * u * .6, .42 + Math.sin(u * PI) * .55 * w - u * .3, Math.sin(q) * u * .6); }); wk.pose = w > .5 ? 'hold' : 'idle'; rust.color.set('#d5deee').lerp(new T.Color('#9a5a34'), Math.min(1, d)); rust.metalness = .55 * (1 - Math.min(1, d));
    // ساحة
    trash.forEach((q, k) => q.forEach((o, i) => { const m = Math.max(0, Math.min(1, cur[1][k] * 8 - i)); o.v += (m - o.v) * Math.min(1, dt * 9); o.visible = o.v > .03; o.scale.setScalar(Math.max(.01, o.v)); o.position.y = .05 + (1 - o.v) * .5; })); const dry = Math.min(1, cur[1][2]); leaf.color.set('#3fae6a').lerp(new T.Color('#a99a5b'), dry * .8); blo.forEach(o => o.scale.setScalar(1.15 - dry * .85)); { const u = t * 1.2 % 2, q = u < 1 ? u : 2 - u; bl.position.set(-1.3 - q * 1.1, .22 + Math.sin(u % 1 * PI) * .35, 1.0); bl.rotation.z = t * 3; }
    // قراءة
    bks.forEach(m => m.color.copy(m.c1).lerp(grey, Math.min(1, cur[2][0]) * .92)); web.forEach(o => { o.visible = cur[2][0] > .35; }); pop(chair, cur[2][1] > .4 ? 1 : 0, dt); pop(cz, cur[2][1] < .4 ? 1 : 0, dt); rl.emissiveIntensity = Math.max(0, 1 - cur[2][1]) * 1.3; const tk = cur[2][2] < .4; slice.visible = tk; if (tk) h2.rotation.z -= dt * 1.2; else h2.rotation.z = 2.1 + Math.sin(t * 9) * .05;
    // زميل
    join += (joinTo - join) * Math.min(1, dt * 1.5); const J = io(Math.min(1, Math.max(0, join))); pal.position.set(...[0, 1, 2].map(i => PP[0][i] + (PP[1][i] - PP[0][i]) * J)); pal.rotation.y = PP[0][3] + (PP[1][3] - PP[0][3]) * J; knees.visible = J < .12; pal.pose = joinTo && join < .93 ? 'run' : J > .9 ? 'wave' : 'idle'; pal.head.rotation.x = .38 * Math.min(1, (cur[3][1] + cur[3][2]) / 2) * (1 - J);
    const gk = Math.min(1.15, cur[3][2]); gl.visible = gk > .06 && zone !== 2; if (zone === 2) fp.forEach(q => { q.visible = false; }); gl.scale.setScalar(Math.max(.01, gk)); gl.position.set(pal.position.x, 2.14 + Math.sin(t * 1.4) * .04, pal.position.z - .08); gr.forEach((o, i) => { o.position.y = -.28 - (t * .9 + i * .3) % 1 * .28; }); hrt.visible = J > .9 && gk < .3 && zone !== 2; board.visible = J < .9; hrt.position.set(pal.position.x, 2.05 + Math.sin(t * 3) * .06, pal.position.z); hrt.rotation.y = Math.sin(t * 2) * .5;
    { const u = t * .8 % 3, f = Math.floor(u), q = u - f, P = [[1.95, 1.95], [3.0, 1.8], [2.5, 2.85]], A = P[f], C = P[(f + 1) % 3]; fb.position.set(A[0] + (C[0] - A[0]) * q, .2 + Math.sin(q * PI) * .5, A[1] + (C[1] - A[1]) * q); fb.rotation.x = t * 4; }
    // أجزاء المدرسة
    const go = (k, v, s) => { E[k] += (v - E[k]) * Math.min(1, dt * s); }; go('light', fixed > 0 ? 1 : 0, 2.5); go('door', fixed > 1 ? 1 : 0, 2); go('flag', fixed > 2 ? 1 : 0, .9); go('clock', fixed > 3 ? 1 : 0, 2);
    const fk = fixed === 0 ? (Math.sin(t * 2.3) > .965 ? .5 : 0) : E.light * (E.light < .8 && Math.sin(t * 40) > 0 ? .3 : 1); win.emissiveIntensity = fk * .85; win.color.set('#3d4a78').lerp(new T.Color('#ffe7a6'), E.light); lampM.emissiveIntensity = fk * 1.5; lampM.color.set('#7a83a8').lerp(new T.Color('#fff0bd'), E.light); inn.emissiveIntensity = E.door * .9; inn.color.set('#1d2350').lerp(new T.Color('#ffe0a0'), E.door);
    dr.forEach(h => { h.rotation.y = h.s * E.door * 1.75; }); bd.forEach((o, i) => { const u = E.door; o.visible = u < .75; o.position.y = .7 + i * .42 - u * u * 1.6; o.position.z = 1.3 + u * .9; o.rotation.x = u * 2; });
    fl.visible = E.flag > .02; lift = 1.3 + E.flag * 2.6; fl.position.y = lift; { const p = fg.attributes.position, s = .6 + E.flag * .4; for (let i = 0; i < p.count; i++) { const x = fx[i * 3]; p.setZ(i, Math.sin(x * 4.2 - t * 5) * .1 * x * s); p.setY(i, fx[i * 3 + 1] - (1 - s) * x * .75); } p.needsUpdate = true; if (S.busy()) fg.computeVertexNormals(); }
    ck.rotation.z = (1 - E.clock) * -.28; if (fixed > 3) { mh.rotation.z -= dt * 1.6; hh.rotation.z -= dt * .13; }
    if (hint) rings[hint[0]].forEach((r, i) => { r.visible = hint[1].includes(i); r.scale.setScalar(1 + Math.sin(t * 5) * .16); r.quaternion.copy(S.camq || r.quaternion); }); else rings.flat().forEach(r => { r.visible = false; });
  });

  const DAY = 1.9;
  return {
    reset() { fixed = 0; run = null; hint = null; join = joinTo = 0; for (let z = 0; z < 4; z++) { sv[z] = 0; for (let i = 0; i < 3; i++) { lv[z][i] = cur[z][i] = 1; on[z][i] = 0; } } Object.keys(E).forEach(k => { E[k] = 0; }); },
    map() { zone = -1; hint = null; S.look = null; sky(base()); },
    zone(z, panel) { zone = z; hint = null; arm(z); S.look = panel && z ? { ...LOOK[z], r: LOOK[z].r * [1, 1.28, 1.12, 1.2][z] } : LOOK[z]; sky(base() * .5); if (!sv[z]) { lv[z] = [1, 1, 1]; on[z] = [0, 0, 0]; if (z === 3) joinTo = 0; } },
    wide(z) { if (z && innerWidth > innerHeight) S.look = { ...LOOK[z], r: LOOK[z].r * [1, 1.28, 1.12, 1.2][z] }; },
    hint(z, list) { hint = list && list.length ? [z, list] : null; },
    clue: (z, i) => { const p = spots[z][i]; return [p[0], p[1] + (z === 1 ? .55 : z === 3 ? [.5, -.62, .4][i] : z === 0 && !i && innerWidth < innerHeight ? 1.15 : .5), p[2]]; },
    spot: z => (innerWidth < innerHeight ? [[-3.6, 2.4, -1.3], [-2.6, -.2, 3], [3.6, 2.6, -1.6], [3.6, -.2, 3]] : [[-4.2, 1.7, -1.3], [-1.9, 1.2, 2.3], [4.1, 2.2, -1.6], [4.6, 2.2, 1.9]])[z],
    // plan: لكل سببٍ «fix» يُعالَج، أو «once» يهدأ يوماً ثم يعود، أو «no»
    week(z, plan, show, cb) { hint = null; on[z] = show.slice(); run = {}; const my = run; const step = d => { if (run !== my) return; if (d === 5) { run = null; sky(base() * .55); return cb('done'); } cb('day', d); sky(0); lv[z] = plan.map((p, i) => p === 'fix' ? [.45, .15, 0, 0, 0][d] : p === 'once' ? [0, .35, .75, 1, 1.1][d] : [.75, .55 + i * .05, .8, 1, 1.15][d]); if (z === 3) joinTo = plan[0] === 'fix' && d > 1 ? 1 : 0; S.wait(DAY * .6, () => { if (run !== my) return; sky(.62); S.wait(DAY * .4, () => step(d + 1)); }); }; step(0); },
    saved(z) { sv[z] = 1; lv[z] = [0, 0, 0]; if (z === 3) joinTo = 1; },
    repair() { fixed = Math.min(4, fixed + 1); S.look = [null, { x: 0, y: 1.9, z: -1.6, r: .72 }, { x: 0, y: .35, z: -1.4, r: .55 }, { x: -1.6, y: 2.5, z: -.8, r: .6 }, { x: 0, y: 2.5, z: -1.5, r: .62 }][fixed]; sky(base()); return fixed; },
    get fixed() { return fixed; }, leave() { run = null; hint = null; } };
}
