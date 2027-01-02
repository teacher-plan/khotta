// مختبر الضوء ثلاثي الأبعاد. البناء: npm i three esbuild ثم npx esbuild src/main.js --bundle --minify --format=iife --target=es2020 --legal-comments=eof --outfile=light3d.js
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { shoot, dir, D, HALF, R } from './optics.js';
import { make, materials, M, H, rnd } from './models.js';
import { room } from './room.js';
import { TH } from './theme.js';

const $ = i => document.getElementById(i), ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const small = Math.min(innerWidth, innerHeight) < 600, Q = small ? 512 : 1024;
const NAME = { torch: 'المصباح', mirror: 'مرآة', dhow: 'السفينة', dallah: 'الدلّة', lantern: 'الفانوس', eye: 'العين', wall: 'كتب' };
const GOALS = [
  { n: 'أضئ السفينة', d: 'الكتب تحجب الضوء عنها. حرّك المرآة وأدرها حتى ينعكس الضوء إليها.', set: [['torch', -5.7, 2.2, -38], ['wall', -.6, 2.2, 90, 1], ['mirror', .4, -3.4, 0], ['dhow', 5.6, 2.4, 200, 1]], goal: 'dhow' },
  { n: 'أضئ الدلّة من خلف الحاجز', d: 'وجّه المصباح إلى المرآة الأولى، ثم انقل الضوء إلى الثانية ومنها إلى الدلّة.', set: [['torch', -5.7, 3, -40], ['wall', 2.2, 1.6, 90, 1], ['wall', 2.2, 4, 90, 1], ['mirror', -2.4, -1, 20], ['mirror', 2.6, -3.4, 0], ['dallah', 6, 3.2, 180, 1]], goal: 'dallah' },
  { n: 'أضئ الفانوس بثلاث مرايا', d: 'خطّط لمسار الضوء قبل أن تحرّك المرايا.', set: [['torch', -5.7, -3, 20], ['wall', 1.4, -3, 90, 1], ['wall', -3.4, 1.2, 0, 1], ['wall', 3.6, .6, 0, 1], ['mirror', -.4, -.6, 200], ['mirror', .4, 3.8, 180], ['mirror', 6.6, 0, 90], ['lantern', 5.4, -3.4, 0, 1]], goal: 'lantern' }];
const FREE = [['torch', -6, 2.7, -40], ['mirror', .3, -2.6, 0], ['dhow', 5.2, 2.6, 200]];

const renderer = new T.WebGLRenderer({ canvas: $('gl'), antialias: false, powerPreference: 'high-performance' });
renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
const scene = new T.Scene(); scene.background = new T.Color(TH.bg); scene.fog = new T.Fog(TH.bg, 60, 170);
const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
materials(); M.walnut2 = new T.MeshStandardMaterial({ color: TH.trim, roughness: .6 }); const cull = room(scene, false);
const cam = new T.PerspectiveCamera(38, 1, .05, 120), ctl = new OrbitControls(cam, $('gl')); Object.assign(ctl, { enableDamping: true, dampingFactor: .08, enablePan: false, minPolarAngle: .25, maxPolarAngle: 1.38, minDistance: 7 });
const hemi = new T.HemisphereLight(0xffffff, 0xb9b2a4, .5), moon = new T.DirectionalLight(0xfff6e6, 1.1), lamp = new T.SpotLight(0xffd9a0, 0, 0, .85, .9, 0); scene.add(hemi, moon, moon.target, lamp, lamp.target);
moon.position.set(-8, 13, 1.5); moon.castShadow = true; moon.shadow.mapSize.setScalar(small ? 1024 : 2048); Object.assign(moon.shadow.camera, { left: -11, right: 11, top: 9, bottom: -9, near: 1, far: 34 }); moon.shadow.bias = -.0006; moon.shadow.normalBias = .02; moon.shadow.radius = 4; lamp.position.set(2, 15, 6);
// بقعة الضوء الفعلية لكل مقطع: تبدأ من نقطة الانعكاس نفسها (لا من خلف المرآة، فلا تضيء ظهرها) واتساعها بقدر ما قطعه الشعاع
const SP = Array.from({ length: 4 }, () => { const l = new T.SpotLight(0xffd596, 0, 0, .062, .75, 0); l.castShadow = true; l.shadow.mapSize.setScalar(512); l.shadow.bias = -.0015; l.shadow.camera.far = 60; scene.add(l, l.target); return l; });
const spill = new T.PointLight(0xffc880, 0, 7, 1.6); scene.add(spill);

/* ── الشعاع والغبار ── */
const NB = 9, beams = [], tU = { value: 0 };
const bg = new T.CylinderGeometry(1, 1, 1, 24, 1, true); bg.rotateZ(-Math.PI / 2); bg.translate(.5, 0, 0);
for (let i = 0; i < NB; i++) { const mk = (r, o) => { const m = new T.Mesh(bg, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.FrontSide, uniforms: { o: { value: o }, L: { value: 1 }, t: tU }, vertexShader: 'varying vec3 n,v;varying float x;uniform float L;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*vec3(0.,normal.y,normal.z));v=normalize(-p.xyz);x=position.x*L;gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec3 n,v;varying float x;uniform float o,t;void main(){float f=pow(clamp(abs(dot(normalize(n),v)),0.,1.),2.4);float s=.86+.14*sin(x*3.1-t*1.3)*sin(x*1.7+t*.7);gl_FragColor=vec4(vec3(1.,.66,.26)*f*o*s,1.);}' })); m.scale.set(1, r, r); m.visible = false; m.userData.r = r; m.frustumCulled = false; scene.add(m); return m; }; beams.push([mk(.045, 1.5), mk(.17, .2)]); }
const segU = { value: Array.from({ length: NB }, () => new T.Vector4(99, 99, 99, 99)) }, ND = small ? 900 : 2200, dp = new Float32Array(ND * 3), dr = new Float32Array(ND); for (let i = 0; i < ND; i++) { dp.set([(rnd() - .5) * 19, H + (rnd() - .5) * 1.5, (rnd() - .5) * 11], i * 3); dr[i] = rnd(); }
const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(dp, 3)); dg.setAttribute('r', new T.BufferAttribute(dr, 1));
const dust = new T.Points(dg, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: tU, S: segU, px: { value: 1 } }, vertexShader: `attribute float r;uniform float t,px;uniform vec4 S[${NB}];varying float b;void main(){vec3 p=position;p.x+=sin(t*.13+r*40.)*.5;p.y+=sin(t*.21+r*70.)*.22;p.z+=cos(t*.11+r*55.)*.5;float d=9.;for(int i=0;i<${NB};i++){vec2 a=S[i].xy,e=S[i].zw-a;float h=clamp(dot(p.xz-a,e)/max(dot(e,e),.001),0.,1.);d=min(d,length(vec3(p.xz-a-e*h,p.y-${H.toFixed(2)}).xyz));}b=smoothstep(.34,.0,d)*(.4+.6*sin(t*1.5+r*90.)*sin(t*1.5+r*90.))+.018;vec4 q=modelViewMatrix*vec4(p,1.);gl_PointSize=px*(.5+r)*46./-q.z;gl_Position=projectionMatrix*q;}`, fragmentShader: 'varying float b;void main(){float a=smoothstep(.5,.0,length(gl_PointCoord-.5));gl_FragColor=vec4(vec3(1.,.86,.6)*a*b*1.5,1.);}' })); dust.frustumCulled = false; scene.add(dust);
const glowT = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, '#fff'); q.addColorStop(.18, 'rgba(255,220,150,.75)'); q.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
const glows = Array.from({ length: NB + 1 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: glowT, color: 0xffcf86, blending: T.AdditiveBlending, depthWrite: false, transparent: true })); s.visible = false; scene.add(s); return s; });
/* ── زوايا الانعكاس على سطح الطاولة ── */
const arcs = Array.from({ length: 8 }, (_, i) => { const m = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: i % 2 ? 0x6fe3c4 : 0xffc864, transparent: true, opacity: .5, depthWrite: false, side: T.DoubleSide })); m.position.y = .015; m.visible = false; m.renderOrder = 2; scene.add(m); const e = document.createElement('div'); e.className = 'ang ' + (i % 2 ? 'b' : 'a'); $('tags').append(e); m.userData.e = e; return m; });
/* ── مقبض التدوير ── */
const ring = new T.Group(); { const m = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55, depthWrite: false }); const r = new T.Mesh(new T.RingGeometry(1.86, 1.92, 96), m); r.rotation.x = -Math.PI / 2; ring.add(r); for (let i = 0; i < 72; i++) { const t = new T.Mesh(new T.PlaneGeometry(i % 6 ? .07 : .16, .018), m); t.rotation.x = -Math.PI / 2; const a = i * 5 * D; t.position.set(Math.cos(a) * (i % 6 ? 1.81 : 1.76), 0, Math.sin(a) * (i % 6 ? 1.81 : 1.76)); t.rotation.z = -a; ring.add(t); }
  const k = new T.Mesh(new T.SphereGeometry(.2, 32, 20), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: .5, roughness: .3 })); k.position.set(1.89, .2, 0); ring.add(k); const h = new T.Mesh(new T.SphereGeometry(.55), new T.MeshBasicMaterial({ visible: false })); h.position.copy(k.position); h.userData.knob = true; ring.add(h); ring.userData.hit = h; ring.position.y = .03; ring.visible = false; scene.add(ring); }

/* ── الحالة ── */
let items = [], sel = null, on = true, light = false, mode = -1, won = false, lookOut = null, res = { pts: [], hits: [] }, notes = [], burst = 0;
const comp = new EffectComposer(renderer, new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: small ? 2 : 4 })); comp.addPass(new RenderPass(scene, cam)); const bloom = new UnrealBloomPass(new T.Vector2(4, 4), .42, .6, .95); comp.addPass(bloom); comp.addPass(new OutputPass());
function add(t, x, z, a = 0, pin = 0) { const i = { t, x, z, a, pin }; i.g = make(i, Q); i.g.traverse(o => o.userData.item = i); scene.add(i.g); items.push(i); return i; }
function drop(i) { scene.remove(i.g); i.g.traverse(o => { o.geometry?.dispose(); if (o.dispose && o.isMesh) o.dispose(); }); items = items.filter(q => q !== i); if (sel === i) sel = null; }
const V = (p, y = H) => new T.Vector3(p[0], y, p[1]);
function update() {
  items.forEach(i => { i.g.position.set(i.x, 0, i.z); i.g.rotation.y = -i.a * D; if (i.g.userData.lens) i.g.userData.lens.material.color.setHex(on ? 0xfff0cc : 0x3a4446); });
  const tc = items.find(i => i.t === 'torch'); res = tc && on ? shoot([tc.x, tc.z], dir(tc.a), items.filter(i => i !== tc)) : { pts: [], hits: [], end: null };
  const P = res.pts, n = P.length - 1;
  beams.forEach((b, i) => { const v = i < n; b.forEach(m => { m.visible = v; if (!v) return; const L = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); m.position.copy(V(P[i])); m.scale.x = L; m.material.uniforms.L.value = L; m.rotation.y = -Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]); }); segU.value[i].set(...(v ? [...P[i], ...P[i + 1]] : [99, 99, 99, 99])); });
  let travelled = 0; SP.forEach((l, i) => { const v = i < n; l.intensity = v ? 9 * Math.pow(.9, i) : 0; if (!v) return; const d = [P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]], L = Math.hypot(...d); d[0] /= L; d[1] /= L; l.position.copy(V([P[i][0] + d[0] * .09, P[i][1] + d[1] * .09])); l.target.position.copy(V(P[i + 1])); l.angle = Math.min(.32, Math.atan((travelled + L) * .062 / L)); l.shadow.camera.near = .04; travelled += L; });
  glows.forEach((g, i) => { const v = i > 0 && i <= n && (i < n || res.end) || i === 0 && n > 0; g.visible = v; if (!v) return; g.position.copy(V(P[i])); g.scale.setScalar(i === 0 ? .85 : i === n ? 1.0 : .6); });
  if (n > 0 && res.end) { const e = P[n], q = P[n - 1], L = Math.hypot(e[0] - q[0], e[1] - q[1]); spill.position.copy(V([e[0] - (e[0] - q[0]) / L * .7, e[1] - (e[1] - q[1]) / L * .7], H + .4)); spill.intensity = 4; } else spill.intensity = 0;
  items.forEach(i => { const w = i.g.userData.glow; if (w) { const lit = res.end === i; w.emissive.setHex(lit ? 0xffa53a : 0x0a3a34); w.emissiveIntensity = lit ? 2.6 : 1; } });
  arcs.forEach((m, i) => { const h = res.hits[i >> 1]; m.visible = !!h; m.userData.e.hidden = !h; if (!h) return; const v = i % 2 ? h.out : [-h.din[0], -h.din[1]], s = v[0] * h.m[0] + v[1] * h.m[1] >= 0 ? 1 : -1, a0 = Math.atan2(h.m[1] * s, h.m[0] * s); let da = Math.atan2(v[1], v[0]) - a0; da = Math.atan2(Math.sin(da), Math.cos(da)); m.geometry.dispose(); m.geometry = new T.RingGeometry(.5, .95, 40, 1, -a0 - Math.max(0, da), Math.abs(da)); m.geometry.rotateX(-Math.PI / 2); m.position.set(h.p[0], H, h.p[1]); const am = a0 + da / 2; m.userData.p = new T.Vector3(h.p[0] + Math.cos(am) * 1.36, H, h.p[1] + Math.sin(am) * 1.36); m.userData.e.textContent = ar(Math.round(h.ang)) + '°'; });
  ring.visible = !!sel && !lookOut && ['mirror', 'torch', 'eye'].includes(sel.t) && !sel.pin; if (ring.visible) { ring.position.set(sel.x, .03, sel.z); ring.rotation.y = -sel.a * D; }
  $('del').hidden = !(sel && mode < 0 && !lookOut); if (sel) $('del').textContent = 'أزل ' + NAME[sel.t];
  $('eyebtn').hidden = !items.some(i => i.t === 'eye') && !lookOut; $('note').disabled = !res.hits.length;
  if (mode >= 0) { const g = GOALS[mode], ok = res.end && res.end.t === g.goal; if (ok && !won) win(); }
  say(); renderer.shadowMap.needsUpdate = true; dirty = 1;
}
function say() { const e = res.end, k = res.hits.length, q = k === 1 ? 'بعد انعكاس واحد' : k === 2 ? 'بعد انعكاسين' : 'بعد ' + ar(k) + ' انعكاسات';
  $('say').textContent = lookOut ? 'أنت تنظر من مكان العين. اسحب لتلتفت، وانظر في المرايا.' : mode >= 0 && !won ? GOALS[mode].d : !on ? 'المصباح مطفأ.' : e && R[e.t] ? 'الضوء يصل إلى ' + NAME[e.t].replace(/^ال/, 'ال') + (k ? ' ' + q + '.' : ' مباشرة.') : e && e.t === 'mirror' ? 'الضوء يسقط على ظهر المرآة، والظهر لا يعكسه.' : e ? 'الكتب تحجب الضوء.' : k ? 'انعكس الضوء عن المرآة بزاوية تساوي زاوية سقوطه.' : 'أدر المصباح أو المرآة حتى يسقط الضوء على المرآة.'; }
function win() { won = true; burst = performance.now(); $('card').classList.add('won'); if (mode === GOALS.length - 1) try { localStorage.setItem('khlab:light', 1); } catch { } $('ctitle').textContent = 'أحسنت! وصل الضوء إلى ' + NAME[GOALS[mode].goal]; $('next').hidden = false; $('next').textContent = mode < GOALS.length - 1 ? 'التحدّي التالي' : 'إلى التجربة الحرة';
  try { const A = new (window.AudioContext || window.webkitAudioContext)(); [523, 659, 784, 1047].forEach((f, i) => { const o = A.createOscillator(), g = A.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, A.currentTime + i * .09); g.gain.linearRampToValueAtTime(.09, A.currentTime + i * .09 + .02); g.gain.exponentialRampToValueAtTime(.0004, A.currentTime + i * .09 + 1.1); o.connect(g).connect(A.destination); o.start(A.currentTime + i * .09); o.stop(A.currentTime + i * .09 + 1.2); }); } catch { } }
function load(m) { leave(); mode = m; won = false; sel = null; on = true; [...items].forEach(drop); (m < 0 ? FREE : GOALS[m].set).forEach(q => add(...q)); document.body.classList.toggle('free', m < 0); $('card').classList.remove('won'); $('next').hidden = true; if (m >= 0) $('ctitle').textContent = GOALS[m].n; $('cnum').textContent = m >= 0 ? 'التحدّي ' + ar(m + 1) + ' من ' + ar(GOALS.length) : ''; [...$('modes').children].forEach((b, i) => b.setAttribute('aria-pressed', (i === 0) === (m < 0))); lampBtn(); update(); book(); home(); }
function lampBtn() { $('torch').setAttribute('aria-pressed', on); $('lamp').setAttribute('aria-pressed', light); const [a, b, c, d, w] = light ? TH.on : TH.off; hemi.intensity = a; lamp.intensity = b; scene.environmentIntensity = c; moon.intensity = d; bloom.strength = light ? .1 : .42; bloom.threshold = light ? 1.6 : .95; cull.light(w); }

/* ── الكاميرا ── */
const fly = { on: 0 }; const home0 = () => { const p = cam.aspect < 1, d = p ? 30 / Math.min(1, cam.aspect * 1.9) : Math.max(16.5, 29.5 / cam.aspect); return p ? [new T.Vector3(.5 + d * .55, d * .83, 0), new T.Vector3(.5, 0, 0)] : [new T.Vector3(0, d * .5, d * .9), new T.Vector3(0, .35, .55)]; };
function goTo(p, t, f, ms = 1100) { fly.on = 1; fly.s = performance.now(); fly.ms = ms; fly.a = [cam.position.clone(), ctl.target.clone(), cam.fov]; fly.b = [p, t, f]; }
let first = true; function home() { const [p, t] = home0(); ctl.maxDistance = p.length() * 1.25; if (first) { first = false; cam.position.copy(p).multiplyScalar(1.5); ctl.target.copy(t); goTo(p, t, 38, 2000); } else goTo(p, t, 38); }
function leave() { if (!lookOut) return; lookOut.g.visible = true; lookOut = null; ctl.enabled = true; document.body.classList.remove('look'); $('eyebtn').textContent = 'انظر من مكان العين'; home(); }
function look() { if (lookOut) { leave(); update(); return; } lookOut = items.find(i => i.t === 'eye'); sel = null; ctl.enabled = false; document.body.classList.add('look'); $('eyebtn').textContent = 'ارجع إلى المنضدة'; const d = dir(lookOut.a); goTo(V([lookOut.x, lookOut.z]), V([lookOut.x + d[0], lookOut.z + d[1]]), cam.aspect < 1 ? 80 : 58, 1300); setTimeout(() => { if (lookOut) { lookOut.g.visible = false; dirty = 1; } }, 1050); update(); }

/* ── اليد: سحبٌ وتدوير ── */
const rc = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 1, 0), 0), nd = new T.Vector2(); let grab = null;
const aim = e => { const b = $('gl').getBoundingClientRect(); nd.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); rc.setFromCamera(nd, cam); };
const ground = (y = 0) => { plane.constant = -y; const v = new T.Vector3(); return rc.ray.intersectPlane(plane, v); };
const lim = (i, x, z) => { i.x = Math.max(-8.3, Math.min(8.3, x)); i.z = Math.max(-4.8, Math.min(4.8, z)); };
const cv = $('gl'); cv.addEventListener('pointerdown', e => { if (grab) return; aim(e); if (lookOut) { grab = { look: lookOut.a, x: e.clientX, id: e.pointerId }; cv.setPointerCapture(e.pointerId); return; }
  if (ring.visible && rc.intersectObject(ring.userData.hit).length) grab = { rot: sel }; else { const h = rc.intersectObjects(items.map(i => i.g), true)[0]; let i = h && h.object.userData.item, y = h ? h.point.y : 0;
    if (!i) { const g = ground(0); const c = g && items.map(q => [Math.hypot(q.x - g.x, q.z - g.z), q]).sort((a, b) => a[0] - b[0])[0]; if (c && c[0] < .95) { i = c[1]; y = 0; } }
    if (sel !== (i || null)) { sel = i || null; update(); } if (i) { if (i.pin && i.t !== 'x') { cv.classList.add('no'); setTimeout(() => cv.classList.remove('no'), 300); return; } const g = ground(y); if (g) grab = { mv: i, y, dx: i.x - g.x, dz: i.z - g.z }; } }
  if (grab) { grab.id = e.pointerId; ctl.enabled = false; cv.setPointerCapture(e.pointerId); $('hint').hidden = true; } }, true);
cv.addEventListener('pointermove', e => { if (!grab || grab.id !== e.pointerId) { if (e.pointerType === 'mouse' && !lookOut) { aim(e); cv.style.cursor = ring.visible && rc.intersectObject(ring.userData.hit).length || rc.intersectObjects(items.map(i => i.g), true)[0] ? 'grab' : ''; } return; } aim(e);
  if (grab.look != null) { lookOut.a = grab.look - (e.clientX - grab.x) * .16; const d = dir(lookOut.a); if (!fly.on) ctl.target.set(lookOut.x + d[0], H, lookOut.z + d[1]); update(); return; }
  if (grab.rot) { const g = ground(.2); if (g) grab.rot.a = ((Math.round(Math.atan2(g.z - grab.rot.z, g.x - grab.rot.x) / D)) % 360 + 360) % 360; } else { const g = ground(grab.y); if (g) lim(grab.mv, g.x + grab.dx, g.z + grab.dz); } update(); });
['pointerup', 'pointercancel'].forEach(k => cv.addEventListener(k, e => { if (grab && grab.id === e.pointerId) { grab = null; ctl.enabled = !lookOut; } }));
addEventListener('keydown', e => { if (e.key === 'Escape') { if (lookOut) { leave(); update(); } return; } if (!sel || sel.pin || lookOut) return; const m = { ArrowLeft: [-.2, 0], ArrowRight: [.2, 0], ArrowUp: [0, -.2], ArrowDown: [0, .2] }[e.key]; if (m) { e.preventDefault(); if (e.shiftKey) sel.a = (sel.a + (m[0] + m[1] > 0 ? 1 : -1) + 360) % 360; else lim(sel, sel.x + m[0], sel.z + m[1]); update(); } if (e.key === 'Delete' && mode < 0) { drop(sel); update(); } });

/* ── صندوق الأدوات: صورٌ حقيقية للنماذج نفسها ── */
function thumbs() { const s = 220, r = new T.WebGLRenderTarget(s, s, { samples: 4 }), sc = new T.Scene(), c = new T.PerspectiveCamera(26, 1, .1, 50); sc.environment = scene.environment; const k = new T.DirectionalLight(0xffe2b8, 3); k.position.set(3, 6, 5); sc.add(k); renderer.setSize(s, s, false);
  ['mirror', 'dhow', 'dallah', 'lantern', 'eye', 'wall'].forEach(t => { const g = make({ t }, 64); if (t === 'mirror') { g.userData.refl.visible = false; const f = new T.Mesh(new T.PlaneGeometry(2.24, 1.84), new T.MeshBasicMaterial({ color: 0x9fc7cf })); f.position.set(0, 1.2, .02); g.add(f); } g.rotation.y = t === 'eye' ? -1 : t === 'mirror' ? .5 : -.5; sc.add(g); const b = new T.Box3().setFromObject(g), m = b.getCenter(new T.Vector3()), q = b.getSize(new T.Vector3()).length(); c.position.set(m.x, m.y + q * .55, m.z + q * 2.0); c.lookAt(m); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(sc, c); const im = $('gl').toDataURL('image/png'); sc.remove(g);
    const e = document.createElement('button'); e.type = 'button'; e.innerHTML = `<img alt="" src="${im}"><span>${NAME[t]}</span>`; e.setAttribute('aria-label', 'أضف ' + NAME[t]); let gh = null, st = null, moved = false;
    e.onpointerdown = v => { st = [v.clientX, v.clientY]; moved = false; if (v.pointerType === 'mouse') { v.preventDefault(); e.setPointerCapture(v.pointerId); } };
    e.onpointermove = v => { if (!st) return; if (!gh && st[1] - v.clientY > 10) { moved = true; e.setPointerCapture(v.pointerId); if (full(t)) { st = null; return; } aim(v); const g0 = ground() || new T.Vector3(); gh = add(t, 0, 0, t === 'eye' ? 180 : 0); lim(gh, g0.x, g0.z); sel = gh; $('hint').hidden = true; } if (gh) { aim(v); const g0 = ground(); if (g0) lim(gh, g0.x, g0.z); update(); } };
    e.onpointerup = e.onpointercancel = () => { gh = null; st = null; }; e.onclick = () => { if (moved || full(t)) return; const q = [[0, 1.6], [-2.5, .6], [2.6, 0], [-3, -2.8], [3.4, -3], [0, 3.8], [6.5, -1]].find(([x, z]) => !items.some(i => Math.hypot(i.x - x, i.z - z) < 1.9)) || [0, 0]; sel = add(t, ...q, t === 'eye' ? 180 : 0); update(); }; $('tray').append(e); }); r.dispose(); renderer.setClearColor(0, 1); }
const full = t => { const n = items.filter(i => i.t === t).length, m = t === 'mirror' ? 4 : t === 'eye' ? 1 : 2; if (n >= m) { $('say').textContent = t === 'eye' ? 'العين على المنضدة. اضغط «انظر من مكان العين».' : 'على المنضدة ما يكفي من هذه الأداة.'; return true; } };
/* ── دفتر القياس ── */
function book() { $('rows').replaceChildren(...notes.map(n => { const r = document.createElement('li'); r.innerHTML = `<b class="a">${ar(n)}°</b><b class="b">${ar(n)}°</b>`; return r; })); $('book').hidden = !notes.length || mode >= 0; $('rule').hidden = notes.length < 3; }
$('note').onclick = () => { const h = res.hits[0]; if (!h) return; const n = Math.round(h.ang); if (notes.includes(n)) { $('say').textContent = 'هذه الزاوية مدوّنة. غيّر الزاوية ثم دوّن.'; return; } notes = [...notes, n].slice(-5); book(); if (notes.length > 2) $('say').textContent = $('rule').textContent; };
$('clear').onclick = () => { notes = []; book(); };
$('torch').onclick = () => { on = !on; lampBtn(); update(); }; $('lamp').onclick = () => { light = !light; lampBtn(); update(); }; $('del').onclick = () => { drop(sel); update(); }; $('eyebtn').onclick = look; $('reset').onclick = () => load(mode); $('next').onclick = () => load(mode < GOALS.length - 1 ? mode + 1 : -1); $('mfree').onclick = () => load(-1); $('mgoal').onclick = () => load(mode < 0 ? 0 : mode);
$('full').onclick = () => { const d = document.documentElement; document.fullscreenElement ? document.exitFullscreen() : d.requestFullscreen?.().catch(() => { }); };

/* ── الدوران ── */
let W = 0, Hh = 0, pr = Math.min(devicePixelRatio, small ? 1.75 : 2), dirty = 1, last = 0, slow = 0; const q3 = new T.Vector3();
function size() { const w = innerWidth, h = innerHeight; if (w === W && h === Hh) return; W = w; Hh = h; cam.aspect = w / h; cam.updateProjectionMatrix(); apply(); if (!first && !lookOut) home(); }
function apply() { renderer.setPixelRatio(pr); renderer.setSize(W, Hh, false); comp.setPixelRatio(pr); comp.setSize(W, Hh); dust.material.uniforms.px.value = pr * (small ? .8 : 1); }
function frame(t) { requestAnimationFrame(frame); if (document.hidden) return; const dt = t - last; last = t; tU.value = t / 1000; if (dt > 34 && dt < 300) slow++; else if (slow > 0) slow -= .5; if (slow > 45 && pr > .8) { pr = Math.max(.75, pr * .8); slow = 0; apply(); }
  if (fly.on) { const k = Math.min(1, (performance.now() - fly.s) / fly.ms), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; cam.position.lerpVectors(fly.a[0], fly.b[0], e); ctl.target.lerpVectors(fly.a[1], fly.b[1], e); cam.fov = fly.a[2] + (fly.b[2] - fly.a[2]) * e; cam.updateProjectionMatrix(); cam.lookAt(ctl.target); if (k >= 1) fly.on = 0; } else if (lookOut) cam.lookAt(ctl.target); else ctl.update();
  if (burst) { const k = (performance.now() - burst) / 1400; if (k >= 1) { burst = 0; update(); } else { spill.intensity = 4 + 26 * Math.sin(Math.PI * Math.min(1, k * 1.2)); const g = glows[res.pts.length - 1]; if (g) g.scale.setScalar(1.1 + 5 * Math.sin(Math.PI * k)); } }
  arcs.forEach(m => { const e = m.userData.e; if (!m.visible || lookOut) { e.style.opacity = 0; return; } q3.copy(m.userData.p).project(cam); e.style.opacity = 1; e.style.transform = `translate(${(q3.x + 1) / 2 * W}px,${(1 - q3.y) / 2 * Hh}px) translate(-50%,-50%)`; });
  comp.render(); }
thumbs(); size(); addEventListener('resize', size); load(-1); requestAnimationFrame(t => { last = t; frame(t); document.body.classList.add('ready'); });
window.LAB3 = { get items() { return items; }, get res() { return res; }, update, load, cam, V, set sel(i) { sel = i; update(); }, get mode() { return mode; }, get won() { return won; }, look, ring, frames: () => renderer.info.render.frame, settle() { fly.ms = 1; fly.s = 0; }, setPR(v) { pr = v; apply(); } };
