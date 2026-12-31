// أدوات كتابة الخطوات. تنبيه: لا تُستعمل v3 وsmall إلا داخل الدوال (الملف يُقرأ قبل stage.js)
import { v3, small } from './stage.js';
export const REC = 'دوّن القراءة', RESET = 'ابدأ من جديد';
// موضع مقبض السحب رقم i مع إزاحة، ونقطة ثابتة (ولها موضع آخر على الشاشة الصغيرة)
export const g = (i, x = 0, y = 0, z = 0) => S => S.grabs[i].o.getWorldPosition(v3(0, 0, 0)).add(v3(x, y, z));
export const p = (a, b) => () => v3(...(b && small ? b : a));
export const up = (o, y = 0, x = 0, z = 0) => o.position.clone().add(v3(x, y, z));
export const press = (btn, ok, t) => ({ btn, ok, t: t || `اضغط «${btn}».` });
export const wait = (t, ok) => ({ t, ok });
export const drag = (from, to, t, ok, o) => ({ from, to, t, ok, ...o });
export const slide = (sl, v, t, ok, o) => ({ sl, v, t, ok, ...o });
const rows = S => S.rows();
// هل تغيّرت القيمة f منذ آخر تدوين؟ (لئلا تُدوَّن القراءة نفسها مرّتين)
export const chg = (f, n, cnt = rows) => { let r, v; return S => { const c = cnt(S); if (c >= n) return true; if (r !== c) { r = c; v = f(S); } return f(S) !== v; }; };
// سلسلة قراءات: دوّن، ثم غيّر، ثم دوّن… mv(i) خطوة التغيير قبل القراءة رقم i (من ١)
export const series = (n, f, mv, { cnt = rows, first, before = () => [] } = {}) => Array.from({ length: n }, (_, i) => [...(i || first ? [{ ...mv(i), ...(i ? { ok: chg(f, i + 1, cnt) } : { ok: S => cnt(S) > 0 || first(S) }) }] : []), ...before(i + 1), press(REC, S => cnt(S) > i, i ? 'اضغط «دوّن القراءة» مرّة أخرى.' : 'اضغط «دوّن القراءة» لتسجّل النتيجة في الجدول.')]).flat();
// هل دُوّن الوضع الحالي f في آخر صفّ من الدفتر؟
export const noted = f => { let n = 0, v; return S => { const r = rows(S); if (r !== n) { n = r; v = f(S); } return r > 0 && f(S) === v; }; };
// ما دُوّن من قيم f في صفوف الدفتر
export const seen = f => { let n = 0; const s = new Set(); return S => { const r = rows(S); if (r < n) { s.clear(); n = 0; } if (r > n) { n = r; s.add(f(S)); } return s; }; };
export const one = f => ({ ok: () => false, do: f }), wt = t => ({ t }), hit = (btn, t) => ({ btn, t: t || `اضغط «${btn}».` }), rec = (t = 'اضغط «دوّن القراءة» لتسجّل النتيجة في الجدول.') => ({ btn: REC, t });
