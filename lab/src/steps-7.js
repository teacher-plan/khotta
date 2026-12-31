// خطوات العمل: الصف السابع
import { v3, small, ar } from './stage.js';
import { g, up, press, wait, drag, slide, one, wt, hit, rec, noted, REC, RESET } from './steps-kit.js';

/* ── الغذاء والبيئة (٧) ── */
const SP = { phy: 'العوالق النباتية', zoo: 'العوالق الحيوانية', krill: 'قريدس البحر', squid: 'الحبار', fish: 'الأسماك', peng: 'البطريق', seal: 'الفقمة', orca: 'الحوت القاتل' }, K = Object.keys(SP), ALL = 'أكمل الأسهم';
const arr = (a, b, t) => S => ({ t, from: g(K.indexOf(a) * 2), to: S => S.X.N[b].g.position.clone().setY(S.X.N[b].h + .3) });
const ring = (k, t) => ({ t, ok: S => S.X.pop(k) < .45, from: g(K.indexOf(k) * 2 + 1, 0, 0, .98), to: S => up(S.X.N[k].g, -.9, 0, 2) });
const need = press(ALL, S => S.X.A.size > 10, 'ارسم بقية الأسهم بالطريقة نفسها، أو اضغط «أكمل الأسهم».');
export const web7 = [
  { steps: [one(S => { const has = i => S.X.A.has(i); return !has('phy-krill') ? arr('phy', 'krill', 'ابدأ بالعوالق النباتية: اسحب منها إلى قريدس البحر الذي يأكلها.')(S) : !has('krill-fish') ? arr('krill', 'fish', 'اسحب من قريدس البحر إلى الأسماك التي تأكله.')(S) : arr('fish', 'peng', 'اسحب من الأسماك إلى كائن يأكلها.')(S); })] },
  { steps: [{ ...need, ok: () => false }] },
  { steps: [need, ring('fish', 'أمسك الحلقة التي حول الأسماك واسحبها إلى أسفل ليقلّ تعدادها.'), ring('squid', 'اسحب حلقة الحبار إلى أسفل أيضاً.'), wait('انتظر قليلاً وراقب تعداد البطريق.', () => false)] }];

const RUN = 'شغّل الزمن', BAG = ['أ', 'ب', 'ج'], FR = () => v3(small ? -3.33 : -4.9, .9, -.3), diff = S => ['p', 'w', 'c'].filter(k => new Set(S.st.q.map(q => q[k])).size > 1).length, cold = t => ({ t, from: g(0, 0, .6), to: FR });
export const decay = [
  { steps: [press(RUN, S => S.X.play || S.st.d > 5, 'اضغط «شغّل الزمن» لتمرّ الأيام.'), wait('راقب الجزر والفطريات، وانتظر حتى تنقص الكتلة إلى النصف.', () => false)] },
  { steps: [{ ...cold('اسحب الكيس «أ» إلى الثلاجة.'), ok: S => S.st.q.some(q => q.p === 'cold') }, one(S => S.X.play ? wt('انتظر حتى يمرّ ٢١ يوماً، وقارن كتلة الأكياس.') : hit(RUN, 'اضغط «شغّل الزمن» لتمرّ الأيام من جديد.'))] },
  { steps: [one(S => { const r = S.rows() % 3; return !diff(S) ? cold('الأكياس متماثلة. اسحب الكيس «أ» إلى الثلاجة لتغيّر عاملاً واحداً.') : diff(S) > 1 ? hit(RESET, 'اختلف أكثر من عامل بين الأكياس. اضغط «ابدأ من جديد»، وغيّر عاملاً واحداً فقط.') : S.st.d < 14 ? S.X.play ? wt('انتظر حتى يمرّ أسبوعان على الأقل.') : hit(RUN) : S.st.sel !== r ? hit('الكيس ' + BAG[r], `اختر «الكيس ${BAG[r]}» من الأزرار.`) : rec(`اضغط «دوّن القراءة» لتسجّل كتلة الكيس «${BAG[r]}».`); })] }];

const PX = i => (small ? [-1.35, 2.15] : [-1.3, 2.6])[i], CH = () => (small ? -4.6 : -6.6) + .7, cloud = (x, t) => ({ t, from: g(0), to: () => v3(x, 6.3, 0) }), HOZ = ['أ', 'ب'], DAY = 'أمطر يوماً';
const water = (S, i, w) => { const { X, st } = S, on = Math.abs(X.cx - PX(i)) < .8; return X.rn > 0 ? wt('انتظر حتى ينتهي المطر.') : !i && X.acid > .05 ? hit('سحابة نقية', 'اضغط «سحابة نقية» ليكون المطر ماءً نقياً.') : i && X.acid < .95 ? st.f ? hit('مرشّح المدخنة', 'أوقف «مرشّح المدخنة» ليخرج الدخان.') : X.cx < CH() + 1 ? wt('انتظر فوق المدخنة حتى يذوب الغاز في السحابة وتصير حمضية.') : cloud(CH(), 'اسحب السحابة فوق دخان المدخنة.') : !on ? cloud(PX(i), `اسحب السحابة فوق الحوض «${HOZ[i]}».`) : X.P[i].w < w ? hit(DAY, `اضغط «أمطر يوماً» حتى يصل ماء الحوض «${HOZ[i]}» إلى ${ar(w)} مل.`) : wt('انتظر حتى تنمو البذور.'); };
const REP = 'أعد الزراعة';
export const rain = [
  { steps: [one(S => water(S, 0, 60))], fix: [{ when: S => S.X.P[0].a >= .1, t: 'وصل مطر حمضي إلى الحوض «أ». اضغط «أعد الزراعة» وابدأ بماء نقي.', btn: REP }] },
  { steps: [one(S => water(S, 1, 60))], fix: [{ when: S => S.X.P[1].w >= 60 && S.X.P[1].a <= .5, t: 'ماء الحوض «ب» ما زال نقياً. اضغط «أعد الزراعة»، ثم اجعل السحابة حمضية قبل المطر.', btn: REP }] },
  { steps: [one(S => { const [a, b] = S.X.P, m = Math.max(60, a.w, b.w); return a.w < m ? water(S, 0, m) : b.w < m ? water(S, 1, m) : S.X.rn > 0 ? wt('انتظر حتى ينتهي المطر.') : rec(S.rows() ? 'اضغط «دوّن القراءة» مرّة أخرى للحوض الثاني.' : undefined); })] }];

const SD = ['٥ عشوائية: الإبل', '٥ عشوائية: المها والغزلان'], five = (S, i) => S.X.N[i].filter(q => q.r).length >= 5;
const frame = (i, t) => drag(g(0), () => v3((i ? 1 : -1) * (small ? 3 : 4.6), .5, -.4), t, S => S.X.N[i].length);
export const quadrat = [
  { steps: [frame(0, 'اسحب المربّع إلى مرعى الإبل، ثم اتركه لتُعدّ النباتات داخله.'), frame(1, 'اسحب المربّع إلى مرعى المها والغزلان في الجهة الأخرى من السياج.')] },
  { steps: [one(S => { const i = five(S, 0) ? 1 : 0; return S.X.auto || S.X.g ? wt('انتظر حتى تكتمل العيّنات الخمس، وراقب المتوسط.') : hit(SD[i], `اضغط «${SD[i]}» لتُؤخذ خمس عيّنات من أماكن عشوائية.`); })] },
  { steps: [press(REC, S => S.rows() > 0, 'اضغط «دوّن القراءة» لتسجّل متوسط الجانب الأول.'), press(REC, () => false, 'اضغط «دوّن القراءة» مرّة أخرى للجانب الثاني.')] }];

/* ── المادّة والقوى (٨ و٩) ── */
const mW = () => small ? .72 : 1, SPOT = { h: () => v3(-4.6 * mW(), 1.7, -1), c: () => v3(0, .6, -.65), m: () => v3(4.6 * mW(), .5, -1) }, PLACE = { h: 'إلى السندان', c: 'بين مشبكي الدائرة', m: 'تحت المغناطيس' }, KN = 'اطرق';
const sample = (S, i, a, t) => ({ t: t || `اسحب عيّنة ${NAME[S.X.sm[i].k]} ${PLACE[a]}.`, from: g(i, 0, .25), to: SPOT[a] }), NAME = { cu: 'النحاس', fe: 'الحديد', al: 'الألومنيوم', s: 'الكبريت', zn: 'الزنك', c: 'الكربون' };
const strike = S => S.X.hit > 0 ? wt('راقب العيّنة عند الطرق: هل ترنّ أم تتكسّر؟') : hit(KN, 'اضغط «اطرق» لتنزل المطرقة على العيّنة.'), did = (S, s, a) => S.X.log.has(s.k + '-' + a), waits = S => S.X.sm.find(s => s.at === 'h' && !did(S, s, 'h'));
export const metals = [
  { steps: [one(S => waits(S) || S.X.hit > 0 ? strike(S) : sample(S, [0, 5, 3, 1, 2, 4].find(i => !did(S, S.X.sm[i], 'h')) ?? 0, 'h'))] },
  { steps: [one(S => sample(S, did(S, S.X.sm[1], 'm') ? 0 : 1, 'm'))] },
  { steps: [one(S => { if (waits(S) || S.X.hit > 0) return strike(S); const i = S.X.sm.findIndex(s => !s.done), s = S.X.sm[i], a = ['c', 'h', 'm'].filter(a => did(S, s, a)).length < 2 && ['c', 'h', 'm'].find(a => !did(S, s, a)); return a ? sample(S, i, a) : { t: `راجع نتائج ${NAME[s.k]}، ثم اسحب العيّنة إلى صندوق «فلزّات» أو «لافلزّات».`, from: g(i, 0, .25), auto: () => v3((s.q[1] ? -4.7 : 4.7) * mW(), .5, 1.75) }; })] }];

const BACK = 'أعد القطعة', SIDE = { flat: 'الوجه الكبير', side: 'الوجه الصغير' }, haul = S => S.X.x > (small ? 1.9 : 4.4) ? hit(BACK, 'وصلت القطعة إلى آخر اللوح. اضغط «أعد القطعة».') : { t: 'اسحب الميزان الزنبركي نحو اليمين حتى تتحرّك القطعة، ثم اتركه.', from: g(4), to: () => v3(0, 0, 0) };
const haulTo = S => { const h = haul(S); return h.btn ? h : { ...h, to: S => up(S.grabs[4].o, 0, small ? 1.6 : 2.4) }; };
const hasP = (S, w, f) => S.X.pts.some(q => q.c === S.st.c && q.w === w && q.f === f);
export const pull = [
  { steps: [one(haulTo)] },
  { steps: [one(S => { const w = S.X.wN(), i = [0, 1, 2, 3].find(i => !S.grabs[i].o.on); return S.st.c !== 'wood' ? hit('خشب', 'اختر «خشب» من الأزرار.') : S.X.pts.some(q => q.c === 'wood' && q.w === w) ? { t: 'اسحب ثقلاً وضعه فوق القطعة ليزيد وزنها.', from: g(i ?? 0, 0, .25), to: S => v3((small ? -3 : -5.2) + S.X.x, 1.7, 0) } : S.X.read ? rec() : haulTo(S); })] },
  { steps: [one(S => { const { f } = S.st, w = S.X.wN(), o = f === 'flat' ? 'side' : 'flat'; return hasP(S, w, f) ? hit(SIDE[o], `اختر «${SIDE[o]}» لتقلب القطعة، ولا تغيّر الوزن ولا الغطاء.`) : S.X.read ? rec() : haulTo(S); })] }];

const D3 = 'أسقطها ٣ مرّات', cfg = S => [S.st.k, S.st.l, S.st.a, S.st.c].join(), seedIn = noted(cfg), falls = S => S.X.fall || S.X.auto;
export const seed = [
  { steps: [drag(g(0), () => v3(0, 6.1, 0), 'اسحب البذرة إلى أعلى حتى خط المترين، ثم اتركها.', S => S.X.fall || S.X.log.length, { btn: D3 }), wait('راقب دوران البذرة حتى تصل إلى الأرض.', () => false)] },
  { steps: [one(S => falls(S) ? wt('انتظر حتى تصل البذرة إلى الأرض، واقرأ الزمن.') : S.st.k !== 'seed' ? hit('بذرة بجناحين', 'اختر «بذرة بجناحين» من الأزرار.') : S.st.l < 11 ? { t: 'حرّك منزلق «طول الجناح» لتصنع جناحاً أطول.', sl: 'طول الجناح', v: 12 } : S.st.a < 70 ? { t: 'حرّك منزلق «فتح الجناحين» لتفتحهما أكثر.', sl: 'فتح الجناحين', v: 80 } : S.st.c ? hit('بلا مشبك', 'اختر «بلا مشبك» لتصير البذرة أخفّ.') : hit(D3, 'اضغط «أسقطها ٣ مرّات» وراقب الزمن.'))] },
  { steps: [one(S => falls(S) || S.X.wait > 0 && S.X.auto ? wt('انتظر حتى تسقط البذرة ثلاث مرّات.') : seedIn(S) ? { t: 'غيّر عاملاً واحداً فقط: حرّك منزلق «طول الجناح».', sl: 'طول الجناح', v: S.st.l > 9 ? 6 : S.st.l > 4 ? 3 : 12 } : S.X.mean() ? rec('اضغط «دوّن القراءة» لتسجّل متوسط هذا التصميم.') : hit(D3, 'اضغط «أسقطها ٣ مرّات» لتحسب المتوسط.'))] }];

/* ── التباين والتصنيف (١٠) ── */
const colX = c => (c - 2) * (small ? 1.6 : 1.75) + (small ? 0 : 2.6), disc = () => small ? v3(-2.2, .7, 1.6) : v3(-3.2, .7, .5), NEXT = 'عُدّ الزهرة التالية';
const flower = S => { const { X } = S, c = X.cur; if (X.run) return wt('انتظر حتى تُعدّ البتلات واحدة واحدة.'); if (c?.k && !c.col) return { t: `اسحب الزهرة إلى العمود الذي رقمه يساوي عدد بتلاتها: ${ar(c.n)}.`, from: g(c.i), to: () => v3(colX(c.n - 17), 1, small ? -1.5 : -.9) }; const i = X.F.findIndex(f => !f.col && !f.on); return { t: 'اسحب زهرة إلى القرص، أو اضغط «عُدّ الزهرة التالية».', from: g(Math.max(0, i)), to: disc, btn: NEXT }; };
export const petals = [
  { steps: [one(flower)] }, { steps: [one(flower)] },
  { steps: [{ t: 'المس أعلى عمود، فهو العدد الذي تكرّر أكثر من غيره.', ok: () => false, auto: () => v3(colX(3), .3, small ? -1.4 : -.8) }] }];

const ND = { q1: [0, -2.5], q2: [3.6, -.75], q3: [-3.6, -.75], q4: [-1.6, 1], crab: [-5.7, 1.1], drag: [-3.4, 2.75], fly: [0, 2.75], worm: [2.6, 1.1], slug: [5.6, 1.1] }, ndAt = k => v3(ND[k][0] * (small ? .74 : 1), .4, ND[k][1] * (small ? 1.3 : 1));
const ASK = { q1: 'هل لديه أرجل؟', q2: 'هل جسمه يتكوّن من حلقات؟', q3: 'هل لديه أكثر من ستة أرجل؟', q4: 'هل لديه أربعة أجنحة؟' }, WAY = { crab: ['q3', 'crab'], drag: ['q3', 'q4', 'drag'], fly: ['q3', 'q4', 'fly'], worm: ['q2', 'worm'], slug: ['q2', 'slug'] };
const who = (L, t) => one(S => { const { C, cur } = S.X, c = cur && !cur.done && L.includes(cur.k) ? cur : C.find(c => L.includes(c.k) && !c.done) || C[0], i = C.indexOf(c), way = ['q1', ...WAY[c.k]]; return !c.node ? { t, from: g(i, 0, .2), to: () => ndAt('q1') } : { t: `${ASK[c.node]} اسحبه إلى طريق «نعم» أو «لا». وإن لم تكن متأكّداً فاضغط «انظر عن قرب».`, from: g(i, 0, .2), auto: () => ndAt(way[way.indexOf(c.node) + 1]) }; });
export const key = [
  { steps: [who(['fly', 'crab', 'slug', 'drag', 'worm'], 'اسحب الكائن إلى السؤال الأول أعلى المخطط.')] },
  { steps: [who(['worm', 'slug'], 'اسحب كائناً بلا أرجل إلى السؤال الأول.')] },
  { steps: [who(['fly', 'crab', 'drag', 'worm', 'slug'], 'اسحب كائناً آخر إلى السؤال الأول.')] }];

/* ── الأحماض والقلويات (١١) ── */
const pot = (y, x = 0) => S => S.X.mo.clone().add(v3(x, y, 0)), leafI = S => [0, 1, 2].find(i => S.grabs[i].o.visible) ?? 0, tubeAt = i => () => v3((small ? .95 : 3.75) + (i - 2) * (small ? 1.06 : 1.12), 2.6, small ? -1.7 : -.9);
const brew = [{ ok: S => S.X.leaf > 1 || S.X.ready > .95, do: S => ({ t: 'اسحب أوراق الملفوف واحدة بعد الأخرى إلى الهاون.', from: S => g(leafI(S), 0, .2)(S), to: pot(1) }) },
  { ok: S => S.X.grind > .9, do: S => S.X.auto > 0 ? wt('انتظر حتى ينتهي الطحن.') : hit('اطحن', 'اضغط «اطحن»، أو حرّك المدقّة داخل الهاون بيدك.') },
  drag(g(4, 0, .6), pot(1.6), 'اسحب زجاجة الإيثانول فوق الهاون لتصبّ منها.', S => S.X.eth), wait('انتظر حتى يذوب الصبغ في الإيثانول.', S => S.X.ready > .95)];
const drop = (S, i) => S.X.dr || S.X.dip > 0 ? wt('انتظر حتى تنزل القطرات.') : !S.X.fill ? { t: 'اغمس القطّارة في الهاون لتمتلئ بالكاشف.', from: g(5, 0, .8), to: pot(1.7) } : { t: 'انقل القطّارة فوق أنبوبة لم تختبرها بعد.', from: g(5, 0, .8), to: tubeAt(i) };
export const cabbage = [
  { steps: brew },
  { steps: [...brew, one(S => drop(S, S.X.tb.some(b => b.ink && b.p < 6) ? 3 : 0))] },
  { steps: [...brew, one(S => S.X.tb.some(b => b.ink && !b.row) ? rec() : drop(S, Math.max(0, S.X.tb.findIndex(b => !b.ink))))] }];

export default { web7, decay, rain, quadrat, metals, pull, seed, petals, key, cabbage };
