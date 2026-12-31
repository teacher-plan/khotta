// خطوات العمل: الصف العاشر
import { v3, small, ar } from './stage.js';
import { g, up, press, wait, drag, slide, one, wt, hit, rec, noted, seen, RESET } from './steps-kit.js';
import { scope, field8, emag } from './steps-8.js';
export const scope10 = scope, field10 = field8, emag10 = emag;
const pos = (S, i) => S.grabs[i].o.position, AGAIN = 'اضغط «دوّن القراءة» مرّة أخرى.', near = (S, i, q, m = 1) => Math.hypot(pos(S, i).x - q.x, pos(S, i).z - q.z) < m;

/* ── الموجات (١٢ و١٣ و١٤) ── */
const SHK = 'هزّاز', FRZ = 'جمّد الصورة', FQ = [2, 3, 1.5];
const mark = S => { const A = pos(S, 1).x, B = pos(S, 2).x, l = S.X.lu(), a = S.X.crest(-(small ? 6.6 : 11) / 2 + l), b = S.X.crest(a + l), i = Math.abs(A - a) > l * .06 && Math.abs(B - a) > l * .06 ? 1 : Math.abs(A - a) > l * .06 ? 1 : 2; return { t: i === 1 ? 'اسحب المؤشّر الأخضر الأول إلى قمّة موجة.' : 'اسحب المؤشّر الثاني إلى القمّة التالية.', from: g(i), to: S => v3(i === 1 ? a : b, pos(S, i).y, pos(S, i).z) }; };
const onCrests = S => { const d = Math.abs(pos(S, 1).x - pos(S, 2).x), l = S.X.lu(); return Math.abs(d - l) < l * .08; };
let still = 0;
export const rope10 = [
  { steps: [drag(g(0), S => up(S.grabs[0].o, 1.15), 'اسحب المقبض الأصفر إلى أعلى بسرعة ثم اتركه، وراقب النبضة.', () => false)], fix: [{ when: S => S.st.k !== 'rope', t: 'اختر «حبل» من الأزرار.', btn: 'حبل' }] },
  { steps: [press('زنبرك', S => S.st.k === 'spring', 'اختر «زنبرك» من الأزرار.'), drag(g(0), S => up(S.grabs[0].o, 0, .85), 'ادفع المقبض الأصفر نحو الزنبرك ثم اتركه، وراقب التضاغط.', () => false)] },
  { steps: [press('حبل', S => S.st.k === 'rope', 'اختر «حبل» من الأزرار لتسهل رؤية القمم.'), press(SHK, S => S.st.auto, 'اضغط «هزّاز» لتتولّد موجات منتظمة.'), one(S => { const { X, st } = S, f = FQ.find(q => !X.fs.has(q)); if (X.fs.has(st.f) || (st.f < 1.5 && !X.fs.size)) return st.stop ? hit(FRZ, 'اضغط «جمّد الصورة» مرّة أخرى لتتحرّك الموجات.') : { t: 'حرّك منزلق «التردّد» إلى قيمة أخرى.', sl: 'التردّد', v: f }; if (!st.stop) { still ||= performance.now(); return performance.now() - still < 3500 ? wt('انتظر حتى تملأ الموجات الحبل كله.') : hit(FRZ, 'اضغط «جمّد الصورة» لتقيس بهدوء.'); } still = 0; return onCrests(S) ? rec() : mark(S); })] }];

const pool = () => v3(0, .62, small ? -.9 : -.5), into = (i, t) => drag(g(i), pool, t, S => S.X.on === S.grabs[i].o);
export const ripple10 = [
  { steps: [into(0, 'اسحب الحاجز إلى وسط الحوض.'), slide('الميل', 45, 'حرّك منزلق «الميل» حتى يصير الحاجز مائلاً ٤٥°.', S => S.st.an >= 40 && S.st.an <= 50), wait('انتظر، وراقب اتجاه الموجات بعد أن ترتدّ.', () => false)] },
  { steps: [into(1, 'اسحب اللوح الزجاجي إلى وسط الحوض مكان الحاجز.'), slide('الميل', 30, 'حرّك منزلق «الميل» ليصير اللوح مائلاً.', S => S.st.an >= 10), wait('انتظر، وراقب تقارب الموجات فوق اللوح وانحرافها.', () => false)] },
  { steps: [into(2, 'اسحب الفتحة إلى وسط الحوض.'), slide('الفتحة', 1.5, 'حرّك منزلق «الفتحة» لتضيق حتى تقارب طول الموجة.', S => S.st.w <= 20.8 / S.st.f), wait('انتظر، وراقب انتشار الموجات بعد الفتحة.', () => false)] }];

const SW = () => small ? 1.75 : 3.1, SZ = () => small ? .1 : 0, light = u => () => v3(u * SW(), .14, SZ()), NM = ['البنفسجي', 'النيلي', 'الأزرق', 'الأخضر', 'الأصفر', 'البرتقالي', 'الأحمر'], onto = (S, i, u) => Math.abs(pos(S, i).x - u * SW()) < .12 * SW() && Math.abs(pos(S, i).z - SZ()) < .9;
const SET = 'انتظر حتى يستقرّ سائل الميزان.';
export const beyond10 = [
  { steps: [one(S => { const k = [2, 4, 6][S.X.cs.size] ?? 6, u = k / 3 - 1; return onto(S, 0, u) ? wt(SET) : { t: `اسحب ميزان الحرارة إلى اللون ${NM[k]}، ثم اتركه.`, from: g(0), to: light(u) }; })] },
  { steps: [one(S => onto(S, 0, 1.42) ? wt(SET) : { t: 'اسحب الميزان إلى ما بعد الأحمر، حيث لا يظهر ضوء.', from: g(0), to: light(1.42) })] },
  { steps: [one(S => onto(S, 1, -1.42) ? wt('انتظر، وراقب طرف الورقة الذي يسودّ أولاً.') : { t: 'اسحب الورقة الحسّاسة إلى طرف الطيف عند البنفسجي وما بعده.', from: g(1), to: light(-1.42) })] }];

const WV = ['راديو', 'ميكروويف', 'تحت حمراء', 'فوق بنفسجية', 'سينية'], WK = ['radio', 'micro', 'ir', 'uv', 'x'], THING = ['جهاز الراديو', 'فرن الميكروويف', 'الإبريقين', 'أدوات التعقيم', 'الحقيبة'], PL = i => small ? v3([-2.1, 2.1, -2.1, 2.1, 0][i], 2.1, [-1.7, -1.7, 1.5, 1.5, 4][i]) : v3(-5.2 + 2.6 * i, 2.1, .4);
const lamp = (S, i) => S.X.done.has(WK[i]) ? wt('انتظر قليلاً.') : S.st.k !== i ? hit(WV[i], `اختر «${WV[i]}» من الأزرار.`) : S.X.at === i ? wt('أبقِ المصباح في مكانه، وراقب ما يظهر.') : { t: `اسحب المصباح فوق ${THING[i]}.`, from: g(0), to: () => PL(i) };
export const em10 = [{ steps: [one(S => lamp(S, 4))] }, { steps: [one(S => lamp(S, 2))] }, { steps: [one(S => lamp(S, Math.max(0, [0, 1, 3, 2, 4].find(i => !S.X.done.has(WK[i])) ?? 0)))] }];

const uu = () => small ? .125 : .24, wall = () => small ? 4.2 : 8, dist = S => Math.round((wall() - pos(S, 0).x) / uu()), walk = (d, t) => ({ t, from: g(0, 0, .9), to: () => v3(wall() - d * uu(), .9, 0) }), REG = 'تصفيق منتظم';
const tune = S => !S.st.go ? hit(REG, 'اضغط «تصفيق منتظم» ليصفّق بإيقاع ثابت.') : S.X.ok() ? null : { t: 'حرّك منزلق «١٠ تصفيقات» حتى تنطبق كل تصفيقة على الصدى.', sl: '١٠ تصفيقات', v: S => Math.round(dist(S) / 1.7) / 10 };
export const echo10 = [
  { steps: [{ ...walk(34, 'اسحب الشخص بعيداً عن الجدار حتى يزيد البُعد على ٢٠ م.'), ok: S => dist(S) >= 20 }, one(S => S.X.farT > 0 ? wt('انتظر حتى يعود الصدى.') : hit('صفّق مرّة', 'اضغط «صفّق مرّة» واستمع إلى الصدى.'))] },
  { steps: [{ ...walk(34, 'أبعد الشخص عن الجدار أكثر من ٢٠ م.'), ok: S => dist(S) >= 20 }, one(S => tune(S) || wt('انطبق الصوتان. انتظر قليلاً لتتأكّد.'))] },
  { steps: [one(S => S.X.ds.has(dist(S)) || dist(S) < 20 ? walk([34, 51, 25, 43, 58].find(d => ![...S.X.ds].some(q => Math.abs(q - d) < 3)), 'اسحب الشخص إلى بُعد آخر يزيد على ٢٠ م.') : tune(S) || rec())] }];

const FX = () => small ? -3.05 : -5.05, HIT = 'اطرق', ring = (t, S) => ({ t, from: g(0), to: () => v3(FX(), 3, .4), btn: HIT }), rings = S => S.X.T - S.X.t0 < 20 && S.X.A > 0;
export const fork10 = [
  { steps: [one(S => S.X.hit && rings(S) ? wt('راقب التضاغطات وهي تصل إلى الأذن.') : ring('اسحب المطرقة إلى رأس الشوكة لتطرقها، أو اضغط «اطرق».'))], fix: [{ when: S => S.st.air < .5, t: 'أعد منزلق «الهواء» إلى آخره.', sl: 'الهواء', v: 1 }] },
  { steps: [one(S => S.X.pk < 0 ? { t: 'اسحب العدسة فوق الجسيمات في وسط الأنبوب، ثم اتركها.', from: g(1), to: () => v3(small ? .5 : .9, 2.3, 1.1) } : rings(S) && S.X.arr ? wt('راقب الجسيم داخل العدسة: هل يبتعد أم يهتزّ في مكانه؟') : rings(S) ? wt('انتظر حتى تصل الموجة.') : ring('اطرق الشوكة من جديد، وراقب الجسيم داخل العدسة.'))], fix: [{ when: S => S.st.air < .5, t: 'أعد منزلق «الهواء» إلى آخره.', sl: 'الهواء', v: 1 }] },
  { steps: [slide('الهواء', 0, 'حرّك منزلق «الهواء» إلى الصفر لتسحب الهواء كله.', S => S.st.air < .05), one(S => S.X.off > 0 || S.X.T - S.X.t0 < 2.5 ? wt('استمع: هل يصل صوت إلى الأذن؟') : ring('اطرق الشوكة الآن.'))] }];

/* ── المغناطيسية والكهرباء (١٥ إلى ١٩) ── */
const nail = () => (small ? 5 : 7.4) / 2, TOP = 2.53, STEEL = 'فولاذ', IRON = 'حديد مطاوع';
const rub = S => S.X.stay || (S.X.h && Math.abs(pos(S, 0).y - TOP) < .1) ? { t: 'اسحبه على طول المسمار حتى تتجاوز رأسه، ثم اتركه ليرتفع.', from: g(0), to: () => v3(nail() + .7, TOP, .4) } : { t: 'اسحب المغناطيس إلى الطرف المدبّب للمسمار. كرّر في الاتجاه نفسه دائماً.', from: g(0), to: () => v3(-nail() + .25, TOP, .4) };
export const magnet10 = [
  { steps: [press(STEEL, S => S.st.k === 'steel', 'اختر «فولاذ» من الأزرار.'), one(rub)] },
  { steps: [one(S => Math.abs(S.X.a) < .46 ? rub(S) : S.X.stay ? rub(S) : near(S, 1, v3(nail(), 0, .4), 2) ? wt('انتظر حتى تستقرّ إبرة البوصلة، واقرأ أيّ طرف منها اتجه إلى الرأس.') : { t: 'اسحب البوصلة إلى جانب رأس المسمار.', from: g(1), to: () => v3(nail() - .2, .02, 1.7) })] },
  { steps: [one(S => { const { X, st } = S; return X.nt.has(st.k) ? hit(st.k === 'steel' ? IRON : STEEL, 'اختر المسمار الآخر من الأزرار.') : X.bs < 3 || X.stay ? rub(S) : X.aw < 5.1 ? wt('أبقِ المغناطيس بعيداً خمس ثوانٍ، وعُدّ المشابك الباقية.') : rec(); })] }];

const tap = (i, t, y = 0) => ({ t, from: g(i, 0, y) }), CUR = 'التيّار';
export const wire10 = [
  { steps: [press('سلك مستقيم', S => S.st.k === 'wire', 'اختر «سلك مستقيم» من الأزرار.'), slide(CUR, 4, 'حرّك منزلق «التيّار» حتى تنتظم الإبر في دوائر.', S => S.st.I >= 2), wait('راقب الإبر حول السلك.', () => false)] },
  { steps: [one(S => (S.X.d > 0 ? 'u' : 'w') !== S.X.f ? wt('راقب الإبر وهي تنقلب.') : { ...tap(3, 'اضغط على البطارية لتعكس التيّار.'), rest: 1500 })], fix: [{ when: S => S.st.I < 2, t: 'ارفع منزلق «التيّار» إلى أمبيرين أو أكثر.', sl: CUR, v: 4 }] },
  { steps: [press('ملفّ', S => S.st.k === 'coil', 'اختر «ملفّ» من الأزرار.'), slide(CUR, 4, 'حرّك منزلق «التيّار» إلى أمبيرين أو أكثر.', S => S.st.I >= 2), wait('راقب الإبر عند طرفي الملفّ.', () => false)] }];

const KEY = 'المفتاح', ROD = 'أعد القضيب', inn = S => Math.abs(pos(S, 3).x - pos(S, 0).x) < 1, setup = S => !S.X.on ? { t: 'اسحب المغناطيس فوق السكّتين عند القضيب النحاسي.', from: g(0), to: S => v3(clamp1(pos(S, 3).x), 1.1, -.1) } : !S.st.on ? hit(KEY, 'اضغط «المفتاح» لتغلق الدائرة.') : !inn(S) && Math.abs(S.X.v) < .3 ? hit(ROD, 'اضغط «أعد القضيب» ليعود بين قطبي المغناطيس.') : null, clamp1 = x => Math.max(-1.5, Math.min(1.5, x));
export const swing10 = [
  { steps: [one(S => setup(S) || wt('راقب القضيب وهو يتدحرج.'))] },
  { steps: [one(S => S.X.wh ? setup(S) || wt('راقب اتجاه القضيب الآن.') : !S.X.on || !S.st.on ? setup(S) : !S.X.rev.has('i') ? { ...tap(1, 'اضغط على البطارية لتعكس التيّار.'), rest: 700 } : { ...tap(0, 'اضغط على المغناطيس، بلا سحب، ليَنقلب قطباه.'), rest: 700 })] },
  { steps: [slide('دوران المغناطيس', 90, 'حرّك منزلق «دوران المغناطيس» إلى ٩٠°.', S => S.st.an === 90), one(S => setup(S) || (inn(S) ? wt('راقب القضيب: هل تحرّكه قوّة الآن؟') : hit(ROD, 'اضغط «أعد القضيب» ليعود بين القطبين.')))], fix: [{ when: S => !S.X.on, t: 'اسحب المغناطيس فوق السكّتين.', from: g(0), to: () => v3(0, 1.1, -.1) }] }];

const MO = [[1.5, 50], [3, 50], [2, 50], [2.5, 50]];
export const motor10 = [
  { steps: [press('عاكس التيّار', S => S.st.c, 'اضغط «عاكس التيّار» لتركّبه.'), press(CUR, S => S.st.on, 'اضغط «التيّار» لتغلق الدائرة.'), wait('انتظر حتى يكمل خمس دورات. وإن توقّف فادفع الملفّ بإصبعك.', () => false)] },
  { steps: [press(CUR, S => S.st.on, 'اضغط «التيّار» لتغلق الدائرة.'), press('عاكس التيّار', S => !S.st.c, 'اضغط «عاكس التيّار» لتنزعه.'), wait('راقب الملفّ: هل يكمل دورته؟', () => false)] },
  { steps: [press('عاكس التيّار', S => S.st.c, 'اضغط «عاكس التيّار» لتعيده إلى مكانه.'), press(CUR, S => S.st.on, 'اضغط «التيّار» لتغلق الدائرة.'), one(S => { const { X, st } = S, k = I => [I, st.n, X.gp.toFixed(1)].join(), f = Math.abs(X.w); return X.nt.has(k(st.I)) ? { t: 'حرّك منزلق «الشدّة» إلى قيمة أخرى.', sl: 'الشدّة', v: [1.5, 3, 2, 2.5, 1].find(I => !X.nt.has(k(I))) } : f > 1 && Math.abs(X.av - f) < .5 && steady(f) ? rec() : wt('انتظر حتى تثبت السرعة. وإن توقّف الملفّ فادفعه بإصبعك.'); })] }];
let sf = 0, st0 = 0; const steady = f => { const n = performance.now(); if (Math.abs(f - sf) > .5) { sf = f; st0 = n; } return n - st0 > 900; };

const CX = () => small ? .5 : .9, OUT = () => small ? -2.3 : -4.3, move = (S, t0, t1) => S.X.mx < CX() - 1 ? { t: t0, from: g(0), to: () => v3(CX(), 1.65, .5) } : { t: t1, from: g(0), to: () => v3(OUT(), 1.65, .5) }, SLOW = 'حركة بطيئة', FAST = 'حركة سريعة', PLAN = [[FAST, 'سريعة', 50], [SLOW, 'بطيئة', 50], [FAST, 'سريعة', 150], [SLOW, 'بطيئة', 150]], usedQ = noted(S => S.X.last);
export const induct10 = [
  { steps: [one(S => ({ ...move(S, 'اسحب المغناطيس بسرعة إلى داخل الملفّ.', 'اسحبه بسرعة إلى خارج الملفّ، وراقب المؤشّر.'), btn: FAST }))] },
  { steps: [one(S => Math.abs(S.X.mx - CX()) < .6 ? wt('اترك المغناطيس ساكناً، وراقب المؤشّر.') : { t: 'اسحب المغناطيس إلى داخل الملفّ، ثم اتركه.', from: g(0), to: () => v3(CX(), 1.65, .5) })] },
  { steps: [one(S => { const { X, st } = S, k = v => [v, st.n, st.s].join(), q = PLAN.find(q => !X.nt.has([q[1], q[2], st.s].join())) || PLAN[0]; if (X.auto || Math.abs(X.vx) > .04) return wt('راقب أعلى قراءة يصل إليها المؤشّر.'); const old = usedQ(S); return !old && X.last && S.rows() && !X.nt.has(k(X.last.v)) || (!S.rows() && X.last && !X.nt.has(k(X.last.v)) && st.n === 50) ? rec() : st.n !== q[2] ? { t: 'حرّك منزلق «اللفّات» إلى عدد أكبر.', sl: 'اللفّات', v: q[2] } : hit(q[0], `اضغط «${q[0]}» ليتحرّك المغناطيس.`); })] }];

const HR = () => small ? .72 : 1, AUTO = 'إدارة آلية', vert = S => Math.abs(Math.cos(S.X.a)) < .16;
export const gener10 = [
  { steps: [one(() => ({ t: 'أمسك المقبض الأحمر وأدِره بشكل دائري بسرعة، أو اضغط «إدارة آلية».', from: g(0, 0, .95 * HR()), to: g(0, .95 * HR(), -.1), btn: AUTO }))] },
  { steps: [press(AUTO, S => !S.st.au, 'اضغط «إدارة آلية» لتوقفها.'), one(S => Math.abs(S.X.w) > .3 ? wt('انتظر حتى يقف الملفّ.') : vert(S) ? wt('الملفّ رأسي الآن. انتظر، واقرأ الجهد.') : { ...hit('ربع دورة', 'اضغط «ربع دورة» حتى يصير الملفّ رأسياً.'), rest: 1200 })] },
  { steps: [press(AUTO, S => S.st.au, 'اضغط «إدارة آلية» لتثبت السرعة.'), one(S => S.X.nt.has(S.st.f) ? { t: 'حرّك منزلق «السرعة» إلى قيمة أخرى.', sl: 'السرعة', v: [.8, 1.6, .4, 1.2].find(f => ![...S.X.nt].some(q => Math.abs(q - f) < .05)) } : S.X.sv < 1.1 ? wt('انتظر حتى تثبت السرعة.') : rec())] }];

const SEC = 'الثانوي', AC = 'متردّد', wind = (v, t, ok) => slide(SEC, v, t, ok);
export const trans10 = [
  { steps: [press(AC, S => S.st.k === 'ac', 'اختر «متردّد» من الأزرار.'), wind(200, 'أدِر البكرة الحمراء باتجاه عقارب الساعة، أو حرّك منزلق «الثانوي»، حتى يضيء المصباح.', () => false)] },
  { steps: [wind(200, 'لُفّ ٥٠ لفّة أو أكثر على الملفّ الثانوي.', S => S.st.n >= 50), press('مستمر', S => S.st.k === 'dc', 'اختر «مستمر» من الأزرار.'), wait('راقب المصباح بعد الومضة الأولى.', () => false)] },
  { steps: [press(AC, S => S.st.k === 'ac', 'اختر «متردّد» من الأزرار.'), one(S => !S.X.up ? S.st.n > 200 ? rec('اضغط «دوّن القراءة» لتسجّل المحوّل الرافع.') : { t: 'زِد لفّات الثانوي حتى تتجاوز لفّات الابتدائي (٢٠٠).', sl: SEC, v: 400 } : S.st.n < 200 && S.st.n >= 10 ? rec('اضغط «دوّن القراءة» لتسجّل المحوّل الخافض.') : { t: 'أنقص لفّات الثانوي حتى تقلّ عن لفّات الابتدائي (٢٠٠).', sl: SEC, v: 100 })] }];

/* ── الكيمياء (٥ إلى ٨) ── */
const HAL = ['الكلور', 'البروم', 'اليود'], SAL = ['كلوريد البوتاسيوم', 'بروميد البوتاسيوم', 'يوديد البوتاسيوم'], HK = ['cl', 'br', 'io'], ORD = [[0, 1], [1, 2], [1, 0], [0, 2], [2, 0], [2, 1]];
const drop = (S, list) => { if (S.grabs.slice(0, 3).some(q => q.o.t > 0)) return wt('انتظر حتى تنزل القطرتان، وراقب اللون.'); const q = list.find(([i, j]) => !S.X.R.has(HK[i] + '-' + HK[j])); if (!q) return wt('راقب ألوان الأنابيب.'); const [i, j] = q; return S.X.tb[j].a ? hit('أنابيب جديدة', 'اضغط «أنابيب جديدة» لتبدأ بمحاليل نظيفة.') : { t: `اسحب قطّارة ${HAL[i]} إلى أنبوب ${SAL[j]}.`, from: g(i), to: S => up(S.X.tb[j], 2.7) }; };
export const halogen10 = [{ steps: [one(S => drop(S, [[0, 1]]))] }, { steps: [one(S => drop(S, [[1, 2], [1, 0]]))] }, { steps: [one(S => drop(S, ORD))] }];

const LQ = ['الماء المقطّر', 'كبريتات الصوديوم', 'حمض الهيدروكلوريك', 'بروميد البوتاسيوم', 'يوديد الصوديوم', 'نترات المغنيسيوم', 'محلول السكر', 'الإيثانول', 'هيدروكسيد الصوديوم', 'كبريتات النحاس'], LK = ['w', 'na', 'hc', 'kb', 'ni', 'mg', 'su', 'et', 'oh', 'cu'];
const test = (S, list) => { const { X } = S, i = list.find(i => !X.y.has(LK[i]) && !X.n.has(LK[i])) ?? list[0]; return X.k && !X.dn ? wt('انتظر حتى تمتلئ الكأس، وراقب المصباح.') : X.k ? hit('اشطف القطبين', 'اضغط «اشطف القطبين» قبل السائل التالي.') : { t: `اسحب زجاجة ${LQ[i]} إلى الكأس التي فيها القطبان.`, from: g(i, 0, .7), to: () => small ? v3(-.4, 2, -.9) : v3(-1.2, 2, -.5) }; };
export const conduct10 = [{ steps: [one(S => test(S, [1, 2, 3]))] }, { steps: [one(S => test(S, [0, 6, 7]))] }, { steps: [one(S => test(S, [2, 9, 3, 8, 4, 5, 7, 1, 0, 6]))] }];

const SOL = { cucl: ['كلوريد النحاس', 'كلوريد نحاس'], nacl: ['كلوريد الصوديوم المركّز', 'كلوريد صوديوم'], cuso: ['كبريتات النحاس', 'كبريتات نحاس'], acid: ['حمض الكبريتيك المخفّف', 'حمض'] }, sol = k => SOL[k][+small], pick = k => hit(sol(k), `اختر «${sol(k)}» من الأزرار.`), done4 = seen(S => S.st.k);
const gas = (i, j, t) => ({ t, from: g(i, 0, .9), to: () => v3((small ? 0 : .4) + (j ? 1 : -1) * (small ? 1 : 1.15) * .72, 5.95, small ? .2 : 0) }), run = (S, t) => !S.st.on ? hit(CUR, 'اضغط «التيّار» لتشغّل التحليل.') : S.X.t < t ? wt('انتظر، وراقب ما يظهر عند كل قطب.') : null;
export const electro10 = [
  { steps: [one(S => S.st.k !== 'cucl' ? pick('cucl') : run(S, 6.1) || gas(2, 1, 'اسحب ورقة التبّاع إلى فوهة الأنبوب الأيمن لتكشف عن الغاز.'))] },
  { steps: [one(S => S.st.k !== 'acid' ? pick('acid') : run(S, 6) || (S.X.id.has('h2') ? gas(1, 1, 'اسحب العود المتوهّج إلى فوهة الأنبوب الأيمن.') : gas(0, 0, 'اسحب العود المشتعل إلى فوهة الأنبوب الأيسر.')))] },
  { steps: [one(S => { const d = done4(S); return d.has(S.st.k) ? pick(Object.keys(SOL).find(k => !d.has(k)) || 'cucl') : run(S, 5.2) || rec(); })] }];

const HKX = i => () => v3((small ? 0 : .3) + (i ? .75 : -.75), 3.45, small ? -.5 : -.2), IT = ['المفتاح', 'لوح النحاس', 'لوح النحاس الشائب', 'لوح النحاس النقيّ'];
const hang = (S, a, b) => { const o = i => S.X.on(i), need = [[a, 0], [b, 1]].find(([k, i]) => o(i) !== S.grabs[k].o); return S.st.r ? hit('اعكس القطبين', 'اضغط «اعكس القطبين» لتعيدهما إلى وضعهما الأول.') : need ? { t: `علّق ${IT[need[0]]} في المشبك ${need[1] ? 'الأيمن الموصول بالموجب' : 'الأيسر الموصول بالسالب'}.`, from: g(need[0]), to: HKX(need[1]) } : !S.st.on ? hit(CUR, 'اضغط «التيّار» لتشغّل الدائرة.') : null; };
const qOld = noted(S => Math.floor(S.X.q / 2));
export const plate10 = [
  { steps: [one(S => hang(S, 0, 1) || wt('انتظر حتى يكتسي المفتاح كله بالنحاس.'))] },
  { steps: [one(S => hang(S, 3, 2) || wt('انتظر، وراقب الشوائب وهي تسقط في القاع.'))] },
  { steps: [one(S => (S.X.run ? null : hang(S, 3, 2)) || (S.X.q < 1 || qOld(S) ? wt('انتظر قليلاً حتى تتغيّر الكتلتان.') : rec()))] }];

const FL = () => small ? v3(-1.3, 2.6, 0) : v3(-1.6, 2.6, 0), NEW = 'خليط جديد', mix = S => S.X.dead || (S.X.al >= 14 && !S.X.end) ? hit(NEW) : !S.X.g ? { t: 'اسحب ملعقة الغلوكوز إلى فوهة الدورق.', from: g(0), to: FL } : !S.X.y ? { t: 'اسحب ملعقة الخميرة إلى فوهة الدورق.', from: g(1), to: FL } : null, TT = [24, 46, 36], BATH = 'حرارة الحمّام';
export const ferment10 = [
  { steps: [one(S => mix(S) || wt('انتظر، وراقب الفقاعات وماء الجير.'))] },
  { steps: [one(S => { const { X, st } = S, m = X.al >= 13.8 ? hit(NEW) : mix(S), ks = [...X.pt.keys()], c = ks.some(t => t < 32), h = ks.some(t => t > 40), ok = !c ? st.T < 32 : !h ? st.T > 40 && st.T < 50 : st.T >= 34 && st.T <= 38; return m || (!ok ? { t: !c ? 'حرّك منزلق «حرارة الحمّام» إلى درجة أقلّ من ٣٢.' : !h ? 'حرّك منزلق «حرارة الحمّام» إلى ما بين ٤٢ و٤٨ درجة.' : 'جرّب درجة بين القراءتين: نحو ٣٦ درجة.', sl: BATH, v: TT[!c ? 0 : !h ? 1 : 2] } : Math.abs(X.tw - st.T) > .8 ? wt('انتظر حتى تستقرّ الحرارة.') : rec()); })] },
  { steps: [one(S => mix(S) || (S.st.T < 20 || S.st.T > 46 ? { t: 'أعد «حرارة الحمّام» إلى نحو ٣٦ درجة.', sl: BATH, v: 36 } : !S.st.f ? hit('مرّر الأيام سريعاً') : wt('انتظر حتى تتوقّف الفقاعات.')))] }];

const ALC = ['الأول', 'الثاني', 'الثالث', 'الرابع'], burn = S => { const { X } = S, d = X.T - 25; return X.on ? d < 14.4 ? { t: 'راقب الميزان، واستعدّ لإطفاء الموقد عند ٤٠ °س.' } : hit('أطفئ بالغطاء', 'الآن: اضغط «أطفئ بالغطاء».') : X.b && !X.done ? hit('أشعل', 'اضغط «أشعل» ليسخن الماء.') : null; };
const lampAt = S => { const n = S.X.R.size, i = [0, 1, 2, 3].find(i => !S.X.R.has(S.grabs[i].o.q[1])) ?? 0; return { t: `اسحب الموقد ${ALC[i]} إلى أسفل العلبة.`, from: g(i, 0, .6), to: () => small ? v3(0, .8, -.3) : v3(-2, .8, -.2) }; };
export const fuel10 = [{ steps: [one(S => burn(S) || lampAt(S))] }, { steps: [one(S => burn(S) || lampAt(S))] }, { steps: [slide('توقّعك', .59, 'حرّك منزلق «توقّعك» حتى تقع نقطتك على المنحنى بين ٣ و٥ ذرات كربون.', () => false)] }];

const link = S => { const c = S.st.k === 'con', n = S.X.ch.length, o = c ? 8 : 0, i = [0, 1, 2, 3, 4, 5, 6, 7].find(j => !S.X.ch.includes(S.grabs[j + o].o) && (!c || !n || S.grabs[j + o].o.k !== S.X.ch[n - 1].k)) ?? 0; return { t: c ? n ? 'اسحب مونومراً من النوع الآخر إلى طرف السلسلة.' : 'اسحب مونومراً إلى مكان السلسلة.' : n ? 'اسحب جزيء إيثين آخر إلى طرف السلسلة.' : 'اسحب جزيء إيثين إلى مكان السلسلة.', from: g(i + o), to: S => S.X.end() }; }, POL = { add: 'بالإضافة', con: 'بالتكثّف' }, pols = seen(S => S.st.k);
export const poly10 = [
  { steps: [press(POL.add, S => S.st.k === 'add', 'اختر «بالإضافة» من الأزرار.'), one(link)] },
  { steps: [press(POL.con, S => S.st.k === 'con', 'اختر «بالتكثّف» من الأزرار.'), one(link)] },
  { steps: [one(S => { const d = pols(S), k = S.st.k; return d.has(k) ? hit(POL[k === 'add' ? 'con' : 'add'], 'اختر النوع الآخر من الأزرار.') : S.X.ch.length < 4 ? link(S) : rec(); })] }];

const MIXB = 'حرّك المزيج', LIQ = ['الماء', 'هيدروكسيد الصوديوم', 'كربونات الصوديوم الهيدروجينية', 'حمض الكبريتيك', 'كبريتات النحاس'], ADD = ['كلوريد البوتاسيوم', 'حمض الهيدروكلوريك', 'حمض الستريك', 'شريط المغنيسيوم', 'مسحوق المغنيسيوم'], CUP = () => small ? v3(0, 2, .1) : v3(-1.8, 2, .1), procs = seen(S => S.st.e);
const cup = (S, e) => { const { X, st } = S; return st.e !== e ? hit(ar(e + 1), `اختر العملية ${ar(e + 1)} من الأزرار.`) : X.p ? wt('انتظر حتى ينتهي الصبّ.') : !X.a ? { t: `اسحب ${LIQ[e]} إلى الكوب.`, from: g(e, 0, .8), to: CUP } : !X.b ? { t: `اسحب ${ADD[e]} إلى الكوب.`, from: g(e + 5, 0, .8), to: CUP } : X.fin ? null : X.st < .25 && X.au <= 0 ? hit(MIXB, 'اضغط «حرّك المزيج».') : wt('انتظر حتى تستقرّ الحرارة، وراقب الميزان.'); };
export const heat10 = [{ steps: [one(S => cup(S, 1) || wt('اقرأ الحرارة.'))] }, { steps: [one(S => cup(S, 0) || wt('اقرأ الحرارة.'))] }, { steps: [one(S => { const d = procs(S), e = d.has(S.st.e) ? [0, 1, 2, 3, 4].find(i => !d.has(i)) ?? 0 : S.st.e; return cup(S, e) || rec(); })] }];

const TUBE = () => small ? v3(-1.2, 3, 0) : v3(-1.9, 3, 0), HEAT = () => TUBE().add(v3(-.75, -2.1, .05)), CRY = 'أعد البدء ببلّورات جديدة', heatIt = S => ({ t: 'اسحب الموقد إلى أسفل البلّورات الزرقاء.', from: g(0, 0, .8), to: HEAT }), crack = [{ when: S => S.X.crk, t: 'انكسر الأنبوب لأنه برد وطرفه في الماء. ابدأ ببلّورات جديدة.', btn: CRY }], bake = S => !S.X.wh ? S.X.hot ? wt('انتظر حتى يبيضّ المسحوق كله.') : heatIt(S) : null;
export const hydrate10 = [
  { steps: [one(bake)], fix: crack },
  { steps: [one(S => bake(S) || { t: 'والموقد مشتعل، اسحب كأس الماء بعيداً عن طرف الأنبوب.', from: g(1, 0, .5), to: S => up(S.grabs[1].o, .5, small ? .85 : 2) })], fix: crack },
  { steps: [one(S => bake(S) || (S.X.hot ? !S.X.low ? { t: 'اسحب كأس الماء بعيداً عن طرف الأنبوب أولاً.', from: g(1, 0, .5), to: S => up(S.grabs[1].o, .5, small ? .85 : 2) } : { t: 'الآن أبعد الموقد عن الأنبوب.', from: g(0, 0, .8), to: () => small ? v3(-2.3, .8, 4.8) : v3(-5, .8, 1.6) } : S.X.tp > 88 ? wt('انتظر حتى يبرد الأنبوب.') : S.X.wt > 0 || S.X.r > 0 ? wt('راقب اللون والحرارة.') : { t: 'اسحب قطّارة الماء إلى المسحوق الأبيض.', from: g(2), to: () => TUBE().add(v3(-.7, .4, 0)) }))], fix: crack }];

const BOWL = (y = 3) => () => small ? v3(0, y, 0) : v3(-.4, y, 0), away = { t: 'الآن أبعد الموقد قبل أن يجفّ المحلول.', from: g(2, 0, .8), to: () => small ? v3(0, .8, 4.1) : v3(5.2, .8, 1) }, dry = [{ when: S => S.X.dry, t: 'جفّ المحلول وتلف الملح. ابدأ من جديد، وأبعد الموقد مبكراً.', btn: RESET }];
export const fert10 = [
  { steps: [one(S => S.X.t > 0 ? wt('انتظر حتى تنزل الأمونيا، وراقب لون الورقة.') : !S.grabs[1].o.to ? { t: 'اسحب ورقة التبّاع المبلّلة فوق الحوض.', from: g(1), to: BOWL(3.1) } : S.X.v > 24 ? wt('راقب الورقة.') : { t: 'اسحب ماصّة الأمونيا إلى الحوض لتضيف ٥ مل. كرّر حتى تزرقّ الورقة.', from: g(0, 0, .4), to: BOWL(2.6) })], fix: dry },
  { steps: [one(S => S.X.e > .55 ? away : S.X.hot ? wt('انتظر حتى ينقص المحلول إلى النصف، واستعدّ لإبعاد الموقد.') : { t: 'اسحب الموقد إلى أسفل الحوض.', from: g(2, 0, .8), to: BOWL(.9) })], fix: dry },
  { steps: [one(S => S.X.hot ? away : wt('انتظر حتى يبرد المحلول وتنمو البلّورات.'))], fix: dry }];

/* ── الأحياء (٥ إلى ٧) ── */
const chrom = S => { const i = [0, 1, 2, 3, 4, 5, 6, 7].find(i => !S.grabs[i].o.ok); return i === undefined ? wt('اقرأ الزوج الأخير.') : { t: 'اسحب كروموسوماً إلى الخانة التي فيها شبيهه في الطول والأشرطة.', from: g(i), auto: S => S.X.at(S.grabs[i].o.nm) }; };
export const karyo10 = [
  { steps: [one(S => ({ ...chrom(S) }))] }, { steps: [one(chrom)] },
  { steps: [one(S => S.X.sx.has(S.st.p) && S.X.n >= 8 ? hit(S.st.p === 'a' ? 'الشخص ٢' : 'الشخص ١', 'اختر الشخص الآخر من الأزرار.') : chrom(S))] }];

const DUP = 'ضاعف الكروموسومات', TY = { m: 'متساوٍ', e: 'منصّف' }, types = seen(S => S.st.k), midY = () => small ? 3.3 : 2.85;
const split = (S, k) => { const { X, st } = S; if (st.k !== k) return hit(TY[k], `اختر «${TY[k]}» من الأزرار.`); const i = X.on.findIndex(q => !q); return X.s === 0 ? hit(DUP) : X.s === 1 ? { t: 'اسحب الكروموسومات واحداً بعد آخر إلى خطّ وسط الخلية.', from: S => X.P[i].clone(), to: () => v3(0, X.P[i].y, 0) } : X.s === 2 || X.s === 4 ? { t: X.s === 2 ? 'اسحب طرف المغزل إلى الخارج.' : 'انقسام ثانٍ: اسحب طرف المغزل إلى الخارج مرّة أخرى.', from: g(5), to: () => X.s === 2 ? v3(small ? 2.95 : 4.25, midY(), .1) : v3(small ? 3.62 : 5.45, midY(), .1) } : X.s === 6 ? null : wt('راقب انفصال الخلية.'); };
export const mitosis10 = [
  { steps: [one(S => split(S, 'm'))] },
  { steps: [one(S => S.st.k === 'm' && S.X.s === 6 && !types(S).has('m') ? rec('اضغط «دوّن القراءة» لتسجّل نتيجة الانقسام المتساوي.') : split(S, 'e'))] },
  { steps: [one(S => { const d = types(S), k = S.X.s === 6 && !d.has(S.st.k) ? S.st.k : d.has('m') ? 'e' : 'm'; return split(S, k) || rec(); })] }];

const PUP = '٢٥ مولوداً', DISH = () => v3(0, .4, small ? .7 : .5), pairs = seen(S => S.st.m + S.st.f);
export const beads10 = [
  { steps: [one(S => { const i = S.grabs[0].o.set ? 1 : 0; return S.grabs[1].o.set && i ? wt('راقب لون المولود.') : { t: i ? 'اسحب خرزة من وعاء الأم إلى الطبق الأوسط.' : 'اسحب خرزة من وعاء الأب إلى الطبق الأوسط.', from: g(i), to: DISH }; })] },
  { steps: [one(S => S.st.m !== 'Gg' ? hit('Gg', 'اختر Gg للأب.') : hit(PUP, 'اضغط «٢٥ مولوداً» حتى يصل العدد إلى ١٠٠.'))], fix: [{ when: S => S.st.f !== 'Gg', t: 'اختر «Gg» للأم. وإن تعذّر فاضغط «ابدأ من جديد».', btn: RESET }] },
  { steps: [one(S => { const d = pairs(S); return d.has(S.st.m + S.st.f) ? (m => hit(m, `اختر «${m}» للأب.`))(['gg', 'GG', 'Gg'].find(m => !d.has(m + S.st.f)) || 'gg') : S.X.tot < 20 ? hit(PUP, 'اضغط «٢٥ مولوداً».') : rec(); })] }];

const TEN = ['١٠ أوراق في الشمس', '١٠ أوراق في الظلّ'], leaf = (S, i) => ({ t: i ? 'اسحب ورقة من سلّة الظلّ إلى المسطرة.' : 'اسحب ورقة من سلّة الشمس إلى المسطرة.', from: g(i), to: () => small ? v3(0, .4, 1.1) : v3(-1.7, .4, 1.1) });
export const leaf10 = [
  { steps: [one(S => S.X.t > 0 ? wt('اقرأ طول الورقة على المسطرة.') : leaf(S, S.X.d[0].length ? 1 : 0))] },
  { steps: [one(S => hit(TEN[S.X.d[0].length < 30 ? 0 : 1], `اضغط «${TEN[S.X.d[0].length < 30 ? 0 : 1]}» حتى يصل العدد إلى ٣٠.`))] },
  { steps: [one(S => S.rows() && S.X.rk === S.X.k ? hit(TEN[1 - S.X.k], `اضغط «${TEN[1 - S.X.k]}» لتنتقل إلى السلّة الأخرى.`) : S.X.d[S.X.k]?.length >= 10 ? rec(S.rows() ? AGAIN : undefined) : hit(TEN[S.X.k ?? 0]))] }];

const GEN = 'الجيل التالي', cow = S => { const c = [0, 1, 2, 3, 4, 5], b = c.filter(i => S.grabs[i].o.pn); if (S.X.h.length > 7) return hit(RESET, 'اكتملت الأجيال قبل بلوغ الهدف. ابدأ من جديد، واختر الأغزر في كل جيل.'); if (b.length >= 2) return hit(GEN, 'اضغط «الجيل التالي» ليولد القطيع الجديد.'); const i = c.filter(i => !S.grabs[i].o.pn).sort((x, y) => S.grabs[y].o.y - S.grabs[x].o.y)[0]; return { t: 'اسحب البقرة الأغزر حليباً إلى الحظيرة، ثم التي تليها.', from: g(i, 0, i < 3 ? 1.1 : .7), to: () => small ? v3((b.length ? 1 : -1), .7, 4.4) : v3(5.2 + (b.length ? .9 : -.9), .7, 1.6) }; };
export const select10 = [{ steps: [one(cow)] }, { steps: [one(cow)] }, { steps: [press('جيل بلا انتقاء', () => false, 'اضغط «جيل بلا انتقاء» خمس مرّات، وقارن الخطّين.')] }];

const LIFE = ['البلانكتون النباتي', 'اليرقات والقشريات', 'العومة', 'التونة', 'الإنسان'], SUN = 'أشرق الشمس', STEP = i => () => v3((small ? -2.72 : -5.1) + i * (small ? 1.36 : 2.15), .3 + i * .62 + (small ? .62 : .75), -.45), kinds = seen(S => (S.X.chain() || []).length);
const chain = (S, L) => { const bad = L.findIndex((k, j) => S.grabs[k].o.at !== j); return bad < 0 ? null : { t: bad ? `اسحب ${LIFE[L[bad]]} إلى الدرجة ${bad === L.length - 1 ? 'التالية، في آخر السلسلة' : 'التالية'}.` : 'اسحب البلانكتون النباتي إلى الدرجة الأولى، فهو المُنتِج.', from: g(L[bad]), to: STEP(bad) }; }, sun = S => S.X.go && !S.X.dn ? wt('راقب الطاقة وهي تنتقل، وما يُفقد منها حرارة.') : S.X.dn ? null : hit(SUN, 'اضغط «أشرق الشمس» لترسل الطاقة.');
export const energy10 = [
  { steps: [one(S => chain(S, [0, 1, 2, 3, 4]))] },
  { steps: [one(S => (S.X.chain() ? null : chain(S, [0, 1, 2, 3, 4])) || sun(S) || wt('راقب الأعمدة.'))] },
  { steps: [one(S => { const d = kinds(S), L = d.has(5) ? [0, 1, 2, 4] : [0, 1, 2, 3, 4]; return d.has(5) && S.grabs[4].o.at === 4 ? { t: 'اسحب الإنسان إلى درجة التونة، كأنه يأكل العومة مباشرة.', from: g(4), to: STEP(3) } : chain(S, L) || sun(S) || rec(); })] }];

const QP = { air: ['الهواء', [0, 4.7, -1], [0, 6.2, -.5]], plant: ['النبات', [-5, 1.6, .2], [-2.7, 1.5, -.2]], animal: ['الحيوان', [.1, 1.3, .9], [1.9, 1.3, 1.3]], soil: ['المحلّلات', [3.2, .3, 2.2], [1.4, .3, 3.8]], fossil: ['الفحم والنفط', [-2.6, .3, 2.4], [-2.4, .3, 3.6]], factory: ['المصنع', [5.6, 1.6, -.6], [3, 1.6, -2.2]] };
const hop = (S, R) => { const k = R[S.grabs[0].o.at] || 'air'; return { t: `اسحب ذرّة الكربون إلى ${QP[k][0]}.`.replace('إلى ال', 'إلى ال'), from: g(0), to: () => v3(...QP[k][small ? 2 : 1]) }; };
export const carbon10 = [
  { steps: [one(S => hop(S, { air: 'plant', plant: 'animal', animal: 'air', soil: 'air', fossil: 'factory', factory: 'air' }))] },
  { steps: [one(S => hop(S, { air: 'plant', plant: 'fossil', animal: 'soil', soil: 'fossil', fossil: 'factory', factory: 'air' }))] },
  { steps: [slide('الأشجار', 14, 'حرّك منزلق «الأشجار» إلى آخره.', S => S.st.n >= 13), slide('حرق الوقود', 1, 'حرّك منزلق «حرق الوقود» إلى «قليل» أو «لا شيء».', S => S.st.f <= 1), one(S => S.X.go ? wt('راقب خطّ ثاني أكسيد الكربون على اللوحة.') : hit('مرّر السنوات'))] }];

const RX = u => (small ? -4.2 : -7.4) * (1 - 2 * u), RZ = () => small ? 1 : .9, probe = (u, t) => ({ t, from: g(1, 0, .4), to: () => v3(RX(u), .7, RZ()) }), at12 = u => Math.round(u * 20), spot = seen(S => at12(S.X.u)), US = [.1, .3, .7, .9, .5], FE = 'أضف سماداً';
const feed = S => S.grabs[0].o.t > 0 ? wt('انتظر حتى يصل السماد إلى الماء.') : { t: 'اسحب كيس السماد إلى أول النهر.', from: g(0, 0, .5), to: () => v3(RX(.05), .8, RZ()), btn: FE };
export const eutro10 = [
  { steps: [one(S => S.X.am > .3 ? wt('انتظر، وراقب الطحالب وهي تغطّي السطح.') : feed(S))] },
  { steps: [one(S => S.X.am <= .3 ? feed(S) : S.X.g <= .8 ? wt('انتظر حتى تنمو الطحالب.') : probe(.52, 'حرّك المجسّ على طول النهر ببطء حتى تجد أقلّ قراءة للأكسجين.'))] },
  { steps: [one(S => S.X.am <= .3 ? feed(S) : spot(S).has(at12(S.X.u)) ? probe(US.find(u => !spot(S).has(at12(u))) ?? .1, 'حرّك المجسّ إلى موضع آخر من النهر.') : rec())] }];
export default { scope10, field10, emag10, rope10, ripple10, beyond10, em10, echo10, fork10, magnet10, wire10, swing10, motor10, induct10, gener10, trans10, halogen10, conduct10, electro10, plate10, ferment10, fuel10, poly10, heat10, hydrate10, fert10, karyo10, mitosis10, beads10, leaf10, select10, energy10, carbon10, eutro10 };
