/**
 * فكّ ملفات public/moves وتحريك المجسّم. لا يحتاج إلى متصفّح ولا إلى three.
 * الطريقة من مشغّل TalktoFit 3D Exercises (MIT): مزج خطّي للجسم، ومزج بالرباعيات الثنائية للذراع حتى لا تنضغط عند اللفّ.
 */
type Layout = Record<string, [number, number]>;
export class Pack<H> {
  readonly head: H & { layout: Layout };
  private body: ArrayBuffer;
  constructor(buffer: ArrayBuffer) {
    const size = new DataView(buffer).getUint32(0, true);
    this.head = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, size)));
    this.body = buffer.slice(4 + size);
  }
  private at(name: string) {
    const place = this.head.layout[name];
    if (!place) throw new Error(`قسم ناقص: ${name}`);
    return place;
  }
  u8 = (name: string) => new Uint8Array(this.body, ...this.at(name));
  u16 = (name: string) => new Uint16Array(this.body, ...this.at(name));
  f32 = (name: string) => new Float32Array(this.body, ...this.at(name));
  /** أعداد ١٦ بت تعود إلى قيمتها. */
  scaled(name: string, scale: number): Float32Array {
    return Float32Array.from(new Int16Array(this.body, ...this.at(name)), (v) => v / scale);
  }
}
export interface RigHead {
  joints: { name: string; rot: number[]; origin: number[] }[];
  scale: number;
}
export interface ClipHead {
  body: string;
  fps: number;
  scale: number;
  unit: number;
  camera: { center: number[]; from: number[]; height: number; width: number };
  shadows: [number, number, number, number][];
  set: { counts: number[]; colors: number[] } | null;
}

/** q ثم p: ضرب رباعيّتين إلى out. */
function times(a: ArrayLike<number>, b: ArrayLike<number>, out: Float64Array, at = 0) {
  const [ax, ay, az, aw, bx, by, bz, bw] = [a[0]!, a[1]!, a[2]!, a[3]!, b[0]!, b[1]!, b[2]!, b[3]!];
  out[at] = aw * bx + ax * bw + ay * bz - az * by;
  out[at + 1] = aw * by - ax * bz + ay * bw + az * bx;
  out[at + 2] = aw * bz + ax * by - ay * bx + az * bw;
  out[at + 3] = aw * bw - ax * bx - ay * by - az * bz;
}
/** يدوّر النقطة v بالرباعيّة q. */
function turned(q: ArrayLike<number>, v: ArrayLike<number>, out: Float64Array) {
  const [x, y, z, w, a, b, c] = [q[0]!, q[1]!, q[2]!, q[3]!, v[0]!, v[1]!, v[2]!];
  const [s, t, u] = [2 * (y * c - z * b), 2 * (z * a - x * c), 2 * (x * b - y * a)];
  out[0] = a + w * s + y * u - z * t;
  out[1] = b + w * t + z * s - x * u;
  out[2] = c + w * u + x * t - y * s;
}

export class Skin {
  readonly points: Float32Array;
  readonly normals: Float32Array;
  readonly indices: Uint16Array;
  readonly rest: Float32Array;
  readonly arm: Float32Array;
  readonly frames: number;
  private joints: RigHead['joints'];
  private depth: Float32Array;
  private turn: Float32Array;
  private move: Float32Array;
  private keys: number;
  private spans: Uint8Array;
  private bones: Uint8Array;
  private bind: Float32Array;
  private isArm: Uint8Array;
  private matrix: Float64Array;
  private real: Float64Array;
  private dual: Float64Array;

  constructor(rig: Pack<RigHead>, clip: Pack<ClipHead>) {
    this.joints = rig.head.joints;
    const n = this.joints.length;
    this.depth = clip.f32('depth');
    this.frames = this.depth.length;
    this.turn = clip.scaled('turn', clip.head.unit);
    this.move = clip.scaled('move', clip.head.scale);
    this.keys = this.turn.length / 4 / n;
    if (!Number.isInteger(this.keys) || this.keys < 2) throw new Error('حركة تالفة');
    this.spans = rig.u8('spans');
    this.bones = rig.u8('bones');
    this.bind = rig.scaled('bind', rig.head.scale);
    this.rest = rig.scaled('rest', rig.head.scale);
    this.arm = Float32Array.from(rig.u8('arm'), (v) => v / 255);
    this.indices = rig.u16('indices');
    this.points = new Float32Array(this.spans.length * 3);
    this.normals = new Float32Array(this.spans.length * 3);
    this.isArm = new Uint8Array(this.spans.length);
    this.matrix = new Float64Array(n * 12);
    this.real = new Float64Array(n * 4);
    this.dual = new Float64Array(n * 4);
    const bends = this.joints.map((j) => /^(upper|fore)/.test(j.name));
    for (let i = 0, k = 0; i < this.spans.length; i++)
      for (let end = k + this.spans[i]!; k < end; k++)
        if (this.spans[i]! > 1 && this.bind[4 * k + 3]! > 0 && bends[this.bones[k]!]) this.isArm[i] = 1;
  }

  /** الوضعية عند إطار، ولو كان بين إطارين. الحركة دائرة: آخرها يتصل بأولها. */
  pose(frame: number) {
    const f = ((frame % this.frames) + this.frames) % this.frames;
    const i = Math.floor(f);
    const now = this.depth[i]!;
    const next = this.depth[(i + 1) % this.frames]!;
    // قفزة من آخر المسار إلى أوله ليست حركة
    const depth = Math.abs(next - now) > 0.5 ? now : now + (next - now) * (f - i);
    this.place(Math.min(1, Math.max(0, depth)) * (this.keys - 1));
    this.bend();
    this.shade();
  }

  private place(at: number) {
    const { joints, turn, move, matrix, real, dual } = this;
    const n = joints.length;
    const k = Math.min(Math.floor(at), this.keys - 2);
    const part = at - k;
    const q = new Float64Array(4);
    const v = new Float64Array(3);
    for (let j = 0; j < n; j++) {
      const a = 4 * (n * k + j);
      const b = a + 4 * n;
      const same = turn[a]! * turn[b]! + turn[a + 1]! * turn[b + 1]! + turn[a + 2]! * turn[b + 2]! + turn[a + 3]! * turn[b + 3]! < 0 ? -1 : 1;
      for (let c = 0; c < 4; c++) q[c] = turn[a + c]! * (1 - part) + same * turn[b + c]! * part;
      const size = Math.hypot(...q);
      for (let c = 0; c < 4; c++) q[c] = q[c]! / size;
      const p = 3 * (n * k + j);
      const [tx, ty, tz] = [0, 1, 2].map((c) => move[p + c]! * (1 - part) + move[p + 3 * n + c]! * part) as [number, number, number];
      const [x, y, z, w] = q as unknown as [number, number, number, number];
      matrix.set([
        1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), tx,
        2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), ty,
        2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y), tz,
      ], 12 * j);
      const { rot, origin } = joints[j]!;
      times(q, [-rot[0]!, -rot[1]!, -rot[2]!, rot[3]!], real, 4 * j);
      const r = real.subarray(4 * j, 4 * j + 4);
      turned(r, origin, v);
      times([(tx - v[0]!) / 2, (ty - v[1]!) / 2, (tz - v[2]!) / 2, 0], r, dual, 4 * j);
    }
  }

  private bend() {
    const { spans, bones, bind, matrix: m, real, dual, rest, points, isArm } = this;
    const q = new Float64Array(4);
    const d = new Float64Array(4);
    const v = new Float64Array(3);
    for (let i = 0, k = 0; i < spans.length; i++) {
      const end = k + spans[i]!;
      let x = 0, y = 0, z = 0;
      if (isArm[i]) {
        q.fill(0);
        d.fill(0);
        for (; k < end; k++) {
          const e = 4 * bones[k]!;
          let w = bind[4 * k + 3]!;
          if (q[0]! * real[e]! + q[1]! * real[e + 1]! + q[2]! * real[e + 2]! + q[3]! * real[e + 3]! < 0) w = -w;
          for (let c = 0; c < 4; c++) {
            q[c] = q[c]! + w * real[e + c]!;
            d[c] = d[c]! + w * dual[e + c]!;
          }
        }
        const size = Math.hypot(q[0]!, q[1]!, q[2]!, q[3]!) || 1;
        for (let c = 0; c < 4; c++) {
          q[c] = q[c]! / size;
          d[c] = d[c]! / size;
        }
        turned(q, rest.subarray(3 * i, 3 * i + 3), v);
        times(d, [-q[0]!, -q[1]!, -q[2]!, q[3]!], d);
        x = v[0]! + 2 * d[0]!;
        y = v[1]! + 2 * d[1]!;
        z = v[2]! + 2 * d[2]!;
      } else
        for (; k < end; k++) {
          const e = 12 * bones[k]!;
          const [a, b, c, w] = [bind[4 * k]!, bind[4 * k + 1]!, bind[4 * k + 2]!, bind[4 * k + 3]!];
          x += m[e]! * a + m[e + 1]! * b + m[e + 2]! * c + m[e + 3]! * w;
          y += m[e + 4]! * a + m[e + 5]! * b + m[e + 6]! * c + m[e + 7]! * w;
          z += m[e + 8]! * a + m[e + 9]! * b + m[e + 10]! * c + m[e + 11]! * w;
        }
      points[3 * i] = x;
      points[3 * i + 1] = y;
      points[3 * i + 2] = z;
    }
  }

  private shade() {
    const { points: p, normals: n, indices } = this;
    n.fill(0);
    for (let t = 0; t < indices.length; t += 3) {
      const [a, b, c] = [3 * indices[t]!, 3 * indices[t + 1]!, 3 * indices[t + 2]!];
      const [ux, uy, uz] = [p[b]! - p[a]!, p[b + 1]! - p[a + 1]!, p[b + 2]! - p[a + 2]!];
      const [vx, vy, vz] = [p[c]! - p[a]!, p[c + 1]! - p[a + 1]!, p[c + 2]! - p[a + 2]!];
      const [x, y, z] = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
      n[a] = n[a]! + x; n[a + 1] = n[a + 1]! + y; n[a + 2] = n[a + 2]! + z;
      n[b] = n[b]! + x; n[b + 1] = n[b + 1]! + y; n[b + 2] = n[b + 2]! + z;
      n[c] = n[c]! + x; n[c + 1] = n[c + 1]! + y; n[c + 2] = n[c + 2]! + z;
    }
    for (let i = 0; i < n.length; i += 3) {
      const size = Math.hypot(n[i]!, n[i + 1]!, n[i + 2]!) || 1;
      n[i] = n[i]! / size; n[i + 1] = n[i + 1]! / size; n[i + 2] = n[i + 2]! / size;
    }
  }
}
