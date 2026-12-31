/** مسرح ثلاثي الأبعاد لمجسّم واحد. يُحمَّل عند الحاجة فقط، فلا يثقل فتح التطبيق. */
import {
  BufferAttribute, BufferGeometry, CanvasTexture, Color, DirectionalLight, DoubleSide, Group, HemisphereLight, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Scene, Vector3, WebGLRenderer,
} from 'three';
import { Pack, Skin, type ClipHead, type RigHead } from './body.ts';

const files = new Map<string, Promise<ArrayBuffer>>();
function file(name: string): Promise<ArrayBuffer> {
  let p = files.get(name);
  if (!p) {
    p = fetch(`./moves/${name}.bin`).then((r) => {
      if (!r.ok || !r.body) throw new Error(`${r.status}`);
      return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    });
    p.catch(() => files.delete(name));
    files.set(name, p);
  }
  return p;
}

const FOV = 8;
const HEIGHT = 1.82;
const clothes = { skin: new Color(0xc3ccd4), shirt: new Color(0x2aa583), shorts: new Color(0x22343f), shoes: new Color(0xf2f4f5) };
/** اللباس يُلوَّن على المجسّم بموضع كل نقطة في وضعية الوقوف، فتبقى حوافه في مكانها مع الحركة. */
function dressed(): MeshStandardMaterial {
  const m = new MeshStandardMaterial({ roughness: 0.75, side: DoubleSide });
  m.onBeforeCompile = (s) => {
    for (const [k, v] of Object.entries(clothes)) s.uniforms[`c_${k}`] = { value: v };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 rest;\nattribute float arm;\nvarying vec3 vRest;\nvarying float vArm;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = rest;\nvArm = arm;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vRest;\nvarying float vArm;\nuniform vec3 c_skin, c_shirt, c_shorts, c_shoes;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        float up = vRest.y / ${HEIGHT.toFixed(2)};
        vec3 wear = c_skin;
        if (vArm > 0.5) { if (up > 0.665) wear = c_shirt; }
        else if (up < 0.045) wear = c_shoes;
        else if (up > 0.285 && up < 0.555) wear = c_shorts;
        else if (up >= 0.555 && up < 0.835) wear = c_shirt;
        diffuseColor.rgb = wear;`);
  };
  return m;
}

function shadow(spots: ClipHead['shadows']): Mesh {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const px = 256 / 2.5;
  for (const [x, z, r, a] of spots) {
    const [cx, cy, cr] = [(x + 1.25) * px, (z + 1.25) * px, r * px];
    const fade = g.createRadialGradient(cx, cy, 0, cx, cy, cr);
    fade.addColorStop(0, `rgba(0,0,0,${a * 1.4})`);
    fade.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = fade;
    g.fillRect(0, 0, 256, 256);
  }
  const mesh = new Mesh(new PlaneGeometry(2.5, 2.5), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false }));
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}
/** الحصيرة أو الدرجة أو الحائط. */
function furniture(clip: Pack<ClipHead>): Mesh {
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(clip.scaled('setAt', clip.head.scale), 3));
  g.setAttribute('normal', new BufferAttribute(clip.scaled('setOut', clip.head.unit), 3));
  g.setIndex(new BufferAttribute(clip.u16('setFaces'), 1));
  let at = 0;
  const { counts, colors } = clip.head.set!;
  return new Mesh(g, colors.map((color, i) => {
    const count = counts[i]!;
    g.addGroup(at, count, i);
    at += count;
    return new MeshStandardMaterial({ color, roughness: 0.7, side: DoubleSide });
  }));
}

export class Stage {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(FOV, 1, 0.1, 100);
  private loaded: { skin: Skin; clip: ClipHead; body: BufferGeometry; group: Group } | null = null;
  private wanted = '';
  private raf = 0;
  private last = 0;
  private frame = 0;
  private spin = 0;
  private playing = false;
  speed = 1;
  private watch: ResizeObserver;
  private canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(2, devicePixelRatio));
    this.scene.add(new HemisphereLight(0xffffff, 0xaab6c2, 1.6));
    for (const [power, x, y, z] of [[2.1, -2.5, 5, 3.5], [0.9, 2, 2, -3], [0.5, 1, 0, 2]] as const) {
      const light = new DirectionalLight(0xffffff, power);
      light.position.set(x, y, z);
      this.scene.add(light);
    }
    this.watch = new ResizeObserver(() => this.resize());
    this.watch.observe(canvas);
  }

  /** false = طُلب غيرها أثناء التحميل. */
  async load(name: string): Promise<boolean> {
    this.wanted = name;
    const clip = new Pack<ClipHead>(await file(name));
    const rig = new Pack<RigHead>(await file(`body-${clip.head.body}`));
    if (this.wanted !== name) return false;
    this.clear();
    const skin = new Skin(rig, clip);
    const body = new BufferGeometry();
    body.setAttribute('position', new BufferAttribute(skin.points, 3));
    body.setAttribute('normal', new BufferAttribute(skin.normals, 3));
    body.setAttribute('rest', new BufferAttribute(skin.rest, 3));
    body.setAttribute('arm', new BufferAttribute(skin.arm, 1));
    body.setIndex(new BufferAttribute(skin.indices, 1));
    const figure = new Mesh(body, dressed());
    figure.frustumCulled = false;
    const group = new Group();
    group.add(figure);
    if (clip.head.shadows.length) group.add(shadow(clip.head.shadows));
    if (clip.head.set) group.add(furniture(clip));
    this.scene.add(group);
    this.loaded = { skin, clip: clip.head, body, group };
    this.frame = 0;
    this.spin = 0;
    this.resize();
    return true;
  }
  set running(on: boolean) {
    this.playing = on;
    this.last = 0;
    this.wake();
  }
  /** part من ٠ إلى ١. */
  seek(part: number) {
    if (this.loaded) this.frame = part * this.loaded.skin.frames;
    this.wake();
  }
  turn(radians: number) {
    this.spin += radians;
    this.wake();
  }
  dispose() {
    this.wanted = '';
    cancelAnimationFrame(this.raf);
    this.watch.disconnect();
    this.clear();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }

  private clear() {
    if (!this.loaded) return;
    this.scene.remove(this.loaded.group);
    this.loaded.group.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      o.geometry.dispose();
      for (const m of [o.material].flat()) {
        if (m instanceof MeshBasicMaterial) m.map?.dispose();
        m.dispose();
      }
    });
    this.loaded = null;
  }
  private resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.wake();
  }
  private look() {
    const { center, from, height, width } = this.loaded!.clip.camera;
    const target = new Vector3(...center);
    const size = Math.max(height, width / this.camera.aspect);
    const dir = new Vector3(...from).normalize().applyAxisAngle(new Vector3(0, 1, 0), this.spin);
    this.camera.position.copy(target).addScaledVector(dir, size / (2 * Math.tan((FOV * Math.PI) / 360)));
    this.camera.lookAt(target);
  }
  private wake() {
    this.raf ||= requestAnimationFrame((t) => this.tick(t));
  }
  private tick(t: number) {
    this.raf = 0;
    if (!this.loaded) return;
    const passed = this.last ? Math.min(0.1, (t - this.last) / 1000) : 0;
    this.last = t;
    const { skin, clip, body } = this.loaded;
    if (this.playing) this.frame = (this.frame + passed * clip.fps * this.speed) % skin.frames;
    skin.pose(this.frame);
    body.getAttribute('position').needsUpdate = true;
    body.getAttribute('normal').needsUpdate = true;
    this.look();
    this.renderer.render(this.scene, this.camera);
    if (this.playing) this.wake();
  }
}
