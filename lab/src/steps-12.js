// خطوات العمل لتجارب الصف الثاني عشر
import { v3 } from './stage.js';
import { g, one, wt, hit, rec } from './steps-kit.js';
const sl = (t, s, v) => ({ t, sl: s, v }), IDX = { ir: 0, red: 1, amb: 2, grn: 3 }, NAME = { ir: 'تحت الحمراء', red: 'الحمراء', amb: 'الكهرمانية', grn: 'الخضراء' }, CH = { ir: 'تحت الحمراء', red: 'أحمر', amb: 'كهرماني', grn: 'أخضر' }, VT = { ir: 1.36, red: 1.7, amb: 2, grn: 2.3 };
const LAMP = 0, GLASS = 1, ROD = 2;
const rod = t => ({ t: t || 'اسحب القضيب السالب من فوق الصوف حتى يلمس لوح الزنك.', from: g(ROD), to: S => S.X.rodTo(), btn: 'اشحن الكشّاف' }), on = () => hit('شغّل المصباح');
const glassOut = () => ({ t: 'أبعد لوح الزجاج عن طريق الضوء.', btn: 'لوح الزجاج' }), hg = () => hit('بخار الزئبق', 'اختر مصباح «بخار الزئبق».');
const lampTo = (S, d, t) => ({ t, from: g(LAMP, 0, 3.6), to: () => S.X.lampTo(d).setY(3.6) });
export const photo12 = [
  { steps: [one(() => rod())] },
  { steps: [one(S => S.st.k !== 'hg' ? hg() : S.st.g ? glassOut() : S.X.q() === 0 && !S.X.fell ? rod() : !S.X.on() ? on() : wt('راقب ورقة الذهب والإلكترونات الخضراء التي تغادر اللوح.'))] },
  { steps: [one(S => S.st.k !== 'hg' ? hg() : !S.st.g ? { t: 'اسحب لوح الزجاج إلى ما بين المصباح ولوح الزنك.', from: g(GLASS, 0, 3.6), to: () => S.X.gpos().setY(3.6), btn: 'لوح الزجاج' } : S.X.q() <= .5 ? rod('اشحن الكشّاف من جديد: المس لوح الزنك بالقضيب السالب.') : !S.X.on() ? on() : wt('انتظر ثلاث ثوانٍ، وراقب هل تهبط الورقة.'))] },
  { steps: [one(S => { const { X, st } = S, r = X.run; if (st.k !== 'hg') return hg(); if (st.g) return glassOut(); if (st.I !== 3 && !X.nt.length) return hit('قوية', 'اختر الإضاءة «قوية».'); if (r?.done && !X.has(r.d)) return rec(); if (X.has(st.d)) return lampTo(S, st.d > 25 ? 20 : 34, 'اسحب المصباح لتغيّر بعده عن اللوح.'); if (r && !r.done) return X.on() ? wt('انتظر حتى تهبط الورقة كاملة، والساعة تقيس الزمن.') : on(); if (X.q() < .999) return rod('اشحن الكشّاف كاملاً: المس لوح الزنك بالقضيب السالب.'); return on(); })] },
  { steps: [one(S => { const { X, st } = S; return st.k !== 'fil' ? hit('مصباح الفتيل', 'اختر «مصباح الفتيل»، وضوؤه مرئي ساطع.') : st.g ? glassOut() : st.I !== 3 ? hit('قوية', 'اختر الإضاءة «قوية».') : st.d > 24 ? lampTo(S, 20, 'قرّب المصباح إلى أقصى ما تستطيع.') : X.q() <= .5 ? rod('اشحن الكشّاف: المس لوح الزنك بالقضيب السالب.') : !X.on() ? on() : wt('انتظر ثلاث ثوانٍ، وراقب هل تهبط الورقة.'); })] }];
const led = (S, id) => S.st.led !== id ? { t: `اسحب الوصلة ${NAME[id]} إلى داخل الأنبوب الأسود.`, from: S2 => S2.X.led(id).getWorldPosition(v3(0, 0, 0)), to: S2 => S2.X.seat(), btn: CH[id] } : null;
const thr = (S, id) => led(S, id) || (Math.abs(S.st.V - VT[id] - .02) > .045 ? sl(id === 'ir' ? 'ارفع الجهد ببطء وعينك على الأميتر، وتوقّف عند أول تيار.' : S.st.V > VT[id] ? 'الجهد زائد. اخفضه حتى تنطفئ، ثم ارفعه ببطء.' : 'ارفع الجهد ببطء، وتوقّف عند أول إضاءة.', 'الجهد', VT[id]) : rec());
export const led12 = [
  { steps: [one(S => led(S, 'red') || sl('حرّك منزلق «الجهد» إلى الأعلى ببطء، وراقب الوصلة داخل الأنبوب.', 'الجهد', 1.7))] },
  { steps: [one(S => S.st.led ? thr(S, S.st.led) : led(S, 'red'))] },
  { steps: [one(S => thr(S, 'ir'))] },
  { steps: [one(S => { const id = ['red', 'amb', 'grn', 'ir'].find(i => !S.X.nt.some(q => q[0] === i)); return thr(S, id || 'red'); })] },
  { steps: [one(() => hit('احسب h من الميل'))] }];
const fall = (S, i, to) => S.X.lv < i ? { t: `ارفع الإلكترون الأخضر إلى المستوى E${'₁₂₃₄₅₆'[i]}، واتركه.`, from: g(0), to: () => S.X.eY(i) } : { t: `اسحب الإلكترون إلى الأسفل حتى المستوى E${'₁₂'[to]}، واتركه.`, from: g(0), to: () => S.X.eY(to) };
export const spec12 = [
  { steps: [one(S => S.X.seen.has('hyd') ? hit('فتيل') : hit('هيدروجين', 'شاهد طيف الفتيل على السبورة، ثم اضغط «هيدروجين» وقارن.'))] },
  { steps: [one(S => S.X.lv > 2 ? { t: 'أنزل الإلكترون إلى المستوى E₃ أولاً، واتركه.', from: g(0), to: () => S.X.eY(2) } : fall(S, 2, 1))] },
  { steps: [one(S => { const i = [2, 3, 4, 5].find(k => !S.X.got.has([656, 486, 434, 410][k - 2])) || 2; return S.X.lv > i ? { t: 'أنزل الإلكترون إلى المستوى E₂، ثم ارفعه إلى مستوى آخر.', from: g(0), to: () => S.X.eY(1) } : fall(S, i, 1); })] },
  { steps: [one(S => fall(S, 1, 0))] },
  { steps: [one(S => S.st.lamp !== 'unk' ? hit('غاز مجهول') : { t: 'قارن مواضع خطوطه بالأطياف الثلاثة على السبورة، ثم اختر اسمه من الأسفل.', auto: () => 'هيليوم' })] }];
const hot = S => !S.st.heat ? hit('سخّن الفتيل') : null, KV = 'الجهد';
export const ediff12 = [
  { steps: [one(S => hot(S) || sl('ارفع «الجهد» ببطء، وراقب الشاشة الخضراء.', KV, 2))] },
  { steps: [one(S => hot(S) || sl('ارفع «الجهد» إلى ٥ كيلوفولت، وراقب الحلقات.', KV, 5))] },
  { steps: [one(S => { const { X, st } = S, has = k => X.nt.some(q => Math.abs(q[0] - 1 / Math.sqrt(k)) < .001); return hot(S) || (st.one ? hit('إلكترونات واحداً واحداً', 'أوقف وضع «إلكترونات واحداً واحداً».') : has(st.kv) || st.kv < 2 ? sl('غيّر «الجهد» إلى قيمة أخرى.', KV, [5, 3.5, 2.5, 4, 3].find(k => !has(k))) : Math.abs(st.D - X.ring()) > .09 ? sl('حرّك «الدائرة المنقّطة» حتى تنطبق على الحلقة الداخلية في السبورة.', 'الدائرة المنقّطة', X.ring()) : rec()); })] },
  { steps: [one(S => hot(S) || (S.st.kv < 2 ? sl('ارفع «الجهد» إلى ٣ كيلوفولت.', KV, 3) : !S.st.one ? hit('إلكترونات واحداً واحداً') : wt('انتظر، وراقب كيف ترسم النقاط الحلقات شيئاً فشيئاً.')))] }];
const shk = () => ({ t: 'اسحب القنّينة يميناً ويساراً بسرعة لترجّها.', from: g(0, 0, 1), to: S => S.X.bott.position.clone().add(v3(1.3, 1, 0)), btn: 'رجّ القنّينة' });
export const decay12 = [
  { steps: [one(S => S.X.mode() ? wt('انتظر حتى تكتمل ١٠٠ ثانية، والزمن مسرّع.') : hit('قِس الخلفية'))] },
  { steps: [one(S => S.X.mode() ? wt('انتظر حتى ينتهي العدّ.') : shk())] },
  { steps: [one(S => S.X.mode() ? wt('راقب القراءات وهي تظهر على السبورة كل ٢٠ ثانية.') : S.X.act() > .5 ? hit('ابدأ العدّ', 'اضغط «ابدأ العدّ» فوراً، فالانحلال بدأ.') : shk())] },
  { steps: [one(S => S.X.P.length < 8 ? S.X.mode() ? wt('انتظر حتى ينتهي العدّ.') : S.X.act() > .5 ? hit('ابدأ العدّ') : shk() : S.st.ln ? hit('اعرض ln C', 'أعد الرسم الأول: اضغط «اعرض ln C».') : sl('حرّك «العلامة على الرسم» حتى تُكتب ٥٠٪ من البداية.', 'العلامة على الرسم', S.X.half()))] },
  { steps: [one(S => !S.st.ln ? hit('اعرض ln C') : rec())] }];
const near = (a, b, e) => Math.abs(a - b) <= e;
const SON = S => S.st.on ? null : hit('شغّل الصوت'), TBV = { 250: '١ ms', 500: '٠٫٥ ms', 125: '٢ ms' }, curs = S => { const { X, st } = S, [a, b] = X.pk(); return !near(st.a, a, .12) ? { t: 'اسحب المؤشّر البرتقالي الأول إلى قمّة الموجة.', from: () => X.cx(st.a), to: () => X.cx(a) } : !near(st.b, b, .12) ? { t: 'اسحب المؤشّر الثاني إلى القمّة التالية لها مباشرة.', from: () => X.cx(st.b), to: () => X.cx(b) } : rec(); };
const fitTB = S => S.X.cyc() > 5.1 || S.X.cyc() < 1.9 ? hit(TBV[S.st.f], S.X.cyc() > 5.1 ? 'القمم متزاحمة. اختر مقياس زمن أصغر.' : 'الموجات قليلة. اختر مقياس زمن أكبر.') : null;
export const cro12 = [
  { steps: [one(S => SON(S) || fitTB(S) || wt('راقب الشاشة.'))] },
  { steps: [one(S => SON(S) || fitTB(S) || curs(S))] },
  { steps: [one(S => { const q = S.X.nt[S.X.nt.length - 1]; return SON(S) || (q && q[0] === S.st.f && q[1] === S.st.tb ? hit({ 1: '٢ ms', 2: '١ ms', .5: '١ ms', 5: '٢ ms' }[S.st.tb], 'اختر مقياس زمن آخر.') : curs(S)); })] },
  { steps: [one(S => SON(S) || sl('ارفع «الشدّة» إلى أعلاها، وراقب ارتفاع القمم.', 'الشدّة', 1))] },
  { steps: [one(S => SON(S) || (S.X.nt.some(q => q[0] === S.st.f) ? hit(S.st.f === 500 ? 'الأول' : 'الثاني', 'اختر صوتاً آخر من الأسفل.') : fitTB(S) || curs(S)))] }];
const lampAt = (S, d) => ({ t: `اسحب المصباح على المسطرة إلى ${String(d).replace(/\d/g, q => '٠١٢٣٤٥٦٧٨٩'[q])} سم.`, from: () => S.X.at(S.st.d), to: () => S.X.at(d), sl: 'بُعد المصباح', v: d }), rdg = (S, d) => near(S.st.d, d, .3) ? rec() : lampAt(S, d);
export const inv12 = [
  { steps: [one(S => rdg(S, 10))] }, { steps: [one(S => rdg(S, S.X.has(10) ? 20 : 10))] },
  { steps: [one(() => ({ t: 'زادت المسافة ٣ مرّات. اختر توقّعك من الأسفل.', auto: () => 'التُّسع' }))] },
  { steps: [one(S => rdg(S, [10, 20, 30, 7, 14, 25, 8].find(d => !S.X.has(d)) || 12))] },
  { steps: [one(S => S.X.nt.length < 5 ? rdg(S, [10, 20, 30, 7, 14, 25, 8].find(d => !S.X.has(d)) || 12) : hit('اعرض مقلوب المربّع'))] }];
const WH = 'شغّل الصفّارة', GO = 'أطلق القطار', whs = S => S.st.on ? null : hit(WH), run = (S, v) => whs(S) || (S.st.v !== v ? sl(v === 60 ? 'ارفع «سرعة القطار» إلى ٦٠ م/ث.' : 'جرّب سرعة أقلّ من ٦٠ م/ث، واقرأ تردد المراقب ب.', 'سرعة القطار', v) : !S.X.run ? hit(GO) : null);
export const dop12 = [
  { steps: [one(S => whs(S) || wt('انتظر حتى تصل الدوائر إلى المراقبين، ثم قارن القراءتين.'))] },
  { steps: [one(S => run(S, 60) || (S.X.fa && S.X.fb > 800 ? rec() : S.X.fb && S.X.fb < 800 ? wt('مرّ القطار. انتظر حتى يعود، ثم أطلقه من جديد.') : wt('انتظر حتى يصل الصوت إلى المراقبين.')))] },
  { steps: [one(S => whs(S) || (S.X.run ? wt('راقب قراءة المراقب ب حين يمرّ القطار بجانبه.') : S.st.v < 30 ? sl('ارفع «سرعة القطار».', 'سرعة القطار', 60) : hit(GO)))] },
  { steps: [one(S => run(S, 38) || wt('انتظر حتى يصل الصوت إلى المراقب ب، واقرأ التردد.'))] }];
const HF = 'اطرق الشوكة', ring = (S, l, t) => near(S.st.L, l, .4) ? hit(HF) : S.X.mt?.() ? null : { t, from: () => S.X.at(S.st.L), to: () => S.X.at(l), sl: 'طول عمود الهواء', v: Math.round(l * 2) / 2 }, l1 = f => 34000 / f / 4 - 1, l2 = f => 34000 / f * .75 - 1, two = S => !S.X.L1() ? ring(S, l1(S.st.f), 'أنزل الحلقة البرتقالية ببطء حتى يعلو الصوت أول مرّة.') : !S.X.L2() ? ring(S, l2(S.st.f), 'واصل إنزال الحلقة حتى يعلو الصوت مرّة ثانية.') : rec();
export const tubeair12 = [
  { steps: [one(two)] }, { steps: [one(two)] },
  { steps: [one(S => S.X.res() < .7 ? ring(S, l2(S.st.f), 'أعد الحلقة إلى موضع الرنين.') : hit('اعرض الموجة'))] },
  { steps: [one(two)] },
  { steps: [one(S => S.X.nt.includes(S.st.f) ? hit(S.st.f === 480 ? '٥١٢ هرتز' : '٤٨٠ هرتز', 'اختر شوكة أخرى من الأسفل.') : two(S))] }];
const mode = (S, m) => S.st.m === m ? null : hit(m === 'gap' ? 'فجوة' : 'مصدران'), cork = d => S => mode(S, 'two') || { t: d === 1 ? 'اسحب الفلّينة حتى يصير فرق المسار ١ λ على السبورة.' : 'اسحب الفلّينة يميناً ببطء حتى تكاد تسكن.', from: () => S.X.cork(), to: () => S.X.spot(d) };
export const tank12 = [
  { steps: [one(S => mode(S, 'gap') || sl('حرّك «عرض الفجوة» إلى أصغر قيمة، وراقب شكل الموجات خلفها.', 'عرض الفجوة', 3))] },
  { steps: [one(S => mode(S, 'gap') || sl('زد «عرض الفجوة» إلى أكبر قيمة.', 'عرض الفجوة', 16))] },
  { steps: [one(cork(.5))] }, { steps: [one(cork(1))] },
  { steps: [one(S => mode(S, 'two') || sl('ارفع «الطول الموجي» إلى ٦ سم.', 'الطول الموجي', 6))] }];
const LZ = S => !S.st.on ? hit('شغّل الليزر') : S.st.cov ? hit('غطّ أحد الشقّين', 'ارفع الغطاء: اضغط «غطّ أحد الشقّين».') : null, rul = S => Math.abs(S.st.r - S.X.ten()) > S.X.ten() / 40 ? sl('حرّك «المسطرة» حتى يصير العدد بين الخطّين ١٠ أهداب.', 'المسطرة', S.X.ten()) : rec();
export const young12 = [
  { steps: [one(S => LZ(S))] }, { steps: [one(S => !S.st.on ? hit('شغّل الليزر') : hit('غطّ أحد الشقّين'))] }, { steps: [one(S => LZ(S) || rul(S))] },
  { steps: [one(S => LZ(S) || (S.st.D < 4.75 ? sl('حرّك «بُعد الشاشة» إلى ٤٫٨ م.', 'بُعد الشاشة', 4.8) : rul(S)))] },
  { steps: [one(S => LZ(S) || (S.st.a !== .5 ? hit('٠٫٥ مم') : rul(S)))] }];
const LT = S => S.st.on ? null : hit('شغّل الضوء'), ptr = (S, k) => { const a = Math.abs(S.X.th(k)); return near(Math.abs(S.st.th), a, .6) ? rec() : { t: `اسحب الكرة البرتقالية حتى يشير المؤشّر إلى المرتبة ${k > 1 ? 'الثانية' : 'الأولى'}.`, from: () => S.X.at(S.st.th), to: () => S.X.at(a), sl: 'المؤشّر', v: a }; };
export const grat12 = [
  { steps: [one(S => S.st.l !== 579 ? hit('أصفر') : LT(S))] },
  { steps: [one(S => LT(S) || (!S.st.l ? hit('أصفر') : ptr(S, 1)))] },
  { steps: [one(S => LT(S) || (S.st.l !== 579 ? hit('أصفر') : ptr(S, 2)))] },
  { steps: [one(S => LT(S) || (!S.st.l ? hit('أصفر') : S.st.N !== 600 ? hit('٦٠٠') : ptr(S, 1)))] },
  { steps: [one(S => LT(S) || hit('أبيض'))] }];
const RL = m => 100 * Math.sqrt(m / 1000 * 9.81 / 1.57e-3) / 100, tune = S => !S.st.on ? hit('شغّل التيار') : S.X.res() < .74 ? { t: S.X.nt.length ? 'اسحب المنشور من جديد حتى يهتزّ السلك بأكبر سعة.' : 'اسحب المنشور ذا الكرة البرتقالية يساراً ببطء حتى يهتزّ السلك بأكبر سعة.', from: () => S.X.at(S.st.L), to: () => S.X.at(RL(S.st.M)), sl: 'المنشور', v: RL(S.st.M) } : rec(), mass = S => { const has = m => S.X.nt.some(q => q[0] === m); return has(S.st.M) ? hit({ 100: '١٠٠', 150: '١٥٠', 200: '٢٠٠', 250: '٢٥٠', 300: '٣٠٠', 350: '٣٥٠' }[[100, 150, 200, 250, 300, 350].find(m => !has(m)) || 100], 'اختر كتلة أخرى من الأسفل.') : tune(S); };
export const string12 = [
  { steps: [one(tune)] }, { steps: [one(tune)] }, { steps: [one(mass)] }, { steps: [one(mass)] }, { steps: [one(S => S.X.nt.length < 5 ? mass(S) : hit('احسب السرعة'))] }];
export default { photo12, led12, spec12, ediff12, decay12, cro12, inv12, dop12, tubeair12, tank12, young12, grat12, string12 };
