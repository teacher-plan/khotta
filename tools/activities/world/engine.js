// محرّك العوالم: مشهدٌ واحد حيّ خلف النشاط، يتفاعل مع نجاح الصف، ويخفّف نفسه على الأجهزة الضعيفة
import { T, PI, burst, kid, rnd } from './parts.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SCENES } from './scenes.js';
const LOOK = window.KLOOK;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, lerp = (a, b, k) => a + (b - a) * k;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TEST = /[?&]world=1/.test(location.search); // للاختبار بلا بطاقة رسوميات
const SHOT = window.__SHOT; // تصوير الملصقات

export function mount(host, key) {
  const L = LOOK[key], canvas = document.createElement('canvas'); host.appendChild(canvas);
  const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!SHOT, failIfMajorPerformanceCaveat: !SHOT && !/[?&]world=1/.test(location.search) });
  R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.06; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const sc = new T.Scene(), bg = new T.Color(L.bg); sc.background = bg; sc.fog = new T.Fog(bg, 21, 40);
  const pm = new T.PMREMGenerator(R); sc.environment = pm.fromScene(new RoomEnvironment(), .04).texture; sc.environmentIntensity = .42; pm.dispose();
  sc.add(new T.HemisphereLight('#ffffff', bg.clone().lerp(new T.Color('#fff'), .35), 1.15));
  const sun = new T.DirectionalLight('#fff2dc', 2.7); sun.position.set(-5.5, 9, 6.5); sun.castShadow = true; sun.shadow.mapSize.setScalar(SHOT ? 2048 : 1024); sun.shadow.radius = 5; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -7, near: 1, far: 26 }); sc.add(sun);
  const rim = new T.DirectionalLight(L.rim || '#ffffff', .9); rim.position.set(6, 5, -7); sc.add(rim);
  const floor = new T.Mesh(new T.CircleGeometry(60, 48), new T.MeshStandardMaterial({ color: bg.clone().multiplyScalar(.9), roughness: 1, envMapIntensity: .3 })); floor.rotation.x = -PI / 2; floor.receiveShadow = true; sc.add(floor);
  const root = new T.Group(); sc.add(root); root.updateMatrixWorld(); const kids = [], ticks = [];
  rnd.seed(11 + key.charCodeAt(0) * 40 + (+key.slice(1)));
  const ctx = { g: root, sc, sun, floor, L, kid: (...a) => { const k = kid(root, ...a); kids.push(k); return k; }, tick: f => ticks.push(f) };
  const S = SCENES[key](ctx) || {}; if (root.slab) floor.position.y = -.34;
  const conf = burst(sc), cam = new T.PerspectiveCamera(27, 1, .5, 90), C = { a: 24, e: 20, r: 15, y: 1.1, x: 0, ...(S.cam || {}) };
  let adj = {}, mode = 'home', W = 1, H = 1, px = 0, py = 0, sx = 0, sy = 0, dead = false, t = 0, last = 0, slow = 0, q = 1, frames = 0, acc = 0;
  const VIEW = { home: () => ({ r: 1, e: 0, a: 0, ox: W > H * 1.05 ? -.225 : 0, oy: W > H * 1.05 ? .0 : .235, k: W > H * 1.05 ? 1.04 : 1.3, dpr: 1.5 }), play: () => ({ r: .9, e: -4, a: -14, ox: 0, oy: -.04, k: .92, dpr: .6 }), end: () => ({ r: .98, e: 4, a: 10, ox: W > H * 1.05 ? -.25 : 0, oy: W > H * 1.05 ? 0 : .27, k: W > H * 1.05 ? 1.05 : 1.45, dpr: 1.25 }),
    game: () => ({ r: 1, e: S.game?.e || 0, a: S.game?.a || 0, ox: W > H ? adj.ox ?? S.game?.ox ?? 0 : 0, oy: W > H ? adj.oy ?? S.game?.oy ?? 0 : adj.py ?? S.game?.py ?? .1, k: (adj.k || S.game?.k || 1) * (W > H ? 1 : 1.5), dpr: 1.35 }), shot: () => ({ r: 1, e: 0, a: 0, ox: 0, oy: 0, k: SHOT?.k || 1, dpr: 1 }) };
  let from, to, k = 1, cur;
  function size() { const b = host.getBoundingClientRect(); W = Math.max(2, b.width); H = Math.max(2, b.height); to = VIEW[mode](); if (k >= 1) cur = { ...to }; const d = Math.min(devicePixelRatio || 1, to.dpr) * (to.dpr < 1 ? 1 : 1) * q; R.setPixelRatio(to.dpr < 1 ? to.dpr * q : d); R.setSize(W, H, false); }
  function frame(dt) {
    t += dt; if (k < 1) { k = Math.min(1, k + dt / 1.25); const e = ease(k); for (const n of ['r', 'e', 'a', 'ox', 'oy', 'k']) cur[n] = lerp(from[n], to[n], e); }
    sx += (px - sx) * Math.min(1, dt * 3); sy += (py - sy) * Math.min(1, dt * 3);
    kids.forEach(o => o.tick(t, dt)); ticks.forEach(f => f(t, dt)); S.tick?.(t, dt); conf.tick(dt);
    const sway = mode === 'game' ? 1.5 : 5, a = (C.a + cur.a + Math.sin(t * .22) * sway + sx * 7) * PI / 180, e = Math.max(4, C.e + cur.e - sy * 4) * PI / 180;
    const asp = W / H, fit = asp < 1.45 ? Math.pow(1.45 / Math.max(asp, .42), .72) : 1, r = C.r * cur.r * cur.k * (mode === 'shot' ? 1 : fit) + (C.pull?.() || 0);
    cam.aspect = asp; cam.position.set(C.x + Math.sin(a) * Math.cos(e) * r, C.y + Math.sin(e) * r, Math.cos(a) * Math.cos(e) * r); cam.lookAt(C.x, C.y, 0);
    cam.setViewOffset(W, H, -cur.ox * W, cur.oy * H, W, H); sc.fog.near = r + 6; sc.fog.far = r + 24; R.render(sc, cam);
  }
  function loop(now) {
    if (dead) return; requestAnimationFrame(loop); if (document.hidden) { last = now; return; }
    const gap = now - last; if (mode === 'play' && gap < 40) return; if (gap < 14) return; last = now;
    const s0 = performance.now(); frame(Math.min(TEST ? .3 : .05, gap / 1000)); const cost = gap;
    if (++frames > 20) { acc = acc * .92 + cost * .08; if (!TEST && acc > 60 && k >= 1) { slow++; if (slow > 40) { slow = 0; acc = 20; q *= .72; size(); if (q < .3) { q = .3; R.shadowMap.autoUpdate = false; } } } else slow = 0; }
    if (still && frames > 3 && k >= 1 && !S.busy?.()) { dead = true; }
  }
  const ro = new ResizeObserver(size); ro.observe(host); size();
  const move = e => { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; }; addEventListener('pointermove', move, { passive: true });
  const ray = new T.Raycaster(), hit = e => { const b = canvas.getBoundingClientRect(), m = new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, -((e.clientY - b.top) / b.height * 2 - 1)); ray.setFromCamera(m, cam); for (const h of ray.intersectObjects(root.children, true)) { let o = h.object; while (o) { if (o.pick) return o.pick; o = o.parent; } } return null; };
  canvas.addEventListener('click', e => { if (mode === 'game' && api.onPick) { const p = hit(e); if (p) api.onPick(p); } });
  canvas.addEventListener('pointermove', e => { if (mode === 'game' && api.onPick) canvas.style.cursor = hit(e) ? 'pointer' : ''; });
  const api = { key, scene: S, cam, canvas, kids,
    mode(m) { if (m === mode) return; if (m !== 'game') adj = {}; from = { ...cur }; mode = m; k = still ? .999 : 0; size(); if (still && dead) { dead = false; frames = 0; requestAnimationFrame(loop); } },
    get now() { return mode; },
    // إزاحة المشهد حين يُفتح لوحٌ فوقه
    adjust(o) { adj = o || {}; if (mode === 'game') { from = { ...cur }; k = still ? .999 : 0; size(); } },
    hit(n) { if (n === 'win') { conf.fire(true); kids.forEach((o, i) => setTimeout(() => o.jump = 1.4, i * 90)); } else if (n === 'ok' || n === 'star') { conf.fire(false); kids.forEach((o, i) => setTimeout(() => o.jump = .5, i * 70)); } S.react?.(n); },
    // موضع نقطةٍ ثلاثية على الشاشة، لوضع لافتات HTML فوقها
    at(x, y, z) { const v = new T.Vector3(x, y, z).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; },
    shot(sec = 2) { mode = 'shot'; to = VIEW.shot(); cur = { ...to }; k = 1; size(); for (let i = 0; i < sec * 20; i++) { t += .05; kids.forEach(o => o.tick(t, .05)); ticks.forEach(f => f(t, .05)); S.tick?.(t, .05); } t = 0; frame(0); return canvas; },
    destroy() { dead = true; ro.disconnect(); removeEventListener('pointermove', move); R.dispose(); canvas.remove(); } };
  if (!SHOT) requestAnimationFrame(n => { last = n; loop(n + 20); });
  return api;
}
window.World = { mount };
