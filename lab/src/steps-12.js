// خطوات العمل لتجارب الصف الثاني عشر
import { g, one, wt, hit, rec } from './steps-kit.js';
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
export default { photo12 };
