// يحوّل حركات TalktoFit 3D Exercises (MIT) إلى ملفات صغيرة في public/moves.
// المصدر مجلد فيه clips وrigs وequipment كما في موقعهم:
//   node scripts/make-moves.mjs <المجلد>
// يبقى الأداء الصحيح وحده، والمجسّم مبسّط، والأرقام في ١٦ بت، ثم gzip.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { MeshoptSimplifier } from 'meshoptimizer';
import { Matrix4, Quaternion, Vector3 } from 'three';
import { MOVES } from '../src/content/moves.ts';

const from = process.argv[2];
if (!from) throw new Error('يلزم مجلد المصدر');
const out = new URL('../public/moves/', import.meta.url).pathname;
mkdirSync(out, { recursive: true });
const cut = (buf, [at, size], T) => new T(buf.buffer.slice(buf.byteOffset + at, buf.byteOffset + at + size));
const POS = 8000; // متر واحد = ٨٠٠٠، أي دقّة ثُمن مليمتر
const UNIT = 32000;
const i16 = (values, scale) => Int16Array.from(values, (v) => {
  const n = Math.round(v * scale);
  if (Math.abs(n) > 32767) throw new Error(`قيمة خارج المدى: ${v}`);
  return n;
});
/** [طول الترويسة u32][JSON][مصفوفات محاذاة على ٤]. */
function save(name, head, arrays) {
  let at = 0;
  const layout = {};
  const bodies = Object.entries(arrays).map(([k, a]) => {
    const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength);
    layout[k] = [at, a.length];
    const padded = Buffer.concat([b, Buffer.alloc((4 - (b.length % 4)) % 4)]);
    at += padded.length;
    return padded;
  });
  let json = Buffer.from(JSON.stringify({ ...head, layout }));
  json = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 32)]);
  const size = Buffer.alloc(4);
  size.writeUInt32LE(json.length);
  const packed = gzipSync(Buffer.concat([size, json, ...bodies]), { level: 9 });
  writeFileSync(join(out, `${name}.bin`), packed);
  return packed.length;
}

/* المجسّم: أربع هيئات لليد على هيكل واحد */
const rigs = Object.fromEntries(['palm', 'palm-flat', 'palm-bend', 'grip'].map((k) => {
  const head = JSON.parse(readFileSync(join(from, `rigs/body-${k}-male.json`), 'utf8'));
  const b = readFileSync(join(from, `rigs/body-${k}-male.bin`));
  const l = head.layout;
  return [k, {
    joints: head.joints, spans: cut(b, l.spans, Uint8Array), bones: cut(b, l.bones, Uint8Array), bind: cut(b, l.bind, Float32Array),
    weld: cut(b, l.weld, Uint16Array), indices: cut(b, l.indices, Uint16Array),
  }];
}));
/** وضعية اليد في القبضة، كما في مشغّلهم. */
function restOf(joint, rig) {
  const side = joint.endsWith('L') ? -1 : 1;
  const palm = rig !== 'grip';
  const rot = new Quaternion();
  const origin = new Vector3();
  if (joint.startsWith('grip')) {
    const y = new Vector3(side * (palm ? 0.38 : 0.35), -1, palm ? 0.12 : 0.1).normalize();
    const x = new Vector3().crossVectors(y, new Vector3(0, 0, palm ? -1 : 1)).normalize();
    rot.setFromRotationMatrix(new Matrix4().makeBasis(x, y, new Vector3().crossVectors(x, y)));
    origin.set(side * 0.212, 0.52, -0.004).multiplyScalar(1.82).add(new Vector3(0, 0.09, palm ? 0 : 0.015).applyQuaternion(rot));
  }
  return { rot, origin };
}
const ARM = /^(upper|fore|grip|carp)/;
function restPoints(rig, name) {
  const joints = rig.joints.map((j) => restOf(j, name));
  const pos = new Float32Array(rig.spans.length * 3);
  const arm = new Float32Array(rig.spans.length);
  const p = new Vector3();
  const v = new Vector3();
  for (let i = 0, k = 0; i < rig.spans.length; i++) {
    p.set(0, 0, 0);
    for (let n = 0; n < rig.spans[i]; n++, k++) {
      const j = joints[rig.bones[k]];
      const w = rig.bind[4 * k + 3];
      p.add(v.fromArray(rig.bind, 4 * k).applyQuaternion(j.rot)).addScaledVector(j.origin, w);
      if (ARM.test(rig.joints[rig.bones[k]])) arm[i] += w;
    }
    p.toArray(pos, 3 * i);
  }
  return { pos, arm };
}
await MeshoptSimplifier.ready;
const base = rigs.palm;
const { pos } = restPoints(base, 'palm');
const welded = Uint32Array.from(base.indices, (i) => base.weld[i]);
const [small, error] = MeshoptSimplifier.simplify(welded, pos, 3, 12000 * 3, 0.02, []);
const used = [...new Set(small)];
const place = new Map(used.map((v, i) => [v, i]));
console.log(`المجسّم: ${welded.length / 3} → ${small.length / 3} مثلثًا، ${used.length} نقطة، خطأ ${error.toFixed(4)}`);
let total = 0;
for (const [name, rig] of Object.entries(rigs)) {
  const { pos: rest, arm } = restPoints(rig, name);
  const starts = [];
  for (let i = 0, k = 0; i < rig.spans.length; k += rig.spans[i++]) starts.push(k);
  const spans = [], bones = [], bind = [], points = [], arms = [];
  for (const v of used) {
    spans.push(rig.spans[v]);
    arms.push(Math.round(arm[v] * 255));
    points.push(...rest.subarray(3 * v, 3 * v + 3));
    for (let k = starts[v]; k < starts[v] + rig.spans[v]; k++) {
      bones.push(rig.bones[k]);
      bind.push(...rig.bind.subarray(4 * k, 4 * k + 4));
    }
  }
  total += save(`body-${name}`, { joints: rig.joints.map((j) => { const r = restOf(j, name); return { name: j, rot: r.rot.toArray(), origin: r.origin.toArray() }; }), scale: POS }, {
    bind: i16(bind, POS), rest: i16(points, POS), indices: Uint16Array.from(small, (v) => place.get(v)),
    spans: Uint8Array.from(spans), bones: Uint8Array.from(bones), arm: Uint8Array.from(arms),
  });
}
console.log(`هيئات المجسّم: ${Math.round(total / 1024)} ك.ب`);

/* الحركات */
let clips = 0;
let skew = 0;
for (const clip of new Set(MOVES.map((m) => m.clip))) {
  const b = readFileSync(join(from, `clips/${clip}-male.bin`));
  const start = b.readUInt32LE(4);
  const head = JSON.parse(b.subarray(8, start).toString().replace(/[\0 ]+$/, ''));
  const body = b.subarray(start);
  const depth = cut(body, head.layout.depth, Float32Array);
  const good = cut(body, head.layout[head.paths.good], Float32Array);
  const turn = [], move = [];
  const m = new Matrix4(), q = new Quaternion();
  for (let i = 0; i < good.length; i += 12) {
    const r = good.subarray(i, i + 12);
    m.set(r[0], r[1], r[2], 0, r[4], r[5], r[6], 0, r[8], r[9], r[10], 0, 0, 0, 0, 1);
    q.setFromRotationMatrix(m).normalize();
    const back = new Matrix4().makeRotationFromQuaternion(q).elements;
    for (let a = 0; a < 3; a++) for (let c = 0; c < 3; c++) skew = Math.max(skew, Math.abs(back[4 * c + a] - r[4 * a + c]));
    turn.push(q.x, q.y, q.z, q.w);
    move.push(r[3], r[7], r[11]);
  }
  if (head.prop || head.rigid || (head.parts ?? []).length || head.pieces) throw new Error(`${clip}: أداة غير مدعومة`);
  const arrays = { depth: Float32Array.from(depth), turn: i16(turn, UNIT), move: i16(move, POS) };
  let set = null;
  if (head.stationary) {
    const h = JSON.parse(readFileSync(join(from, `equipment/${head.stationary}.json`), 'utf8'));
    const e = readFileSync(join(from, `equipment/${head.stationary}.bin`));
    set = { counts: h.counts, colors: h.colors };
    arrays.setAt = i16(cut(e, h.layout.positions, Float32Array), POS);
    arrays.setOut = i16(cut(e, h.layout.normals, Float32Array), UNIT);
    arrays.setFaces = cut(e, h.layout.indices, Uint16Array);
  }
  clips += save(clip, { body: head.rig.replace(/^body-|-male$/g, ''), fps: head.fps, scale: POS, unit: UNIT, camera: head.camera, shadows: head.shadows ?? [], set }, arrays);
}
console.log(`الحركات: ${Math.round(clips / 1024)} ك.ب، أكبر انحراف عن الدوران ${skew.toFixed(5)}`);
