// خطوات العمل: الصف الثامن
import { v3, small, ar } from './stage.js';
import { g, up, press, wait, drag, slide, series, REC, RESET } from './steps-kit.js';
const FIRST = 'اضغط «دوّن القراءة» لتسجّل النتيجة في الجدول.', AGAIN = 'اضغط «دوّن القراءة» مرّة أخرى.';
const one = (ok, f) => [{ ok, do: f }];

/* ── جسم الإنسان (٧) ── */
const neck = S => S.X.neck(), hand = (t, ok) => drag(g(1), neck, t, ok, { btn: 'عُدّ النبض' }), ten = ok => ({ ...wait('عُدّ الدفقات مع الصوت حتى تنتهي عشر ثوانٍ.', ok), low: 1 }), rested = S => S.X.pts.some(q => q.rest), tired = S => S.X.pts.some(q => !q.rest && q.hr > 110);
export const pulse = [
  { steps: [hand('اسحب اليد إلى رقبة سالم لتجسّ نبضه، أو اضغط «عُدّ النبض».', S => S.X.on || rested(S)), ten(rested)], fix: [{ when: S => !S.X.run && S.X.ex.length && !rested(S), t: 'بدأ التمرين قبل عدّ نبض الراحة. اضغط «ابدأ من جديد».', btn: RESET }] },
  { steps: one(tired, S => S.X.run ? { t: 'سالم يجري. انتظر حتى تنتهي الدقيقتان وراقب قلبه.', low: 1 } : S.X.on ? { t: 'عُدّ الدفقات حتى تنتهي عشر ثوانٍ.', low: 1 } : S.X.ex.length && S.X.hr > 114 ? { t: 'انتهى التمرين. اسحب اليد إلى رقبته فوراً وعُدّ نبضه.', from: g(1), to: neck, btn: 'عُدّ النبض' } : { t: 'اسحب سالماً إلى جهاز المشي، أو اضغط «درّبه دقيقتين».', from: g(0, 0, 1), to: () => v3(small ? 1.2 : -1.4, 1.4, .2), btn: 'درّبه دقيقتين' }) },
  { steps: one(() => false, S => S.X.run ? { t: 'انتظر حتى تنتهي الدقيقتان.', low: 1 } : S.X.on ? { t: 'عُدّ الدفقات حتى تنتهي عشر ثوانٍ.', low: 1 } : S.X.skip ? { t: 'سالم يستريح. انتظر حتى تمرّ الدقيقتان.', low: 1 } : S.X.pts.at(-1)?.t === S.X.T ? { t: 'اضغط «دقيقتان راحة» ليستريح سالم.', btn: 'دقيقتان راحة' } : { t: 'اضغط «عُدّ النبض» لتعرف نبضه الآن.', btn: 'عُدّ النبض' }) }];

const BR = 'خذ نفساً ثم انفخ', blow = S => S.X.m === 1 ? { t: 'شهيق: انتظر حتى تمتلئ الرئتان.' } : S.X.m === 2 ? { t: 'زفير: راقب الهواء وهو يدفع الماء خارج العبوّة.' } : { t: 'اضغط «خذ نفساً ثم انفخ»، أو اضغط على الشخص مطوّلاً ثم اترك.', btn: BR };
let w0 = 'b';
export const lung = [
  { steps: one(() => false, blow) },
  { steps: one(() => false, S => S.X.m ? blow(S) : { t: 'كرّر: اضغط «خذ نفساً ثم انفخ» حتى تكتمل ثلاث محاولات.', btn: BR }) },
  { steps: [
    { ok: S => { if (!S.rows()) w0 = S.st.w; return S.rows() > 0; }, do: S => S.X.mean() ? { t: FIRST, btn: REC } : blow(S) },
    { t: 'اختر شخصاً آخر من الأزرار.', btn: () => w0 === 'b' ? 'مريم' : 'سالم', ok: S => S.st.w !== w0 },
    { ok: S => S.X.mean() > 0, do: S => S.X.m ? blow(S) : { t: 'اضغط «خذ نفساً ثم انفخ» ثلاث مرّات للشخص الجديد.', btn: BR } }, press(REC, S => S.rows() > 1, AGAIN)] }];

const full = S => S.X.ds.every(d => d.f.every(Boolean));
export const alveoli = [
  { steps: [drag(g(0, 0, .6), S => v3(S.X.ds[0].x, 1.3, S.X.ds[0].z), 'اسحب القطّارة فوق ثقوب الطبق لتنزل فيها الصبغة.', S => S.X.ds.some(d => d.f.some(Boolean))), press('املأ الباقي', full, 'مرّر القطّارة فوق بقية الثقوب، أو اضغط «املأ الباقي».')] },
  { steps: [press('املأ الباقي', full), press('شغّل الساعة', S => S.st.run || S.st.t >= 20), wait('انتظر حتى تمرّ عشرون دقيقة، وراقب انتشار الصبغة في الطبقين.', S => S.st.t >= 20)] },
  { steps: [press('املأ الباقي', full), ...series(3, S => Math.round(S.st.t), i => slide('الزمن', [20, 8, 36][i], 'حرّك منزلق «الزمن» إلى زمن آخر.'))] }];

const mouth = i => S => v3(S.X.F[i].x, 2.9, -.4), pour = (d, i, t, ok) => drag(g(d, 0, .3), S => mouth(typeof i === 'function' ? i(S) : i)(S), t, ok), two = S => S.X.F.every(f => f.k) && S.X.F[0].k !== S.X.F[1].k;
export const peas = [
  { steps: [
    pour(0, S => S.X.F[0].k === 'dead' ? 1 : 0, 'اسحب طبق البذور الحيّة إلى فوهة الدورق، ثم اتركه.', S => S.X.F.some(f => f.k === 'live')),
    pour(1, S => S.X.F[0].k === 'live' ? 1 : 0, 'اسحب طبق البذور الميّتة إلى الدورق الآخر.', two)] },
  { steps: [press('شغّل الزمن', S => S.st.run || S.st.h >= 48), wait('انتظر حتى تمرّ ٤٨ ساعة، وراقب الترمومترين.', S => S.st.h >= 48)] },
  { steps: series(3, S => Math.round(S.st.h), i => slide('الزمن', [48, 12, 30][i], 'حرّك منزلق «الزمن» إلى زمن آخر.')) }];

/* ── الصوت (٩) ── */
const rU = () => (small ? 4.9 : 5.6) / 90, tip = (S, y) => v3((small ? -1.9 : -3.1) + S.st.L * rU() * .97, 2.76 - y, 0), swing = (y, t) => ({ t, from: g(0), to: S => tip(S, y) }), LET = 'اترك المسطرة', count = { t: 'انتظر حتى يصل العدّاد إلى ٢٠ اهتزازة.' }, busy = S => S.X.on && !S.X.got;
export const ruler = [
  { steps: [drag(g(0), S => tip(S, 1.1), 'اسحب طرف المسطرة إلى أسفل، ثم اتركه ليهتزّ.', S => S.X.on || S.X.log.length, { btn: LET }), wait(count.t, S => S.X.log.length)] },
  { steps: one(() => false, S => busy(S) ? count : (S.X.log.at(-1)?.A ?? 1) > .6 ? swing(.3, 'اسحب الطرف مسافة قصيرة هذه المرّة ثم اتركه، ولا تغيّر الطول ولا الكتلة.') : swing(1.3, 'اسحب الطرف مسافة أطول هذه المرّة ثم اتركه، ولا تغيّر الطول ولا الكتلة.')) },
  { steps: one(() => false, S => { const { X, st } = S, q = X.log.at(-1), has = L => X.nt.some(n => n.L === L && n.m === st.m); return busy(S) ? count : has(st.L) ? { t: 'حرّك منزلق «الطول» إلى طول آخر، واترك الكتلة كما هي.', sl: 'الطول', v: [80, 60, 40, 90, 30].find(L => !has(L)) } : q && q.L === st.L && q.m === st.m ? { t: FIRST, btn: REC } : { t: 'اضغط «اترك المسطرة» لتهتزّ بهذا الطول.', btn: LET }; }) }];

const KN = 'اطرق', D = [[1500, '١٥٠٠ م'], [3000, '٣٠٠٠ م'], [6000, '٦٠٠٠ م']];
export const race = [
  { steps: [drag(g(0), () => small ? v3(3.2, .9, -.4) : v3(5.9, .9, -.3), 'اسحب المطرقة إلى اللوح الذي عند طرف الأنابيب لتطرقه.', S => S.X.run || S.X.runs, { btn: KN }), wait('انتظر حتى يصل الصوت في الأنابيب الأربعة.', S => S.X.runs)] },
  { steps: [press('أفرغ الهواء', S => S.st.vac || S.X.vac, 'اضغط «أفرغ الهواء» ليصير الأنبوب الأول فارغاً.'), press(KN, S => S.X.run || S.X.vac), wait('انتظر، وراقب الأنبوب الأول: هل يصل فيه الصوت؟', S => S.X.vac)] },
  { steps: one(() => false, S => S.st.vac ? { t: 'اضغط «أعد الهواء» إلى الأنبوب الأول.', btn: 'أعد الهواء' } : S.X.run ? { t: 'انتظر حتى يصل الصوت في الأنابيب الأربعة.' } : S.X.nt.includes(S.st.d) ? { t: 'اختر مسافة أخرى من الأزرار.', btn: D.find(d => !S.X.nt.includes(d[0]))?.[1] } : S.X.T > 0 ? { t: FIRST, btn: REC } : { t: 'اضغط «اطرق» وانتظر وصول الصوت.', btn: KN }) }];

const PLAY = 'شغّل الصوت', play = ok => press(PLAY, S => S.st.on || ok(S)), mic = d => () => small ? v3(-1 + d, 1.15, 2.1) : v3(-3 + d, 1.15, 1.15);
export const scope = [
  { steps: [play(() => 0), slide('الشدّة', 1, 'حرّك منزلق «الشدّة» إلى آخره ليصير الصوت قوياً.', S => S.X.hi), slide('الشدّة', .1, 'حرّك منزلق «الشدّة» إلى أوله ليصير الصوت هادئاً.', S => S.X.lo)] },
  { steps: [play(() => 0), slide('الشدّة', .6, 'ارفع منزلق «الشدّة» إلى المنتصف لتظهر الموجة بوضوح.', S => S.st.v >= .35), slide('التردّد', 800, 'حرّك منزلق «التردّد» إلى آخره لتسمع صوتاً رفيعاً.', S => S.X.fh), slide('التردّد', 100, 'حرّك منزلق «التردّد» إلى أوله لتسمع صوتاً غليظاً.', S => S.X.fl)] },
  { steps: [play(() => 0), drag(g(0, 0, 1.15), mic(.05), 'اسحب الميكروفون قريباً من مكبّر الصوت.', S => S.X.near), drag(g(0, 0, 1.15), mic(small ? 3.1 : 4), 'اسحب الميكروفون بعيداً، وقارن ارتفاع الموجة.', S => S.X.far)] }];

/* ── المغناطيسية (١١) ── */
const MG = [['أ', 3], ['ب', 4.6], ['ج', 1.8]], hook = () => small ? v3(0, 4.35, -1.6) : v3(3.6, 4.35, -1.1), CLP = 'علّق مشبكاً';
export const mags = [
  { steps: MG.map(([n, r], i) => drag(g(i, 0, .4), () => v3((small ? 2.6 : 5.4) - .85 - r * .7 * (small ? .62 : .86), .24, small ? 1.67 : 1.42), `اسحب المغناطيس «${n}» على المسطرة ببطء نحو المشبك حتى يقفز إليه المشبك.`, S => S.X.d[i])) },
  { steps: MG.flatMap(([n], i) => [
    drag(g(i, 0, .4), hook, `اسحب المغناطيس «${n}» إلى الحامل لتعلّقه.`, S => S.X.n[i] || S.X.at === i),
    drag(g(3), () => hook().add(v3(0, -.5, 0)), 'اسحب مشبكاً من الطبق إلى طرف المغناطيس المعلّق.', S => S.X.n[i] || S.X.k > 0, { btn: CLP }),
    press(CLP, S => S.X.n[i], 'اضغط «علّق مشبكاً» مرّة بعد مرّة حتى يسقط المشبك الأخير.')]), fix: [{ when: S => S.st.p > 0, t: 'أعد منزلق «أوراق حاجزة» إلى الصفر لتكون المقارنة عادلة.', sl: 'أوراق حاجزة', v: 0 }] },
  { steps: [press(REC, () => false, 'اضغط «دوّن القراءة» ثلاث مرّات، مرّة لكل مغناطيس.')] }];

const B = (S, i) => S.grabs[i].o.position, TR = 'تتبّع بالبوصلة', filings = [press('انثر البرادة', S => S.X.spt, 'اضغط «انثر البرادة» لتغطّي الورقة ببرادة الحديد.'), press('اطرق الورقة', S => S.X.al > .9, 'اضغط «اطرق الورقة» ثلاث مرّات حتى يظهر النمط.')];
const close = { t: 'اسحب أحد المغناطيسين ليصير قريباً من الآخر وعلى خطّه.', from: g(1), to: S => v3(B(S, 0).x + (B(S, 0).x > 0 ? -1 : 1) * (small ? 3 : 3.5), .2, B(S, 0).z) };
export const field8 = [
  { steps: filings },
  { steps: [...filings, press('مغناطيس ثانٍ', S => S.st.two, 'اضغط «مغناطيس ثانٍ» لتضيفه بجانب الأول.'), { ok: () => false, do: S => !S.X.rel() ? close : { t: S.X.rel() > 0 ? 'هذان قطبان متجاذبان. اضغط على أحد المغناطيسين لتقلبه.' : 'هذان قطبان متنافران. اضغط على أحد المغناطيسين لتقلبه.', from: g(0) }, rest: 900 }] },
  { steps: one(() => false, S => { const a = B(S, 0), c = B(S, 2), z = a.z > 1.5 ? -1 : 1; return S.X.go ? { t: 'راقب رأس الإبرة الأحمر وهو يتبع خطّ المجال.' } : Math.hypot(a.x - c.x, a.z - c.z) > 1.15 ? { t: 'اسحب البوصلة إلى جانب المغناطيس.', from: g(2), to: () => v3(a.x, .52, a.z + z * .85) } : { t: 'اضغط «تتبّع بالبوصلة» لترسم خطّ المجال من قطب إلى قطب.', btn: TR }; }) }];

const coil = (y = 1) => S => up(S.grabs[3].o, y), DOWN = 'أنزل الملفّ', UP = 'ارفع الملفّ';
// حالة الرافعة: القلب المطلوب داخل الملفّ، ثم إغلاق المفتاح، ثم الإنزال والرفع
const lift = (S, k) => { const { X, st } = S, i = k === 'iron' ? 0 : 1; return X.core !== k ? { t: i ? 'اسحب قضيب الخشب إلى داخل الملفّ مكان المسمار.' : 'اسحب المسمار الحديدي إلى داخل الملفّ.', from: g(i, 0, 1), to: coil(1) } : !st.on ? { t: 'اضغط «أغلق المفتاح» ليمرّ التيّار في الملفّ.', btn: 'أغلق المفتاح' } : X.y > 3 ? X.cy < 3.7 ? { t: 'انتظر حتى يرتفع الملفّ.' } : { t: 'اضغط «أنزل الملفّ» حتى يلمس المشابك.', btn: DOWN } : X.low ? { t: 'اضغط «ارفع الملفّ» وعُدّ المشابك التي ارتفعت معه.', btn: UP } : { t: 'انتظر حتى يصل الملفّ إلى المشابك.' }; };
export const emag = [
  { steps: one(() => false, S => lift(S, 'iron')) },
  { steps: [{ ok: S => S.X.rel, do: S => S.X.up && S.X.L.length && S.st.on ? { t: 'اضغط «افتح المفتاح» لتقطع التيّار، وراقب المشابك.', btn: 'افتح المفتاح' } : lift(S, 'iron') }, { ok: () => false, do: S => lift(S, 'wood') }] },
  { steps: one(() => false, S => { const { X, st } = S, has = N => X.nt.some(q => q.I === st.I && q.N === N); return X.core === 'iron' && has(st.N) ? { t: 'حرّك منزلق «اللفّات» إلى عدد آخر، ولا تغيّر عدد الخلايا.', sl: 'اللفّات', v: [20, 30, 40, 50, 10].find(N => !has(N)) } : X.core === 'iron' && X.up && st.on && X.cy > 3.8 && X.L.length === Math.round(st.I * st.N / 10) ? { t: FIRST, btn: REC } : lift(S, 'iron'); }) }];

const RUB = 'ادلك القضيبين', rod = i => S => S.grabs[i].o, half = () => small ? 1.45 : 1.65, meter = (x = 0) => () => (small ? v3(2.7, 1.5, .9) : v3(4.9, 1.5, .8)).add(v3(-x, 0, 0)), near = () => small ? v3(-1.2, 2.3, .1) : v3(-.9, 2.3, .6);
const NM = ['البوليثين', 'الأكريليك'], rub = [press(RUB, S => S.X.auto || rod(0)(S).q > .9 && rod(1)(S).q > .9, 'اضغط «ادلك القضيبين» لتُدلك كلها بالقماش، أو حرّك القماش عليها بنفسك.'), wait('راقب الشحنات وهي تظهر على القضبان.', S => !S.X.auto)];
const bring = o => ({ ok: () => false, hold: 1.6, do: S => { const i = (S.st.k === 'acr') !== o ? 1 : 0; return { from: g(i), to: near, t: `اسحب قضيب ${NM[i]} قرب القضيب المعلّق، وأبقه ممسوكاً لترى ما يحدث.` }; } });
export const static8 = [
  { steps: [...rub, bring(false)] },
  { steps: [...rub, bring(true)] },
  { steps: one(() => false, S => { const { X } = S, i = X.ms.has('poly') ? X.ms.has('acr') ? 2 : 1 : 0, r = rod(i)(S); if (X.auto) return { t: 'راقب الشحنات وهي تظهر على القضبان.' };
    if (i < 2) return r.q > .3 ? { t: `اسحب طرف قضيب ${NM[i]} إلى مقياس الكولوم، ثم اتركه لتقرأ شحنته.`, from: g(i), to: meter(half()) } : { t: 'اضغط «ادلك القضيبين» أولاً.', btn: RUB };
    return Math.abs(X.qc) > .25 ? { t: 'اسحب القماش إلى مقياس الكولوم، ثم اتركه لتقرأ شحنته.', from: g(2), to: meter() } : rod(0)(S).q > .7 ? { t: 'شحنة القماش قليلة لأنه دلك المادّتين. اضغط «فرّغ الشحنات» لتبدأ من الصفر.', btn: 'فرّغ الشحنات' } : { t: 'اسحب القماش على قضيب البوليثين ذهاباً وإياباً حتى تظهر الشحنات.', from: g(2), to: S => up(rod(0)(S), 0, small ? -.6 : -.9) }; }) }];

/* ── الدوائر الكهربائية (١١) ── */
const spot = (c, i) => c === 'ser' ? (small ? [v3(-2.9, .3, .6), v3(0, .3, -3.2), v3(2.9, .3, 2.2)] : [v3(-4.9, .3, 0), v3(-1.3, .3, -2.2), v3(4.9, .3, 0)])[i] : i ? v3(small ? -1.25 : -1.4, .3, (small ? -3.2 : -2.4) + (i - 1) * (small ? 1.75 : 1.45)) : v3(small ? -2.9 : -3.4, .3, small ? 1.9 : 1.35);
const next = S => { const L = S.X.log[S.X.key()]; return [0, 1, 2, 3].find(i => !L?.has(i)) ?? 0; }, move = t => S => ({ t: typeof t === 'function' ? t(S) : t, from: g(3), to: S => spot(S.st.c, next(S)), btn: 'انقل الأميتر' });
const loose = [{ when: S => S.X.out.some(Boolean), t: 'أحد المصابيح مفكوك. اضغط عليه لتعيده إلى مكانه.', from: S => g(S.X.out.findIndex(Boolean), 0, .5)(S) }], chip = (c, t) => ({ t: `اختر «${t}» من الأزرار.`, btn: t, ok: S => S.st.c === c });
export const amps = [
  { steps: [chip('ser', 'على التوالي'), { ok: () => false, do: move(S => next(S) ? 'اسحب الأميتر إلى الموضع المضيء التالي، وقارن القراءة.' : 'اسحب الأميتر إلى أحد المواضع المضيئة على السلك.') }], fix: loose },
  { steps: [chip('ser', 'على التوالي'), { ok: S => S.X.at >= 0, do: move('اسحب الأميتر إلى أحد المواضع المضيئة على السلك.') }, slide('المصابيح', S => [1, 2, 3].find(n => !S.X.sr.has(n)), 'حرّك منزلق «المصابيح» لتضيف مصباحاً، وراقب الأميتر والإضاءة.', () => false)], fix: loose },
  { steps: [chip('par', 'على التوازي'), slide('المصابيح', 2, 'حرّك منزلق «المصابيح» إلى مصباحين.', S => S.st.n >= 2), { ok: () => false, do: move(S => next(S) ? `اسحب الأميتر إلى الموضع المضيء في الفرع ${ar(next(S))}.` : 'اسحب الأميتر إلى الموضع المضيء قرب الخليّة لتقيس التيّار الكلي.') }], fix: loose }];

const clampTo = u => () => small ? v3(-2.8 + 5.6 * u, .7, 3.32) : v3(-4.8 + 8.4 * u, .7, 2.22);
export const rheo = [
  { steps: [drag(g(3, 0, .6), clampTo(.95), 'اسحب المشبك الأحمر على السلك إلى أبعد طرف، وراقب المصباح.', S => S.X.lo), drag(g(3, 0, .6), clampTo(.04), 'أعد المشبك الأحمر إلى أول السلك، وراقب المصباح.', S => S.X.hi)] },
  { steps: one(() => false, S => { const { X, st } = S, has = n => X.nt.some(q => q.x === st.x && q.n === n); return has(st.n) ? { t: 'حرّك منزلق «الخلايا» إلى عدد آخر، واترك المشبك في مكانه.', sl: 'الخلايا', v: [1, 2, 3].find(n => !has(n)) } : { t: X.nt.length ? AGAIN : FIRST, btn: REC }; }) },
  { steps: [slide('الخلايا', 3, 'حرّك منزلق «الخلايا» إلى ثلاث خلايا.', S => S.st.n === 3), slide('طول السلك', 50, 'حرّك المشبك أو منزلق «طول السلك» ببطء حتى يقرأ الأميتر ٠٫٢٠ أمبير.', () => false)] }];
export default { pulse, lung, alveoli, peas, ruler, race, scope, mags, field8, emag, static8, amps, rheo };
