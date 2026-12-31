// بقية المواد (٣١ ديسمبر): المواصفات والشبكات من specs.ts (مولَّدة ومفحوصة بمحرّك المهارة). كل شبكةٍ تحقّق مجاميع
// وثيقتها، فمطابقة المفردات لها صفاً صفاً تعني مطابقة الوثيقة. الرياضيات ٥–١٠ على مسارها السابق (validate.ts).
import { SUBJECTS, META, INDEX, CFG, SUBJECT_RULES } from "./specs.ts";
import { hasVerseNote } from "../_shared/quran.ts";
import { ar } from "./validate.ts";
// deno-lint-ignore no-explicit-any
type Any = any;
export type Row = [string[], Record<string, string>, number, string, number?];
export type Spec = { sid: string; meta: Any; cfg: Any; digits: string; en: boolean };

export function resolve(subject: string, grade: number, kind: string, semester: string, variant: string): Spec | null {
  const s = SUBJECTS.find((x) => x[0] === subject && grade >= x[2][0] && grade <= x[2][1]);
  if (!s) return null;
  const t = INDEX[s[1]]?.[grade]?.[kind]?.[semester === "الفصل الثاني" ? 2 : 1];
  if (!t) return null;
  const i = t[variant] ?? t["1"] ?? t[Object.keys(t)[0]];
  const meta = META[s[1]];
  // كتب العلوم وامتحاناتها: أرقام عربية للصفوف ٥–٧ ولاتينية من الثامن
  return { sid: s[1], meta, cfg: CFG[i], digits: s[1] === "science-5-10" && grade <= 7 ? "ar" : meta.digits, en: meta.lang === "en" };
}

// قيم المواد إلى رموز المخزن (AO1 معرفة، AO2 تطبيق، AO3 قدرات عليا) لاختيار الأمثلة الأقرب
const AO: Record<string, string> = { know: "AO1", recall: "AO1", understand: "AO1", apply: "AO2", higher: "AO3", reason: "AO3", analyze: "AO3", evaluate: "AO3", create: "AO3" };
export const bankGrid = (rows: Row[]): Any[] => rows.map(([t, f, m]) =>
  [t[0] === "mcq" ? "mcq" : t[0] === "long" ? "long" : "other", f.ao ? (AO[f.ao] || f.ao) : AO[f.level] || "", /^[LMH]$/.test(f.level || "") ? f.level : "", m]);

const norm = (s: unknown) => String(s ?? "").replace(/[\u0610-\u061a\u064b-\u065f\u0670ـ]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const itemsOf = (ex: Any): Any[] => (Array.isArray(ex?.forms?.["أ"]) ? ex.forms["أ"] : []);
export const scored = (ex: Any): Any[] => itemsOf(ex).filter((x) => x?.type !== "passage");

export function validateSpec(ex: Any, sp: Spec, lessons: string[], ranges: Record<string, [number, number]>, plan: { lesson: string; type: string }[] | null, sources: string): string[] {
  const E: string[] = [], { cfg, meta } = sp, F = meta.fields, rows: Row[] = cfg.rows, items = scored(ex);
  if (!items.length) return ["يجب أن يحتوي الناتج على forms.أ."];
  if (items.length !== rows.length) E.push(`عدد المفردات ${items.length}، والشبكة ${rows.length} مفردات بهذا الترتيب (النصوص من نوع passage لا تُعدّ).`);
  const src = norm(sources);
  itemsOf(ex).forEach((p, i) => {
    if (p?.type !== "passage") return;
    if (!String(p.body || "").trim() && !(Array.isArray(p.verses) && p.verses.length)) E.push(`النصّ رقم ${i + 1} فارغ: اكتبه كاملاً في body أو verses.`);
    // الشعر لا يُكتب من ذاكرة النموذج: كل بيت يُطابَق بمصادر الدرس
    for (const v of (Array.isArray(p.verses) ? p.verses : [])) {
      const half = (Array.isArray(v) ? v : [v]).map(norm).filter(Boolean);
      if (half.some((h: string) => h.length > 6 && !src.includes(h))) E.push(`البيت «${(Array.isArray(v) ? v.join(" ... ") : v)}» ليس في مصادر الدرس المرفقة: لا تكتب شعراً من ذاكرتك. استعمل أبياتاً من المصدر حرفياً، أو نصّاً سردياً من إنشائك.`);
    }
  });
  items.forEach((it, i) => {
    const k = `المفردة ${i + 1}`, r = rows[i], t = it?.type, m = it?.marks;
    for (const f of ["stem", "objective", "lesson"]) if (!String(it?.[f] ?? "").trim()) E.push(`${k}: الحقل ${f} مطلوب.`);
    if (it?.lesson && !lessons.includes(String(it.lesson))) E.push(`${k}: الدرس «${it.lesson}» ليس من الدروس المحدّدة (${lessons.join("، ")}).`);
    const rg = ranges[String(it?.lesson)];
    if (rg && rg[0]) {
      const nums = String(it?.page ?? "").replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).match(/\d+/g)?.map(Number) || [];
      if (nums.some((n) => n < rg[0] || n > rg[1])) E.push(`${k}: الصفحة «${it.page}» خارج صفحات الدرس ${it.lesson} (${ar(rg[0])}–${ar(rg[1])}).`);
    }
    for (const [f, fd] of Object.entries(F) as [string, Any][]) {
      const v = it?.[f];
      if (v == null || v === "") { if (!fd.optional) E.push(`${k}: الحقل ${f} (${fd.label}) مطلوب، وقيمه: ${Object.keys(fd.values).join("، ")}.`); }
      else if (!fd.values[v]) E.push(`${k}: ${f} «${v}» غير معروف، وقيمه: ${Object.keys(fd.values).join("، ")}.`);
    }
    if (r) {
      const bad = Object.entries(r[1]).filter(([f, v]) => it?.[f] !== v);
      if (!r[0].includes(t)) E.push(`${k}: النوع ${t}، والشبكة تطلب ${r[0].join(" أو ")}.`);
      if (m !== r[2]) E.push(`${k}: الدرجة ${m}، والشبكة تطلب ${r[2]}.`);
      if (bad.length) E.push(`${k}: الشبكة تطلب ${bad.map(([f, v]) => `${f}=${v}`).join("، ")}.`);
      const p = plan?.[i];
      if (p?.lesson && String(it?.lesson) !== p.lesson) E.push(`${k}: المعلّم اختار لها الدرس ${p.lesson}.`);
      if (p?.type && t !== p.type) E.push(`${k}: المعلّم اختار لها النوع ${p.type}.`);
    }
    const parts: Any[] = Array.isArray(it?.parts) ? it.parts : [], steps: Any[] = Array.isArray(it?.steps) ? it.steps : [], pairs: Any[] = Array.isArray(it?.pairs) ? it.pairs : [];
    if ((it?.answer == null || it.answer === "") && !steps.length && !pairs.length && !(parts.length && parts.every((p) => p?.answer))) E.push(`${k}: الإجابة مطلوبة لدليل التصحيح (answer أو steps).`);
    if (t === "mcq") {
      const n = r?.[4] || cfg.choices, ch: Any[] = Array.isArray(it.choices) ? it.choices : [];
      if (ch.length !== n) E.push(`${k}: الاختيار من متعدد بـ${n} بدائل.`);
      if (new Set(ch.map((c) => String(c).trim())).size !== ch.length) E.push(`${k}: بدائل مكرّرة.`);
      if (!Number.isInteger(it.answer) || it.answer < 0 || it.answer >= ch.length) E.push(`${k}: answer رقم البديل الصحيح بدءاً من ٠.`);
    }
    if (t === "tf" && !sp.en && it.explain !== true) E.push(`${k}: الصواب والخطأ مع التفسير دائماً (explain: true).`);
    if (t === "match") {
      const L: Any[] = it.left || [], R: Any[] = it.right || [];
      if (R.length <= L.length || R.length < 4) E.push(`${k}: المزاوجة: بدائل العمود الثاني أكثر من البنود بواحد على الأقل، و٤ على الأقل.`);
      if (pairs.length !== L.length || pairs.some((p) => !Number.isInteger(p) || p < 0 || p >= R.length)) E.push(`${k}: pairs رقم البديل الصحيح لكل بند بدءاً من ٠.`);
    }
    if (t === "order" && (it.items || []).length < 3) E.push(`${k}: الترتيب يحتاج ٣ عناصر على الأقل.`);
    if (m >= 2 && !/درج|mark/i.test(String(it?.guidance || ""))) E.push(`${k}: الإرشادات (guidance) توزّع الدرجات (${m}).`);
    if (hasVerseNote([it?.stem, it?.choices, it?.answer, it?.steps, parts])) E.push(`${k}: فيها آية لا تطابق المصحف: انقل الآية من مصدر الدرس حرفياً بين ﴿ ﴾.`);
    if (/(الشكل|الصورة|الخريطة|الرسم|المخطط)\s+(الآتي|الآتية|المجاور|المجاورة|التالي|التالية|المقابل|المقابلة|أدناه|المرفق|المرفقة)/.test(String(it?.stem || "")) && !(it?.grid?.rows || []).length)
      E.push(`${k}: تشير إلى شكل أو خريطة لا تظهر في الورقة. ضع البيانات في جدول grid أو صِف الموقف في النصّ.`);
  });
  if (new Set(items.map((x) => String(x?.objective || "").trim())).size < Math.ceil(items.length / 2) && !sp.en) E.push("نوّع الأهداف التعليمية: لا يتكرّر قياس الهدف نفسه في أكثر من مفردة.");
  const used = new Set(items.map((x) => String(x?.lesson)));
  if (!sp.en && used.size < Math.min(lessons.length, items.length)) E.push(`وزّع المفردات على كل الدروس المحدّدة (${lessons.join("، ")})؛ المستعمل ${used.size}.`);
  return E;
}

const EXTRA: Record<string, string> = {
  arabic: [
    "النصوص (نوع passage، بلا درجة، يسبق أسئلته ولا يدخل العدد):",
    "- النص القرائي: من إنشائك، ١٥٠–٢٠٠ كلمة، على نمط نصوص الدروس المحدّدة، بحقائق صحيحة لا خلاف فيها، وفي source: «من إعداد المعلّم».",
    "- النص الأدبي وشواهد البلاغة والعروض: أبيات منقولة حرفياً بتشكيلها من مصادر الدروس المرفقة وحدها، في verses، مع اسم الشاعر في source كما ورد. ممنوع كتابة بيت شعر أو نسبته إلى شاعر من ذاكرتك. فإن لم يكن في المصادر أبيات مناسبة فاكتب نصّاً سردياً أدبياً من إنشائك (٤٠–٦٠ كلمة) في body.",
    "- النحو والإملاء: فقرة من إنشائك (٤٠–٦٠ كلمة) فيها الظواهر المدروسة. ما تحته خط: u{الكلمة}.",
    "- في سؤال «اضبط بالشكل» تكون الكلمة بلا تشكيل في الورقة ومشكولة في الإجابة.",
  ].join("\n"),
  islamic: [
    "- كتابة النص القرآني: اطلب مقطعاً محفوظاً من سورة وردت في الدروس المحدّدة («اكتب من قوله تعالى: ﴿…﴾ إلى قوله تعالى: ﴿…﴾»)، والإجابة نصّ الآيات كاملاً بين ﴿ ﴾ منقولاً من المصدر، والإرشادات توزّع الدرجة على المقاطع.",
    "- كتابة الحديث: حديث ورد نصّه في الدروس المحدّدة وحدها، وإجابته نصّه كما ورد فيها. فإن لم يكن في الدروس المحدّدة نصّ محفوظ فاجعل المفردة في أقرب نصّ شرعي ورد فيها، ولا تكتب نصّاً من ذاكرتك.",
    "- لا تجعل الآية أو الحديث بديلاً خاطئاً ولا عبارة خاطئة. لا فتوى ولا ترجيح ولا مسألة خلافية خارج الكتاب.",
  ].join("\n"),
  social: "- كل مفردة مقالية بدرجتين أو أكثر تشمل جزئيات. حوّل بيانات الخريطة أو الرسم البياني إلى جدول في grid، أو قدّم نصّاً قصيراً يُحلَّل. الأعداد والتواريخ والأسماء من المصدر وحده.",
  it: "- لا تطلب رسماً ولا لقطة شاشة. الأوامر والأسماء اللاتينية كما في الكتاب داخل ltr{…}.",
  english: [
    "- Passages use type \"passage\" (no marks, placed immediately before their items, not counted in the grid): title, body.",
    "- Listening (LST): write the full script as a passage with \"audience\":\"teacher\" and \"title\":\"Listening script\" (it is printed only in the marking guide). The student's paper has only the items.",
    "- Where the handbook asks for pictures, use short written descriptions instead (e.g. match each speaker with a place or activity).",
    "- Grammar/Vocabulary: one connected text with numbered gaps (1) ____, (2) ____ as a passage, then one mcq item per gap with 3 options.",
    "- Writing: give the situation, the points to include, the minimum number of words, and in guidance a 5-level rating scale (task, language, organisation).",
    "- match: \"left\" the numbered speakers/items, \"right\" the options with exactly one distractor, \"pairs\" the index of the right option for each left item.",
  ].join("\n"),
};

export function systemFor(sp: Spec, subject: string, grade: number, writing: string, gridText: string): string {
  const { cfg, meta } = sp, F = meta.fields;
  const fShape = Object.entries(F).map(([f, d]: Any) => `"${f}":"${Object.keys(d.values).join("|")}"`).join(",");
  const shape = `{"type":"${Object.keys(meta.types).join("|")}",${fShape},"marks":1,"lesson":"رمز الدرس من القائمة","page":"رقم صفحة الكتاب","objective":"الهدف التعليمي","stem":"نص السؤال","choices":["بدائل mcq"],"answer":"الإجابة (للـmcq رقم البديل الصحيح بدءاً من ٠)","steps":["خطوات الحل إن وُجدت"],"guidance":"توزيع الدرجة وما يُقبل","lines":1,"parts":[{"label":"أ","stem":"…","lines":1,"answer":"…"}],"explain":true,"left":[],"right":[],"pairs":[],"items":[],"grid":{"rows":[["",""]],"header":true}}`;
  // أقسام «النموذجان» والرموز الرياضية في WRITING تخصّ الرياضيات
  const w = writing.replace(/## ٥\.[\s\S]*?(?=## ٦\.)/, "").replace(/- الرياضيات بصيغة[\s\S]*?(?=\n\n## ٧)/, "").replace(/- \*\*الإجابة الطويلة \(٣[\s\S]*?(?=\n- )/, "").replace(/## ٢\.[\s\S]*?(?=## ٣\.)/, "");
  return [
    sp.en ? `You are an assessment expert for English as a foreign language in the Sultanate of Oman. Write the whole test in English and follow the official handbook exactly.`
      : `أنت خبير تقويم في مادة ${subject} بسلطنة عُمان، تُعدّ أدوات التقويم مطابقةً حرفياً لوثيقة تقويم تعلّم الطلبة المعتمدة.`,
    `الوثيقة: ${meta.document.title} (${meta.document.edition}).`,
    `الأداة: ${cfg.name} — الصف ${grade} — ${cfg.graded ? "الدرجة " + cfg.total : "تكوينية لا تُرصد"}، المفردات ${cfg.rows.length}، الزمن ${cfg.duration}.`,
    "قواعد الوثيقة لهذه الأداة:\n- " + cfg.rules.join("\n- "),
    "حقول التصنيف: " + Object.entries(F).map(([f, d]: Any) => `${f} (${d.label}): ${Object.entries(d.values).map(([a, b]) => `${a}=${b}`).join("، ")}${d.optional ? " — اختياري" : ""}`).join(" | "),
    `الشبكة (إلزامية بالترتيب: النوع المسموح، التصنيف، الدرجة):\n${gridText}`,
    cfg.forbid.length ? `أنواع ممنوعة في الوثيقة: ${cfg.forbid.join("، ")}.` : "",
    cfg.calculator === false ? "لا آلة حاسبة: أعداد تُحسب ذهنياً أو كتابياً بسرعة." : cfg.calculator ? "يُسمح بالآلة الحاسبة العادية." : "",
    "الدرجات أعداد صحيحة. مفردة من درجتين فأكثر: نقاط أو خطوات مستقلّة بعدد درجاتها، وguidance توزّعها («درجة لـ… ودرجة لـ…» أو «1 mark for …»).",
    sp.en ? "" : "قواعد كتابة المفردات (إلزامية):\n" + w,
    SUBJECT_RULES[meta.subject] || "",
    EXTRA[meta.subject] ? "قواعد هذه المادة في المنصّة:\n" + EXTRA[meta.subject] : "",
    sp.digits === "latin" ? "أرقام المحتوى والوحدات لاتينية (0–9)." : "أرقام المحتوى عربية (٠–٩).",
    "الورقة لا صور فيها ولا رسوم: لا تُشر إلى شكل أو صورة أو خريطة غير موجودة. ما يلزم من بيانات ضعه في grid أو صِفه بكلمات واضحة.",
    "المرفق لكل درس هو المرجع الوحيد: ابنِ المفردات منه وفي حدود أهدافه، ولا تنسخ تمريناً حرفياً، ولا تُضف معلومة ليست فيه.",
    "الجداول في الحقل grid ({\"rows\":[[\"العنوان\",…],[…]],\"header\":true}) لا في نصّ stem، ولا جدول Markdown أبداً.",
    "الورقة تُطبع في صفحتين على الأكثر: نصوص موجزة، وlines ١ أو ٢ (وللكتابة أو النص المحفوظ حتى ٦).",
    "أجب عن كل مفردة بنفسك قبل كتابتها: إجابة واحدة صحيحة في المفردات الموضوعية، وكل بديل خاطئ خاطئٌ فعلاً. لا تخترع رمز هدف.",
    `أعد JSON فقط بالشكل: {"title":"…","forms":{"أ":[مفردة…]}} والمفردة: ${shape} — احذف الحقول غير اللازمة لنوعها. والنصّ إن لزم: {"type":"passage","title":"…","body":"…","verses":[["الصدر","العجز"]],"source":"…"}.`,
  ].filter(Boolean).join("\n\n");
}

export const gridText = (sp: Spec): string => (sp.cfg.rows as Row[]).map(([t, f, m, h, c], i) =>
  `${i + 1}) ${t.join("/")}${c ? ` (${c} options)` : ""}، ${Object.entries(f).map(([k, v]) => `${k}=${v}`).join("، ")}، ${m} درجة${h ? ` — ${h}` : ""}`).join("\n");
