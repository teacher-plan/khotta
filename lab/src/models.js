import { TH } from './theme.js';
import * as T from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { HALF } from './optics.js';
export const H = 1.05; // ارتفاع الشعاع عن الطاولة
let seed = 7; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export function canvas(w, h, f, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
export function wood(base, planks, w = 1024, h = 1024) { return canvas(w, h, g => { const ph = h / planks;
  for (let p = 0; p < planks; p++) { const k = .82 + rnd() * .32; g.fillStyle = `rgb(${base.map(v => v * k | 0).join()})`; g.fillRect(0, p * ph, w, ph);
    for (let i = 0; i < 70; i++) { const y0 = p * ph + rnd() * ph, am = 2 + rnd() * 7, f = .002 + rnd() * .005, q = rnd() * 9; g.strokeStyle = `rgba(${rnd() > .4 ? '20,8,2' : '255,190,120'},${.03 + rnd() * .11})`; g.lineWidth = .6 + rnd() * 2.2; g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, Math.min((p + 1) * ph - 1, Math.max(p * ph + 1, y0 + Math.sin(x * f + q) * am))); g.stroke(); }
    if (rnd() > .45) { const kx = rnd() * w, ky = p * ph + ph * (.3 + rnd() * .4); for (let r = 13; r > 0; r -= 2) { g.strokeStyle = `rgba(25,10,3,${.1 + .02 * (13 - r)})`; g.lineWidth = 2; g.beginPath(); g.ellipse(kx, ky, r * 2.1, r, 0, 0, 7); g.stroke(); } }
    if (planks > 1) { g.fillStyle = 'rgba(8,3,0,.75)'; g.fillRect(0, p * ph, w, 3); g.fillStyle = 'rgba(255,200,140,.10)'; g.fillRect(0, p * ph + 3, w, 2); } } }); }
const std = (c, r, m = 0, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });
export const M = {};
export function materials() { const w = wood(TH.wood, 1, 512, 256);
  Object.assign(M, { brass: std(0xc9973f, .24, 1), dark: std(0x1d2224, .42, .85), steel: std(0xb9c4c8, .2, 1), black: std(0x0b0d0e, .6, .3), walnut: std(0xffffff, .5, 0, { map: w }), sail: std(0xf0e6cf, .85, 0, { side: T.DoubleSide }), hull: std(0x7a4522, .55, 0, { side: T.DoubleSide }), white: std(0xf6f1ea, .18) }); }
const mesh = (g, m, p, s = true) => { const o = new T.Mesh(g, m); o.castShadow = s; o.receiveShadow = true; p.add(o); return o; };
const lathe = (p, n = 56) => new T.LatheGeometry(p.map(q => new T.Vector2(...q)), n);
const curve = (p, n = 40) => new T.CatmullRomCurve3(p.map(q => new T.Vector3(...q))).getPoints(n);
const smooth = (p, n = 60) => new T.SplineCurve(p.map(q => new T.Vector2(...q))).getPoints(n).map(q => [Math.max(0, q.x), q.y]);

function torch() { const g = new T.Group(), b = new T.Group(); b.position.y = H; g.add(b);
  const body = mesh(lathe([[0, -2.25], [.2, -2.25], [.235, -2.2], [.235, -.72], [.25, -.66], [.36, -.32], [.4, -.26], [.4, -.02], [.36, 0], [.33, -.03], [.33, -.14]]), M.dark, b); body.rotation.z = -Math.PI / 2;
  for (let i = 0; i < 15; i++) { const r = mesh(new T.TorusGeometry(.238, .013, 8, 40), M.black, b); r.position.x = -2.02 + i * .062; r.rotation.y = Math.PI / 2; }
  [[-.72, .245], [-2.14, .242], [-.27, .402]].forEach(([x, r]) => { const k = mesh(new T.TorusGeometry(r, .018, 10, 48), M.brass, b); k.position.x = x; k.rotation.y = Math.PI / 2; });
  const sw = mesh(new RoundedBoxGeometry(.3, .07, .13, 3, .03), new T.MeshStandardMaterial({ color: 0xd2502a, roughness: .4 }), b); sw.position.set(-.98, .25, 0);
  const lens = mesh(new T.CircleGeometry(.33, 40), new T.MeshBasicMaterial({ color: 0xffe2a8 }), b, false); lens.rotation.y = Math.PI / 2; lens.position.x = -.05; g.userData.lens = lens;
  [-.95, -1.95].forEach(x => { const s = mesh(new T.CylinderGeometry(.045, .045, .78, 16), M.brass, g); s.position.set(x, .42, 0); const c = mesh(new T.TorusGeometry(.265, .03, 10, 40, Math.PI), M.brass, g); c.position.set(x, H, 0); c.rotation.set(0, Math.PI / 2, Math.PI); });
  const f = mesh(new RoundedBoxGeometry(1.6, .1, .62, 4, .045), M.walnut, g); f.position.set(-1.45, .05, 0); return g; }
function mirror(q) { const g = new T.Group(), w = HALF * 2, h = 1.9, y = 1.2;
  const r = new Reflector(new T.PlaneGeometry(w - .06, h - .06), { textureWidth: q, textureHeight: q * .85 | 0, color: 0xd9dedf, multisample: q > 700 ? 4 : 0, clipBias: .002 }); r.position.set(0, y, .012); g.add(r); g.userData.refl = r;
  const fr = (sx, sy, x, yy) => { const m = mesh(new RoundedBoxGeometry(sx, sy, .13, 3, .03), M.brass, g); m.position.set(x, yy, -.03); };
  fr(w + .12, .09, 0, y + h / 2); fr(w + .12, .09, 0, y - h / 2); fr(.09, h, -w / 2, y); fr(.09, h, w / 2, y);
  const back = mesh(new T.BoxGeometry(w, h, .05), M.walnut, g); back.position.set(0, y, -.05);
  const base = mesh(new RoundedBoxGeometry(w + .3, .2, .78, 4, .07), M.walnut, g); base.position.y = .1;
  [-1, 1].forEach(k => { const b = mesh(new T.SphereGeometry(.075, 20, 14), M.brass, g); b.position.set(k * w / 2, y + h / 2 + .09, -.03); }); return g; }
function dhow() { const g = new T.Group(), b = new T.Group(); b.position.y = .3; g.add(b); // سفينة عُمانية: بدنٌ مقوّس وشراعان مثلّثان
  const N = 40, K = 14, P = [], I = []; for (let i = 0; i <= N; i++) { const u = i / N, x = (u - .5) * 2.5, wd = .36 * Math.pow(Math.sin(Math.PI * Math.min(1, .1 + u * .93)), .7), top = .3 + .55 * Math.pow(u, 3.4) + .24 * Math.pow(1 - u, 3), kl = .28 * Math.pow(Math.abs(u - .45) * 1.9, 2.6);
    for (let j = 0; j <= K; j++) { const v = j / K * 2 - 1, y = kl + (top - kl) * Math.pow(Math.abs(v), 1.7); P.push(x + (u > .8 ? (u - .8) * .9 * Math.abs(v) : 0), y, wd * Math.sign(v) * Math.pow(Math.abs(v), .72)); if (i < N && j < K) { const q = i * (K + 1) + j; I.push(q, q + 1, q + K + 1, q + 1, q + K + 2, q + K + 1); } } }
  const hg = new T.BufferGeometry(); hg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); hg.setIndex(I); hg.computeVertexNormals(); mesh(hg, M.hull, b);
  const dk = new T.Shape(); dk.ellipse(0, 0, 1.0, .29, 0, 7); const dm = mesh(new T.ShapeGeometry(dk, 40), M.walnut, b); dm.rotation.x = -Math.PI / 2; dm.position.set(-.03, .29, 0);
  [-1, 1].forEach(s => { const c = []; for (let i = 0; i <= N; i++) { const k = (i * (K + 1) + (s < 0 ? 0 : K)) * 3; c.push([P[k], P[k + 1], P[k + 2]]); } mesh(new T.TubeGeometry(new T.CatmullRomCurve3(c.map(q => new T.Vector3(...q))), 80, .022, 8), M.brass, b); });
  const mast = (x, h) => { const m = mesh(new T.CylinderGeometry(.022, .034, h, 12), M.walnut, b); m.position.set(x, .25 + h / 2, 0); m.rotation.z = -.05; };
  const sail = (A, B, C, bulge) => { const n = 16, p = [], ix = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const u = i / n, v = j / n, w = 1 - u - v; p.push(A[0] * w + B[0] * u + C[0] * v, A[1] * w + B[1] * u + C[1] * v, bulge * 27 * u * v * w * .5 + bulge * .4 * (u * v + v * w)); } let r = 0; for (let i = 0; i < n; i++) { const a = n - i + 1; for (let j = 0; j < n - i; j++) { ix.push(r + j, r + a + j, r + j + 1); if (j < n - i - 1) ix.push(r + j + 1, r + a + j, r + a + j + 1); } r += a; } const s = new T.BufferGeometry(); s.setAttribute('position', new T.Float32BufferAttribute(p, 3)); s.setIndex(ix); s.computeVertexNormals(); mesh(s, M.sail, b);
    const y = mesh(new T.TubeGeometry(new T.LineCurve3(new T.Vector3(...A, 0), new T.Vector3(...B, 0)), 1, .02, 8), M.walnut, b); };
  mast(.12, 1.65); mast(-.72, 1.1); sail([1.02, .62], [-.62, 2.12], [-.5, .56], .34); sail([-.28, .52], [-1.22, 1.52], [-1.16, .6], .2);
  [-.55, .5].forEach(x => { const c = mesh(new RoundedBoxGeometry(.12, .42, .62, 3, .03), M.walnut, g); c.position.set(x, .25, 0); }); const f = mesh(new RoundedBoxGeometry(1.7, .1, .72, 4, .045), M.walnut, g); f.position.y = .05; g.scale.setScalar(.92); return g; }
function dallah() { const g = new T.Group(); // دلّة القهوة
  mesh(lathe(smooth([[0, .02], [.4, .02], [.46, .1], [.52, .32], [.46, .58], [.27, .84], [.2, 1.0], [.23, 1.16], [.31, 1.28]])), M.brass, g); mesh(lathe(smooth([[.33, 1.28], [.3, 1.36], [.17, 1.5], [.08, 1.68], [.05, 1.84], [.075, 1.9], [0, 1.98]])), M.brass, g);
  [[.5, .2], [.505, .42], [.215, .98], [.325, 1.28]].forEach(([r, y]) => { const t = mesh(new T.TorusGeometry(r, .02, 10, 60), M.brass, g); t.rotation.x = Math.PI / 2; t.position.y = y; });
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[-.22, 1.14, 0], [-.46, 1.24, 0], [-.68, 1.04, 0], [-.66, .72, 0], [-.46, .46, 0]].map(q => new T.Vector3(...q))), 40, .045, 12), M.brass, g);
  const sp = new T.Shape(); sp.moveTo(.1, .98); sp.quadraticCurveTo(.4, 1.02, .82, 1.36); sp.quadraticCurveTo(.6, 1.3, .3, 1.27); sp.lineTo(.1, 1.22); const s = mesh(new T.ExtrudeGeometry(sp, { depth: .1, bevelEnabled: true, bevelSize: .03, bevelThickness: .04, bevelSegments: 4, curveSegments: 20 }), M.brass, g); s.position.z = -.05; return g; }
function lantern() { const g = new T.Group(); const gl = new T.MeshStandardMaterial({ color: 0x3fb8a6, emissive: 0x0a3a34, roughness: .12, transparent: true, opacity: .55, side: T.DoubleSide }); g.userData.glow = gl;
  mesh(new T.CylinderGeometry(.42, .48, .14, 6), M.brass, g).position.y = .07; const c = mesh(new T.CylinderGeometry(.44, .3, 1.0, 6, 1, true), gl, g, false); c.position.y = .66;
  for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * Math.PI * 2 - Math.PI / 6 * 0; const A = new T.Vector3(Math.sin(i / 6 * 6.2832) * .3, .16, Math.cos(i / 6 * 6.2832) * .3), B = new T.Vector3(Math.sin(i / 6 * 6.2832) * .44, 1.16, Math.cos(i / 6 * 6.2832) * .44); mesh(new T.TubeGeometry(new T.LineCurve3(A, B), 1, .022, 8), M.brass, g); }
  mesh(new T.CylinderGeometry(.5, .5, .07, 6), M.brass, g).position.y = 1.19; mesh(lathe(smooth([[.46, 1.22], [.4, 1.36], [.18, 1.52], [.07, 1.62], [0, 1.68]]), 6), M.brass, g); const r = mesh(new T.TorusGeometry(.1, .02, 10, 30), M.brass, g); r.position.y = 1.78; return g; }
function wall(i) { const g = new T.Group(), w = i.w || 2.6, C = [0x7c2f2b, 0x1f5a56, 0xc08a3e, 0x33405e, 0x8a5a3a]; let y = 0; // كومة كتب تحجب الضوء
  [.36, .3, .42, .28, .36, .3].forEach((h, k) => { const L = w - .12 - rnd() * .22, b = new T.Group(); b.position.set((rnd() - .5) * .08, y + h / 2, 0); b.rotation.y = (rnd() - .5) * .05; g.add(b);
    const cv = new T.MeshStandardMaterial({ color: C[k % 5], roughness: .62 }), pg = new T.MeshStandardMaterial({ color: 0xe9dfc8, roughness: .95 }); mesh(new RoundedBoxGeometry(L, .045, .66, 2, .02), cv, b).position.y = h / 2 - .022; mesh(new RoundedBoxGeometry(L, .045, .66, 2, .02), cv, b).position.y = -h / 2 + .022; mesh(new T.BoxGeometry(L - .08, h - .08, .58), pg, b).position.z = -.02; const sp = mesh(new RoundedBoxGeometry(L, h, .06, 2, .025), cv, b); sp.position.z = .31;
    [-.36, .36].forEach(x => { const l = mesh(new T.BoxGeometry(.03, h * .98, .064), M.brass, b); l.position.set(L * x, 0, .313); }); y += h; }); return g; }
function eye() { const g = new T.Group(), b = new T.Group(); b.position.y = H; g.add(b);
  const ir = canvas(512, 512, (c, w) => { const r = w / 2; c.fillStyle = '#1a0e07'; c.fillRect(0, 0, w, w); for (let i = 0; i < 900; i++) { const a = rnd() * 6.283, s = r * (.36 + rnd() * .12), e = r * (.7 + rnd() * .27); c.strokeStyle = `hsla(${20 + rnd() * 18},${50 + rnd() * 30}%,${18 + rnd() * 34}%,.5)`; c.lineWidth = 1 + rnd() * 2.4; c.beginPath(); c.moveTo(r + Math.cos(a) * s, r + Math.sin(a) * s); c.lineTo(r + Math.cos(a + .04) * e, r + Math.sin(a + .04) * e); c.stroke(); } c.strokeStyle = '#120803'; c.lineWidth = 22; c.beginPath(); c.arc(r, r, r - 11, 0, 7); c.stroke(); c.fillStyle = '#000'; c.beginPath(); c.arc(r, r, r * .4, 0, 7); c.fill(); });
  mesh(new T.SphereGeometry(.4, 48, 32), M.white, b); const i = mesh(new T.SphereGeometry(.405, 40, 20, 0, 6.2832, 0, .5), new T.MeshStandardMaterial({ roughness: .12, map: (() => { return ir; })() }), b, false);
  const uv = i.geometry.attributes.uv, ps = i.geometry.attributes.position, R = Math.sin(.5) * .405; for (let k = 0; k < uv.count; k++) uv.setXY(k, .5 + ps.getX(k) / R / 2, .5 + ps.getZ(k) / R / 2); i.rotation.z = -Math.PI / 2;
  const co = mesh(new T.SphereGeometry(.22, 32, 20, 0, 6.2832, 0, 1.15), new T.MeshPhysicalMaterial({ transparent: true, opacity: .16, roughness: 0, clearcoat: 1, color: 0xffffff, depthWrite: false }), b, false); co.rotation.z = -Math.PI / 2; co.position.x = .235;
  mesh(new T.TorusGeometry(.43, .03, 12, 60), M.brass, b).rotation.y = Math.PI / 2; const s = mesh(new T.CylinderGeometry(.045, .06, .5, 16), M.brass, g); s.position.y = .36; mesh(new T.CylinderGeometry(.42, .46, .12, 48), M.walnut, g).position.y = .06; return g; }
export const make = (i, q) => ({ torch, mirror: () => mirror(q), dhow, dallah, lantern, eye, wall: () => wall(i) })[i.t]();
