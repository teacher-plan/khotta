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
export default { photo12, led12, spec12, ediff12, decay12 };
