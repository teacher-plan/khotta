// خطوات العمل: الصف الحادي عشر
import { v3, small, ar } from './stage.js';
import { g, up, press, slide, one, wt, hit, rec, noted, seen } from './steps-kit.js';
const pos = (S, i) => S.grabs[i].o.position, AGAIN = 'اضغط «دوّن القراءة» مرّة أخرى.', D = Math.PI / 180;
const chip = (t, ok) => press(t, ok, `اختر «${t}» من الأزرار.`), pick = t => hit(t, `اختر «${t}» من الأزرار.`);

/* ── كمّية التحرّك (٥) ── */
const HA = () => -((small ? 3.3 : 5.2) - (small ? 1 : .8)), ST = () => small ? 1.15 : 1.6, KA = 'أعد العربتين', FIRE = 'أطلق', SPR = 'زنبرك', TAPE = 'شريط لاصق', on = (S, n) => S.grabs.slice(2, 5).filter(q => q.o.on === n).length;
const cars = (S, k, a, b, nb) => { const { X, st } = S, p = X.phase(); if (p === 'go' || p === 'hit' || p === 'out') return wt('راقب العربتين قبل التصادم وبعده.'); if (st.k !== k) return pick(k === 'tape' ? TAPE : SPR); if (p === 'done') return hit(KA, 'اضغط «أعد العربتين» لتعودا إلى مكانهما.'); if (on(S, 'B') !== nb && nb !== null) { const i = [2, 3, 4].find(i => nb ? !S.grabs[i].o.on : S.grabs[i].o.on === 'B'); return nb ? { t: 'اسحب ثقلاً وضعه فوق العربة B.', from: g(i, 0, .1), to: S => up(S.grabs[1].o, 1) } : { t: 'أنزل الثقل عن العربة B.', from: g(i, 0, .1), to: () => v3(small ? -2.5 : -5, .1, small ? 3.6 : 2.6) }; } const B = b === 'eq' ? a / (1 + on(S, 'B')) * (1 + on(S, 'A')) : b; if (X.uA() !== a) return { t: `اسحب العربة A إلى الخلف حتى تصير سرعتها ${ar(a)} م/ث.`, from: g(0, 0, .5), to: S => v3(HA() - a / 4 * ST(), pos(S, 0).y + .5, 0) }; if (X.uB() !== B) return { t: 'اسحب العربة B إلى الخلف حتى تتساوى كمّيتا التحرّك، وتشير كل منهما إلى الأخرى.', from: g(1, 0, .5), to: S => v3(-HA() + B / 4 * ST(), pos(S, 1).y + .5, 0) }; return hit(FIRE, 'اضغط «أطلق».'); };
const carsRest = (S, ...q) => S.X.phase() === 'set' && S.X.uB() > 0 ? { t: 'أعد العربة B إلى منتصف المدرج لتبقى ساكنة.', from: g(1, 0, .5), to: S => v3(small ? 1 : .6, pos(S, 1).y + .5, 0) } : cars(S, ...q);
export const collide11 = [
  { steps: [one(S => carsRest(S, 'spring', 3, 0, 0))] }, { steps: [one(S => carsRest(S, 'tape', 3, 0, 0))] }, { steps: [one(S => carsRest(S, 'tape', 3, 0, 1))] }, { steps: [one(S => cars(S, 'tape', 3, 'eq', null))] },
  { steps: [one(S => { const { X } = S, k = X.nt.has(1) ? 0 : 1; return X.phase() === 'done' && X.R && X.R.st === !!k ? rec() : X.phase() === 'done' && X.R && !X.nt.has(X.R.st ? 1 : 0) ? rec() : carsRest(S, k ? 'tape' : 'spring', 3, 0, null); })] }];

const TOP = () => v3((small ? -.7 : 2.1) + .35 + 4.03, 2.6, .8), DROP = 'أفلت الكرة', marble = (S, t = 'اسحب الكرة الزجاجية إلى الفتحة العليا للأنبوب المائل، ثم اتركها.') => S.X.phase() !== 'idle' ? wt('راقب كرة البندول وهي تدفع المؤشّر على المسطرة.') : { t, from: g(1), to: TOP, btn: DROP }, LEN = 'طول الخيط';
export const pend11 = [
  { steps: [one(S => marble(S))] },
  { steps: [one(S => { const { X, st } = S, h = l => X.nt.some(q => Math.abs((q.l > 1 ? q.l / 100 : q.l) - l / 100) < .01); return h(st.l) ? { t: 'حرّك منزلق «طول الخيط» إلى طول آخر.', sl: LEN, v: [20, 30, 50, 60, 40].find(l => !h(l)) } : X.phase() !== 'idle' || !X.d ? marble(S, 'أفلت الكرة الزجاجية من أعلى الأنبوب بهذا الطول.') : rec(); })] },
  { steps: [press('احسب من الميل', S => S.st.calc)] }];

const aim = (S, b) => { const A = S.X.W0, B = pos(S, 1), d = v3(B.x - A.x, 0, B.z - A.z), q = Math.asin(Math.sin(b * D) * .84 / d.length()), u = Math.atan2(d.z, d.x) - q; return v3(A.x - Math.cos(u) * 1.5, A.y, A.z - Math.sin(u) * 1.5); }, puckN = noted(S => S.X.R), BACK = 'أعد الكرتين';
const shoot = (b, t) => S => S.X.phase() === 'go' ? wt('راقب مساري الكرتين والزاوية بينهما.') : S.X.phase() === 'done' ? hit(BACK, 'اضغط «أعد الكرتين» لتضرب من جديد.') : { t, from: g(0), to: S => aim(S, b) };
export const puck11 = [
  { steps: [one(shoot(30, 'اسحب الكرة البيضاء إلى الخلف، وصوّب نحو جانب الحمراء، ثم اتركها.'))] },
  { steps: [one(shoot(0, 'اسحب البيضاء إلى الخلف على خطّ مستقيم مع مركز الحمراء، ثم اتركها.'))] },
  { steps: [one(shoot(45, 'اسحب البيضاء وصوّب حتى تلمس الحمراء عند منتصف جانبها، ثم اتركها.'))] },
  { steps: [one(S => S.X.phase() === 'done' && !puckN(S) && S.X.R?.b >= 5 ? rec() : shoot([35, 55, 25, 45][S.rows()] || 40, 'اضرب الحمراء من جانبها بزاوية مختلفة.')(S))] }];

const JJ = S => Math.sqrt(.343 * .03 * 9.81 * (.05 + .05 * S.X.weights.filter(q => q.on).length)), spin = S => Math.abs(S.X.r() - .7) < .013 ? null : Math.abs(S.st.j - JJ(S)) < .0012 ? wt('انتظر حتى تستقرّ السدادة على الحلقة الخضراء.') : { t: 'حرّك منزلق «قوّة التدوير» حتى تدور السدادة فوق الحلقة الخضراء.', sl: 'قوّة التدوير', v: S => Math.round(JJ(S) * 1000) / 1000 };
export const whirl11 = [
  { steps: [one(S => spin(S) || wt('انتظر قليلاً.'))] },
  { steps: [one(S => { const { X } = S, n = X.weights.filter(q => q.on).length, m = .05 + .05 * n; if (X.nt.some(q => Math.abs(q.m - m) < .01)) { const i = X.weights.findIndex(q => !q.on); return { t: 'اسحب كتلة ٥٠ غ وعلّقها أسفل الخيط.', from: g(i, 0, .1), to: S => up(S.X.hk, -1.2) }; } return X.run() ? wt('انتظر حتى تكتمل ١٠ دورات.') : X.T10 ? rec() : spin(S) || hit('قِس ١٠ دورات', 'اضغط «قِس ١٠ دورات» ليبدأ العدّ.'); })] },
  { steps: [press('حرّر الخيط', () => false, 'اضغط «حرّر الخيط» وراقب اتجاه السدادة.')] }];

const WW = a => Math.sqrt(9.81 / (.5 * Math.cos(a * D))), fly = (a, t) => S => Math.abs(S.st.w - WW(a)) < .03 ? wt('انتظر حتى تستقرّ الطائرة على زاويتها.') : { t, sl: 'السرعة الزاوية', v: Math.round(WW(a) * 50) / 50 };
export const conic11 = [
  { steps: [one(fly(42, 'حرّك منزلق «السرعة الزاوية» إلى اليمين حتى يميل الخيط ٤٢° على المنقلة.'))] },
  { steps: [one(S => { const { X } = S, far = a => X.nt.every(q => Math.abs(q.t - a) > 7), h = X.th(); if (far(h) && h > 6 && Math.abs(S.st.w - WW(h)) < .03) return rec(); if (far(h) && h > 6 && [42, 25, 52, 60, 33].some(a => Math.abs(S.st.w - WW(a)) < .03)) return wt('انتظر حتى تستقرّ الطائرة على زاويتها.'); const a = [42, 25, 52, 60, 33].find(far) || 48; return fly(a, 'غيّر «السرعة الزاوية» حتى تصير الزاوية بعيدة عن القراءات السابقة.')(S); })] },
  { steps: [slide('السرعة الزاوية', 3.6, 'أعد منزلق «السرعة الزاوية» إلى أوّله.', S => S.st.w < 4.3), one(() => wt('انتظر حتى يتدلّى الخيط رأسياً.'))] }];

/* ── الاهتزازات (٧) ── */
const FZ = 'جمّد الحركة', GO = 'تابع الحركة', CU = () => small ? 9 : 14, pull = (a, t) => S => S.X.on && !S.st.fz ? hit(FZ, 'اضغط «جمّد الحركة» لتقف العربة، ثم اسحبها من جديد.') : ({ t, from: S => v3(pos(S, 2).x + .5, pos(S, 2).y + .4, 1), to: S => v3(a * CU() + .5, pos(S, 2).y + .4, 1) }), mm = S => .8 * (1 + S.X.wt.filter(q => q.on).length), PER = S => 2 * Math.sqrt(mm(S) / .8), thaw = S => S.st.fz ? hit(GO, 'اضغط «تابع الحركة» لتهتزّ العربة من جديد.') : null;
const freeze = (ok, t) => S => S.X.A < .03 || !S.X.on ? pull(.15, 'اسحب العربة إلى الجانب ثم اتركها.')(S) : thaw(S) || { ...hit(FZ, t), auto: S => ok(Math.abs(S.X.x) / S.X.A) ? FZ : 'انتظر' };
export const shm11 = [
  { steps: [one(S => S.X.on && Math.abs(S.X.A - .15) < .006 ? thaw(S) || wt('راقب العربة ومنحنى الإزاحة مع الزمن.') : pull(.15, 'اسحب العربة إلى الجانب حتى تقرأ ١٥ سم، ثم اتركها.')(S))] },
  { steps: [one(freeze(u => u < .24, 'اضغط «جمّد الحركة» لحظة تمرّ العربة بالمنتصف.'))] },
  { steps: [one(freeze(u => u > .93, 'اضغط «جمّد الحركة» لحظة تصل العربة إلى أبعد نقطة وتوشك أن تعود.'))] },
  { steps: [one(S => { const { X } = S, h = a => X.nt.some(q => Math.abs(q.A - a) <= .03 && Math.abs(q.m - mm(S)) < .1); return !X.on || h(X.A) ? pull([.15, .08, .19].find(a => !h(a)) ?? .12, 'اسحب العربة إلى سعة مختلفة، ثم اتركها.')(S) : thaw(S) || (X.t < PER(S) + .1 ? wt('انتظر حتى تكمل اهتزازة واحدة.') : rec()); })] },
  { steps: [one(S => { const { X } = S; return !X.wt.some(q => q.on) ? { t: 'اسحب ثقلاً وضعه فوق العربة.', from: g(0, 0, .15), to: () => v3(0, 1.2, 1) } : !X.on ? pull(.15, 'اسحب العربة إلى الجانب ثم اتركها.')(S) : thaw(S) || (X.t < PER(S) + .1 ? wt('انتظر حتى تكمل اهتزازة واحدة.') : rec()); })] }];

const T10 = 'قِس ١٠ اهتزازات', swing = S => !S.X.sw() ? { t: 'اسحب الطرف السفلي للمسطرة جانباً، ثم اتركه.', from: g(0, 0, -1.8, .1), to: g(0, 1.5, -1.8, .1) } : S.X.run() ? wt('انتظر حتى تكتمل ١٠ اهتزازات.') : !S.X.T10 ? hit(T10, 'اضغط «قِس ١٠ اهتزازات» ليبدأ العدّ.') : null;
export const ruler11 = [
  { steps: [one(swing)] },
  { steps: [one(S => { const h = D => S.X.nt.some(q => Math.abs(q.d - (.5 - D / 100)) < .01); return h(S.st.D) ? hit(ar([40, 35, 30, 25, 20].find(d => !h(d)) ?? 20), 'اختر ثقباً آخر من الأزرار.') : swing(S) || rec(); })] },
  { steps: [one(() => hit('٢٠', 'اختر الثقب ٢٠: يبعد ٣٠ سم عن المركز.'))] }];

const bend = t => ({ t, from: g(0), to: g(0, 1.6) }), DKN = { none: 'بلا بطاقة', small: 'بطاقة صغيرة', big: 'بطاقة كبيرة', crit: 'مخمّد السيارة' }, half = (S, k) => S.st.k !== k ? pick(DKN[k]) : !S.X.on ? bend('اسحب الكتلة أعلى الشفرة إلى الجانب، ثم اتركها.') : !S.X.half ? wt('انتظر حتى تنقص السعة إلى النصف.') : null;
export const damp11 = [
  { steps: [one(S => half(S, S.st.k === 'crit' ? 'none' : S.st.k))] },
  { steps: [one(S => half(S, S.X.nt.has('small') ? 'big' : 'small') || rec())] },
  { steps: [one(S => { const q = half(S, 'crit'); return q === null || q.t.startsWith('انتظر') ? wt('راقب الشفرة وهي تعود إلى موضع الاتزان.') : q; })] }];

const REL = 'أطلق الدافع', bart = (S, l) => S.st.l !== l ? hit(ar(l), `اختر طول الدافع ${ar(l)} سم من الأزرار.`) : !S.X.on ? { t: 'اسحب الكرة النحاسية الثقيلة نحوك ثم اتركها.', from: g(0), to: g(0, 0, 0, 1.8), btn: REL } : S.X.t < 9 ? wt('انتظر حتى تتراكم الاهتزازات، وراقب البندول الأكثر اهتزازاً.') : null;
export const barton11 = [
  { steps: [one(S => bart(S, S.st.l) || wt('أيّ بندول هو الأكثر اهتزازاً؟'))] },
  { steps: [one(S => bart(S, 25) || wt('أيّ بندول هو الأكثر اهتزازاً؟'))] },
  { steps: [one(S => bart(S, S.X.nt.has(S.st.l) ? [40, 25, 55, 30, 50].find(l => !S.X.nt.has(l)) ?? 35 : S.st.l) || rec())] }];

/* ── الغازات (٨) ── */
const LX = () => small ? 5.6 : 8, piston = (v, t) => ({ t, from: g(0), to: S => v3(-LX() / 2 - (small ? .3 : .6) + v * LX() + (v > .99 ? .15 : 0), pos(S, 0).y, .5) }), HT = 'الحرارة', CALM = 'انتظر ثلاث ثوانٍ حتى تستقرّ قراءة المقياس.', kn = noted(S => S.X.v.toFixed(2) + S.st.K);
export const kinetic11 = [
  { steps: [slide(HT, 300, 'أعد منزلق «الحرارة» إلى ٣٠٠ كلفن.', S => S.st.K === 300), one(S => S.X.v <= .53 ? wt(CALM) : piston(.5, 'اسحب المكبس الأحمر حتى منتصف الأسطوانة.'))] },
  { steps: [one(S => S.X.v < .98 ? piston(1, 'اسحب المكبس إلى آخر الأسطوانة ليعود الحجم كاملاً.') : S.st.K !== 600 ? { t: 'حرّك منزلق «الحرارة» إلى ٦٠٠ كلفن.', sl: HT, v: 600 } : wt(CALM))] },
  { steps: [press('تتبّع جسيماً', S => S.st.one), one(() => wt('تابع الجسيم المميّز ومساره.'))] },
  { steps: [one(S => kn(S) ? piston([.8, .65, .5, .9][S.rows()] ?? .7, 'اسحب المكبس إلى حجم آخر.') : S.X.calm < 2.6 ? wt(CALM) : rec())] }];

export const boyle11 = [
  { steps: [one(() => ({ t: 'اسحب المكبس إلى أسفل بيدك، ثم اتركه.', from: g(5), to: g(5, 0, -1.8) }))] },
  { steps: [one(S => { const { X } = S, m = X.W.filter(q => q.on).length * .2; if (X.nt.some(q => Math.abs(q.m - m) < .05)) { const i = X.W.findIndex(q => !q.on); return { t: 'اسحب ثقلاً آخر وعلّقه أسفل المكبس.', from: g(i, 0, .15), to: S => S.X.hang() }; } return X.set() ? rec() : wt('انتظر حتى يستقرّ المكبس.'); })] },
  { steps: [press('الضغط مع الحجم', S => S.st.g === 'pv', 'اختر «الضغط مع الحجم» من الأزرار.')] }];

const FLM = 'أشعل أو أطفئ الموقد', ICE = 'أضف ثلجاً', CX = () => small ? 0 : 1.7, warm = S => S.X.on() ? wt('انتظر حتى ترتفع الحرارة.') : { t: 'اسحب الموقد إلى أسفل الكأس.', from: g(0, 0, .5), to: () => v3(CX(), .5, .2), btn: FLM };
const cool = S => S.X.on() ? { t: 'أبعد الموقد عن الكأس.', from: g(0, 0, .5), to: () => small ? v3(-2.7, .5, 2.6) : v3(4.4, .5, 1.6), btn: FLM } : S.X.ice.some(q => q.mel) ? wt('انتظر حتى يذوب المكعّب، وراقب الميزان.') : { t: 'اسحب مكعّب ثلج إلى أعلى الكأس واتركه.', from: g(1), to: () => v3(CX(), 5.75, .4), btn: ICE };
export const charles11 = [{ steps: [one(warm)] }, { steps: [one(S => S.X.hot ? cool(S) : warm(S))] }, { steps: [one(S => { const { X } = S, t = X.t(); return X.nt.every(q => Math.abs(q.t - t) >= 15) ? rec() : t > 96 ? cool(S) : warm(S); })] }];

/* ── دورية الخصائص (٦) ── */
const NEWJ = 'مخبار جديد', EN = ['الصوديوم', 'الماغنيسيوم', 'الألومنيوم', 'الفوسفور', 'الكبريت'], ADDW = 'أضف الماء والكاشف العام';
const burnt = seen(S => S.X.prod), burn = (S, i) => { const { X } = S; return X.prod === i ? X.fire > 0 ? wt('راقب لون اللهب.') : null : X.prod !== null ? hit(NEWJ, 'اضغط «مخبار جديد» قبل العنصر التالي.') : X.sps[i].heat > .85 ? { t: 'أنزل الملعقة الساخنة في مخبار الأكسجين.', from: g(i, 0, .1), to: S => v3(S.X.jx, 1.6, 0) } : { t: `اسحب ملعقة ${EN[i]} إلى لهب الموقد، وأبقها فيه حتى تتوهّج.`, from: g(i, 0, .1), to: S => v3(S.X.bn.position.x, 2, .4), hold: 1.5 }; };
export const burn11 = [{ steps: [one(S => burn(S, 0) || wt('راقب المادّة البيضاء.'))] }, { steps: [one(S => burn(S, 4) || wt('راقب الغاز الناتج.'))] },
  { steps: [one(S => { const { X } = S, L = burnt(S), i = X.prod !== null && !L.has(X.prod) ? X.prod : [4, 0, 1, 2, 3].find(i => !L.has(i)) ?? 0; return burn(S, i) || (!X.w ? hit(ADDW, 'اضغط «أضف الماء والكاشف العام».') : rec()); })] }];

const sodium = S => S.X.nat.on || S.X.nat.h ? wt('راقب حركة الصوديوم على سطح الماء.') : { t: 'اسحب قطعة الصوديوم إلى حوض الماء.', from: g(0), to: S => v3(S.X.ax, .9, S.X.az) }, magn = S => S.X.mg.on ? hit('انتظر يوماً', 'اضغط «انتظر يوماً» مرّتين.') : { t: 'اسحب شريط الماغنيسيوم إلى كأس الماء البارد.', from: g(1), to: S => v3(S.X.mx, 1.8, S.X.mz) };
export const water11 = [{ steps: [one(sodium)] }, { steps: [one(magn)] }, { steps: [one(S => !S.X.nd ? sodium(S) : S.X.day < 2 && !S.X.rm ? magn(S) : rec(S.rows() ? AGAIN : undefined))] }];

const OXN = ['هيدروكسيد الصوديوم', 'أكسيد الماغنيسيوم', 'أكسيد الألومنيوم', 'كلوريد الصوديوم', 'كلوريد الماغنيسيوم', 'كلوريد الألومنيوم'], ox = (S, L, ui = 1) => { const { X } = S, i = L.find(i => !X.pt[i]), j = L.find(i => !X.ui[i]); return i !== undefined ? { t: `اسحب زجاجة ${OXN[i]} إلى أنبوبتها.`, from: g(i, 0, .6), to: S => up(S.X.tb[i], 2.1) } : ui && j !== undefined ? { t: 'اسحب قطّارة الكاشف فوق الأنبوبة، وأبقها حتى تنزل قطرة.', from: g(6), to: S => up(S.X.tb[j], 2.25), hold: 1.5 } : null; };
export const oxide11 = [{ steps: [one(S => ox(S, [0, 1, 2]))] }, { steps: [one(S => ox(S, [3, 4, 5]))] }, { steps: [one(S => ox(S, [0, 1, 2, 3, 4, 5], 0) || hit('رُجّ الأنابيب'))] }];

/* ── حرارة التفاعل (٧) ── */
const tapA = t => one(() => ({ t, from: g(0), btn: 'أضف ٥ مل' }));
export const neut11 = [{ steps: [tapA('المس صنبور السحّاحة لتنزل ٥ مل من الحمض. كرّر حتى ٣٠ مل.')] }, { steps: [tapA('واصل الإضافة ٥ مل في كل مرّة حتى ٥٠ مل.')] }, { steps: [press('مُدّ الخطّين واحسب', S => S.st.c)] }];

const ALN = ['الإيثانول', '١-بروبانول', '١-بيوتانول', '١-بنتانول'], LT = 'أشعل', OFF = 'أطفئ عند ٤٥°', SCR = 'الحاجبان العازلان';
const alc = (S, i, s) => { const { X, st } = S; if (X.done && X.b?.i === i && st.s === s) return rec(); if (X.on) return X.T < 41 ? wt('انتظر حتى تقترب حرارة الماء من ٤٥°.') : { ...hit(OFF, 'اضغط «أطفئ» حين تصل الحرارة إلى ٤٥°.'), auto: S => S.X.T >= 44.6 ? OFF : 'انتظر' }; if (st.s !== s) return hit(SCR, s ? 'اضغط «الحاجبان العازلان» لتقلّل ضياع الحرارة.' : 'اضغط «الحاجبان العازلان» لترفعهما.'); return X.b?.i !== i ? { t: `اسحب موقد ${ALN[i]} إلى أسفل المسعر.`, from: g(i, 0, .5), to: S => v3(S.X.cx, .9, S.X.z) } : hit(LT, 'اضغط «أشعل» لتسخّن الماء.'); };
export const alc11 = [{ steps: [one(S => alc(S, 0, S.st.s))] }, { steps: [one(S => alc(S, S.X.nt.find(q => !q.s)?.i ?? 0, S.X.nt.some(q => !q.s)))] }, { steps: [one(S => alc(S, [0, 1, 2, 3].find(i => !S.X.nt.some(q => q.i === i && q.s)) ?? 0, true))] }];

const HN = ['كربونات البوتاسيوم الهيدروجينية', 'كربونات البوتاسيوم'], hes = (S, i) => S.X.r === null ? { t: `اسحب ${HN[i]} إلى كوب الحمض.`, from: g(i, 0, .4), to: () => v3(small ? 0 : 2, 2.4, .2) } : S.X.k < 1 || S.X.r === i ? wt('انتظر حتى يتوقّف الفوران، وراقب الميزان.') : hit('حمض جديد', 'اضغط «حمض جديد» لتبدأ بحمض غير مستعمل.');
export const hess11 = [{ steps: [one(S => hes(S, 0))] }, { steps: [one(S => hes(S, 1))] }, { steps: [one(S => S.X.got.size < 2 ? hes(S, S.X.got.has(0) ? 1 : 0) : hit('طبّق قانون هسّ'))] }];

/* ── الكيمياء العضوية (٨ و٩) ── */
const AN = { C: 'كربون', O: 'أكسجين' }, SR = { C: 0, H: 1, O: 2 }, H2 = 'أكمل بالهيدروجين', NEWM = 'جزيء جديد', RAW = 'اضغط «جزيء جديد» لتبدأ من ذرّة كربون واحدة.';
const stub = (S, i) => { const W = q => q.t.getWorldPosition(v3(0, 0, 0)), L = S.X.stubs(), o = L.filter(q => q.i !== i).map(W), c = L.filter(q => q.i === i).map(q => { const w = W(q); return [w, Math.min(9, ...o.map(p => S.gap(w, p))) + w.y * .01 + w.z * .02]; }); return c.sort((a, b) => b[1] - a[1])[0]?.[0] || v3(0, 4, .2); };
const build = (S, plan) => { const N = S.X.atoms(), ok = N.every((a, j) => !j || (plan[j - 1] ? a.k === plan[j - 1][0] && N[plan[j - 1][1]].nb.includes(j) : a.k === 'H')); if (!ok || !S.X.stubs().length) return hit(NEWM, RAW); const q = plan[N.length - 1]; return q ? { t: `اسحب ذرّة ${AN[q[0]]} إلى طرف الرابطة المضيء.`, from: g(SR[q[0]]), to: S => stub(S, q[1]) } : hit(H2, 'اضغط «أكمل بالهيدروجين» لتملأ الروابط الباقية.'); };
const mole = L => one(S => build(S, (L.find(q => !S.X.found.has(q[0])) || L[0])[1]));
export const model11 = [{ steps: [mole([['إيثان', [['C', 0]]]])] }, { steps: [mole([['إيثانول', [['C', 0], ['O', 1]]], ['ثنائي ميثيل إيثر', [['O', 0], ['C', 1]]]])] }, { steps: [mole([['بيوتان', [['C', 0], ['C', 1], ['C', 2]]], ['٢-ميثيل بروبان', [['C', 0], ['C', 0], ['C', 0]]]])] }];

const PB = 'اكسر رابطة باي', PB2 = 'أعد تكوين رابطة باي', turn = (i, t, y) => ({ t, from: g(i, .3), to: S => { const q = g(i, .3)(S); return v3(q.x, q.y + (y ?? Math.min(2.8, Math.max(.5, (Math.PI - Math.abs(S.X.a[i])) / .012 / (small ? 40 : 62)))) * (i || !small ? 1 : -1), q.z); } });
export const twist11 = [
  { steps: [one(() => turn(0, small ? 'اسحب الطرف الأيمن من الجزيء العلوي إلى أسفل حتى يدور نصف دورة.' : 'اسحب الطرف الأيمن من الجزيء الأيسر إلى أعلى حتى يدور نصف دورة.'))] },
  { steps: [one(() => ({ ...turn(1, small ? 'اسحب الطرف الأيمن من الجزيء السفلي، وحاول أن تديره.' : 'اسحب الطرف الأيمن من الجزيء الأيمن، وحاول أن تديره.', 2.4), hold: 1 }))] },
  { steps: [one(S => S.X.pi ? hit(PB) : Math.cos(S.X.a[1]) > -.8 ? turn(1, 'اسحب الطرف نفسه الآن حتى يدور نصف دورة.') : hit(PB2, 'اضغط «أعد تكوين رابطة باي».'))] }];

const OVER = 'ضعه فوق الأيسر', BEST = 'ابحث عن أفضل وضع', SW = 'بدّل ذرّتين', SAME = 'ذرّتان متماثلتان', best = S => S.st.o ? { ...hit(BEST, 'أدِر الجزيء بإصبعك حتى تتطابق الذرّات، أو اضغط «ابحث عن أفضل وضع».'), rest: 2500 } : hit(OVER);
export const mirror11 = [
  { steps: [one(best)] },
  { steps: [one(S => S.st.s ? hit(SAME, 'اضغط «ذرّتان متماثلتان» لتلغي التماثل.') : S.X.sw % 2 === 0 ? hit(SW) : best(S))] },
  { steps: [one(S => !S.st.s ? hit(SAME) : S.X.sw % 2 ? hit(SW, 'اضغط «بدّل ذرّتين» لتلغي التبديل السابق.') : best(S))] }];

const hx = () => small ? -3 : -5.2, LIFT = 'ارفع أنبوبة التوصيل', GN = { m: 'ميثان', e: 'إيثين' }, TN = ['الشظية المشتعلة', 'ماء البروم', 'منجنات البوتاسيوم'];
const gather = S => { const { X } = S; return X.n < 3 ? X.hot ? wt('انتظر حتى تمتلئ ثلاث أنابيب بالغاز.') : { t: 'اسحب الموقد إلى أسفل أنبوبة التسخين.', from: g(0, 0, .5), to: () => v3(hx() + .4, 2.2, small ? -1 : -.4) } : X.hot ? !X.lift ? hit(LIFT, 'اضغط «ارفع أنبوبة التوصيل» أولاً حتى لا يندفع الماء.') : { t: 'الآن أبعد الموقد.', from: g(0, 0, .5), to: () => small ? v3(-3, .5, 3.7) : v3(-4.6, .5, 2.9) } : null; };
const tests = (S, k) => { const { X } = S; if (S.st.g !== k) return pick(GN[k]); const q = gather(S); if (q) return q; if (X.tb.some(o => o.test != null && !X.res[k].has(o.test))) return wt('راقب ما يحدث في الأنبوبة.'); const j = [0, 1, 2].find(j => !X.res[k].has(j)), t = X.tb.findIndex(o => o.full && o.test === null); return j === undefined ? wt('راقب النتائج.') : t < 0 ? pick(GN[k]) : { t: `اسحب ${TN[j]} إلى أنبوبة مملوءة بالغاز.`, from: g(j + 1, 0, .4), to: S => up(S.X.tb[t], 2.2) }; };
export const gas11 = [{ steps: [one(S => gather(S) || hit(GN[S.st.g], `اندفع الماء إلى الأنبوبة. اختر «${GN[S.st.g]}» لتجمع الغاز من جديد.`))] }, { steps: [one(S => tests(S, 'm'))] }, { steps: [one(S => tests(S, 'e'))] }];

const UV = 'سلّط الأشعة فوق البنفسجية', MORE = 'أضف جزيئات', kind = (S, t) => S.X.list().filter(q => q.t === t), close = (S, a, L) => [...L].filter(q => q !== a).sort((p, q) => a.position.distanceTo(p.position) - a.position.distanceTo(q.position))[0], merge = (t, a, b) => ({ t, from: () => a.position.clone(), to: () => b.position.clone() });
const chain = S => { const E = kind(S, 'Et')[0], C = kind(S, 'Cl')[0], c2 = kind(S, 'Cl2'), et = kind(S, 'Eth'); return E ? c2.length ? merge('اسحب جذر الإيثيل إلى جزيء كلور Cl₂.', E, close(S, E, c2)) : hit(MORE) : C ? et.length ? merge('اسحب جذر الكلور إلى جزيء إيثان.', C, close(S, C, et)) : hit(MORE) : c2.length ? hit(UV, 'اضغط «سلّط الأشعة فوق البنفسجية» لينشطر جزيء كلور.') : hit(MORE); };
export const radical11 = [{ steps: [one(() => hit(UV))] }, { steps: [one(chain)] }, { steps: [one(chain)] }, { steps: [one(S => { const R = [...kind(S, 'Cl'), ...kind(S, 'Et')]; return R.length > 1 ? merge('اسحب جذراً حرّاً إلى جذر آخر.', R[0], close(S, R[0], R)) : kind(S, 'Cl').length ? chain(S) : kind(S, 'Cl2').length ? hit(UV, 'اضغط «سلّط الأشعة فوق البنفسجية» لينشطر جزيء كلور.') : hit(MORE); })] }];

const NEWX = 'جزيئات جديدة', mark = (S, c, b) => S.X.s === 'p' ? { t: c === 2 ? 'اسحب جزيء HBr إلى الكربون الطرفي CH₂ في الرابطة الثنائية.' : 'اسحب جزيء HBr إلى الكربون الأوسط في الرابطة الثنائية.', from: g(0), to: S => S.X.at(c) } : S.X.s === (c === 2 ? 'c2' : 'c1') ? b ? { t: 'اسحب أيون البروميد إلى الكربون الذي يحمل الشحنة الموجبة.', from: g(1), to: S => S.X.at(c === 2 ? 1 : 2) } : null : hit(NEWX, 'اضغط «جزيئات جديدة» لتبدأ من البروبين.');
export const markov11 = [{ steps: [one(S => mark(S, 2, 0))] }, { steps: [one(S => mark(S, 2, 1))] }, { steps: [one(S => mark(S, 1, 1))] }];

export const silver11 = [
  { steps: [one(() => ({ t: 'اسحب زجاجة نترات الفضة إلى الأنابيب الثلاث، أو اضغط الزرّ.', from: g(3, 0, .8), to: S => up(S.X.tb[1], 3), btn: 'أضف نترات الفضة للجميع' }))] },
  { steps: [one(S => { const i = [2, 1, 0].find(i => !S.X.tm[i] && S.X.c[i] >= .97); return i === undefined ? wt('راقب العلامات خلف الأنابيب حتى تختفي إحداها.') : { t: 'اختفت علامة. المس أنبوبتها لتوقف ساعتها.', from: g(i, 0, 1.4) }; })] },
  { steps: [one(S => rec(S.rows() ? AGAIN : undefined))] }];

/* ── النقل عبر الأغشية (٥) ── */
const CN = ['أصغر مكعب', 'المكعب الثاني', 'المكعب الثالث', 'المكعب الرابع', 'أكبر مكعب'], cube = (S, L) => { const i = L.find(i => !S.X.cb[i].in); return i === undefined ? null : { t: `اسحب ${CN[i]} إلى حوض القلوي.`, from: g(i, 0, .2), to: S => v3(S.X.bx + (small ? 7.6 : 7.8) * ([.08, .2, .36, .57, .83][i] - .5), 1, S.X.bz) }; }, TURN = 'انتظر حتى يتغيّر لون المكعب كله.';
export const agar11 = [
  { steps: [one(S => cube(S, [0, 4]) || wt(TURN))] },
  { steps: [one(S => cube(S, [0, 1, 2, 3, 4]) || (S.X.cb.some((c, i) => S.X.done(i) && !S.X.nt.some(q => q.s === c.s)) ? rec(S.rows() ? AGAIN : undefined) : wt(TURN)))] },
  { steps: [one(S => S.X.cut ? wt('انتظر حتى يتغيّر لون المكعبات الثمانية.') : hit('اقطع مكعب ٤ سم إلى ٨'))] }];

const MOVE = 'أنزل الكيس أو ارفعه', CO = [0, .5, 1, 1.5, 2], CNN = ['الماء المقطّر', 'سكروز ٠٫٥', 'سكروز ١٫٠', 'سكروز ١٫٥', 'سكروز ٢٫٠'], bagY = y => () => v3(small ? 0 : 1.6, y, .1);
const osm = (S, c) => { const { X } = S, i = CO.indexOf(c); return X.c === c ? X.dn ? wt('انتظر ١٠ دقائق، وراقب ارتفاع السائل في الأنبوب.') : { t: 'اسحب الكيس إلى أسفل حتى ينغمر في الماء.', from: g(0), to: bagY(1.9), btn: MOVE } : X.dn ? { t: 'ارفع الكيس من الماء لتغيّر المحلول.', from: g(0), to: bagY(4.1), btn: MOVE } : { t: `اسحب زجاجة ${CNN[i]} إلى الكيس لتملأه.`, from: g(i + 1, 0, .5), to: S => up(S.X.as, -.6) }; };
export const osmo11 = [{ steps: [one(S => osm(S, 2))] }, { steps: [one(S => osm(S, 0))] }, { steps: [one(S => osm(S, CO.slice(1).find(c => !S.X.run.some(r => r.c === c && r.p.length >= 6)) ?? 1))] }];

export const potato11 = [
  { steps: [one(S => { const { cy, bk, bz, w } = S.X, i = cy.findIndex(q => !q.in), j = bk.findIndex((_, j) => !cy.some(q => q.in && q.i === j)); return i >= 0 ? { t: 'اسحب أسطوانة بطاطس إلى كأس فارغة.', from: g(i), to: () => v3(bk[j], 1.6, bz) } : w ? wt('انتظر حتى تمرّ ٣٠ دقيقة.') : hit('انتظر ٣٠ دقيقة'); })] },
  { steps: [one(S => { const { cy, nt, RX0, RZ } = S.X, r = cy.find(q => q.ru), h = q => nt.some(n => Math.abs(n.c - CC[q.i]) < .01), i = cy.findIndex(q => !h(q)); return r && !h(r) ? rec() : { t: 'اسحب أسطوانة من كأسها إلى المسطرة لتقيس طولها.', from: g(Math.max(0, i)), to: () => v3(RX0, .3, RZ) }; })] },
  { steps: [slide('المؤشّر', .34, 'حرّك منزلق «المؤشّر» إلى التركيز الذي يقطع فيه الخطّ الصفر.', () => false)] }];
const CC = [0, .2, .4, .6, .8, 1];

const SUC = 'السكروز', ALLC = 'عُدّها كلها', KEEP = 'انتظر حتى يستقرّ شكل الخلايا.', cells = S => S.X.cl.findIndex(q => q.pl && !q.mk);
export const plasmo11 = [
  { steps: [slide(SUC, 1, 'حرّك منزلق «السكروز» إلى ١٫٠ مول/لتر.', S => S.st.c === 1), one(() => wt(KEEP))] },
  { steps: [one(S => { const { X, st } = S, h = c => X.nt.some(q => Math.abs(q.c - c) < .01), i = cells(S); return h(st.c) ? { t: 'حرّك منزلق «السكروز» إلى تركيز آخر.', sl: SUC, v: [1, .8, .6, .4, .7].find(c => !h(c)) } : X.k < .95 ? wt(KEEP) : i >= 0 ? { t: 'المس كل خلية انسحب غشاؤها عن الجدار لتعدّها، أو اضغط «عُدّها كلها».', from: g(i, 0, .2), btn: ALLC } : rec(); })] },
  { steps: [slide(SUC, .625, 'حرّك منزلق «السكروز» إلى التركيز الذي يقابل ٥٠٪ على الرسم.', S => Math.abs(S.st.c - .625) < .016), one(() => wt(KEEP))] }];

const thru = (S, i, t, f) => S.X.mo[i].go ? wt('راقب الجزيء وهو يعبر الغشاء.') : { t, from: g(i), to: () => f(S.X) }, na = S => thru(S, 1, 'اسحب أيون الصوديوم إلى البروتين القنوي.', X => v3(X.PX.c, X.y0, X.z0)), gl = S => thru(S, 2, 'اسحب الجلوكوز إلى البروتين الحامل.', X => v3(X.PX.g, X.y0, X.z0));
export const memb11 = [{ steps: [one(S => thru(S, 0, 'اسحب الأكسجين إلى طبقتي الدهون، بين البروتينات.', X => v3((X.PX.g + X.PX.p) / 2, X.y0, X.z0)))] }, { steps: [one(S => S.X.ok.has('na') ? gl(S) : na(S))] }, { steps: [one(S => S.X.pt > 0 ? wt('راقب المضخة: ٣ أيونات صوديوم إلى الخارج و٢ بوتاسيوم إلى الداخل.') : thru(S, 3, 'اسحب جزيء ATP إلى أسفل المضخة من داخل الخلية.', X => v3(X.PX.p, X.y0 - .9, X.z0)))] }];

/* ── النقل في النبات (٦) ── */
const FN = { xy: 'خشب', ph: 'لحاء', fb: 'ألياف', ct: 'قشرة', ep: 'بشرة', en: 'بشرة داخلية', rh: 'شعيرة جذرية', up: 'بشرة عليا', pa: 'نسيج عمادي', sp: 'نسيج إسفنجي', st: 'ثغر' }, WH = { s: { ep: [1, .6], ct: [.76, .59] }, r: { en: [.325, 0], ct: [.6, .9], rh: [1, 2.4] } }, LV = { up: [-2, -2.34], pa: [1.6, -1.35], sp: [-2, .4] }, SPI = { xy: 4, ph: 6, fb: 1, st: 1 };
const spotAt = (S, k) => { const { X, st } = S, L = X.org[st.o].sp[k]; if (L?.length) return L[Math.min(L.length - 1, st.o === 's' ? SPI[k] : k === 'st' ? 1 : 0)].getWorldPosition(v3(0, 0, 0)).setY(X.H); if (st.o === 'l') return v3(X.C.x + LV[k][0], X.H, X.C.z + LV[k][1]); const [r, a] = WH[st.o][k]; return v3(X.C.x + Math.cos(a) * r * X.R, X.H, X.C.z + Math.sin(a) * r * X.R); };
const flags = (S, o, n) => { if (S.st.o !== o) return pick(n); const i = S.X.fl.findIndex(q => !q.at); return i < 0 ? wt('اكتملت الأعلام.') : { t: `اسحب علم «${FN[S.X.fl[i].k]}» إلى مكانه.`, from: g(i, 0, .05), to: S => spotAt(S, S.X.fl[i].k).add(v3(0, .05, 0)) }; };
export const tissue11 = [{ steps: [one(S => flags(S, 's', 'الساق'))] }, { steps: [one(S => flags(S, 'r', 'الجذر'))] }, { steps: [one(S => flags(S, 'l', 'الورقة'))] }];

const RUN = 'ابدأ القياس', fan = (S, k, w) => { const { X, st } = S; return st.k !== k ? pick(k === 'r' ? 'إكليل الجبل' : 'الغار') : X.go ? wt('انتظر حتى ينتهي زمن القياس، وراقب الفقاعة.') : X.end && st.w === w ? rec() : st.w !== w ? { t: w > st.w ? 'اسحب المروحة أقرب إلى النبات لتشتدّ الريح.' : 'اسحب المروحة بعيداً عن النبات لتضعف الريح.', from: g(0, 0, .5), to: S => v3(S.X.F0 + (S.X.F1 - S.X.F0) * w / 5, .5, pos(S, 0).z) } : hit(RUN); };
const winds = (S, k) => fan(S, k, [0, 1, 3, 5, 2, 4].find(i => !S.X.nt.some(q => q.k === k && q.i === i)) ?? 0);
export const potom11 = [{ steps: [one(S => fan(S, S.st.k, 0))] }, { steps: [one(S => winds(S, 'r'))] }, { steps: [one(S => winds(S, 'l'))] }];

const ATP = 'ATP متوفّر', load = (S, y, t) => S.X.ld < 2.6 && Math.abs(S.X.v) < .6 ? { t, from: g(0), to: S => v3(S.X.px, y(S), .9), btn: 'حمّل السكروز' } : wt('انتظر، وراقب العصارة وهي تتدفّق.');
export const phloem11 = [
  { steps: [one(S => !S.st.a ? hit(ATP) : load(S, S => S.X.yT, 'اسحب السكروز من الورقة إلى الأنبوب الغربالي. كرّر حتى يبدأ التدفّق.'))] },
  { steps: [one(S => S.st.a ? hit(ATP, 'اضغط «ATP متوفّر» لتوقفه.') : wt('راقب التدفّق وهو يتلاشى.'))] },
  { steps: [press(ATP, S => S.st.a, 'اضغط «ATP متوفّر» لتعيده.'), chip('الدرنة مصدر', S => S.st.d === 'up'), one(S => S.X.v > .3 ? wt('انتظر حتى يهدأ التدفّق السابق.') : load(S, S => S.X.yB, 'اسحب السكروز من الدرنة إلى الأنبوب الغربالي. كرّر حتى يبدأ التدفّق.'))] }];

/* ── النقل في الثدييات (٧) ── */
const MS = [50, 100, 100, 250, 500, 1000, 1000], CLR = 'أزل الكتل', RING = 'حلقة جديدة', hang = (S, i) => ({ t: `اسحب كتلة ${ar(MS[i])} غ إلى الحامل المعلّق.`, from: g(i, 0, .1), to: S => up(S.X.hg, -2.4) });
const vess = (S, k) => { const { X, st } = S; if (st.k !== k) return pick(k === 'a' ? 'الشريان' : 'الوريد'); if (X.bk) return hit(RING); const h = m => X.nt.some(q => q.k === k && q.m === m); if (X.m && !h(X.m)) return rec(); const W = [[0], [0, 1], [0, 1, 2], [0, 1, 3]].find(w => !h(w.reduce((s, i) => s + MS[i], 0))) || [4], i = W.find(i => !X.ms[i].on); return X.ms.some((q, j) => q.on && !W.includes(j)) ? hit(CLR) : hang(S, i ?? 0); };
export const vessel11 = [
  { steps: [one(S => { const { X } = S; if (S.st.k !== 'a') return pick('الشريان'); if (X.m >= 400) return hit(CLR, 'اضغط «أزل الكتل» وراقب الحلقة وهي ترتدّ.'); const i = [3, 1, 0].find(i => !X.ms[i].on && X.m + MS[i] <= 400); return hang(S, i ?? 2); })] },
  { steps: [one(S => vess(S, ['a', 'v'].find(k => S.X.nt.filter(q => q.k === k).length < 4) || 'v'))] },
  { steps: [one(S => { const { X } = S; return S.st.k !== 'v' ? pick('الوريد') : X.bk ? wt('انقطعت الحلقة.') : hang(S, [4, 3, 1, 2, 0].find(i => !X.ms[i].on) ?? 5); })] }];

const BN = { r: 'كرية حمراء', n: 'خلية متعادلة', m: 'خلية وحيدة', l: 'خلية ليمفية' }, SLD = { h: 'سليمة', u: 'لوكيميا', s: 'منجلية' }, cellAt = c => c.getWorldPosition(v3(0, 0, 0));
const count = (S, k) => { if (S.st.s !== k) return pick(SLD[k]); const L = S.X.wh(S.X.decks[k]).filter(c => !c.mk.visible); return L.length ? { t: `المس كل خلية بيضاء لتعدّها. بقي ${ar(L.length)}.`, from: () => cellAt(L[0]) } : rec(); };
export const blood11 = [
  { steps: [one(S => { if (S.st.s !== 'h') return pick(SLD.h); const q = S.X.tg.find(q => !S.X.nm.has(q.k)) || S.X.tg[0], c = S.X.decks.h.c.find(c => c.k === q.k); return { t: `اسحب اسم «${BN[q.k]}» إلى الخلية التي تناسبه.`, from: () => cellAt(q), to: () => cellAt(c).add(v3(0, 0, .5)) }; })] },
  { steps: [one(S => count(S, S.X.nt.h ? 'u' : 'h'))] },
  { steps: [one(S => { if (S.st.s !== 's') return pick(SLD.s); const c = S.X.decks.s.c.find(c => c.k === 's' && !c.mk.visible); return c ? { t: `المس كرية لها شكل المنجل. لمست ${ar(S.X.sk)} من ٥.`, from: () => cellAt(c) } : wt('أحسنت.'); })] }];

const HN5 = ['أ', 'ب', 'ج', 'د', 'هـ'], SPIN = 'شغّل الجهاز', read = S => { const { X } = S, o = X.tb.find(q => q.rd), h = q => X.nt.includes(HN5[q.i]); if (o && !h(o) && Math.abs(X.hh(o.u) - o.L) < .035) return rec(); const q = o && !h(o) ? o : X.tb.find(q => !h(q)) || X.tb[0], u = (1 - q.L / (7.5 * X.U)) / .42, L = small || q.rd ? [0, 1] : [1, 0]; return { t: q === o ? 'حرّك الأنبوب يميناً أو يساراً حتى يبلغ سطح البلازما خطّ ١٠٠.' : `اسحب أنبوب العيّنة «${HN5[q.i]}» إلى اللوحة، وحرّكه حتى يبلغ سطح البلازما خطّ ١٠٠.`, from: S => g(q.i, ...L)(S), to: () => v3(X.bx + (u - .5) * X.LX + L[0], X.y0 + L[1], X.bz + .25) }; };
export const hemat11 = [{ steps: [one(S => { const { X } = S, i = X.tb.findIndex(q => !q.on); return X.sp ? wt('انتظر حتى تنتهي خمس دقائق.') : i < 0 ? hit(SPIN) : { t: 'اسحب أنبوباً شعرياً إلى جهاز الطرد المركزي.', from: g(i, 0, .4), to: () => v3(X.cx, .6, X.cz) }; })] }, { steps: [one(read)] }, { steps: [one(read)] }];

const CO2 = 'CO₂ مرتفع', cellTo = (p, t) => ({ t, from: g(0), to: S => v3(S.X.px(p), pos(S, 0).y, pos(S, 0).z) }), MUS = 'اسحب كرية الدم من الرئة إلى العضلة.';
export const oxy11 = [
  { steps: [one(() => cellTo(1.4, MUS))] },
  { steps: [one(S => { if (S.st.k !== 'h') return pick('الإنسان'); if (S.st.c) return hit(CO2, 'اضغط «CO₂ مرتفع» لتلغيه.'); const h = p => S.X.nt.some(q => q.k === 'h' && !q.c && q.p === p); return h(Math.round(S.X.p)) ? cellTo([12, 9, 6, 4, 2, 7].find(p => !h(p)) ?? 10, 'اسحب الكرية إلى ضغط جزئي آخر.') : rec(); })] },
  { steps: [press(CO2, S => S.st.c), one(() => cellTo(3, 'اسحب الكرية إلى العضلة.'))] }];

const PLS = 'ينبض', seek = (S, t0, t) => { const d = ((t0 - S.X.t + 1.2) % .8) - .4; return { t, from: g(0), to: S => g(0, Math.max(-3, Math.min(3, d / .0011 / (small ? 44 : 66))))(S) }; }, halt = S => S.st.r ? hit(PLS, 'اضغط «ينبض» لتوقف القلب.') : null, near = (S, t) => Math.abs(((t - S.X.t + 1.2) % .8) - .4) < .035;
export const heart11 = [
  { steps: [one(S => halt(S) || (near(S, .25) ? wt('راقب الصمام الهلالي المفتوح.') : seek(S, .25, 'اسحب فوق القلب يميناً أو يساراً حتى يفتح الصمام الهلالي ويندفع الدم إلى الأبهر.')))] },
  { steps: [one(S => halt(S) || (near(S, .12) ? wt('راقب الصمامين: كلاهما مغلق.') : seek(S, .12, 'اسحب فوق القلب حتى ترى الصمامين مغلقين معاً.')))] },
  { steps: [one(S => { const k = Math.round(S.X.t * 10) % 8, h = k => S.X.nt.some(q => Math.round(q * 10) % 8 === k); return halt(S) || (h(k) ? seek(S, ([1, 3, 5, 7, 2, 4, 6, 0].find(k => !h(k)) ?? 0) / 10, 'اسحب فوق القلب إلى لحظة أخرى من الدورة.') : rec()); })] }];

/* ── التنفّس (٨) ── */
const CIL = 'الأهداب تعمل', dust = S => { const i = S.X.ds.findIndex(q => !q.in); return i < 0 ? wt('راقب حبيبات الغبار.') : { t: 'اسحب حبيبة غبار إلى داخل المجرى التنفسي.', from: g(i), to: S => v3(pos(S, i).x, 2.7, S.X.z) }; };
export const airway11 = [
  { steps: [one(S => !S.st.c ? hit(CIL) : S.X.ds.filter(q => q.in).length + S.X.out < 3 ? dust(S) : wt('راقب الأهداب وهي تدفع الغبار نحو الحلق.'))] },
  { steps: [press(CIL, S => !S.st.c, 'اضغط «الأهداب تعمل» لتوقفها.'), one(S => S.X.ds.some(q => q.in) ? wt('راقب الحبيبة: هل تتحرّك؟') : dust(S))] },
  { steps: [one(S => S.X.nt.has(S.st.i) ? { t: 'حرّك منزلق «المقطع» إلى المجرى التالي.', sl: 'المقطع', v: [0, 1, 2, 3, 4, 5].find(i => !S.X.nt.has(i)) ?? 0 } : rec())] }];

const PN = ['هواء الشهيق', 'هواء الحويصلة', 'هواء الزفير', 'الشريان الرئوي', 'الوريد الرئوي'], BR = 'التنفّس';
export const alveo11 = [
  { steps: [one(S => { const { X } = S, i = [0, 1, 2, 3, 4].find(i => !X.nt.has(i)) ?? 0; return !S.st.b ? hit(BR, 'اضغط «التنفّس» لتشغّله.') : X.at >= 0 && !X.nt.has(X.at) ? rec() : { t: `اسحب المجسّ إلى الدائرة الصفراء عند ${PN[i]}.`, from: g(1), to: S => S.X.st[i].clone() }; })] },
  { steps: [one(() => ({ t: 'اسحب جزيء الأكسجين من الحويصلة إلى كرية دم في الشعيرة.', from: g(0), to: S => v3(S.X.C.x + S.X.Rc * .7, S.X.C.y - S.X.Rc * .7, .5) }))] },
  { steps: [press(BR, S => !S.st.b, 'اضغط «التنفّس» لتوقفه.'), one(() => wt('راقب لون الدم الخارج.'))] }];

const IN = 'شهيق عميق', EX = 'زفير عميق', bell = (v, t, btn) => ({ t, from: g(0), to: S => v3(pos(S, 0).x, S.X.by(v), pos(S, 0).z), btn, hold: 2 }), deep = S => S.X.mx < 5.95 ? bell(6.1, 'اسحب أسطوانة الجهاز إلى أسفل حتى آخرها لتشهق.', IN) : S.X.mn > 1.55 ? bell(1.4, 'اسحبها إلى أعلى حتى آخرها لتزفر.', EX) : null;
export const spiro11 = [
  { steps: [one(S => S.X.cy >= 2 ? rec() : wt('اترك الجهاز، وانتظر نفَسين هادئين.'))] },
  { steps: [one(S => deep(S) || wt('انتظر قليلاً.'))] },
  { steps: [one(S => deep(S) || (!S.X.got.has(0) && S.X.cy < 2 ? wt('انتظر نفَسين هادئين.') : rec(AGAIN)))] }];
export default { collide11, pend11, puck11, whirl11, conic11, shm11, ruler11, damp11, barton11, kinetic11, boyle11, charles11, burn11, water11, oxide11, neut11, alc11, hess11, model11, twist11, mirror11, gas11, radical11, markov11, silver11, agar11, osmo11, potato11, plasmo11, memb11, tissue11, potom11, phloem11, vessel11, blood11, hemat11, oxy11, heart11, airway11, alveo11, spiro11 };
