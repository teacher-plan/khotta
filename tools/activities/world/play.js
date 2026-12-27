// العوالم التي تُلعب من الداخل: غرف المحقّقين، ومختبر الجسور، ورحلة المريخ، وإنقاذ المدرسة، وتحدّي التقدير، والحارس الرقمي.
// واجهة النشاط تبقى مشهدها الأصلي، ويُبنى عالم اللعب عند أول حاجةٍ إليه.
import { T, PI, rnd, grp } from './parts.js';
import { rooms } from './play-rooms.js';
import { bridge } from './play-bridge.js';
import { mars } from './play-mars.js';
import { school } from './play-school.js';
import { estimate } from './play-estimate.js';
import { guard } from './play-guard.js';
import { budget } from './play-budget.js';
import { souq } from './play-souq.js';
import { debate } from './play-debate.js';
import { news } from './play-news.js';
import { inlab } from './play-lab.js';
import { gym } from './play-gym.js';
import { chest } from './play-chest.js';
import { gates } from './play-gates.js';
import { rocket } from './play-rocket.js';
import { circle } from './play-circle.js';
import { paths } from './play-paths.js';
import { fair } from './play-fair.js';
import { story } from './play-story.js';
import { studio } from './play-studio.js';
import { academy } from './play-academy.js';
import { city } from './play-city.js';
import { gallery } from './play-gallery.js';
import { sound } from './play-sound.js';
import { train } from './play-train.js';
import { easel } from './play-easel.js';
import { post } from './play-post.js';
const MAKE = { a07: rooms, a09: bridge, b07: mars, a18: school, b09: estimate, b08: guard, b05: budget, b04: souq, b06: debate, b02: news, b10: inlab, b11: gym, a01: chest, a02: gates, a03: rocket, a04: circle, a05: paths, a10: fair, a11: story, a12: studio, a16: academy, a17: city, a13: gallery, a14: sound, a19: train, a20: easel, a21: post };
export const io = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

export function withPlay(key, home) {
  return ctx => {
    const hg = grp(ctx.g), pg = grp(ctx.g); pg.visible = false;
    const S = home({ ...ctx, g: hg, kid: (...a) => ctx.kidIn(hg, ...a) }) || {}; if (hg.slab) ctx.g.slab = 1;
    const homeTick = S.tick; S.tick = null;
    // خطّ زمني: S.tl(مدّة، f(u من ٠ إلى ١)، عند الانتهاء)
    let lines = []; ctx.tick((t, dt) => { for (const l of lines.slice()) { l.t += dt; l.f(Math.min(1, l.t / l.d)); if (l.t >= l.d) { lines = lines.filter(q => q !== l); l.done && l.done(); } } }); void homeTick;
    S.tl = (d, f, done) => { const l = { t: 0, d, f, done }; lines.push(l); return l; }; S.wait = (d, done) => S.tl(d, () => {}, done); S.clear = () => { lines = []; };
    S.busy = () => pg.visible;
    let P = null; S.play = () => { if (!P) { rnd.seed(77); P = MAKE[key]({ ...ctx, g: pg, S, kid: (...a) => ctx.kidIn(pg, ...a) }); } hg.visible = false; pg.visible = true; return P; };
    S.leave = () => { hg.visible = true; pg.visible = false; S.look = null; S.clear(); ctx.env.goal = 0; P && P.leave && P.leave(); };
    return S;
  };
}
// جسيمات: مطر أو غبار أو قطرات، بصندوقٍ يعيد نفسه
export function flakes(p, n, geo, m, box, step) {
  const im = new T.InstancedMesh(geo, m, n), d = new T.Object3D(), P = [...Array(n)].map(() => new T.Vector3((rnd() - .5) * box[0], rnd() * box[1], (rnd() - .5) * box[2])); im.frustumCulled = false; im.visible = false; p.add(im);
  im.run = (t, dt) => { if (!im.visible) return; P.forEach((q, i) => { step(q, dt, i, t); if (q.y < 0) q.y += box[1]; if (q.y > box[1]) q.y -= box[1]; if (q.x > box[0] / 2) q.x -= box[0]; if (q.x < -box[0] / 2) q.x += box[0]; d.position.copy(q); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); im.instanceMatrix.needsUpdate = true; };
  return im;
}
