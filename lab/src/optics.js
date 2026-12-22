// بصريات المنضدة على المستوى الأفقي: شعاعٌ ينعكس عن وجوه المرايا ويتوقف عند غيرها.
// العنصر: {t, x, z, a} والزاوية بالدرجات؛ واجهة المرآة عند a=0 نحو الناظر (+z).
export const D = Math.PI / 180, HALF = 1.15;
export const R = { dhow: .62, dallah: .5, lantern: .5, eye: .4 };
export const dir = a => [Math.cos(a * D), Math.sin(a * D)];
export const boxEdges = i => { const [c, s] = dir(i.a), w = (i.w || 2.6) / 2, h = .32, P = [[-w, -h], [w, -h], [w, h], [-w, h]].map(([x, z]) => [i.x + x * c - z * s, i.z + x * s + z * c]); return P.map((p, k) => [...p, ...P[(k + 1) % 4]]); };
export function shoot(o, d, items, max = 8) {
  const pts = [o], hits = []; let last = null, end = null;
  for (let n = 0; n <= max; n++) {
    let b = null;
    const seg = (g, it, m) => { const ex = g[2] - g[0], ez = g[3] - g[1], q = d[0] * ez - d[1] * ex; if (Math.abs(q) < 1e-9) return;
      const t = ((g[0] - o[0]) * ez - (g[1] - o[1]) * ex) / q, u = ((g[0] - o[0]) * d[1] - (g[1] - o[1]) * d[0]) / q; if (t > 1e-3 && u >= 0 && u <= 1 && (!b || t < b.t)) b = { t, it, m }; };
    for (const it of items) { if (it === last) continue;
      if (it.t === 'mirror') { const [c, s] = dir(it.a); seg([it.x - c * HALF, it.z - s * HALF, it.x + c * HALF, it.z + s * HALF], it, 1); }
      else if (it.t === 'wall') boxEdges(it).forEach(g => seg(g, it, 0));
      else if (R[it.t]) { const vx = it.x - o[0], vz = it.z - o[1], p = vx * d[0] + vz * d[1], q = Math.abs(vx * d[1] - vz * d[0]), r = R[it.t]; if (p > 0 && q < r) { const t = p - Math.sqrt(r * r - q * q); if (t > 1e-3 && (!b || t < b.t)) b = { t, it, m: 0 }; } } }
    if (!b) { pts.push([o[0] + d[0] * 26, o[1] + d[1] * 26]); break; }
    o = [o[0] + d[0] * b.t, o[1] + d[1] * b.t]; pts.push(o);
    if (!b.m) { end = b.it; break; }
    const m = dir(b.it.a), nz = d[0] * -m[1] + d[1] * m[0]; if (nz >= 0) { end = b.it; break; }
    if (n === max) break;
    const k = d[0] * m[0] + d[1] * m[1], out = [2 * k * m[0] - d[0], 2 * k * m[1] - d[1]];
    hits.push({ p: o, it: b.it, m, din: d, out, ang: Math.acos(Math.min(1, Math.abs(k))) / D }); d = out; last = b.it;
  }
  return { pts, hits, end };
}
