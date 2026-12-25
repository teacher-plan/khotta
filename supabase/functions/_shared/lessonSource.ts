// ════════════════════════════════════════════════════════════════
// «مصدر الدرس» (٥ ديسمبر — فكرة الأستاذ عيسى): قراءةٌ واحدة دقيقة جداً لصفحات الدرس، ثم أربع نسخ
// بتعليماتٍ محدّدة لكل استعمال. الصور (الجزء الغالي) تُقرأ مرّةً واحدة للمنصّة كلها:
//   ١) النسخة الأمّ  lesson-src/{curId}/master.json — من صور كتاب الطالب (ومعها النشاط) ومستخلص
//      دليل المعلم: نقلٌ كامل بلا اختصار، وكل شكلٍ بوصفه وقيمه وموضعه في الصفحة (لقصّه لاحقاً).
//   ٢) نسخ نصّية تُشتقّ من الأمّ دون صور، كلٌّ بتعليماتها:
//      exam    — ما يكفي لكتابة اختبارٍ متكامل + «بذور أسئلة» محلولة على أسلوب امتحانات الوزارة،
//                يدقّقها نموذجٌ ثانٍ يحلّها بنفسه وتُحذف التي يخالفها.
//      games   — مصطلحات، أزواج، صواب/خطأ، اختيار من متعدد، إجابات قصيرة، ترتيب.
//      prep    — تسلسل الحصّة، التهيئة، الأنشطة، الأخطاء الشائعة، التقويم.
//      summary — المفاهيم والقواعد ومثال محلول بخطوات.
// تغيير تعليمات نسخةٍ = رفع رقمها في VERSIONS وإعادة اشتقاقها من النصّ، بلا قراءة الصفحات من جديد.
// ════════════════════════════════════════════════════════════════
import { withSubject, versionTask } from "./subjectProfile.ts";
import { guardVerses, guardItems } from "./quran.ts";
import { orFetch, ensureVision } from "./ai.ts";
import { parseAiJson } from "./aiJson.ts";
import { logAiCost } from "./quota.ts";
import { readCache, guideContextFor, ensureExtract } from "./lessonExtract.ts";

// deno-lint-ignore no-explicit-any
type Any = any;
export type SrcKind = "exam" | "games" | "prep" | "summary";
export const MASTER_VERSION = 2; // ٢: القراءة بنموذج قوي (Pro) باتفاق الأستاذ عيسى
// ٤ (٦ ديسمبر): النسخ تُشتقّ من «مستخلص الدرس» (book-extracts) لا من قراءةٍ ثانية للصفحات، وبنماذج أرخص
export const VERSIONS: Record<SrcKind, number> = { exam: 4, games: 4, prep: 4, summary: 4 };
// نموذجٌ لكل مهمة (لوحة الإدارة): model_src_{kind}، وإلا نموذج النسخ العام، وإلا نموذجٌ اقتصادي
const CHEAP = "google/gemini-3.8-flash";
const versionModel = (st: Record<string, string>, kind: SrcKind) => st["model_src_" + kind] || st.model_lesson_versions || CHEAP;

// «مستخلص الدرس» بصيغة الأمّ التي تُشتقّ منها النسخ
export function masterFromExtract(ex: Any): Any | null {
  if (!ex || !ex.summary) return null;
  return { v: MASTER_VERSION, at: ex.at, model: ex.model, data: { summary: ex.summary, ...(ex.exam || {}) }, guide: ex.guide || null };
}
export const srcKey = (curId: number | string, part: "master" | SrcKind) => `lesson-src/${curId}/${part}.json`;

const BUCKET = "library-files";
async function save(admin: Any, key: string, obj: Any) {
  await admin.storage.from(BUCKET).upload(key, new Blob([JSON.stringify(obj)], { type: "application/json" }), { upsert: true, contentType: "application/json" });
}

async function chat(admin: Any, st: Record<string, string>, apiKey: string, userId: string | undefined, fn: string,
  body: Any, task: string): Promise<{ ok: boolean; value?: Any; err?: string }> {
  const r = await orFetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: { "Authorization": "Bearer " + apiKey, "Content-Type": "application/json", "HTTP-Referer": "https://khotati.com", "X-Title": "Khotta " + fn },
    body: JSON.stringify(body),
  }, { st, task });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) return { ok: false, err: `${r.status} ${String(j?.error?.message || "").slice(0, 200)}` };
  if (userId) await logAiCost(admin, userId, fn, "text", body.model, j?.usage);
  const p = parseAiJson(String(j?.choices?.[0]?.message?.content || ""));
  return p.ok ? { ok: true, value: p.value } : { ok: false, err: "bad_json" };
}

// ── ١) النسخة الأمّ ──
const MASTER_SHAPE = {
  objectives: [{ code: "الرمز كما طُبع (مثل 7Ae.04) وإلا \"\"", text: "نصّ الهدف كما ورد" }],
  vocabulary: [{ ar: "المصطلح", en: "term إن وُجد", def: "تعريفه كما ورد حرفياً" }],
  content: [{ page: 24, kind: "شرح|قاعدة|تعريف|ملاحظة|نشاط|فكر", text: "النصّ كما ورد حرفياً، بالترتيب" }],
  worked_examples: [{ ref: "مثال ١", page: 24, problem: "نصّ المثال بأعداده", steps: ["كل خطوة كما في الكتاب"], answer: "الناتج", figure: "رقم الشكل إن وُجد" }],
  exercises: [{ ref: "تمرين ٣", page: 25, book: "الطالب|النشاط", text: "نصّ التمرين كاملاً بأعداده", parts: ["(أ) …"], answer: "إن طُبعت إجابته", skill: "المهارة التي يقيسها", figure: "رقم الشكل إن وُجد" }],
  figures: [{ id: "ش١", img: 0, box: [0, 0, 1000, 1000], page: 24, kind: "خط أعداد|شبكة|مضلّع|زوايا|رسم بياني|جدول|صورة|مخطط|أخرى", desc: "ماذا يعرض بالتفصيل", values: "كل القيم والتسميات المكتوبة عليه" }],
  contexts: ["كل سياق حياتي ورد (أسماء، أماكن، مواقف)"],
  notation: "كيف يكتب الكتاب الرموز والوحدات والكسور",
  pitfalls: ["التنبيهات والأخطاء الشائعة التي ذكرها الكتاب"],
};

export async function buildMaster(admin: Any, st: Record<string, string>, apiKey: string, cur: Any, images: string[],
  meta: { grade: string | number; subject: string; semester?: string; userId?: string; force?: boolean }): Promise<Any | null> {
  const key = srcKey(cur.id, "master");
  if (!meta.force) {
    const c = await readCache(admin, key);
    if (c && c.v === MASTER_VERSION && c.data) return c;
  }
  if (!images.length) return null;
  const actN = images.filter((u) => /-ab\/p\d+\.jpg/.test(String(u))).length;
  const model = ensureVision(st.model_lesson_master || "google/gemini-3.1-pro-preview", "google/gemini-3.1-pro-preview");
  const system = [
    "أنت تنسخ صفحات درسٍ واحد من كتابٍ مدرسي معتمد في سلطنة عُمان نسخاً أميناً كاملاً. هذه النسخة هي المصدر الوحيد الذي ستُكتب منه الاختبارات والألعاب والتحضير والملخّصات للمنصّة كلها، فأي نقصٍ أو خطأ فيها ينتقل إلى كل شيء.",
    `الدرس المقصود: «${cur.lesson}» من «${cur.unit}». الصفحات قد تحوي أجزاءً من دروسٍ مجاورة: تجاهلها تماماً.`,
    "القواعد:",
    "- انقل النصوص والأعداد والرموز والوحدات حرفياً كما طُبعت. لا تختصر، ولا تُعِد الصياغة، ولا تُضف شيئاً من عندك أو من معرفتك العامة.",
    "- content: كل نصّ الشرح والقواعد والتعريفات والملاحظات بترتيب ظهوره، كل فقرة عنصر.",
    "- worked_examples: كل مثالٍ محلول بكل خطواته. exercises: كل تمرين وكل أجزائه بأعداده كاملةً (لا تكتب «إلخ» ولا «باقي التمارين مشابهة»).",
    "- figures: كل شكل أو جدول أو رسم أو صورة لها معنى في الدرس. img = رقم الصورة المرفقة (من ٠ بالترتيب)، box = [ymin,xmin,ymax,xmax] بمقياس ٠–١٠٠٠ يحيط بالشكل وحده. values: كل الأعداد والتسميات المكتوبة عليه — يجب أن يمكن إعادة رسم الشكل من وصفه وحده.",
    "- اربط المثال أو التمرين بشكله في الحقل figure (مثل «ش٢»).",
    "- الحقل الذي لا يرد اتركه فارغاً.",
    ...(actN ? [`آخر ${actN} صور من «كتاب النشاط» لهذا الدرس: انقل تمارينه كلها في exercises بـ book: «النشاط».`] : []),
    `أعد JSON فقط بالشكل: ${JSON.stringify(MASTER_SHAPE)}`,
  ].join("\n");
  const content: Any[] = [{ type: "text", text: `الصف: ${meta.grade} | المادة: ${meta.subject} | الوحدة: ${cur.unit} | الدرس: ${cur.lesson}` }];
  images.slice(0, 22).forEach((u, i) => { content.push({ type: "text", text: `الصورة ${i}` }); content.push({ type: "image_url", image_url: { url: u } }); });
  const r = await chat(admin, st, apiKey, meta.userId, "lesson-master", {
    model, messages: [{ role: "system", content: withSubject(system, meta.subject, "extract", meta.grade) }, { role: "user", content }],
    temperature: 0.1, max_tokens: 24000, response_format: { type: "json_object" }, reasoning: { effort: "medium" },
  }, "summary");
  if (!r.ok || !r.value || typeof r.value !== "object") { console.error("lesson_master", r.err); return null; }
  // دليل المعلم: مستخلصه المخزَّن (أو يُقرأ الآن مرّة للمنصّة) يُدمج في الأمّ كما هو
  let guide: Any = null;
  try {
    const t = await guideContextFor(admin, st, apiKey, String(meta.grade), meta.subject, cur.unit, cur.lesson, meta.semester || cur.semester || "");
    guide = t ? JSON.parse(t) : null;
  } catch { guide = null; }
  const out = { v: MASTER_VERSION, lesson: cur.lesson, unit: cur.unit, grade: meta.grade, subject: meta.subject, imgs: images.slice(0, 22), act: actN, model, at: new Date().toISOString(), data: guardVerses(r.value, "master " + cur.id), guide };
  await save(admin, key, out);
  return out;
}

// ── ٢) النسخ ──
const SHAPES: Record<SrcKind, Any> = {
  exam: {
    objectives: [{ code: "", text: "" }],
    knowledge: ["كل قاعدة/تعريف/خاصية يُسأل عنها، بصيغة الكتاب"],
    skills: [{ skill: "مهارة قابلة للقياس", ao: "AO1|AO2|AO3", from: "المثال/التمرين الذي تظهر فيه" }],
    examples: [{ ref: "", problem: "", steps: [""], answer: "" }],
    exercises: [{ ref: "", text: "", parts: [""], answer: "", figure: "" }],
    figures: [{ id: "ش١", kind: "", desc: "", values: "" }],
    contexts: [""],
    misconceptions: [{ error: "", fix: "" }],
    exam_style: "كيف يُختبر هذا الدرس في امتحانات الوزارة: الأنواع، الصيغ، توزيع الدرجات، ما يُقبل في التصحيح",
    seeds: [{ ao: "AO1|AO2|AO3", level: "L|M|H", type: "mcq|short|fill|tf|match|order|table|explain|creative|long", marks: 1, stem: "", parts: [{ label: "أ", stem: "" }], choices: [""], answer: "", steps: [""], guidance: "توزيع الدرجة", grid: { rows: [[""]], header: true }, figure: "رقم شكلٍ من الكتاب يُعاد استعماله أو وصفُ رسمٍ جديد بقيمه", idea: "فكرة الكتاب التي بُنيت عليها" }],
  },
  games: {
    terms: [{ term: "", def: "تعريف قصير ≤ ١٢ كلمة" }],
    pairs: [{ a: "", b: "" }],
    true_false: [{ s: "عبارة", t: true, fix: "التصحيح إن كانت خاطئة" }],
    mcq: [{ q: "", choices: ["", "", "", ""], answer: 0 }],
    short: [{ q: "", a: "إجابة واحدة قصيرة (عدد أو كلمة)" }],
    order: [{ title: "", steps: ["بالترتيب الصحيح"] }],
    categories: [{ name: "", items: [""] }],
  },
  prep: {
    objectives: [{ code: "", text: "" }],
    prior: ["التعلّم القبلي"],
    vocabulary: [{ ar: "", en: "" }],
    resources: [""],
    starter: "تهيئة قصيرة مرتبطة بالدرس",
    sequence: [{ stage: "تهيئة|عرض (أنا)|ممارسة موجّهة (نحن)|ممارسة مستقلة (أنتم)|غلق", minutes: 5, detail: "ما يفعله المعلم والطلاب، بأمثلة الكتاب وأعداده" }],
    examples: [{ ref: "", problem: "", steps: [""], answer: "" }],
    activities: [{ name: "", detail: "" }],
    misconceptions: [{ error: "", fix: "" }],
    differentiation: { support: "", extension: "" },
    assessment: ["أسئلة تقويم ختامي قصيرة بإجاباتها"],
    homework: "",
  },
  summary: {
    title: "",
    concepts: [{ head: "", body: "شرح موجز دقيق بلغة الطالب" }],
    rules: [""],
    vocabulary: [{ ar: "", en: "", def: "" }],
    example: { problem: "", steps: ["خطوة مشروحة"], answer: "" },
    tips: ["تنبيه من الأخطاء الشائعة"],
  },
};

const RULES: Record<SrcKind, string[]> = {
  exam: [
    "أنت خبير تقويم في سلطنة عُمان. اكتب «نسخة الاختبار» لهذا الدرس: نصّاً يكفي وحده (دون صفحات الكتاب) لكتابة اختبارٍ متكامل منه.",
    "objectives/knowledge/examples/exercises/figures: من النسخة الأمّ بلا تحريف، وبإيجاز لا يُسقط عدداً ولا شرطاً. انقل كل التمارين.",
    "misconceptions: من الكتاب ودليل المعلم.",
    "exam_style: استنتجه من مفردات امتحانات الوزارة المرفقة لهذا الدرس إن وُجدت، وإلا من طبيعة الدرس.",
    "seeds: ١٦–٢٠ بذرة سؤالٍ أصلية: نحو ٦ معرفة (AO1)، و٦ تطبيق (AO2)، و٤–٦ استدلال (AO3)، بصعوبات متنوّعة وأنواع متنوّعة. كل بذرة مبنية على فكرةٍ من الكتاب (idea) بأعدادٍ وسياقٍ جديدين، بصياغة امتحانات الوزارة النهائية ودقّتها. لا تنسخ تمريناً ولا مفردةً وزارية.",
    "حلّ كل بذرة بنفسك خطوةً خطوة قبل كتابتها: إجابة واحدة صحيحة، والبدائل الخاطئة خاطئة فعلاً، والدرجة = عدد ما يُصحَّح مستقلاً (الاختيار من متعدد درجة واحدة).",
    "البذرة التي تحتاج رسماً: figure = رقم شكلٍ من الكتاب يصلح لها، أو وصفٌ كامل لرسمٍ جديد بكل قيمه يكفي لرسمه بالمسطرة.",
  ],
  games: [
    "اكتب «نسخة الألعاب» لهذا الدرس: مادة لألعاب تعليمية سريعة للطلاب، من محتوى الدرس فقط.",
    "كل عنصر قصير وواضح وله إجابة واحدة لا جدال فيها. ٨–١٢ عنصراً في كل قسمٍ يناسب الدرس، والقسم الذي لا يناسب الدرس اتركه فارغاً.",
    "الأعداد في الأسئلة جديدة وسهلة الحساب ذهنياً. البدائل الخاطئة من الأخطاء الشائعة.",
  ],
  prep: [
    "اكتب «نسخة التحضير» لهذا الدرس لحصّة ٤٠ دقيقة: ما يحتاجه المعلم ليحضّر الدرس ويدرّسه، من الكتاب ودليل المعلم.",
    "sequence: أنا ← نحن ← أنتم، بأمثلة الكتاب وأعداده وأرقام تمارينه، والدقائق مجموعها ٤٠.",
    "الأهداف برموزها كما في الدليل، ولا تخترع رمزاً.",
  ],
  summary: [
    "اكتب «نسخة الملخّص» لهذا الدرس: ملخّص للطالب دقيق وموجز يغطّي كل مفاهيم الدرس وقواعده.",
    "مثالٌ واحد محلول بخطوات مشروحة، من فكرة الكتاب بأعداد جديدة. لا شَرطة فاصلة في النصوص.",
  ],
};

async function bankExemplars(admin: Any, curId: number | string): Promise<Any[]> {
  try {
    const { data } = await admin.from("exam_bank_items").select("type,ao,level,marks,stem,parts,choices,answer,guidance,figure")
      .eq("curriculum_id", curId).neq("status", "rejected").limit(10);
    return data || [];
  } catch { return []; }
}

// تدقيقٌ مستقل للبذور: نموذجٌ ثانٍ يحلّ كل بذرة بنفسه ثم يحكم؛ تُحذف التي يخالفها أو التي لها أكثر من إجابة
async function verifySeeds(admin: Any, st: Record<string, string>, apiKey: string, userId: string | undefined, seeds: Any[], subject: string, grade: string | number): Promise<{ kept: Any[]; dropped: Any[] }> {
  if (!seeds.length) return { kept: [], dropped: [] };
  const model = st.model_lesson_verify || CHEAP;
  const list = seeds.map((s, i) => ({ i, stem: s.stem, parts: s.parts, choices: s.choices, figure: s.figure, proposed: s.answer, steps: s.steps }));
  const r = await chat(admin, st, apiKey, userId, "lesson-verify", {
    model, temperature: 0, max_tokens: 8000, response_format: { type: "json_object" }, reasoning: { effort: "medium" },
    messages: [
      { role: "system", content: withSubject([
        "أنت مدقّق أسئلة اختبارات. لكل سؤال: حلّه بنفسك أولاً حلاً كاملاً دون النظر إلى الإجابة المقترحة، ثم قارن.",
        "ok = true فقط إذا: إجابتك تطابق المقترحة، وللسؤال إجابة صحيحة واحدة، وكل بديلٍ خاطئ خاطئٌ فعلاً، والسؤال واضح لا يحتمل فهمين، والرسم الموصوف (إن وُجد) كافٍ للحل.",
        'أعد JSON فقط: {"r":[{"i":0,"mine":"إجابتك","ok":true,"why":"سبب الرفض باختصار"}]}',
      ].join("\n"), subject, "extract", grade) },
      { role: "user", content: JSON.stringify(list) },
    ],
  }, "summary");
  if (!r.ok || !Array.isArray(r.value?.r)) return { kept: seeds, dropped: [] }; // تعذّر التدقيق: لا نحذف شيئاً
  const bad = new Map<number, string>();
  r.value.r.forEach((x: Any) => { if (x && x.ok === false) bad.set(Number(x.i), String(x.why || x.mine || "")); });
  return { kept: seeds.filter((_, i) => !bad.has(i)), dropped: seeds.map((s, i) => (bad.has(i) ? { ...s, why: bad.get(i) } : null)).filter(Boolean) };
}

export async function deriveVersion(admin: Any, st: Record<string, string>, apiKey: string, cur: Any, master: Any, kind: SrcKind,
  meta: { grade: string | number; subject: string; userId?: string }): Promise<Any | null> {
  const model = versionModel(st, kind);
  const ctx: Any[] = [{ type: "text", text: `الصف: ${meta.grade} | المادة: ${meta.subject} | الوحدة: ${cur.unit} | الدرس: ${cur.lesson}` },
    { type: "text", text: "══ النسخة الأمّ (صفحات الكتاب منقولة حرفياً):\n" + JSON.stringify(master.data) }];
  if (master.guide) ctx.push({ type: "text", text: "══ مستخلص دليل المعلم:\n" + JSON.stringify(master.guide).slice(0, 12000) });
  if (kind === "exam") {
    const bank = await bankExemplars(admin, cur.id);
    if (bank.length) ctx.push({ type: "text", text: "══ مفردات من امتحانات الوزارة النهائية لهذا الدرس (للأسلوب فقط، لا تُنسخ):\n" + JSON.stringify(bank) });
  }
  const system = [...RULES[kind], "الأرقام بالعربية-الهندية كما في الكتاب. لا تشكيل في النصوص إلا ما يمنع اللبس. الجداول مصفوفة صفوف (grid: {rows, header}) لا جداول Markdown. الحقل الذي لا يناسب الدرس اتركه فارغاً.", `أعد JSON فقط بالشكل: ${JSON.stringify(SHAPES[kind])}`].join("\n");
  const r = await chat(admin, st, apiKey, meta.userId, "lesson-" + kind, {
    model, temperature: kind === "exam" ? 0.4 : 0.3, max_tokens: kind === "exam" ? 20000 : 10000, response_format: { type: "json_object" },
    reasoning: { effort: kind === "exam" ? "medium" : "low" },
    messages: [{ role: "system", content: withSubject(system, meta.subject, versionTask(kind, meta.subject, meta.grade), meta.grade, cur.lesson, cur.unit) }, { role: "user", content: ctx }],
  }, "summary");
  if (!r.ok || !r.value || typeof r.value !== "object") { console.error("lesson_" + kind, r.err); return null; }
  // الأسئلة والألعاب أولاً (يُحذف ما حُرّفت فيه آية)، ثم بقية النصوص
  if (kind === "exam" && Array.isArray(r.value.seeds)) r.value.seeds = guardItems(r.value.seeds, "seeds " + cur.id);
  if (kind === "games") for (const k of Object.keys(r.value)) if (Array.isArray(r.value[k])) r.value[k] = guardItems(r.value[k], `games ${cur.id} ${k}`);
  const data = guardVerses(r.value, `${kind} ${cur.id}`);
  let dropped: Any[] = [];
  if (kind === "exam" && Array.isArray(data.seeds)) {
    const v = await verifySeeds(admin, st, apiKey, meta.userId, data.seeds, meta.subject, meta.grade);
    data.seeds = v.kept; dropped = v.dropped;
  }
  const out = { v: VERSIONS[kind], kind, lesson: cur.lesson, unit: cur.unit, master_at: master.at, model, at: new Date().toISOString(), data, ...(dropped.length ? { dropped } : {}) };
  await save(admin, srcKey(cur.id, kind), out);
  return out;
}

// النسخة المطلوبة: من المخزن، وإلا تُشتقّ من «مستخلص الدرس» (يُبنى إن لزم) — مرّة واحدة للمنصّة كلها
export async function lessonVersion(admin: Any, st: Record<string, string>, apiKey: string, cur: Any, kind: SrcKind,
  meta: { grade: string | number; subject: string; semester?: string; userId?: string; force?: boolean }): Promise<Any | null> {
  if (!meta.force) {
    const c = await readCache(admin, srcKey(cur.id, kind));
    if (c && c.v === VERSIONS[kind] && c.data) return c;
  }
  const master = masterFromExtract(await ensureExtract(admin, st, apiKey, cur, meta).catch(() => null));
  if (!master) return null;
  return await deriveVersion(admin, st, apiKey, cur, master, kind, meta);
}
