// خطوات العمل: الصف التاسع
import { v3, small } from './stage.js';
import { g, p, up, press, wait, drag, slide, series, REC, RESET } from './steps-kit.js';
const say = 'اضغط «دوّن القراءة» لتسجّل النتيجة في الجدول.';

/* ── الأحماض والقلويات (٧ و٩) ── */
const tileAt = n => small ? v3(((n - 1) % 7 - 3) * 1.2, .3, n > 7 ? 3.65 : 1.3) : v3((n - 7.5) * .98, .3, 1.55);
const ink = press('أضف الكاشف إلى الكل', S => S.X.tb.every(t => t.ink), 'اضغط «أضف الكاشف إلى الكل» لتلوين بقية الأنابيب.');
const tubeTo = (n, t) => ({ t, ok: S => S.X.good(n), from: S => up(S.X.tb.find(b => b.p === n), .9), to: () => tileAt(n).setY(1.1) });
export const ph = [
  { steps: [drag(g(0, 0, .6), S => up(S.X.tb[3], 2), 'اسحب قطّارة الكاشف العام فوق إحدى الأنابيب، ثم اتركها لتنزل القطرات.', S => S.X.tb.some(t => t.ink)), ink] },
  { steps: [ink, tubeTo(1, 'اسحب الأنبوبة الحمراء، وهي أقوى حمض، إلى الرقم ١.'), tubeTo(13, 'اسحب الأنبوبة البنفسجية، وهي أقوى قلوي، إلى الرقم ١٣.')] },
  { steps: [ink, { t: 'قارن لون كل أنبوبة بألوان المقياس، ثم اسحبها إلى الرقم الذي يشبه لونها.', ok: S => S.X.tb.every(t => t.ok), do: S => { const b = S.X.tb.find(t => !t.ok); return b ? { from: () => up(b, .9), auto: () => tileAt(b.p).setY(1.1) } : {}; } }] }];

const tapA = { t: S => S.X.pH > 7.4 ? 'اضغط «دوّن القراءة» والمحلول ما زال قلوياً.' : 'اضغط «ابدأ من جديد» لتبدأ من محلول قلوي.', btn: S => S.X.pH > 7.4 ? REC : RESET, ok: S => S.X.kinds.includes('a') };
const swirl = press('رجّ الدورق', S => S.st.swirl, 'اضغط «رجّ الدورق» ليختلط الحمض بالقلوي.');
const near = { sl: 'الصنبور', ok: S => S.X.V >= 23.5 && !S.st.tap, do: S => S.X.V >= 23.5 ? { t: 'أغلق الصنبور الآن: أعد المنزلق إلى أوله.', v: 0 } : S.st.tap > .4 ? { t: 'أبطئ الصنبور، فقد اقترب التعادل عند ٢٥ مل.', v: .3 } : { t: S.st.tap ? 'راقب حجم الحمض، واستعدّ لإغلاق الصنبور قبل ٢٥ مل.' : 'افتح الصنبور قليلاً حتى يقترب الحجم من ٢٥ مل.', v: .35 } };
const over = { when: S => S.mission > 0 && S.X.mix > 25.2 && !S.X.kinds.includes('b'), t: 'تجاوزت نقطة التعادل. اضغط «ابدأ من جديد»، وأغلق الصنبور قبل ٢٥ مل.', btn: RESET };
export const titrate = [
  { steps: [tapA, slide('الصنبور', .4, 'حرّك منزلق «الصنبور» قليلاً لينزل الحمض ببطء.', S => S.st.tap > 0 || S.X.V > 20), swirl, wait('انتظر وراقب اللون حتى يصير أزرق.', S => S.X.pH < 10.6)] },
  { steps: [tapA, near, swirl, press('قطرة واحدة', S => S.X.pH === 7, 'اضغط «قطرة واحدة» عدّة مرّات حتى يصير اللون أخضر والرقم ٧.')], fix: [over] },
  { steps: [tapA, { ...near, ok: S => S.X.kinds.includes('b') || near.ok(S) }, { ...swirl, ok: S => S.X.kinds.includes('c') || S.st.swirl }, { t: 'اضغط «قطرة واحدة» حتى يصير اللون أخضر.', btn: 'قطرة واحدة', ok: S => S.X.kinds.includes('b') || S.X.pH === 7 }, press(REC, S => S.X.kinds.includes('b'), 'اضغط «دوّن القراءة» والمحلول متعادل.'), { t: 'أضف قطرات أخرى حتى يصير المحلول حمضياً.', btn: 'قطرة واحدة', ok: S => S.X.kinds.includes('c') || S.X.pH < 6.6 }, press(REC, S => S.X.kinds.includes('c'), 'اضغط «دوّن القراءة» والمحلول حمضي.')], fix: [over] }];

const AR = ['س', 'ص', 'ع'], green = b => b.pH === 7;
const cup = i => [{ t: `اختر الكأس «${AR[i]}» من الأزرار.`, btn: AR[i], ok: S => green(S.X.B[i]) || S.st.to === i }, { t: `اضغط «أضف ملعقة» مرّة بعد مرّة حتى يصير لون الكأس «${AR[i]}» أخضر.`, btn: 'أضف ملعقة', ok: S => green(S.X.B[i]), rest: 500 }];
const much = { when: S => S.X.B.some(b => b.pH > 7), t: 'أضفت أكثر من اللازم. اضغط «املأ الكؤوس من جديد»، وأضف ملعقة ملعقة.', btn: 'املأ الكؤوس من جديد' };
export const powder = [
  { steps: [drag(S => up(S.X.B[0].sp), S => v3(S.X.B[0].x, 1.7, -.8), 'اسحب الملعقة من وعاء المسحوق «س» إلى الكأس التي خلفه.', S => S.X.B.some(b => b.n > 0)), ...cup(0)], fix: [much] },
  { steps: [...cup(0), ...cup(1), ...cup(2)], fix: [much] },
  { steps: [{ ok: S => S.rows() >= 5, do: S => { const B = S.X.B, i = B.findIndex(b => !green(b)); return B.some(b => green(b) && !b.row) ? { t: 'اضغط «دوّن القراءة» لكل كأس صار لونها أخضر.', btn: REC } : i < 0 ? { t: 'اضغط «املأ الكؤوس من جديد» لتعيد التجربة.', btn: 'املأ الكؤوس من جديد' } : S.st.to !== i ? { t: `اختر الكأس «${AR[i]}» من الأزرار.`, btn: AR[i] } : { t: `اضغط «أضف ملعقة» حتى يصير لون الكأس «${AR[i]}» أخضر.`, btn: 'أضف ملعقة', rest: 500 }; } }], fix: [much] }];

/* ── الأملاح (٨ و٩) ── */
const HOT = { cuo: 1 }, NM = ['الخارصين', 'أكسيد النحاس'];
const saltSteps = k => { const st = n => S => S.X.st >= n; const A = [
  drag(g(k, 0, .5), S => up(S.grabs[3].o, 2), `اسحب وعاء «${NM[k]}» إلى كأس الحمض.`, st(1)),
  { sl: 'اللهب', v: .5, t: 'حرّك منزلق «اللهب» إلى المنتصف، فهذا التفاعل يحتاج إلى تسخين هادئ.', ok: S => S.X.st >= 2 || S.X.k !== 'cuo' || S.st.heat >= .3 },
  wait('انتظر حتى يتوقّف التفاعل وتبقى مادّة صلبة في القاع.', st(2))], B = [
  drag(g(3, 0, .8), S => v3(small ? 0 : 0, 3, small ? -.5 : -.2), 'اسحب الكأس إلى القمع الذي فيه ورق الترشيح، أو اضغط «رشّح».', st(2.5), { btn: 'رشّح' }),
  wait('انتظر حتى يمرّ السائل وتبقى المادّة الزائدة على الورق.', st(3)),
  drag(g(4, 0, .6), S => small ? v3(2.6, 1.9, .2) : v3(4.3, 1.9, .1), 'اسحب الدورق إلى طبق التبخير، أو اضغط «انقل إلى الطبق».', st(3.5), { btn: 'انقل إلى الطبق' }),
  wait('انتظر حتى ينتقل السائل إلى الطبق.', st(4))], big = S => S.X.log.some(q => q.big);
  return [{ steps: A }, { steps: [...A, ...B] }, { steps: [...A, ...B,
    { sl: 'اللهب', v: .5, t: S => S.st.heat ? 'انتظر حتى ينقص السائل وتظهر بلورات على حافة الطبق.' : 'حرّك منزلق «اللهب» إلى المنتصف ليتبخّر بعض الماء.', ok: S => S.X.vol <= .49 || S.X.days > 0 || S.X.st > 4 },
    press('اتركه أيّاماً', S => S.X.days > 0 || big(S), 'اضغط «اتركه أيّاماً» الآن، فينطفئ اللهب ويبرد المحلول ببطء.'), wait('انتظر حتى تكبر البلورات.', big)], fix: [{ when: S => S.X.st === 5 && !big(S), t: 'جفّ المحلول بسرعة فصغرت البلورات. اضغط «ملح جديد» وأعد المحاولة بلهب هادئ.', btn: 'ملح جديد' }] }]; };
export const salt = saltSteps(0), salt9 = saltSteps(1);

/* ── البصريات ── */
const ring = (O, R, a) => v3(O[0] - R * Math.sin(a * Math.PI / 180), .35, O[1] + R * Math.cos(a * Math.PI / 180));
const mBox = a => ring([0, small ? -.4 : -.2], small ? 3.15 : 3.5, a), rBox = (half, a) => ring(small ? [0, half ? -.7 : -.5] : [-1.7, half ? -.5 : -.4], small ? 3.2 : 3.5, a);
export const mirror9 = [
  { steps: series(3, S => S.st.a, i => drag(g(0, 0, .3), () => mBox([35, 60, 12][i]), 'اسحب صندوق الأشعّة إلى موضع آخر حول القرص.')) },
  { steps: [slide('دوران المرآة', S => Math.round(((small ? 52 : 56) - S.st.a) / 2), 'اترك الصندوق مكانه، وحرّك منزلق «دوران المرآة» ببطء حتى يصل الشعاع المنعكس إلى الفانوس.', S => S.X.hit && S.X.turned)], fix: [{ when: S => S.st.a < -20, t: 'اسحب صندوق الأشعّة إلى يسار القرص أولاً.', from: g(0, 0, .3), to: () => mBox(12) }] },
  { steps: [drag(g(0, 0, .3), S => mBox(-S.st.m), 'اسحب صندوق الأشعّة حتى ينطبق الشعاع على الخط الأحمر العمودي.', S => S.X.i() === 0)] }];
const cX = () => small ? -1.1 : -1.5, match = { from: g(1, 0, .8), to: S => v3(cX(), .8, -S.X.z), btn: 'حرّك المطفأة إلى الصورة', t: 'اسحب الشمعة المطفأة خلف الزجاج إلى مكان الصورة، حتى تبدو مشتعلة.' };
export const image9 = [
  { steps: [{ ...match, ok: S => S.X.match && !S.X.hold }] },
  { steps: series(3, S => S.X.z, i => drag(g(0, 0, .8), () => v3(cX(), .8, [2, 3, 1][i]), 'اسحب الشمعة المشتعلة إلى مسافة أخرى أمام الزجاج.'), { before: n => [{ ...match, ok: S => S.rows() >= n || S.X.match }] }) },
  { steps: [press('اكتب «إسعاف» معكوسة', S => S.st.inv, 'اضغط «اكتب إسعاف معكوسة»، ثم اقرأ الكلمة في المرآة.')] }];
const RO = () => small ? v3(0, .3, -1.3) : v3(-1.7, .3, -1.2), TO = () => small ? v3(0, .3, .1) : v3(-1.7, .3, .3);
const glassN = S => S.X.nt.filter(k => k === 'glass').length, slab = (i, name, ok, o) => drag(g(i, 0, .2), RO, `اسحب كتلة ${name} إلى وسط القرص.`, ok, { btn: name.replace('ال', ''), ...o });
const angle = (half, a, t, ok) => drag(g(half ? 3 : 4, 0, .3), () => rBox(half, a), t, ok, { sl: 'زاوية السقوط', v: a });
export const refract9 = [
  { steps: [slab(2, 'الزجاج', S => S.st.k === 'glass'), angle(0, 0, 'اسحب صندوق الأشعّة حتى يسقط الشعاع عمودياً على الزجاج.', S => S.st.a === 0)] },
  { steps: [slab(2, 'الزجاج', S => S.st.k === 'glass'), ...series(3, S => S.st.a, i => angle(0, [30, 45, 60][i], i ? 'اسحب صندوق الأشعّة إلى زاوية سقوط أخرى.' : 'اسحب صندوق الأشعّة لتصير زاوية السقوط ١٠° أو أكثر.'), { cnt: glassN, first: S => Math.abs(S.st.a) >= 10 })] },
  { steps: [slab(0, 'الماء', S => S.X.tried.has('water') || S.X.tried.size > 2), slab(3, 'الألماس', S => S.st.k === 'dia' && S.X.tried.size > 2), angle(0, 45, 'اسحب صندوق الأشعّة لتصير زاوية السقوط ٣٠° أو أكثر، وقارن الانحراف.', S => Math.abs(S.st.a) >= 30)] }];
const half = (i, name, k, ok) => drag(g(i, 0, .2), TO, `اسحب نصف القرص من ${name} إلى وسط القرص المدرّج.`, ok || (S => S.st.k === k), { btn: name.replace('ال', '') }), full = k => S => S.X.full.has(k) || S.X.full.size > 2;
export const tir9 = [
  { steps: [half(1, 'الزجاج', 'crown'), angle(1, 28, 'حرّك «زاوية السقوط» إلى ما بين ٢٠° و٤٠°.', S => S.st.a >= 20 && S.st.a < 40)] },
  { steps: [half(1, 'الزجاج', 'crown'), slide('زاوية السقوط', 42, 'زِد «زاوية السقوط» درجة درجة حتى يسير الشعاع الخارج على سطح الزجاج تماماً.', S => S.st.a === 42)] },
  { steps: [slide('زاوية السقوط', 60, 'زِد «زاوية السقوط» إلى ٦٠° حتى يختفي الشعاع الخارج.', S => S.st.a >= 50), half(1, 'الزجاج', 'crown', full('crown')), half(0, 'الماء', 'water', full('water')), half(2, 'الألماس', 'dia', full('dia'))] }];
const cm = c => (c - 50) * (small ? .078 : .126), AY = () => small ? 1.75 : 2, lens = (d, t, ok) => drag(g(1, 0, 1.75), S => v3(cm(S.st.o + d), AY(), 0), t, ok, { sl: 'العدسة', v: S => S.st.o + d }), focus = press('أوضح الصورة', S => S.X.sharp, 'اضغط «أوضح الصورة»، أو اسحب الشاشة حتى تتضح.');
export const lens9 = [
  { steps: [lens(38, 'اسحب العدسة لتبتعد عن المصباح أكثر من ٣٠ سم.', S => S.X.u > 30), focus] },
  { steps: [lens(23, 'اسحب العدسة نحو المصباح حتى تصير المسافة بين ١٥ و٣٠ سم.', S => S.X.u > 15 && S.X.u < 30), focus] },
  { steps: [lens(10, 'اسحب العدسة حتى تصير المسافة أقلّ من ١٥ سم.', S => S.X.u < 15)] }];

/* ── الكهرباء ── */
const clip = () => v3(small ? 0 : -.9, .75, .9), part = (i, k, n, t, ok) => drag(g(i, 0, .1), clip, t || `اسحب ${n} إلى ما بين المشبكين.`, ok || (S => S.st.k === k), { btn: n.replace('ال', '') });
const volt = L => i => slide('الجهد', L[i], i ? 'حرّك منزلق «الجهد»، أو أدِر المقبض، إلى قيمة أخرى.' : 'حرّك منزلق «الجهد»، أو أدِر المقبض، ليمرّ التيّار.'), nOf = k => S => S.X.nt.filter(q => q.k === k).length;
export const ohm9 = [
  { steps: [part(0, 'res', 'المقاوم', '', S => S.X.tried.size > 0), slide('الجهد', 4, 'حرّك منزلق «الجهد» ليمرّ التيّار.', S => S.st.v > 0), part(3, 'pla', 'البلاستيك', 'اسحب مسطرة البلاستيك إلى المشبكين، وانظر إلى الأميتر.')] },
  { steps: [part(0, 'res', 'المقاوم'), ...series(3, S => S.st.v, volt([4, 8, 12]), { cnt: nOf('res'), first: S => S.st.v > 0 })] },
  { steps: [part(2, 'lamp', 'المصباح'), ...series(3, S => S.st.v, i => ({ ...volt([2, 6, 12])(i), t: ['حرّك منزلق «الجهد» إلى ٢ فولت، فيكون المصباح خافتاً.', 'ارفع «الجهد» إلى نحو ٦ فولت.', 'ارفع «الجهد» إلى ١٢ فولت، فيسطع المصباح.'][i] }), { cnt: nOf('lamp'), first: S => S.st.v > 0 && S.st.v <= 3 }), { t: 'دوّن قراءة أخرى بين جهد منخفض وجهد عالٍ.', btn: REC, ok: () => false }] }];
const wireTo = c => () => v3(-3.8 + c * .152, .6, 1.2);
export const ohm = [
  { steps: [press('سميك', S => S.st.k === 2, 'اختر السلك «سميك» من الأزرار.'), drag(g(0, 0, .1), wireTo(6), 'اسحب المشبك الأحمر إلى اليسار حتى يقصر السلك إلى ٨ سم أو أقلّ.', S => S.st.c <= 8)] },
  { steps: [press('رفيع', S => S.st.k === 0, 'اختر السلك «رفيع» من الأزرار.'), drag(g(0, 0, .1), wireTo(49), 'اسحب المشبك الأحمر إلى أقصى اليمين ليطول السلك.', S => S.X.I < .24)] },
  { steps: series(4, S => S.st.c + '|' + S.st.k, i => drag(g(0, 0, .1), wireTo([49, 12, 25, 38][i]), 'اسحب المشبك الأحمر إلى طول آخر، ولا تغيّر سُمك السلك.')) }];

/* ── الكيمياء ── */
const top13 = i => S => up(S.X.tb[i], 1.8);
export const dilute9 = [
  { steps: [drag(g(0, 0, 1.15), top13(0), 'اسحب الماصّة إلى الأنبوبة ١، وأبقِها لحظة حتى تسحب ١ مل.', S => S.X.load === 0 || S.X.full[1], { hold: 1.2 }), drag(g(0, 0, 1.15), top13(1), 'اسحب الماصّة إلى الأنبوبة ٢، وأبقِها لحظة حتى تفرغ.', S => S.X.full[1], { hold: 1 }), { ok: S => S.X.full[2] || S.X.auto, btn: 'خفّف الأنبوبة التالية', do: S => S.X.load === 1 ? { t: 'اسحب الماصّة إلى الأنبوبة ٣، وأبقِها لحظة حتى تفرغ.', from: g(0, 0, 1.15), to: top13(2), hold: 1 } : { t: 'أعد الخطوتين من ٢ إلى ٣، أو اضغط «خفّف الأنبوبة التالية».' } }, wait('انتظر حتى تمتلئ الأنبوبة ٣.', S => S.X.full[2])] },
  { steps: [{ ok: S => S.X.full.every(Boolean), do: S => S.X.auto ? { t: 'انتظر حتى تنتقل العيّنة ويُضاف الماء.' } : { t: 'اضغط «خفّف الأنبوبة التالية» مرّة بعد مرّة حتى تمتلئ الأنابيب كلها.', btn: 'خفّف الأنبوبة التالية' } }] },
  { steps: [press('أضف الكاشف العام', S => S.X.wantInk), wait('انتظر حتى تظهر الألوان.', S => S.X.ink > .9), press(REC, S => S.rows() >= 3, 'اضغط «دوّن القراءة» ثلاث مرّات، وقارن التركيز واللون.')] }];
const TOOL = [['burn', 'العود المشتعل'], ['glow', 'العود المتوهّج'], ['red', 'تبّاع الشمس الأحمر الرطب', 'nh3'], ['blue', 'تبّاع الشمس الأزرق الرطب', 'cl2'], ['cob', 'ورقة كلوريد الكوبالت', 'h2o'], ['lime', 'ماء الجير', 'co2']], IDS = ['co2', 'h2', 'nh3', 'o2', 'cl2', 'h2o'];
const probe = (k, S) => { const L = S.X.lr, i0 = L && L.k === TOOL[k][0] ? L.t.i + 1 : 0; for (let j = 0; j < 6; j++) { const i = (i0 + j) % 6; if (!S.X.known.has(IDS[i])) return i; } return 0; };
const gas = (k, t, ok) => ({ t, ok, rest: 2600, from: g(6 + k, 0, .2), to: S => up(S.grabs[probe(k, S)].o, 2) });
export const gases9 = [
  { steps: [gas(0, 'اسحب العود المشتعل إلى فوهة أنبوبة، ثم جرّب التي بعدها حتى تسمع فرقعة.', S => S.X.known.has('h2'))] },
  { steps: [gas(1, 'اسحب العود المتوهّج إلى فوهة أنبوبة، ثم جرّب التي بعدها حتى يشتعل العود من جديد.', S => S.X.known.has('o2'))] },
  { steps: [{ ok: S => S.X.known.size === 6, do: S => { const k = [2, 3, 4, 5].find(k => !S.X.known.has(TOOL[k][2])); return k ? gas(k, `اسحب ${TOOL[k][1]} إلى فوهات الأنابيب المجهولة، واحدة بعد أخرى، وراقب التغيّر.`) : {}; } }] }];
const SALT = { li: 'الليثيوم', na: 'الصوديوم', k: 'البوتاسيوم', cu: 'النحاس' }, fire = () => v3(0, 2.4, -.9), DK = ['li', 'na', 'k', 'cu', 'u'], dish = k => S => up(S.X.ds[DK.indexOf(k)], .3), wire0 = g(0);
const dip = (k, name, end) => { const on = S => k === 'u' ? S.X.fu && S.X.load.length === 1 : S.X.load.length === 1 && S.X.load[0] === k && !S.X.fu; return [
  { ok: S => end(S) || !S.X.load.length || on(S), do: S => S.X.auto ? { t: 'انتظر حتى تحترق الشوائب ويعود اللهب أزرق.' } : { t: 'اضغط «نظّف السلك» قبل كل ملح جديد، حتى لا تختلط الألوان.', btn: 'نظّف السلك' } },
  drag(wire0, dish(k), `اسحب السلك إلى طبق ${name}، وأبقِه لحظة ليعلق به الملح.`, S => end(S) || on(S), { hold: .8 }),
  drag(wire0, fire, 'اسحب السلك إلى اللهب، وأبقِه حتى يظهر اللون.', end, { hold: 1.5 })]; };
export const flame9 = [
  { steps: [drag(wire0, S => up(S.X.ac, .6), 'اسحب السلك إلى كأس الحمض.', S => S.X.wet || S.X.clean > 0, { hold: .4 }), drag(wire0, fire, 'اسحب السلك إلى اللهب، وأبقِه حتى يعود اللهب أزرق.', S => S.X.clean > 0, { hold: 2 })] },
  { steps: ['li', 'na', 'k', 'cu'].flatMap(k => dip(k, 'ملح ' + SALT[k], S => S.X.seen.has(k))) },
  { steps: [...dip('u', 'العيّنة المجهولة', S => S.X.un), { t: 'قارن لون اللهب بالألوان التي رأيتها، ثم اختر الفلزّ من أزرار «المجهول هو».', ok: S => S.st.g === S.X.u, auto: S => SALT[S.X.u].replace('ال', '').replace('نحاس', 'نحاس (٢)') }] }];
const drop = (i, tube, t, ok, hold = 2.4) => ({ t, ok, hold, do: S => { const b = tube(S); return b ? { from: g(i, 0, .95), to: () => up(b, 1.85) } : {}; } });
const lit = (id, i) => [ // الكشف عن غاز الأمونيا: تسخين ثم ورقة تبّاع الشمس
  { t: 'اضغط على الأنبوبة التي لم يظهر فيها راسب لتختارها.', from: S => up(S.X.tb.find(t => t.q.id === id), .9), ok: S => S.X.known.has(id) || S.X.tb[S.st.sel].q.id === id },
  press('سخّن بلطف', S => S.X.known.has(id) || S.X.tb.find(t => t.q.id === id).hot),
  drag(g(i, 0, .4), S => up(S.X.tb.find(t => t.q.id === id), 2.1), 'اسحب ورقة تبّاع الشمس الرطبة إلى فوهة الأنبوبة، وراقب لونها.', S => S.X.known.has(id), { btn: 'قرّب تبّاع الشمس', hold: .8 })];
const exc = v => (v || 0) >= .55, few = v => (v || 0) > .02;
export const cations9 = [
  { steps: [drop(7, S => S.X.tb.find(t => !exc(t.a.a) && !t.kn), 'اسحب قطّارة الأمونيا فوق أنبوبة، وأبقِها حتى تضيف فائضاً. جرّب أنبوبة بعد أخرى حتى ترى الأزرق الداكن.', S => S.X.known.has('cu'))] },
  { steps: [drop(6, S => S.X.tb.find(t => !exc(t.a.n) && !t.kn && ['zn', 'nh', 'ca'].includes(t.q.id)), 'اسحب قطّارة هيدروكسيد الصوديوم فوق كل محلول عديم اللون، وأبقِها حتى تضيف فائضاً.', S => S.X.known.has('zn') && S.X.known.has('ca'))] },
  { steps: [drop(6, S => S.X.tb.find(t => !few(t.a.n) && !t.kn), 'اسحب قطّارة هيدروكسيد الصوديوم فوق الأنابيب التي لم تُعرف بعد، وراقب لون الراسب.', S => S.X.tb.every(t => t.kn || few(t.a.n)), 1), ...lit('nh', 8)] }];
const nxt = (k, need) => S => S.X.tb.find(t => !t.kn && !few(t.a[k]) && (!need || few(t.a[need])));
export const anions9 = [
  { steps: [drop(5, nxt('h'), 'اسحب قطّارة الحمض فوق محلول، ثم فوق الذي بعده، حتى ترى فوراناً.', S => S.X.known.has('co3'), .8)] },
  { steps: [drop(5, nxt('h'), 'أضف الحمض أولاً إلى المحاليل المتبقّية بالقطّارة نفسها.', S => S.X.known.has('so4') || !nxt('h')(S), .8), drop(6, nxt('b', 'h'), 'اسحب قطّارة نترات الباريوم فوق هذه المحاليل، حتى يظهر راسب أبيض.', S => S.X.known.has('so4'), .8)] },
  { steps: [drop(5, nxt('h'), 'أضف الحمض إلى كل محلول لم يُعرف بعد.', S => !nxt('h')(S), .8), drop(7, nxt('g', 'h'), 'اسحب قطّارة نترات الفضّة فوق المحاليل المتبقّية، وقارن لون الراسب.', S => !nxt('g')(S), .8), drop(8, nxt('n'), 'بقي محلول بلا راسب. أضف إليه القلوي مع الألومنيوم.', S => !nxt('n')(S), .8), ...lit('no3', 9)] }];
const stone = y => S => S.X.rt.clone().add(v3(0, y, 0)), jarL = y => S => S.X.C.clone().add(v3(0, y, 0));
const L1 = [drag(g(0, 0, .6), S => v3(S.X.rt.x, .6, S.X.rt.z), 'اسحب الموقد تحت قطعة الحجر الجيري.', S => S.X.un || S.X.h >= 1, { btn: 'الموقد تحت الحجر' }), wait('انتظر حتى يتوهّج الحجر ويتفكّك كله.', S => S.X.h >= 1)], L2 = [
  press('الموقد تحت الحجر', S => !S.X.un || S.X.w >= 1, 'اضغط «الموقد تحت الحجر» لتُبعد الموقد.'), wait('انتظر حتى يبرد الجير، فلا يُضاف الماء وهو ساخن.', S => S.X.tp <= 240 || S.X.w > 0),
  drag(g(1, 0, 1), stone(.7), 'اسحب قطّارة الماء فوق الجير، وأبقِها حتى يتفتّت.', S => S.X.w >= 1, { btn: 'أضف ماء', hold: 3 })];
export const lime9 = [{ steps: L1 }, { steps: [...L1, ...L2] }, { steps: [...L1, ...L2,
  drag(g(2, 0, .15), stone(.15), 'اسحب الملعقة إلى الجير المطفأ لتأخذ منه.', S => S.X.sc || S.X.lw > 0), drag(g(2, 0, .15), jarL(1.65), 'اسحب الملعقة إلى كأس الماء.', S => S.X.lw > 0, { btn: 'جير إلى الماء' }), wait('انتظر حتى يذوب الجير فيصير ماء الجير.', S => S.X.lw >= .5),
  drag(g(3, 0, 1.2), jarL(1.4), 'اسحب القشّة إلى الكأس، وأبقِها فيها لتنفخ حتى يتعكّر الماء.', S => S.X.m >= 1, { btn: 'انفخ', hold: 3.5 })] }];

/* ── الأحياء ── */
const leafSteps = i => { const b = S => S.X.L[i], s = n => S => b(S).s >= n, at = (n, k) => S => b(S).s >= n || b(S).at === k, h = k => S => S.X.hot[k].clone(); return [
  press('الموقد', S => s(1)(S) || b(S).at === 'boil' || S.X.fire, 'اضغط «الموقد» ليغلي الماء.'),
  drag(g(i), h('boil'), i ? 'اسحب الورقة المغطّى جزء منها إلى الماء المغلي.' : 'اسحب الورقة التي كانت في الضوء إلى الماء المغلي.', at(1, 'boil')), wait('انتظر حتى تنتهي مدّة الغلي.', s(1)),
  press('الموقد', S => s(2)(S) || b(S).at === 'eth' || !S.X.fire, 'اضغط «الموقد» لتطفئه، فالإيثانول سريع الاشتعال.'),
  drag(g(i), h('eth'), 'اسحب الورقة إلى أنبوبة الإيثانول.', at(2, 'eth')), wait('انتظر حتى يذوب اللون الأخضر.', s(2)),
  drag(g(i), h('rinse'), 'اسحب الورقة إلى طبق الماء لتلين.', at(3, 'rinse')), wait('انتظر حتى تنتقل الورقة إلى البلاطة.', s(3)),
  drag(g(5, 0, .5), h('tile'), 'اسحب قطّارة اليود فوق الورقة على البلاطة.', S => s(4)(S) || S.X.dp > 0), wait('انتظر وراقب أين يظهر الأزرق الداكن.', s(4))]; };
export const starch9 = [{ steps: leafSteps(0) }, { steps: leafSteps(1) }, { steps: [{ ok: S => S.X.done.size === 5, do: S => S.X.dp > 0 || S.X.L.some(l => l.at && l.at !== 'tile') ? { t: 'انتظر حتى تنتهي هذه الخطوة.' } : { t: 'اضغط «الخطوة التالية» مرّة بعد مرّة لتختبر الأوراق الثلاث الباقية بالترتيب نفسه.', btn: 'الخطوة التالية' } }] }];
const jarB = i => S => up(S.X.B[i], 1.2), lamp30 = ok => [press('أضئ ٣٠ دقيقة', S => ok(S) || S.X.on || S.X.tm >= 30), wait('انتظر حتى تمضي ٣٠ دقيقة.', S => ok(S) || S.X.tm >= 30)], probeB = (f, t, ok) => ({ t, ok, btn: undefined, do: S => { const i = S.X.B.findIndex(f); return i < 0 ? {} : { from: g(5, 0, .3), to: S => up(S.X.B[i], 1.5) }; }, rest: 800 }), all = S => S.X.B.every(b => b.rd);
export const photo9 = [
  { steps: [drag(g(3, 0, .1), jarB(2), 'اسحب لفّة الورق الأسود إلى إحدى الزجاجات.', S => S.X.B.some(b => b.w === 'black')), drag(g(4, 0, .1), jarB(1), 'اسحب الورق الشفاف إلى زجاجة أخرى، واترك الثالثة مكشوفة.', S => S.X.B.some(b => b.w === 'thin') && S.X.B.some(b => b.w === 'none'))] },
  { steps: [...lamp30(all), probeB(b => !b.rd, 'اسحب المجسّ إلى كل زجاجة لتقيس ثاني أكسيد الكربون فيها.', all)] },
  { steps: [slide('بُعد المصباح', 20, 'حرّك منزلق «بُعد المصباح» إلى ٢٠ سم، ليقترب المصباح.', S => S.st.d <= 25 || S.X.near), ...lamp30(S => S.X.near), probeB(b => b.w === 'none', 'اسحب المجسّ إلى الزجاجة المكشوفة.', S => S.X.near)] }];
const T4 = S => S.X.tb, has = (f, k) => S => T4(S).some(t => t.f === f && (!k || t.k === k)), cnt = f => S => T4(S).filter(t => t.f === f).length;
const soak = [drag(g(3, 0, 1), S => up({ position: S.X.A }, 1.4), 'اسحب أنبوبة الديلسة إلى كأس الماء.', S => S.X.in || S.X.tm >= 20, { btn: 'اغمس الأنبوبة' }), wait('انتظر حتى تمضي ٢٠ دقيقة، وراقب الكرات البرتقالية.', S => S.X.tm >= 20)];
const sample = (f, side, n, btn) => { const reag = (i, k, name, b) => [{ t: `اسحب قطّارة ${name} إلى أنبوبة عيّنة ${side}.`, btn: b, ok: S => S.X.res.has(f + k) || has(f, k)(S), from: g(i, 0, 1), to: S => up(T4(S).find(t => t.f === f && !t.k) || T4(S)[0], 1.8) }, wait('انتظر حتى يظهر اللون.', S => S.X.res.has(f + k))]; return [
  drag(g(0, 0, 1), S => up({ position: S.X.A }, 1.7, f === 'o' ? 1.05 : 0), `اسحب قطّارة العيّنات إلى ${f === 'o' ? 'الماء حول الأنبوبة' : 'وسط الأنبوبة'} لتأخذ عيّنة.`, S => cnt(f)(S) > 0 || S.X.sm === f, { btn }),
  drag(g(0, 0, 1), S => up(T4(S).find(t => !t.f) || T4(S)[0], 1.8), 'اسحب القطّارة إلى أنبوبة اختبار فارغة لتضع العيّنة.', S => cnt(f)(S) > 0),
  press(btn, S => cnt(f)(S) > 1, `اضغط «${btn}» لتأخذ عيّنة ثانية للكاشف الآخر.`), ...reag(1, 'i', 'اليود', 'أضف اليود'), ...reag(2, 'b', 'محلول بندكت', 'أضف بندكت وسخّن')]; }, crowd = { when: S => cnt('o')(S) > 2 || cnt('i')(S) > 2, t: 'امتلأت الأنابيب بعيّنات من جهة واحدة. اضغط «ابدأ من جديد».', btn: RESET };
export const dialysis9 = [{ steps: soak }, { steps: [...soak, ...sample('o', 'الماء الخارجي', 0, 'عيّنة من الخارج')], fix: [crowd] }, { steps: [...soak, ...sample('i', 'السائل الداخلي', 2, 'عيّنة من الداخل')], fix: [crowd] }];
const inCup = drag(g(0, 0, 1), S => up({ position: S.X.A }, 1.1), 'اسحب النبات إلى كأس الماء الملوّن.', S => S.X.in, { btn: 'اغمس ليلة' }), cond = (c, name) => [press(name, S => S.X.rec.has(c) || S.X.rec.size > 2 || S.st.c === c, `اختر «${name}» من أزرار الظرف.`), wait('انتظر حتى تمضي ٤ ساعات.', S => S.X.rec.has(c) || S.X.rec.size > 2 || S.X.h4 !== undefined), press(REC, S => S.X.rec.has(c) || S.X.rec.size > 2, say)];
export const celery9 = [
  { steps: [inCup, wait('انتظر حتى يصعد اللون في الساق إلى الأوراق.', S => S.X.h > .95)] },
  { steps: [{ ...inCup, ok: S => S.X.in || S.X.sl > 0 }, wait('انتظر حتى يصعد اللون في الساق.', S => S.X.h >= .5 || S.X.sl > 0), drag(g(1, 0, .35), S => up(S.grabs[0].o, 1.7), 'اسحب الشفرة إلى ساق النبات لتقطع شريحة رقيقة.', S => S.X.sl > 0, { btn: 'اقطع شريحة' }), drag(g(2, 0, .15), S => up(S.X.mc, 1.3), 'اسحب الشريحة إلى المجهر.', S => S.X.seen, { btn: 'إلى المجهر' })] },
  { steps: [inCup, ...cond('still', 'الطاولة'), ...cond('fan', 'المروحة'), ...cond('lamp', 'المصباح')] }];
const run = (ok, t) => [press('ابدأ القياس', S => ok(S) || S.X.go, t), wait('انتظر حتى تمضي ١٠ دقائق، وراقب سطح الماء.', ok)], plant = () => v3(small ? 2 : 2.6, 2.7, 0);
export const potometer9 = [
  { steps: [press('هواء ساكن', S => S.st.c === 'still', 'اختر «هواء ساكن» من الأزرار.'), ...run(S => S.X.runs.still)] },
  { steps: [drag(g(1, 0, 1), plant, 'اسحب المروحة إلى جانب النبات.', S => S.st.c === 'fan', { btn: 'مروحة' }), ...run(S => S.X.runs.fan, 'اضغط «ابدأ القياس» مرّة أخرى.')] },
  { steps: [drag(g(2, 0, .7), plant, 'اسحب الخزانة المظلمة إلى النبات لتغطّيه.', S => ['dark', 'cold', 'humid'].includes(S.st.c), { btn: 'خزانة مظلمة' }), ...run(S => ['dark', 'cold', 'humid'].some(k => S.X.runs[k]), 'اضغط «ابدأ القياس» مرّة أخرى.')] }];
const cover = (i, k, name, d) => drag(g(i, 0, .4), S => up(S.X.D[d], .5), `اسحب ${name} إلى طبق من أطباق البادرات.`, S => S.X.D.some(q => q.c === k)), free = S => S.X.D.findIndex(q => !q.c), covers = [cover(0, 'slit', 'الصندوق ذا الشقّ', 0), { ...cover(2, 'turn', 'القرص الدوّار', 1), to: S => up(S.X.D[Math.max(0, free(S))], .5) }, { ...cover(1, 'dark', 'الصندوق المغلق', 2), to: S => up(S.X.D[Math.max(0, free(S))], .5) }];
export const tropism9 = [
  { steps: covers },
  { steps: [press('اترك أسبوعاً', S => S.X.go || S.X.wk >= 7), wait('انتظر حتى يمضي أسبوع.', S => S.X.wk >= 7), press('ارفع الأغطية', S => S.X.open, 'اضغط «ارفع الأغطية»، وقارن اتجاه البادرات.')] },
  { steps: [drag(g(3, .9, 0, .2), g(3, -1.1, 0, .2), 'اسحب طبق الجذور إلى اليسار ليدور على جانبه، أو اضغط «أدِر الجذور».', S => Math.abs(S.X.ang) > 1.1, { btn: 'أدِر الجذور' }), wait('انتظر وراقب اتجاه نموّ الجذر.', S => S.X.bent)] }];
const tip = i => S => up(S.X.P[i], 2.9), days = ok => [press('اترك يومين', S => ok(S) || S.X.go || S.X.d >= 2), wait('انتظر حتى يمضي يومان.', ok)], sel = (i, k, name, t) => drag(g({ foil: 4, cut: 5, agar: 6, mica: 7, iaa: 8 }[k], 0, .35), tip(i), t || `اسحب ${name} إلى قمّة البادرة.`, S => S.X.P[i].k === k);
const slot = (i, k, name, res) => [drag(g(5, 0, .35), tip(i), 'اسحب المقصّ إلى قمّة بادرة لتقطعها.', S => res(S) || ['cut', k].includes(S.X.P[i].k)), drag(g(k === 'agar' ? 6 : 7, 0, .35), tip(i), `اسحب ${name} إلى البادرة المقطوعة، فتوضع القمّة فوقه.`.replace('فوقه', k === 'agar' ? 'فوقه' : 'فوقها'), S => res(S) || S.X.P[i].k === k)], r2 = S => S.X.res.has('agar') && S.X.res.has('mica');
export const auxin9 = [
  { steps: [press('الضوء من اليمين', S => S.st.on, 'اضغط «الضوء من اليمين» لتشغيل المصباح.'), sel(0, 'foil', 'الغطاء المعتم', 'اسحب الغطاء المعتم إلى قمّة بادرة، واترك الباقي مكشوفاً.'), ...days(S => S.X.res.has('foil') && S.X.res.has('none'))] },
  { steps: [...slot(1, 'agar', 'هلام الأجار', r2), ...slot(2, 'mica', 'صفيحة الميكا', r2), ...days(r2)] },
  { steps: [press('الضوء من اليمين', S => !S.st.on, 'اضغط «الضوء من اليمين» لتطفئ المصباح.'), sel(0, 'iaa', 'معجون الأوكسين', 'اسحب معجون الأوكسين إلى جهة واحدة من البادرة الأولى.'), ...days(S => S.X.res.has('iaa*'))] }];
export default { ph, ph9: ph, titrate, titrate9: titrate, powder, tablet9: powder, salt, salt9, mirror9, image9, refract9, tir9, lens9, ohm9, ohm, wire9: ohm, dilute9, gases9, flame9, cations9, anions9, lime9, starch9, photo9, dialysis9, celery9, potometer9, tropism9, auxin9 };
