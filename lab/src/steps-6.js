// خطوات العمل: الصف السادس
import { v3, small, ar } from './stage.js';
import { g, one, wt, hit, rec, seen } from './steps-kit.js';
const pick = t => hit(t, `اختر «${t}» من الأزرار.`);

/* ── القوى والحركة (٤) ── */
const obj = (S, i) => S.X.O[i], hook = (S, i, t) => ({ t, from: g(i, 0, .5), to: S => S.X.hp().add(v3(0, -obj(S, i).h + .5, 0)) }), pan = (S, i, t) => ({ t, from: g(i, 0, .5), to: S => S.X.pp().add(v3(0, .5, 0)) }), idx = (S, f) => S.X.O.findIndex(f), hung = seen(S => S.X.hung), LN = { moon: 'القمر', earth: 'الأرض' };
export const weight = [
  { steps: [one(S => S.st.w !== 'earth' ? pick(LN.earth) : hook(S, idx(S, o => o.m === 1000), 'اسحب كيس الأرز، كتلته ١٠٠٠ غم، وعلّقه في خطّاف الميزان الزنبركي.'))] },
  { steps: [one(S => S.X.hung?.m !== 1000 ? hook(S, idx(S, o => o.m === 1000), 'علّق كيس الأرز في خطّاف الميزان الزنبركي.') : pick(LN.moon))] },
  { steps: [one(S => { const { X } = S, L = hung(S); if (X.hung && !L.has(X.hung) && X.seen[X.hung.n]) return rec(); const o = X.O.find(o => X.seen[o.n] && !L.has(o)) || X.O.find(o => !L.has(o)) || X.O[0], i = X.O.indexOf(o); return X.seen[o.n] ? hook(S, i, 'الآن علّق الجسم نفسه في خطّاف الميزان الزنبركي.') : pan(S, i, 'اسحب جسماً إلى كفّة الميزان لتقيس كتلته.'); })] }];

const PULL = 'ابدأ الشدّ', MID = 'أعد العربة إلى الوسط', side = (S, f, s) => { const o = S.X.P.find(o => !o.side && o.f === f) || S.X.P.find(o => o.side !== s && o.f === f), n = { 100: 'طفلاً', 200: 'فتى', 300: 'رجلاً' }[f]; return { t: `اسحب ${n} إلى طرف الحبل ${s > 0 ? 'الأيمن' : 'الأيسر'}.`, from: g(o.i, 0, .6), to: () => v3(S.X.x + s * (small ? 2.4 : 3.4), .6, -.6) }; }, off = (S, o) => ({ t: 'أبعد هذا اللاعب عن الحبل.', from: g(o.i, 0, .6), to: () => o.home.clone().add(v3(0, .6, 0)) });
const team = (S, L, R) => { const want = { [-1]: [...L], 1: [...R] }; for (const o of S.X.P) if (o.side) { const k = want[o.side].indexOf(o.f); if (k < 0) return off(S, o); want[o.side].splice(k, 1); } return want[-1].length ? side(S, want[-1][0], -1) : want[1].length ? side(S, want[1][0], 1) : null; };
const pullOn = (S, q) => q || (Math.abs(S.X.x) > .05 && !S.st.go ? hit(MID, 'اضغط «أعد العربة إلى الوسط».') : S.st.go ? null : hit(PULL));
export const tug = [
  { steps: [one(S => pullOn(S, team(S, [300], [300])) || wt('راقب العربة.'))] },
  { steps: [one(S => S.st.go && !S.X.P.some(o => o.side > 0 && o.f === 100) ? side(S, 100, 1) : pullOn(S, team(S, [300], [300, 100])) || wt('راقب العربة وهي تتحرّك نحو القوّة الأكبر.'))] },
  { steps: [one(S => pullOn(S, team(S, [300], [100, 100, 100])) || wt('راقب العربة.'))] }];

const RB = 'أعد الكرة', TURN = 'أدر الكتاب', shot = (S, t) => S.X.vel.length() > .05 ? wt('راقب الكرة حتى تتوقّف.') : { t, from: g(0), to: S => { const q = S.X.pos; return v3(Math.min(q.x + 3, 6.4), .5, q.z * .4); } };
export const kick = [
  { steps: [one(S => S.st.m !== 'kick' ? pick('اركل') : S.X.pos.x > 3 && S.X.vel.length() < .05 ? hit(RB) : shot(S, 'ضع إصبعك على الكرة، واسحب السهم نحو المرمى، ثم اترك.'))] },
  { steps: [one(S => { const { X } = S; if (X.vel.length() > .05) return wt('راقب الكرة وهي تصطدم بالكتاب.'); if (X.pos.distanceTo(v3(-3.6, 0, 0)) > .3) return hit(RB, 'اضغط «أعد الكرة» لتعود إلى بدايتها.'); const b = S.grabs[1].o.position; return Math.abs(b.z) > .5 || b.x < -2 || b.x > 2.5 ? { t: 'اسحب الكتاب إلى طريق الكرة.', from: g(1, 0, .1), to: () => v3(.2, .2, 0) } : S.st.a % 90 < 25 ? hit(TURN, 'اضغط «أدر الكتاب» ليقف مائلاً في طريق الكرة.') : shot(S, 'اركل الكرة نحو الكتاب: اسحب السهم ثم اترك.'); })] },
  { steps: [one(S => S.st.m !== 'press' ? pick('اضغط') : { t: 'ضع إصبعك على الكرة واسحب إلى أسفل لتضغطها.', from: g(0), to: S => g(0, 0, small ? -3.2 : -1.8)(S), hold: 1.5 })] }];

const REL = 'اترك العلبة', FN = { sand: 'ورق صنفرة', soap: 'خشب عليه صابون', film: 'بلاستيك شفاف', wood: 'لوح خشبي', card: 'ورق مقوّى', tissue: 'منديل ورقي' }, ramp = (h, t) => ({ t, from: g(0), to: S => g(0, 0, (h - S.st.h) / 100 * S.X.u)(S) }), ran = seen(S => S.st.k);
const slip = (S, k, h) => S.X.run ? wt('انتظر حتى تقف العلبة.') : S.st.k !== k ? pick(FN[k]) : Math.abs(S.st.h - h) > 1 ? ramp(h, h > S.st.h ? 'اسحب المقبض إلى أعلى لترفع المنحدر.' : 'اسحب المقبض إلى أسفل لتخفض المنحدر.') : hit(REL);
export const friction = [
  { steps: [one(S => S.st.k === 'soap' ? slip(S, 'soap', 40) : slip(S, 'soap', S.st.h))] },
  { steps: [one(S => slip(S, 'sand', 30))] },
  { steps: [one(S => { const L = ran(S), k = !L.has(S.st.k) ? S.st.k : ['wood', 'film', 'card', 'sand', 'tissue', 'soap'].find(k => !L.has(k)) ?? 'wood'; return !S.X.run && S.X.done && S.st.h === 30 && !L.has(S.st.k) ? rec() : S.X.run || S.st.k !== k ? slip(S, k, 30) : S.st.h !== 30 ? ramp(30, 'أعد المنحدر إلى ارتفاع ٣٠ سم ليكون الاختبار عادلاً.') : hit(REL); })] }];

const DIA = 'قطر المظلّة', BOTH = 'أسقطهما معاً', MAN = ['المظلّي الأيسر', 'المظلّي الأيمن'], fall = S => S.X.C.some(o => o.fall), lift = i => ({ t: `ارفع ${MAN[i]} إلى خطّ الانطلاق ثم اتركه.`, from: g(i, 0, .8), to: g(i, 0, 8.3) }), dia = (S, i, v, t) => S.st.sel !== i ? pick(i ? 'الأيمن' : 'الأيسر') : { t, sl: DIA, v };
export const chute = [
  { steps: [one(S => fall(S) ? wt('راقب المظلّي وزمن هبوطه.') : S.st.q[S.st.sel].r < 60 ? dia(S, S.st.sel, 60, 'حرّك منزلق «قطر المظلّة» إلى أكبر قطر.') : lift(S.st.sel))] },
  { steps: [one(S => fall(S) ? wt('أيّهما يصل أولاً؟') : S.st.q[0].r >= S.st.q[1].r ? S.st.q[1].r < 60 ? dia(S, 1, 60, 'اجعل مظلّة الأيمن كبيرة.') : dia(S, 0, 20, 'اجعل مظلّة الأيسر أصغر من مظلّة الأيمن.') : S.st.q[0].w !== S.st.q[1].w ? S.st.sel ? pick('الأيسر') : pick('خفيفة') : hit(BOTH))] },
  { steps: [one(S => { const { X, st } = S, i = st.sel, q = st.q[i], D = X.rowsW[q.w] || new Set(), l = X.log[X.log.length - 1]; if (fall(S)) return wt('انتظر حتى يصل المظلّي إلى الأرض.'); if (l && l.r === q.r && l.w === q.w && !D.has(q.r)) return rec(); return D.has(q.r) ? { t: 'غيّر «قطر المظلّة» إلى قطر آخر.', sl: DIA, v: [60, 40, 20, 50, 30].find(r => !D.has(r)) ?? 10 } : lift(i); })] }];

/* ── الكهرباء (٥) ── */
const clip = (S, k, t) => { const i = S.X.O.findIndex(o => o.k === k); return { t: t || `اسحب ${S.X.O[i].n} إلى الفجوة بين المشبكين.`, from: g(i, 0, .15), to: () => v3(0, .5, -.55) }; }, METAL = 'سبعة معادن', got = seen(S => S.X.on), tr = new Set(), tried = S => { if (S.X.on) tr.add(S.X.on); return tr; };
export const conduct = [
  { steps: [one(S => S.st.set !== 'm' ? pick('مواد مختلفة') : clip(S, S.X.O.find(o => o.set === 'm' && o.c > .9 && o.k !== 'lead').k))] },
  { steps: [one(S => S.st.set !== 'm' ? pick('مواد مختلفة') : (o => ({ ...clip(S, o.k, 'جرّب الأجسام غير المعدنية واحداً بعد الآخر بين المشبكين، وراقب المصباح.') }))(S.X.O.filter(o => o.set === 'm' && o.c < .9 || o.k === 'lead').find(o => o.k !== S.X.on && !tried(S).has(o.k)) || S.X.O.find(o => o.k === 'lead')))] },
  { steps: [one(S => { if (S.st.set !== 'r') return pick(METAL); const L = got(S); return S.X.on && !L.has(S.X.on) ? rec() : clip(S, (S.X.O.find(o => o.set === 'r' && !L.has(o.k)) || S.X.O.find(o => o.set === 'r')).k); })] }];

const NEW = 'بدّل الماء', dip = S => S.X.dip > .4 ? null : { t: 'اسحب الرقاقتين إلى أسفل حتى تنغمسا في الماء.', from: g(0), to: S => g(0, 0, .5 - S.st.y)(S) }, salt = { t: 'اسحب ملعقة الملح إلى أعلى الماء واتركها.', from: g(1, 0, .4), to: () => v3(.1, 3.2, 1) }, wst = seen(S => S.st.w + S.st.salt);
export const water = [
  { steps: [one(S => S.st.w !== 'pure' ? pick('ماء مقطّر') : S.st.salt ? hit(NEW) : dip(S) || wt('راقب المصباح.'))] },
  { steps: [one(S => dip(S) || (S.X.pour > 0 ? wt('راقب المصباح والملح يذوب.') : salt))] },
  { steps: [one(S => { const L = wst(S), k = S.st.w + S.st.salt; return dip(S) || (S.X.pour > 0 ? wt('راقب المصباح والملح يذوب.') : !L.has(k) ? rec() : S.st.salt < 3 ? salt : pick(S.st.w === 'tap' ? 'ماء مقطّر' : 'ماء الصنبور')); })] }];

const CP = { cell: 'خلية ١٫٥ ف', bulb: 'مصباح ١٫٥ ف', bell: 'جرس ٦ ف', sw: 'مفتاح' }, EMP = 'أفرغ اللوحة', CN = { cell: 'خلية', bulb: 'مصباحاً', bell: 'جرساً', sw: 'مفتاحاً' };
const mk = (S, want) => { const n = S.X.n; if (S.X.dead || Object.keys(n).some(k => k !== 'wire' && n[k] > (want[k] || 0))) return hit(EMP, 'اضغط «أفرغ اللوحة» لتبدأ دائرة جديدة.'); const k = Object.keys(want).find(k => (n[k] || 0) < want[k]); if (k) return hit(CP[k], `المس «${CP[k]}» في الصندوق لتضيف ${CN[k]}${want[k] > 1 ? `. المطلوب ${ar(want[k])}` : ''}.`); const i = S.grabs.findIndex(h => h.o.k === 'sw' || S.X.it.some(o => o.k === 'sw' && (o.g === h.o || o.h === h))); return S.X.on ? null : { t: 'المس المفتاح على اللوحة لتغلق الدائرة.', from: g(i, 0, .1) }; };
export const circuit = [{ cell: 1, bulb: 1, sw: 1 }, { cell: 2, bulb: 2, sw: 1 }, { cell: 4, bell: 1, sw: 1 }].map(w => ({ steps: [one(S => mk(S, w) || wt('راقب الدائرة.'))] }));

const DI = ['cu', 'zn', 'card'], DN = { cu: 'قرص نحاس', zn: 'قرص خارصين', card: 'ورقة مبلّلة بالماء المالح' }, ADD = 'أضف: خارصين، ورق، نحاس', EMV = 'فرّغ العمود', put = (S, k) => ({ t: `اسحب ${DN[k]} وضعه فوق العمود.`, from: g(DI.indexOf(k)), to: () => v3(0, .9 + S.st.q.length * .12, 0) }), hts = seen(S => S.st.q.length), good = S => S.st.q.every((k, i) => k === ['zn', 'card', 'cu'][i % 3]);
export const volta = [
  { steps: [one(S => !good(S) || S.st.q.length > 2 ? hit(EMV) : put(S, ['zn', 'card', 'cu'][S.st.q.length]))] },
  { steps: [one(S => good(S) && S.st.q.length % 3 === 0 ? hit(ADD, `اضغط «${ADD}» لتزيد خلية، وكرّر حتى يضيء المصباح.`) : hit(EMV))] },
  { steps: [one(S => { const L = hts(S), n = S.st.q.length; return S.X.V > 0 && !L.has(n) ? rec() : good(S) && n % 3 === 0 && n < 24 ? hit(ADD, `اضغط «${ADD}» ليصير العمود أطول.`) : hit(EMV); })] }];
export default { weight, tug, kick, friction, chute, conduct, water, circuit, volta };
