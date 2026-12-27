// الصورة تتكلّم: ندخل الإطار فتصير الصورة عالماً، يلمس الصف دليله فيُغرس دبّوسٌ مضيء، ثم نشاهد نهايةً ممكنة
import { T, PI, mat, glow, metal, glassy, box, cyl, ball, cone, ring, pill, tube, lathe, star, heart, gear, tick as tk, cross, quest, flag, tree, pine, palm, cloud, rock, extr, poly, canvas, face, grp, rnd, capHat, hardHat } from './parts.js';
import { fuse, light } from './play-school.js';
import { lib, live, TC, INK } from './play-lib.js';
import { PICS } from './pics.js';
export function gallery({ g, kid: kid0, tick, env, S }) {
  const L = lib({ g, S, tick }); g.slab = 1; S.game = { k: 1, e: 0, a: -7 }; env.c.set('#101a30'); const IDS = ['p1', 'p2', 'p3', 'p4']; let G = null, R = null, n = 0; const fr = live(grp(g, 0, 0, 3.2));
  for (const [w, h, x, y] of [[10.6, .5, 0, 5.15], [10.6, .5, 0, -.1], [.5, 5.3, -5.05, 2.52], [.5, 5.3, 5.05, 2.52]]) { box(fr, w, h, .4, metal('#d9a93c'), x, y, 0, .12); box(fr, w - .22, h - .22, .46, metal('#ffd76a'), x, y, 0, .08); } fuse(fr);
  const pin = [...Array(12)].map((_, i) => { const q = live(grp(g)); cone(q, .1, .42, glow('#ffc93c', .5), 0, .2, 0, 16).rotation.x = PI; ball(q, .24, glow('#ffc93c', .75), 0, .55, 0); fuse(q); L.tag(q, .5, .4, 0, .55, .26, { bg: null, fg: INK, size: .95 }).set('٠١٢٣٤٥٦٧٨٩'.split('')[i + 1] || ['١٠', '١١', '١٢'][i - 9]); q.visible = false; return q; }), hs = [...Array(8)].map(() => { const h = live(heart(g, .17, glow('#ff5a7a', .5), 0, 0, 0)); h.visible = false; return h; });
  let love = false; tick(t => { pin.forEach((q, i) => { if (q.visible) q.position.y = q.y + Math.abs(Math.sin(t * 2.4 + i)) * .07; }); hs.forEach((h, i) => { h.visible = love; if (love) { const u = (t * .28 + i / 8) % 1; h.position.set(-3.5 + (i * 37 % 70) / 10 + Math.sin(t + i) * .2, .8 + u * 3.6, 1.8); h.scale.setScalar(Math.sin(u * PI) * 1.2 + .01); } }); });
  return {
    show(i, done) { L.reset(); love = false; n = 0; env.goal = 0; pin.forEach(q => { q.visible = false; }); if (G) { G.visible = false; g.remove(G);  } G = grp(g); G.pick = 'z'; const ks = []; rnd.seed(77); R = PICS[IDS[i]]({ g: G, kid: (...a) => { const k = kid0(...a); k.live = 1; G.add(k); ks.push(k); return k; } }); S.look = { x: 0, y: R.cam.y, z: 0, r: 1.42 }; fr.visible = true; done && L.wait(.6, done); },
    // الدخول: تقترب الكاميرا حتى يخرج الإطار من المشهد
    enter() { L.look({ y: R.cam.y - .3, r: .9 }); L.wait(.9, () => { fr.visible = false; }); }, all(z = 1) { L.look({ y: R.cam.y - .3, r: .9 * z }); }, frame() { fr.visible = true; L.look({ y: R.cam.y, r: 1.36 }); },
    near(p) { L.look({ x: p[0] * .8, y: Math.max(.9, p[1] * .85), z: p[2] * .4, r: .5 }); },
    pin(p) { if (n >= pin.length) return n; const q = pin[n++]; q.position.set(p[0], p[1], p[2] + .12); q.y = p[1] + .02; L.pop(q, 1, .4); return n; }, get pins() { return n; }, clear() { pin.forEach(q => { q.visible = false; }); n = 0; },
    end() { R.end(L); L.wait(1.8, () => { love = true; }); }, leave() { L.clear(); } };
}
