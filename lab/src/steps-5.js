// خطوات العمل: الصف الخامس
import { v3, small } from './stage.js';
import { g, one, wt, hit, rec, seen } from './steps-kit.js';
const pick = t => hit(t, `اختر «${t}» من الأزرار.`), BACK = 'ارجع إلى التجربة', out = S => S.looking ? hit(BACK) : null, D = Math.PI / 180, LAMP = 'المصباح', at = (S, i) => S.grabs[i].o.getWorldPosition(v3(0, 0, 0));

/* ── الضوء (٤) ── */
const PEEP = 'انظر من الثقب', coin = (t, f) => ({ t, from: g(0), to: S => v3(...f(S)) });
export const dark = [
  { steps: [one(S => S.st.on ? hit(LAMP, 'اضغط «المصباح» لتطفئه.') : S.looking ? wt('هل ترى شيئاً؟') : hit(PEEP))] },
  { steps: [one(S => !S.st.on ? out(S) || hit(LAMP, 'اضغط «المصباح» لتضيئه.') : S.X.lit ? S.looking ? wt('الآن ترى قطعة النقود.') : hit(PEEP) : out(S) || coin('اسحب قطعة النقود إلى بقعة الضوء.', S => [S.X.hit.x, .1, S.X.hit.z]))] },
  { steps: [one(S => out(S) || (!S.st.on ? hit(LAMP, 'اضغط «المصباح» لتضيئه.') : coin('اسحب قطعة النقود بعيداً عن بقعة الضوء.', S => [S.X.hit.x > 0 ? -2 : 2, .1, S.X.hit.z])))] }];

const knob = (a, t) => ({ t, from: g(0), to: S => { const q = at(S, 0), r = Math.hypot(q.x, q.z + 2); return v3(Math.cos(a * D) * r, q.y, -2 + Math.sin(a * D) * r); } }), SF = { mirror: 'مرآة', foil: 'ورق ألومنيوم', paper: 'ورقة بيضاء', wood: 'قطعة من الخشب', tile: 'بلاط السيراميك', glass: 'نافذة زجاجية', cloth: 'قماش أسود' }, sfs = seen(S => S.st.m), lampOn = S => S.st.on ? null : hit(LAMP, 'اضغط «المصباح» لتضيئه.');
export const surfaces = [
  { steps: [one(() => ({ t: 'اختر سطحاً من الصندوق. هل ترى فيه الدلّة بوضوح؟ إن لم ترها فجرّب غيره.', auto: () => SF.mirror }))] },
  { steps: [one(S => lampOn(S) || (!['mirror', 'foil'].includes(S.st.m) ? pick(SF.mirror) : knob(35, 'اسحب المقبض الدائري ليدور السطح، وراقب الضوء وهو يبتعد عن الجهاز.')))] },
  { steps: [one(S => { const L = sfs(S); return lampOn(S) || (Math.abs(S.st.a) > 1.5 ? knob(0, 'أعد المقبض إلى الوسط ليستقيم السطح، فيكون الاختبار عادلاً.') : !L.has(S.st.m) ? rec() : pick(SF[Object.keys(SF).find(k => !L.has(k))] || SF.mirror)); })] }];

const TUBE = 'الأنبوب', CARDS = 'البطاقات المثقوبة', NTH = ['الأولى', 'الثانية', 'الثالثة'];
export const straight = [
  { steps: [one(S => out(S) || (S.st.mode !== 'tube' ? pick(TUBE) : { t: 'اسحب الكرة البيضاء الوسطى إلى الأمام لينثني الأنبوب.', from: g(1), to: g(1, 0, 0, 2) }))] },
  { steps: [one(S => { if (S.st.mode !== 'tube') return out(S) || pick(TUBE); const i = S.st.z.findIndex(z => Math.abs(z) > .01); return i < 0 ? wt('راقب الضوء.') : { t: 'أعد الكرات البيضاء إلى خطّ واحد ليستقيم الأنبوب.', from: g(i), to: S => g(i, 0, 0, -S.st.z[i])(S) }; })] },
  { steps: [one(S => { if (S.st.mode !== 'cards') return out(S) || pick(CARDS); const i = S.st.c.findIndex(z => Math.abs(z) > .01); return i < 0 ? wt('راقب الشاشة.') : { t: `اسحب البطاقة ${NTH[i]} حتى يصير ثقبها على خطّ الضوء.`, from: g(i), to: S => g(i, 0, 0, -S.st.c[i])(S) }; })] }];

const KD = { glass: 0, wrap: 1, color: 1, trace: 1, foil: 2, wood: 2, cartoon: 2 }, sort = (k, n, kind) => one(S => KD[S.st.m] !== k ? hit(n, `اختر «${n}» من الصندوق لتضعه في الإطار.`) : { t: 'انظر إلى الظلّ على الشاشة، ثم اختر نوع المادة: شفافة أو شبه شفافة أو معتمة.', auto: () => kind });
export const shade = [{ steps: [sort(0, 'زجاج شفاف', 'شفافة')] }, { steps: [sort(1, 'ورق رقيق', 'شبه شفافة')] }, { steps: [sort(2, 'قطعة خشب', 'معتمة')] }];

const PI = { croc: 0, camel: 1, dhow: 2, palm: 3, cat: 4, fly: 5 }, puppet = (k, x, t) => ({ t, from: g(PI[k], 0, 2.7), to: S => v3(x, at(S, PI[k]).y + 2.7, 0) }), dist = seen(S => Math.round((S.st.on.find(o => o.k === S.st.sel) || S.st.on[0])?.x * 5));
export const theatre = [
  { steps: [one(S => out(S) || puppet(S.st.sel || 'camel', -4.2, 'اسحب الدمية نحو المصباح، وراقب ظلّها على الشاشة.'))] },
  { steps: [one(S => { const c = S.st.on.find(o => o.k === 'cat'), m = S.st.on.find(o => o.k === 'camel'); return out(S) || (!m ? pick('الجمل') : !c ? hit('القطة', 'اختر «القطة» لتضيف دميتها.') : m.x < 3 ? puppet('camel', 4.3, 'اسحب الجمل نحو الشاشة ليصغر ظلّه.') : puppet('cat', -4.4, 'اسحب القطة نحو المصباح ليكبر ظلّها.')); })] },
  { steps: [one(S => { const q = S.st.on.find(o => o.k === S.st.sel) || S.st.on[0], L = dist(S); return out(S) || (!q ? pick('الجمل') : !L.has(Math.round(q.x * 5)) ? rec() : puppet(q.k, [-4.5, -2, .5, 3].find(x => !L.has(Math.round(x * 5)) && Math.abs(x - q.x) > .8) ?? 1.8, 'اسحب الدمية إلى مسافة أخرى.')); })] }];

const HR = 'الساعة', FLAG = 'ضع علامة على نهاية الظل', DAY = 'شغّل النهار', noAuto = S => S.st.auto ? hit(DAY, 'اضغط «شغّل النهار» لتوقفه.') : null, noon = S => noAuto(S) || { t: 'حرّك منزلق «الساعة» إلى ١٢ ظهراً، أو اسحب الشمس في السماء.', sl: HR, v: 12 };
export const sundial = [
  { steps: [one(S => noAuto(S) || { t: 'حرّك منزلق «الساعة» أو اسحب الشمس في السماء، حتى يصير الظلّ أقصر ما يكون.', sl: HR, v: 12 })] },
  { steps: [one(S => { const h = q => S.X.marks.some(m => m.h === q && m.m === S.st.m); return noAuto(S) || (h(S.st.h) ? { t: 'حرّك منزلق «الساعة» إلى ساعة أخرى.', sl: HR, v: [8, 10, 12, 14, 16].find(q => !h(q)) ?? 9 } : hit(FLAG)); })] },
  { steps: [one(S => !S.X.mc ? pick(S.st.m === 'jun' ? 'ديسمبر' : 'يونيو') : noon(S))] }];

const READ = 'اقرأ الصفحة', LS = { candle: 'الشمعة', bulb: 'المصباح الكهربائي', led: 'مصباح LED' }, book = (m, t) => ({ t, from: g(0, 0, .1), to: S => v3(S.X.x0 + m * S.X.U, at(S, 0).y + .1, at(S, 0).z) });
export const lux = [
  { steps: [one(S => S.X.v >= 7 && S.st.m === 'candle' ? S.looking ? wt('اقرأ الصفحة.') : hit(READ) : out(S) || (S.st.m !== 'candle' ? pick(LS.candle) : book(.4, 'اسحب الكتاب قريباً من الشمعة.')))] },
  { steps: [one(S => S.X.v >= 7 && S.X.d >= 150 ? S.looking ? wt('اقرأ الصفحة.') : hit(READ) : out(S) || (S.X.d < 150 ? book(1.6, 'اسحب الكتاب بعيداً حتى يتجاوز ١٥٠ سم.') : pick(LS.led)))] },
  { steps: [one(S => { const L = S.X.log[S.X.d] || new Set(); return out(S) || (!L.has(S.st.m) ? rec() : hit(LS[Object.keys(LS).find(k => !L.has(k))] || LS.bulb, 'أبقِ الكتاب في مكانه، وغيّر مصدر الضوء.')); })] }];

/* ── الأرض والفضاء (٥ و٦) ── */
const orb = (A, B) => t => v3(A * Math.cos(t), 0, -B * Math.sin(t)), run = 'شغّل الحركة', still = (S, b) => S.st.auto ? hit(b, `اضغط «${b}» لتوقفها.`) : null;
export const orbits = [
  { steps: [one(S => still(S, run) || { t: 'اسحب القمر حول الأرض حتى يصير بينها وبين الشمس.', from: g(1), to: S => { const e = at(S, 0), s = e.clone().negate().normalize(); return e.add(v3(s.x * 2.5, 0, s.z * 2.15)); } })] },
  { steps: [one(S => still(S, run) || { t: 'اسحب الأرض على مدارها عكس اتجاه عقارب الساعة. كرّر حتى تكمل الدورة.', from: g(0), to: S => orb(9.2, 7.6)(S.st.t + 1.05) })] },
  { steps: [one(S => S.st.auto ? wt('عُدّ دورات القمر حتى تكمل الأرض سنة.') : hit(run))] }];

const RT = 'دوران مستمر', px = S => { const f = x => v3(x, 0, 0).project(S.cam).x; return Math.max(1, (f(1) - f(0)) / 2 * innerWidth); }, turn = (S, h, t) => { let d = ((h - S.X.hm) % 24 + 24) % 24; if (d > 20) d -= 24; const u = Math.max(-1.5, Math.min(1.9, d * 15 * D / .0062 / px(S))); return still(S, RT) || { t, from: g(0, u > 0 ? -.8 : .8), to: g(0, (u > 0 ? -.8 : .8) + u) }; };
export const earth = [
  { steps: [one(S => turn(S, 5.27, 'اسحب الأرض من الغرب إلى الشرق ببطء حتى تصل مسقط إلى حدّ النور والظلام.'))] },
  { steps: [one(S => turn(S, 21, 'واصل إدارة الأرض إلى الشرق حتى تدخل مسقط في الليل وتبقى كندا في النهار.'))] },
  { steps: [one(S => still(S, RT) || { t: 'اسحب الأرض من الغرب إلى الشرق. كرّر حتى تكمل دورة كاملة.', from: g(0, -.9), to: g(0, 1) })] }];

const YEAR = 'شغّل السنة', TILT = 'ميل محور الأرض', near = (S, T) => { let d = (T - S.st.t) % (2 * Math.PI); if (d < -.02) d += 2 * Math.PI; return S.st.t + Math.min(1.05, d); }, go = (S, T, t) => out(S) || still(S, YEAR) || { t, from: g(0), to: S => orb(9.2, 7.4)(near(S, T)) };
export const seasons = [
  { steps: [one(S => !S.st.tilt ? hit(TILT) : go(S, Math.PI, 'اسحب الأرض على مدارها حتى يميل نصفها الشمالي نحو الشمس.'))] },
  { steps: [one(S => !S.st.tilt ? hit(TILT) : go(S, 2 * Math.PI, 'واصل سحب الأرض إلى الجهة المقابلة من مدارها. كرّر حتى يصير النهار أقصر ما يكون.'))] },
  { steps: [one(S => S.st.tilt ? hit(TILT, 'اضغط «ميل محور الأرض» لتلغي الميل.') : go(S, S.st.t + 1.05, 'اسحب الأرض على مدارها، وراقب اسم الفصل. كرّر حتى تكمل الدورة.'))] }];

const SORT = 'رتّب الكواكب', PN = { mercury: 'عطارد', venus: 'الزهرة', earth: 'الأرض', mars: 'المريخ', jupiter: 'المشتري', saturn: 'زحل', uranus: 'أورانوس', neptune: 'نبتون' }, fly = (k, t) => one(S => S.looking ? S.X.at === k ? wt('اقرأ عن هذا الكوكب.') : hit(BACK) : S.st.mode !== 'go' ? pick('استكشف') : hit(PN[k], t));
export const solar = [
  { steps: [fly('saturn', 'اختر «زحل» من الصندوق لتزوره.')] },
  { steps: [fly('jupiter', 'اختر «المشتري» من الصندوق لتزوره.')] },
  { steps: [one(S => { if (S.looking) return hit(BACK); if (S.st.mode !== 'sort') return hit(SORT); const K = Object.keys(S.X.B), k = K.find(k => !S.X.B[k].ok), i = K.indexOf(k); return !k ? wt('اكتمل الترتيب.') : { t: `اسحب ${PN[k]} إلى ${k === 'venus' || k === 'earth' ? 'مدارها' : 'مداره'}. تذكّر ترتيب الكواكب من الأقرب إلى الشمس.`, from: g(i), auto: S => { const p = at(S, i).setY(0); return p.setLength(S.X.R[i]); } }; })] }];

const BLOW = 'انفخ', VENT = 'أفرغ البالون', size = seen(S => Math.round(S.st.to * 32)), puff = { btn: BLOW, t: 'اضغط «انفخ» مرّات متتالية ليكبر البالون.' };
export const universe = [
  { steps: [one(S => S.st.to >= 1.95 && S.X.dist < 2 * S.X.d0 ? wt('انتظر حتى يكتمل النفخ.') : puff)] },
  { steps: [one(S => { if (S.st.sel !== 1) return wt('اقرأ المسافة المكتوبة بين الملصقين.'); const i = [...Array(9).keys()].filter(i => i).sort((a, b) => at(S, b).z - at(S, a).z)[0]; return { t: 'المس ملصقاً آخر على البالون لتقيس المسافة إليه.', from: g(i) }; })] },
  { steps: [one(S => Math.abs(S.st.r - S.st.to) > .01 ? wt('انتظر حتى يثبت حجم البالون.') : !size(S).has(Math.round(S.st.to * 32)) ? rec() : S.st.to >= 1.9 ? hit(VENT, 'بلغ البالون أكبر حجم. اضغط «أفرغ البالون».') : { btn: BLOW, t: 'اضغط «انفخ» ليكبر البالون قليلاً.' })] }];
export default { dark, surfaces, straight, shade, theatre, sundial, lux, orbits, earth, seasons, solar, universe };
