// حارس الآيات لخُطّة الطالب (٢٧ ديسمبر): يمرّ على شرح السبورة قبل قصّ النصوص وتنظيفها (cleanScript/cleanSteps)،
// فالآية المقصوصة تفقد قوسها ولا تُعرف. القواعد نفسها في _shared/quran.ts، وبلا أي نداءٍ لنموذج.
import { fixText, guardVerses, newStats } from "../_shared/quran.ts";

// deno-lint-ignore no-explicit-any
type Any = any;

// سؤال الاختيار: إن كُتبت فيه آيةٌ محرّفة أو مجهولة حُذف السؤال وبقيت الخطوة،
// لأن تصحيحها قد يجعل الخيار الخاطئ صحيحاً أو يكرّر خياراً
function guardCheck(c: Any, where: string): Any | null {
  if (!c || !Array.isArray(c.choices)) return c;
  const st = newStats(), fix = (v: Any) => typeof v === "string" ? fixText(v, st) : v;
  const q = fix(c.q), choices = c.choices.map((x: Any) => ({ ...x, t: fix(x?.t) }));
  const texts = choices.map((x: Any) => String(x.t ?? "").trim().normalize("NFC"));   // ترتيب الشدّة والحركة يختلف بين النصّين
  if (st.unknown || st.letters || (st.fixed && new Set(texts).size < texts.length)) {
    console.warn(`verses ${where} check dropped`, st.log.slice(0, 2).join(" ¦ "));
    return null;
  }
  const { q: _q, choices: _c, ...rest } = c;
  return { ...c, ...guardVerses(rest, where), q, choices: choices.map((x: Any) => "fb" in x ? { ...x, fb: guardVerses(x.fb, where) } : x) };
}

export function guardLesson<T>(raw: T, where: string): T {
  const r: Any = raw;
  if (!r || typeof r !== "object" || !Array.isArray(r.steps)) return guardVerses(raw, where);
  const { steps, ...rest } = r;
  return { ...r, ...guardVerses(rest, where), steps: steps.map((s: Any) => {
    if (!s || typeof s !== "object" || !("check" in s)) return guardVerses(s, where);
    const { check, ...body } = s, c = guardCheck(check, where);
    return c ? { ...s, ...guardVerses(body, where), check: c } : guardVerses(body, where);
  }) } as T;
}

// قصّ النصّ الطويل: إن وقع القصّ داخل آية أُغلق القوس بعد كلمةٍ كاملة وعلامة حذف
export function clip(t: string, n: number): string {
  if (t.length <= n) return t;
  const c = t.slice(0, n);
  return c.lastIndexOf("﴿") > c.lastIndexOf("﴾") ? c.replace(/\s+\S*$/, "") + " …﴾" : c;
}
