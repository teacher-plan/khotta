// عدسة مكبّرة حقيقية: تعيد رسم ما تحتها مكبّراً، وتُظهر آثاراً لا تُرى بالعين (الطبقة ١)
import { T, PI } from './parts.js';
export function lens(R, sc, cam, at) {
  const rt = new T.WebGLRenderTarget(420, 420, { type: T.HalfFloatType, samples: 2 }), o = new T.Scene(), oc = new T.OrthographicCamera(0, 1, 0, -1, -10, 10), g = new T.Group(); o.add(g);
  const M = (c, x = {}) => new T.MeshBasicMaterial({ color: c, toneMapped: false, depthTest: false, ...x });
  const add = (geo, m, n) => { const q = new T.Mesh(geo, m); q.renderOrder = n; g.add(q); return q; };
  const sh = add(new T.CircleGeometry(1.2, 48), M('#0a0e32', { transparent: true, opacity: .22 }), 0); sh.position.set(.05, -.1, 0);
  const hd = add(new T.PlaneGeometry(.26, 1.05), M('#7c3f22'), 1); hd.position.set(1.1, -1.1, 0); hd.rotation.z = PI / 4; const hc = add(new T.PlaneGeometry(.3, .2), M('#ffcf4a'), 2); hc.position.set(.86, -.86, 0); hc.rotation.z = PI / 4;
  add(new T.CircleGeometry(1, 64), new T.MeshBasicMaterial({ map: rt.texture, depthTest: false }), 3);
  add(new T.CircleGeometry(.98, 48, PI * .62, PI * .3), M('#ffffff', { transparent: true, opacity: .1 }), 4);
  const rim = add(new T.RingGeometry(.96, 1.13, 64), M('#ffcf4a'), 5); add(new T.RingGeometry(1.11, 1.15, 64), M('#b97a12'), 6);
  let arc = null; const arcM = M('#2fbf71');
  const me = { on: false, x: 0, y: 0, tx: 0, ty: 0, r: 110, zoom: 2.1, list: [], held: 0, cur: null, find: null, frozen: false,
    set(c, W, H) { me.on = !!c; if (!c) return; Object.assign(me, { list: c.list || [], find: c.find, held: 0, cur: null, frozen: false }); me.r = Math.max(78, Math.min(W, H) * .15); if (!me.x) { me.tx = me.x = W * .5; me.ty = me.y = H * .45; } },
    to(x, y) { me.tx = x; me.ty = y; },
    // قرب العدسة من أقرب أثرٍ لم يُكشف: ٠ بعيد، ١ فوقه
    get heat() { let b = 0; for (const q of me.list) { const [x, y] = at(...q.at()); b = Math.max(b, 1 - Math.hypot(x - me.x, y - me.y) / (me.r * 4)); } return b; },
    draw(dt, W, H, ox, oy) {
      const k = Math.min(1, dt * 14); me.x += (me.tx - me.x) * k; me.y += (me.ty - me.y) * k; const r = me.r, w = r / me.zoom;
      let near = null; for (const q of me.list) { const [x, y] = at(...q.at()); if (Math.hypot(x - me.x, y - me.y) < r * .5) near = q; }
      if (near !== me.cur) { me.cur = near; me.held = 0; } if (near && !me.frozen) me.held += dt;
      cam.setViewOffset(W, H, ox + me.x - w, oy + me.y - w, w * 2, w * 2); cam.layers.enable(1); const au = R.shadowMap.autoUpdate, ac = R.autoClear; R.shadowMap.autoUpdate = false; R.setRenderTarget(rt); R.render(sc, cam); R.setRenderTarget(null); cam.layers.disable(1); cam.setViewOffset(W, H, ox, oy, W, H); cam.updateMatrixWorld();
      oc.right = W; oc.bottom = -H; oc.updateProjectionMatrix(); g.position.set(me.x, -me.y, 0); g.scale.setScalar(r);
      const h = me.heat; rim.material.color.set('#ffcf4a').lerp(new T.Color('#ff5a3c'), Math.max(0, h - .35) * 1.3);
      const p = Math.min(1, me.held / .9); if (arc) { g.remove(arc); arc.geometry.dispose(); arc = null; } if (p > .02) { arc = add(new T.RingGeometry(.96, 1.15, 48, 1, PI / 2, -p * PI * 2), arcM, 7); arc.material.side = T.DoubleSide; }
      R.autoClear = false; R.render(o, oc); R.autoClear = ac; R.shadowMap.autoUpdate = au;
      if (p >= 1 && me.find && !me.frozen) { me.frozen = true; const f = me.find; f(near.id); }
    } };
  return me;
}
