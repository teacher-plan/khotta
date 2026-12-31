// v2026.11.14 ════════════════════════════════════════════════════════════════
// Edge Function: exam-khotta — «اختبار قصير» و«سؤال قصير» بمواصفات وثيقة تقويم تعلّم الطلبة
// (الرياضيات ٥–١٠) — منقولةٌ من مهارة exam-khotta في المستودع (exam-khotta-skill/):
//   • المواصفات وقواعد الكتابة من spec.ts (مولَّد بـ tools/sync-exam-spec.py)، لا نسخة ثانية تتخلّف.
//   • يقرأ النموذجُ صفحاتِ الدروس من كتاب الطالب وصفحاتِ دليل المعلم (الأهداف برموزها والأخطاء الشائعة)
//     من مكتبة المنصّة نفسها، ويكتب نموذجاً واحداً (أ) بالشبكة (قرار ٦ ديسمبر: نموذج واحد بدل نموذجين).
//   • الفحص على الخادم بقواعد الوثيقة (المجموع، التوزيع على AO والصعوبة، الأنواع والعدد، تطابق النموذجين…)،
//     وعند المخالفة يُعاد الطلب مرّة واحدة بقائمة الأخطاء. لا يُسلَّم اختبارٌ مخالف بصمت.
// المرحلة الأولى: لحسابات المختبر فقط (LAB_EMAILS).
// ════════════════════════════════════════════════════════════════
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { r2PublicUrl } from "../_shared/r2.ts";
import { takeQuota, refundQuota, logAiCost } from "../_shared/quota.ts";
import { parseAiJson } from "../_shared/aiJson.ts";
import { orFetch, orErrCode } from "../_shared/ai.ts";
import { SPEC_MATH, WRITING, MATH_RULES } from "./spec.ts";
import { validate, SUBJECT, OTHER, ar, band } from "./validate.ts";
import { pickBank } from "./bank.ts";
import { resolve, bankGrid, validateSpec, scored, systemFor, gridText as specGrid, attachFigs, drawable, figPath, b64, type Fig, type Spec } from "./generic.ts";
import { withSubject } from "../_shared/subjectProfile.ts";
import { guardVerses } from "../_shared/quran.ts";
import { isServiceRoleRequest } from "../_shared/adminGuard.ts";
import { readCache, guideKey, ensureExtract } from "../_shared/lessonExtract.ts";
import { srcKey, VERSIONS, lessonVersion } from "../_shared/lessonSource.ts";

function bgTask(p: Promise<unknown>) {
  // deno-lint-ignore no-explicit-any
  const rt = (globalThis as any).EdgeRuntime;
  if (rt && typeof rt.waitUntil === "function") rt.waitUntil(p); else p.catch(() => {});
}

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
// deno-lint-ignore no-explicit-any
type Any = any;

// قواعد الدرجات — تفصيلية لأن النموذج كان يضع درجتين على اختيار من متعدد ودرجةً واحدة على «أوجد جميع العوامل».
const MARKS_RULES = (kind: string) => [
  "قواعد الدرجات (إلزامية، ويُرفض الاختبار المخالف):",
  "١) الاختيار من متعدد = درجة واحدة دائماً، في كل الأدوات وكل الصفوف. لا تكتب marks: 2 لمفردة mcq أبداً.",
  "٢) الدرجة تساوي عدد ما يُصحَّح مستقلاً: مفردة الدرجة الواحدة لها إجابة واحدة وخطوة واحدة (استدعاء، حساب مباشر، إكمال فراغ واحد).",
  "٣) المفردة التي تطلب عدّة إجابات (أوجد جميع العوامل، اكتب كل المضاعفات حتى…، اذكر ثلاثة…) أو حلاً من خطوتين فأكثر درجتها ٢ على الأقل، وفي الإرشادات: «درجة لـ… ودرجة لـ…» (مثال: جميع عوامل ٢٠ = ١، ٢، ٤، ٥، ١٠، ٢٠ — درجتان: درجة لثلاثة عوامل صحيحة على الأقل، ودرجة لاكتمالها دون زيادة).",
  "٤) مفردة الدرجتين أو الثلاث: اكتب خطوات حلّها في steps (خطوة لكل درجة على الأقل) أو قسّمها أجزاءً في parts (جزء لكل درجة). وإن كانت أجزاء فلكل جزء درجة.",
  "٥) لا تضع درجة واحدة على سؤال من أجزاء (أ، ب)، ولا درجات كثيرة على سؤال من خطوة واحدة.",
  kind === "quiz"
    ? "٦) السؤال القصير (٥ درجات) ثلاث مفردات بالترتيب: (١) اختيار من متعدد بالتحويط يبدأ بـ«حوّط» — معرفة، منخفض، درجة واحدة؛ (٢) مفردة تطبيق متوسطة بدرجتين (خطوتان)؛ (٣) مفردة استدلال مرتفعة بدرجتين (تبرير، اكتشف الخطأ وصحّحه، أوجد عدداً يحقّق شرطين…) — من نوعٍ غير نوع المفردة الثانية."
    : "٦) الاختبار القصير: التزم بدرجات الشبكة حرفياً؛ ومفردة الدرجتين فيها خطوتان مستقلّتان على الأقل.",
].join("\n");

const LAB_EMAILS = ["xx@y.com", "teacherplane2026project@gmail.com"];
// تشابه نصّ المفردة المولّدة مع مفردات الوزارة (ثلاثيّات حروف بعد التطبيع): ≥٠٫٧ = نسخٌ يُعاد توليده
// رسوم امتحانات الوزارة المقصوصة في المستودع (tools/exam-bank/bank/fig)، ولا تُنشر على الموقع
const FIG_BASE = "https://raw.githubusercontent.com/teacher-plan/khotta/main/tools/exam-bank/bank/fig/";
function copyCheck(ex: Any, bank: Any[]): string[] {
  const norm = (s: unknown) => String(s ?? "").replace(/[\u064B-\u0652ـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const grams = (s: string) => { const g = new Set<string>(); for (let i = 0; i + 3 <= s.length; i++) g.add(s.slice(i, i + 3)); return g; };
  const sim = (a: Set<string>, b: Set<string>) => { if (!a.size || !b.size) return 0; let n = 0; a.forEach((x) => { if (b.has(x)) n++; }); return n / Math.min(a.size, b.size); };
  const B = bank.map((x) => grams(norm(x.stem + " " + (Array.isArray(x.parts) ? x.parts.map((p: Any) => p.stem).join(" ") : ""))));
  const out: string[] = [];
  for (const f of ["أ", "ب"]) (ex?.forms?.[f] || []).forEach((it: Any, i: number) => {
    const t = norm(String(it?.stem || "") + " " + (Array.isArray(it?.parts) ? it.parts.map((p: Any) => p?.stem).join(" ") : ""));
    if (t.length < 25) return;
    const g = grams(t);
    if (B.some((b) => sim(g, b) >= 0.7)) out.push(`النموذج (${f}) المفردة ${i + 1} تكاد تطابق مفردةً من امتحانات الوزارة المرفقة: غيّر السياق والأعداد.`);
  });
  return out;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const auth = req.headers.get("Authorization") || "";
    if (!auth) return json({ error: "unauthorized" }, 401);
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    // اختبارٌ من GitHub Actions: مفتاح الخدمة + x-lab-as (حساب مختبر) — بلا جلسة متصفّح
    let user: Any = null;
    const labAs = (req.headers.get("x-lab-as") || "").trim().toLowerCase();
    if (labAs && (await isServiceRoleRequest(req))) {
      if (!LAB_EMAILS.includes(labAs)) return json({ error: "forbidden" }, 403);
      const { data } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
      user = (data?.users || []).find((u: Any) => String(u.email || "").toLowerCase() === labAs) || null;
    } else {
      const { data: { user: u } } = await admin.auth.getUser(auth.replace("Bearer ", ""));
      user = u;
    }
    if (!user) return json({ error: "unauthorized" }, 401);
    // مفتوحةٌ لحسابات المختبر ولمشتركي «الباقة الكاملة» (٣ ديسمبر)؛ والاستهلاك يمرّ بـ takeQuota كغيرها
    if (!LAB_EMAILS.includes(String(user.email || "").toLowerCase())) {
      const { data: acc } = await admin.from("allowed_emails").select("plan").ilike("email", String(user.email || "")).maybeSingle();
      if (acc?.plan !== "full") return json({ error: "forbidden", message: "إنشاء الاختبارات وفق وثيقة التقويم متاحٌ في الباقة الكاملة." }, 403);
    }
    const apiKey = Deno.env.get("OPENROUTER_API_KEY");
    if (!apiKey) return json({ error: "server_not_configured" }, 500);

    const b = await req.json().catch(() => ({}));
    const kind = b.kind === "quiz" ? "quiz" : "short_test";
    const grade = parseInt(b.grade) || 0;
    const semester = String(b.semester || "الفصل الأول");
    // ٣١ ديسمبر: بقية المواد من specs.ts (sp)؛ والرياضيات ٥–١٠ (sp = null) على مسارها السابق بلا تغيير
    const subject = String(b.subject || SUBJECT);
    const sp: Spec | null = subject === SUBJECT ? null : resolve(subject, grade, kind, semester, String(b.variant || b.number || "1"));
    if (sp ? false : subject !== SUBJECT || !SPEC_MATH.grades.includes(grade))
      return json({ error: "bad_grade", message: `لا مواصفات ${kind === "quiz" ? "للسؤال القصير" : "للاختبار القصير"} في مادة ${subject} لهذا الصف.` }, 400);
    const tool: Any = sp ? sp.cfg : SPEC_MATH.tools[kind];
    const number = Math.max(1, Math.min(2, parseInt(b.number) || 1));
    const wanted: { unit: string; lesson: string }[] = (Array.isArray(b.lessons) ? b.lessons : []).map((x: Any) => ({ unit: String(x.unit || ""), lesson: String(x.lesson || "") }));
    if (wanted.length < tool.lessons[0] || wanted.length > tool.lessons[1])
      return json({ error: "bad_lessons", message: `${tool.name}: حدّد ${ar(tool.lessons[0])}–${ar(tool.lessons[1])} دروس.` }, 400);
    // السؤال القصير: الوثيقة لا تحدّد أنواعه ولا توزيعه، فنعتمد «توصية المهارة» (مثل أمثلتها math7-1_quiz-1):
    // مفردة معرفة (اختيار من متعدد بالتحويط)، ومفردة تطبيق، ومفردة استدلال — ١+٢+٢.
    const QUIZ_GRID: Any[] = [["mcq", "AO1", "L", 1], ["other", "AO2", "M", 2], ["other", "AO3", "H", 2]];
    const gridName = sp ? "" : kind === "short_test" ? String(b.grid || "مقترح ١") : "توصية المهارة للسؤال القصير";
    const gridRows: Any[] | null = sp ? sp.cfg.rows : kind === "short_test" ? ((tool.grids[band(grade, tool.grids)] || {})[gridName] || null) : QUIZ_GRID;

    // ── الدروس وصفحاتها من curriculum + book_sources + teacher_guides ──
    const { data: cur } = await admin.from("curriculum").select("id,unit,lesson,sort,page,book_no")
      .eq("semester", semester).eq("grade", grade).eq("subject", subject).order("sort");
    // ٥ ديسمبر: المنهج يسجّل الدرس لكتاب الطالب (book_no ١) وكتاب النشاط (٢) بالاسم نفسه. الصور
    // من كتاب الطالب (book_sources book_no ١)، فالصفحة ونهاية الدرس تُحسبان من صفوفه وحدها —
    // كان الخلط يأخذ رقم صفحة كتاب النشاط أحياناً ويقصّ مدى الدرس عند درس الكتاب الآخر.
    const all: Any[] = cur || [];
    const b1 = all.filter((r) => (r.book_no || 1) === 1);
    const rows: Any[] = b1.length ? b1 : all;
    const sel = wanted.map((w) => rows.find((r) => r.unit === w.unit && r.lesson === w.lesson)).filter(Boolean);
    if (sel.length !== wanted.length) return json({ error: "lesson_not_found", message: "تعذّر العثور على بعض الدروس في المنهج." }, 400);
    const { data: bs } = await admin.from("book_sources").select("*").eq("grade", String(grade)).eq("subject", subject).eq("semester", semester).eq("book_no", 1).maybeSingle();
    const { data: tg } = await admin.from("teacher_guides").select("id,base_path,page_count,offset_pages,toc").eq("grade", grade).eq("subject", subject).eq("semester", semester).maybeSingle();
    const pub = (base: string, sheet: number) => r2PublicUrl(`library-files/${base}/p${sheet}.jpg`);
    const codeOf = (r: Any) => (String(r.lesson).match(/^\s*([0-9٠-٩]+\s*[-–]\s*[0-9٠-٩]+)/) || [])[1]?.replace(/\s/g, "").replace(/[–]/g, "-") || ar(r.sort);
    // رموز الدروس قد تتكرّر بين الوحدات أو تغيب (العربية، الإنجليزية…): حينها ترتيبها في هذا الاختبار
    const rawCodes = sel.map((r) => codeOf(r)), plainCodes = !!sp && (new Set(rawCodes).size < sel.length || sel.some((r) => !/^\s*[0-9٠-٩]+\s*[-–]\s*[0-9٠-٩]+/.test(String(r.lesson))));
    const lessonsOut: Any[] = [];
    const ranges: Record<string, [number, number]> = {};
    const bookImgs: Record<string, { url: string; tag: string }[]> = {}, guideImgs: Record<string, { url: string; tag: string }[]> = {};
    const perBook = Math.max(2, Math.floor(18 / sel.length)), perGuide = Math.max(1, Math.floor(8 / sel.length));
    for (const r of sel) {
      const i = rows.findIndex((x) => x.id === r.id);
      const start = parseInt(r.page) || 0;
      let end = start;
      for (let j = i + 1; j < rows.length; j++) { const np = parseInt(rows[j].page); if (np && np > start) { end = np - 1; break; } }
      const code = plainCodes ? ar(sel.indexOf(r) + 1) : ar(codeOf(r)), title = String(r.lesson).replace(/^\s*[0-9٠-٩]+\s*[-–]\s*[0-9٠-٩]+\s*/, "");
      ranges[code] = [start, Math.max(start, end)];
      lessonsOut.push({ code, title, unit: r.unit, pages: start ? (end > start ? `${ar(start)}–${ar(end)}` : ar(start)) : "" });
      if (bs?.base_path && start) {
        const off = bs.offset_pages || 1;
        const L = bookImgs[r.id] = [] as { url: string; tag: string }[];
        for (let p = start; p <= end && L.length < 20; p++) {
          const sh = p + off - 1; if (sh >= 1 && sh <= (bs.page_count || 9999)) L.push({ url: pub(bs.base_path, sh), tag: `كتاب الطالب — الدرس ${code} — ص ${ar(p)}` });
        }
      }
      const toc: Any[] = Array.isArray(tg?.toc) ? tg!.toc : [];
      const e = toc.find((x) => x.matched_curriculum_id === r.id);
      if (tg?.base_path && e?.guide_page) {
        const sorted = toc.filter((x) => x.guide_page).map((x) => x.guide_page).sort((a: number, b: number) => a - b);
        const gs = e.guide_page; const ge = (sorted.find((p: number) => p > gs) || gs + 3) - 1;
        const off = tg.offset_pages || 1;
        const L = guideImgs[r.id] = [] as { url: string; tag: string }[];
        for (let p = gs; p <= ge && L.length < perGuide; p++) {
          const sh = p + off - 1; if (sh >= 1 && sh <= (tg.page_count || 9999)) L.push({ url: pub(tg.base_path, sh), tag: `دليل المعلم — الدرس ${code} — ص ${ar(p)}` });
        }
      }
    }
    if (!sel.some((r) => (bookImgs[r.id] || []).length)) return json({ error: "no_pages", message: "لا توجد صفحات كتابٍ مرفوعة لهذه الدروس في مكتبة المنصّة." }, 400);
    const codes = lessonsOut.map((l) => l.code);
    // «توزيع المفردات» (٥ ديسمبر): اختيار المعلّم لدرس كل مفردة ونوعها، في حدود فئة الشبكة فقط
    // (mcq/long ثابتان، و«الأخرى» من OTHER). الهدف والصعوبة والدرجة تبقى للوثيقة.
    const plan: { lesson: string; type: string }[] | null = Array.isArray(b.plan) && gridRows && b.plan.length === gridRows.length
      ? gridRows.map((r: Any, i: number) => {
        const x = b.plan[i] || {}, li = parseInt(x.lesson);
        const t = String(x.type || "");
        return { lesson: li >= 0 && li < codes.length ? codes[li] : "", type: sp ? (r[0].length > 1 && r[0].includes(t) ? t : "") : r[0] === "other" && OTHER.includes(t) ? t : "" };
      })
      : null;
    const planOn = !!plan && plan.some((x) => x.lesson || x.type);

    // ── «مستودع أسئلة الدروس» (فكرة الأستاذ عيسى، ٥ ديسمبر): مفردات امتحانات الوزارة النهائية بنماذج إجابتها،
    // منسوبةً إلى الدرس. تُرفق نماذجَ للصياغة والصعوبة وتوزيع الدرجات — لا للنسخ (يُفحص التشابه بعد التوليد).
    // ما رُفض في المراجعة لا يُستعمل؛ وai_settings.exam_bank_exemplars = off يوقفها.
    const bankBy: Record<string, Any[]> = {}, bankAll: Any[] = [];
    {
      const { data: on } = await admin.from("ai_settings").select("value").eq("key", "exam_bank_exemplars").maybeSingle();
      if (String(on?.value ?? "on") !== "off") {
        // ٣١ ديسمبر: بعد نقل المخزن (tools/exam-bank/load.py) صار للدرس عشرات المفردات، فتُقرأ لكل درس وحده
        // حتى لا يستأثر درسٌ بالحدّ؛ والأقرب إلى الشبكة أولاً (الهدف والصعوبة والدرجة)، بلا تكرار النوع.
        const pools = await Promise.all(sel.map((r) => admin.from("exam_bank_items")
          .select("id,curriculum_id,type,ao,level,marks,stem,parts,choices,answer,guidance,figure,item_no,exam_bank_sources(ext_id)")
          .eq("curriculum_id", r.id).neq("status", "rejected").order("id", { ascending: false }).limit(150)));
        sel.forEach((r, i) => {
          const pool: Any[] = pools[i].data || [];
          bankAll.push(...pool);
          const pick = pickBank(pool, sp ? bankGrid(sp.cfg.rows) : gridRows || []);
          if (pick.length) bankBy[r.id] = pick;
        });
      }
    }
    // أشكال الدرس من المخزن (بقية المواد): حتى شكلين للدرس وستة للطلب، تُقرأ من المستودع وتُرفق للنموذج صوراً ليراها قبل أن يسأل عنها
    const figs: Fig[] = [];
    if (sp && !sp.en && drawable(sp)) {
      const per = sel.length > 3 ? 1 : 2, cand: { path: string; x: Any }[] = [], used = new Set<string>();
      for (const r of sel) {
        const L = bankAll.filter((x) => x.curriculum_id === r.id && x.figure && !String(x.figure).startsWith("جدول:"));
        // اختيار عشوائي حتى لا يتكرّر الشكل نفسه لكل معلّم
        for (const x of L.sort(() => Math.random() - 0.5).slice(0, per)) {
          const path = figPath(x.exam_bank_sources?.ext_id, x.item_no);
          if (path && !used.has(path) && cand.length < 6) { used.add(path); cand.push({ path, x }); }
        }
      }
      const got = await Promise.all(cand.map(async ({ path, x }) => {
        try {
          const q = await fetch(FIG_BASE + path, { signal: AbortSignal.timeout(6000) });
          if (!q.ok) return null;
          const u = new Uint8Array(await q.arrayBuffer());
          return u.length < 150000 ? { src: "data:image/webp;base64," + b64(u), about: String(x.figure).slice(0, 400), stem: String(x.stem).slice(0, 200), les: sel.findIndex((r) => r.id === x.curriculum_id) } : null;
        } catch { return null; }
      }));
      got.filter(Boolean).forEach((g: Any, i) => figs.push({ id: "ش" + ar(i + 1), src: g.src, about: g.about, ...{ stem: g.stem, code: codes[g.les] } } as Fig));
    }
    const bankUsed = Object.values(bankBy).reduce((a, v) => a + v.length, 0);
    const TYPE_AR: Record<string, string> = sp ? sp.meta.types : SPEC_MATH.types;

    // ── الطلب ──
    const { data: stRows } = await admin.from("ai_settings").select("key,value");
    const st: Record<string, string> = {};
    (stRows || []).forEach((x: { key: string; value: string }) => { st[x.key] = x.value; });
    const quota = await takeQuota(admin, user.id, user.email || "", "text", st, { feature: "exam_khotta" });
    // حدّ الميزة في الباقة (٤ ديسمبر): الرمز يحمل الميزة والحدّ لتسمّيهما رسالة المعلّم
    if (!quota.ok && quota.error === "feature_limit") return json({ error: `feature_limit:${quota.feature}:${quota.limit}` }, 429);
    if (!quota.ok && quota.error === "trial_expired") return json({ error: "trial_expired", message: "انتهت تجربتك المجانية" }, 403);
    if (!quota.ok) return json({ error: "quota_exceeded", message: "نفدت حصّة الذكاء الاصطناعي." }, 429);
    // حساب المختبر يجرّب نموذجاً آخر بـ b.model (مقارنة الكاتب الأرخص مع نسخة الاختبار)
    const model = (LAB_EMAILS.includes(String(user.email || "").toLowerCase()) && typeof b.model === "string" && b.model) || st.model_exam_khotta || "google/gemini-3.1-pro-preview";

    // ── محتوى الدروس نصّاً (اقتراح الأستاذ عيسى): ما قُرئ عند التحضير مخزَّنٌ للمنصّة كلها —
    // مستخلص كتاب الطالب (book-extracts/) ومستخلص دليل المعلم (guide-summaries/). الدرس الذي
    // لم يُحضَّر بعد يُقرأ الآن بنموذج الرؤية الاقتصادي ويُخزَّن، ولا نرجع إلى الصور إلا عند الفشل.
    const T0 = Date.now();
    const within = <T,>(pr: Promise<T>, ms: number, dflt: T) => Promise.race([pr.catch(() => dflt), new Promise<T>((res) => setTimeout(() => res(dflt), ms))]);
    const texts = await Promise.all(sel.map(async (r) => {
      const cur = { ...r, semester };
      // «نسخة الاختبار» من مصدر الدرس (٥ ديسمبر) تكفي وحدها: الكتاب والدليل وبذور أسئلةٍ مدقّقة
      const ev: Any = await readCache(admin, srcKey(r.id, "exam"));
      if (ev && ev.v === VERSIONS.exam && ev.data) return { ev: ev.data, bx: null, gx: null };
      // «مستخلص الدرس» (قرار ٦ ديسمبر): المرجع الوحيد — يُبنى الآن إن لم يُحضَّر الدرس بعد، ولا صور في الاختبار
      const bx: Any = await within(ensureExtract(admin, st, apiKey, cur, { grade, subject, userId: user.id }), 95_000, null);
      let gx: Any = bx && bx.guide && Object.keys(bx.guide).length ? bx.guide : (tg?.id ? await readCache(admin, guideKey(tg.id, r.id)) : null);
      // نسخة الاختبار (بذور مدقّقة) تُشتقّ في الخلفية للمرّة القادمة، بنموذجٍ اقتصادي ومرّة للمنصّة
      if (bx && bx.exam) bgTask(lessonVersion(admin, st, apiKey, cur, "exam", { grade, subject, userId: user.id }).catch(() => null));
      return { ev: null, bx: bx && bx.exam ? bx : null, gx };
    }));
    const images: { url: string; tag: string }[] = [];   // لا صور أبداً: المستخلص وحده
    if (!texts.some((t) => t.bx || t.ev)) { await refundQuota(admin, user.id, user.email || "", "text"); return json({ error: "no_extract", message: "تعذّر بناء مستخلص الدروس المختارة. أعد المحاولة بعد قليل." }, 503); }
    const textLessons = texts.filter((t) => t.bx || t.ev).length, srcLessons = texts.filter((t) => t.ev).length;

    const bg = !sp && kind === "short_test" ? tool.by_grade[band(grade, tool.by_grade)] : null;
    const calc = !sp && kind === "short_test" ? (tool.calculator[band(grade, tool.calculator)] ? "يُسمح بالآلة الحاسبة." : "لا آلة حاسبة: أعداد تُحسب ذهنياً أو كتابياً بسرعة.") : "";
    const gridText = sp ? specGrid(sp) : gridRows ? gridRows.map((r, i) => `${i + 1}) ${r[0] === "other" ? "أي نوع من الأنواع الأخرى (" + OTHER.join("/") + ")" : r[0]}، ${r[1]}، ${r[2]}، ${r[3]} درجة`).join("\n") : "";
    const itemShape = `{"type":"mcq|short|fill|tf|match|order|table|explain|creative|long","ao":"AO1|AO2|AO3","level":"L|M|H","marks":1,"lesson":"رمز الدرس من القائمة","page":"ص ٢٤–٢٥","objective":"الهدف التعليمي برمزه من الدليل إن وُجد","stem":"نص السؤال","choices":["للـmcq أربعة بدائل"],"answer":"الإجابة (للـmcq رقم البديل الصحيح ٠–٣)","steps":["خطوات الحل إن وُجدت"],"guidance":"توزيع الدرجة وما يُقبل","lines":1,"parts":[{"label":"أ","stem":"…","lines":1}],"explain":true,"left":[],"right":[],"pairs":[],"items":[],"grid":{"rows":[["",""]],"header":true}}`;
    const planText = planOn ? "اختيار المعلّم (إلزامي حرفياً، مع بقاء التصنيف والدرجة كما في الشبكة):\n" + plan!.map((x, i) => `المفردة ${i + 1}: ${x.lesson ? "من الدرس " + x.lesson : "الدرس حسب التوزيع"}؛ ${x.type ? "النوع " + x.type + " (" + TYPE_AR[x.type] + ")" : "النوع حسب الشبكة"}`).join("\n") : "";
    const system = sp ? withSubject([
      systemFor(sp, subject, grade, WRITING, gridText), planText,
      bankUsed ? "نماذج امتحانات الوزارة النهائية المرفقة: حاكِ أسلوب صياغتها ومستواها وطريقة توزيع درجاتها. لا تنقل مفردةً منها ولا تعيد صياغتها." : "",
      srcLessons ? "«نسخة الاختبار» لكل درس فيها بذور أسئلة (seeds) مدقّقة: استفد منها بما يناسب الشبكة، وصُغها من جديد." : "",
    ].filter(Boolean).join("\n\n"), subject, "exam", grade, sel.map((r) => r.lesson).join(" | "), sel[0].unit) : [
      "أنت خبير تقويم في الرياضيات بسلطنة عُمان، تُعدّ أدوات التقويم مطابقةً حرفياً لوثيقة تقويم تعلّم الطلبة المعتمدة.",
      `الوثيقة: ${SPEC_MATH.document.title} (${SPEC_MATH.document.edition}).`,
      `الأداة: ${tool.name} — الدرجة ${tool.total}، المفردات ${tool.items[0]}–${tool.items[1]}، الدروس ${tool.lessons[0]}–${tool.lessons[1]}، الزمن ${tool.duration_text}.`,
      "قواعد الوثيقة لهذه الأداة:\n- " + tool.rules.join("\n- "),
      `أهداف التقويم: ${Object.entries(SPEC_MATH.ao).map(([k, v]: Any) => `${k} ${v.name}`).join("، ")}. الصعوبة: ${Object.entries(SPEC_MATH.levels).map(([k, v]: Any) => `${k} ${v.name}: ${v.desc}`).join(" | ")}`,
      bg ? `للصف ${grade}: اختيار من متعدد ${bg.mcq.count} مفردتان بدرجة ${bg.mcq.each}؛ ${bg.long ? `إجابة طويلة واحدة بـ${bg.long.marks} درجات (أجزاء أ، ب، ج لكل جزء درجة)؛ ` : ""}مفردات أخرى ${bg.other.count[0]}–${bg.other.count[1]} مجموعها ${bg.other.marks} درجات، كلٌّ بـ${bg.other.each[0]}–${bg.other.each[1]}. ${calc}` : "",
      gridRows ? `الشبكة المعتمدة (${gridName}) — التزم بها بالترتيب حرفياً (النوع، الهدف، الصعوبة، الدرجة):\n${gridText}` : "",
      planOn ? "اختيار المعلّم لمفردات الشبكة (إلزامي حرفياً، مع بقاء الهدف والصعوبة والدرجة كما في الشبكة):\n" + plan!.map((x, i) => `المفردة ${i + 1}: ${x.lesson ? "من الدرس " + x.lesson : "الدرس حسب التوزيع"}؛ ${x.type ? "النوع " + x.type + " (" + TYPE_AR[x.type] + ")" : "النوع حسب الشبكة"}`).join("\n") + "\nوزّع المفردات غير المحدّدة على بقية الدروس لتغطّي العدد المطلوب منها." : "",
      MARKS_RULES(kind),
      "قواعد كتابة المفردات (إلزامية):\n" + WRITING,
      "كتابة الرموز في الرياضيات:\n" + MATH_RULES,
      "المرفق لكل درس: مستخلص نصّي أمين لصفحاته من كتاب الطالب (الأهداف، القواعد، الأمثلة المحلولة، التمارين بنصّها، الأشكال)، ومستخلص دليل المعلم (الأهداف برموزها، الأخطاء الشائعة، التمارين)؛ وقد تُرفق صور الصفحات لدرسٍ لم يُستخلص بعد. ابنِ المفردات منها وفي حدود أهدافها، ولا تنسخ تمريناً أو مثالاً حرفياً — غيّر الأعداد والسياق.",
      bankUsed ? "نماذج امتحانات الوزارة النهائية المرفقة لكل درس (بنماذج إجابتها المعتمدة): حاكِ أسلوب صياغتها ومستوى صعوبتها وطريقة توزيع درجاتها وإرشادات تصحيحها، وابنِ مفرداتك على مهارات الدرس نفسها. لا تنقل مفردةً منها ولا تعيد صياغتها بالأعداد نفسها: سياقٌ جديد وأعدادٌ جديدة دائماً." : "",
      srcLessons ? "«نسخة الاختبار» لكل درس فيها بذور أسئلة (seeds) محلولة ومدقّقة على أسلوب الوزارة، كلٌّ بهدفه وصعوبته: اختر لكل مفردة في الشبكة البذرة الأنسب لنوعها وهدفها وصعوبتها، ثم اكتبها بأعداد وسياق جديدين وحلّها من جديد؛ ولك أن تبني مفردةً من فكرة الكتاب إن لم تناسبها بذرة." : "",
      "steps موجزة: سطرٌ لكل خطوة بلا شرحٍ مطوّل، وguidance سطرٌ واحد.",
      "الجداول: في الحقل grid ({\"rows\":[[\"العنوان\",…],[…]],\"header\":true}) لا في نصّ stem، ولا تكتب جدول Markdown بخطوطٍ عمودية أبداً. لا تشكيل في النصوص إلا ما يمنع اللبس.",
      "رمز الهدف في objective: انقله من objectives في المستخلص (الدليل ثم الكتاب) كما هو؛ وإن لم يوجد رمز فاكتب نصّ الهدف بلا رمز. لا تخترع رمزاً أبداً.",
      "الورقة تُطبع في صفحتين على الأكثر دائماً (قاعدة الأستاذ عيسى): نصوص المفردات موجزة بلا حشو، وحقل lines للمفردة ولكل جزء ١ (سطرٌ واحد للإجابة) أو ٢ لحلٍّ بخطوات، ولا يتجاوز ٢ أبداً.",
      "حلّ كل مفردة بنفسك قبل كتابتها وتأكّد: إجابة واحدة صحيحة، وكل بديل خاطئ خاطئٌ فعلاً، والإرشادات أعداد صحيحة.",
      "الإجابة الطويلة: الأجزاء في parts، وإجابة كل جزء سطراً في steps («(أ) …»، «(ب) …»).",
      `أعد JSON فقط بالشكل: {"title":"…","forms":{"أ":[مفردة…]}} (نموذج واحد فقط) والمفردة: ${itemShape} — احذف الحقول غير اللازمة لنوعها.`,
    ].filter(Boolean).join("\n\n");
    const userText = [
      `الصف: ${grade} | ${semester} | ${tool.name} ${number === 1 ? "الأول" : "الثاني"}`,
      "الدروس (استعمل الرمز في حقل lesson):",
      ...lessonsOut.map((l) => `- ${l.code} ${l.title} (${l.unit}) — صفحات الكتاب ${l.pages}`),
      String(b.note || "").trim() ? `ملاحظة المعلّم: ${String(b.note).slice(0, 500)}` : "",
    ].filter(Boolean).join("\n");
    // دروس أكثر من ستة (الرياضيات ١١–١٢ حتى عشرة) تُقتطع نصوصها بقدرها فلا تزيد كلفة الطلب
    const cap = (n: number) => (sel.length > 6 ? Math.floor(n * 6 / sel.length) : n);
    const content: Any[] = [{ type: "text", text: userText }];
    sel.forEach((r, i) => {
      const l = lessonsOut[i], t = texts[i];
      if (t.ev) content.push({ type: "text", text: `══ الدرس ${l.code} ${l.title} — نسخة الاختبار (من الكتاب ودليل المعلم، مع بذور أسئلة مدقّقة):\n${JSON.stringify(t.ev).slice(0, cap(22000))}` });
      if (t.bx) content.push({ type: "text", text: `══ الدرس ${l.code} ${l.title} — مستخلص كتاب الطالب (ص ${l.pages}):\n${JSON.stringify(t.bx.exam).slice(0, cap(14000))}` });
      if (t.gx) content.push({ type: "text", text: `══ الدرس ${l.code} — مستخلص دليل المعلم:\n${JSON.stringify(t.gx).slice(0, cap(8000))}` });
      const bk = bankBy[r.id];
      if (bk) content.push({ type: "text", text: `══ الدرس ${l.code} — مفردات من امتحانات الوزارة النهائية (نماذج للأسلوب فقط، لا تُنسخ):\n` + bk.map((x: Any, k: number) =>
        `${k + 1}) [${x.type || "؟"}، ${x.ao || "؟"}، ${x.level || "؟"}، ${x.marks ?? "؟"} درجة] ${String(x.stem).slice(0, 500)}` +
        (Array.isArray(x.parts) && x.parts.length ? " | الأجزاء: " + x.parts.map((p: Any) => `(${p.label}) ${String(p.stem).slice(0, 160)}`).join(" ") : "") +
        (Array.isArray(x.choices) && x.choices.length ? " | البدائل: " + x.choices.join(" ، ") : "") +
        (x.figure ? " | الشكل: " + String(x.figure).slice(0, 200) : "") +
        `\n   الإجابة: ${String(x.answer || "").slice(0, 300)}` + (x.guidance ? ` | الإرشادات: ${String(x.guidance).slice(0, 200)}` : "")).join("\n") });
    });
    for (const f of figs as Any[]) {
      content.push({ type: "text", text: `══ الأشكال المتاحة — ${f.id} (الدرس ${f.code}): ${f.about}\nسؤاله الأصلي (لا تُعده): ${f.stem}` });
      content.push({ type: "image_url", image_url: { url: f.src } });
    }
    for (const im of images) { content.push({ type: "text", text: im.tag }); content.push({ type: "image_url", image_url: { url: im.url } }); }

    const call = async (messages: Any[]) => {
      const r = await orFetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: { "Authorization": "Bearer " + apiKey, "Content-Type": "application/json", "HTTP-Referer": "https://khotati.com", "X-Title": "Khotta exam-khotta" },
        body: JSON.stringify({ model, messages, temperature: 0.3, max_tokens: 20000, response_format: { type: "json_object" } }),
      }, { st, task: "exam" });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(orErrCode(r.status, String(j?.error?.message || "")) || "ai_error");
      await logAiCost(admin, user.id, "exam-khotta", "text", model, j?.usage);
      return String(j?.choices?.[0]?.message?.content || "");
    };
    const sources = sp ? content.map((x) => x.text || "").join("\n").replace(/\\n/g, " ") : "";
    const messages: Any[] = [{ role: "system", content: system }, { role: "user", content }];
    let ex: Any = null, errs: string[] = [], raw = "";
    for (let attempt = 0; attempt < 2; attempt++) {
      if (attempt > 0 && Date.now() - T0 > 85_000) break; // لا وقت لإعادةٍ ضمن حدّ الدالة (~١٥٠ث): نسلّم مع الملاحظات
      try { raw = await call(messages); } catch (e) {
        if (attempt < 1) continue;
        await refundQuota(admin, user.id, user.email || "", "text");
        return json({ error: "ai_error", message: "تعذّر الاتصال بنموذج الذكاء الاصطناعي: " + String((e as Error).message) }, 502);
      }
      const p = parseAiJson(raw);
      ex = p.ok ? p.value : null;
      // إجابة الاختيار من متعدد تأتي أحياناً نصّ البديل أو رقماً بين علامتي تنصيص: تُحوَّل إلى رقم البديل
      if (ex?.forms) for (const f of Object.keys(ex.forms)) for (const it of (Array.isArray(ex.forms[f]) ? ex.forms[f] : [])) {
        if (it?.type !== "mcq" || Number.isInteger(it.answer)) continue;
        const nz = (x: unknown) => String(x ?? "").replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[\s\u064B-\u0652]/g, "");
        const a = nz(it.answer), ch = Array.isArray(it.choices) ? it.choices.map(nz) : [];
        const k = /^[0-3]$/.test(a) && +a < ch.length ? +a : ch.indexOf(a);
        if (k >= 0 && k < ch.length) it.answer = k;
      }
      if (ex && sp) ex = guardVerses(ex, "exam " + subject);
      errs = ex ? (sp ? validateSpec(ex, sp, codes, ranges, planOn ? plan : null, sources, figs) : validate(ex, kind, grade, codes, gridRows, ranges, planOn ? plan : null)) : ["الردّ ليس JSON صالحاً بالشكل المطلوب."];
      if (ex && bankUsed) errs.push(...copyCheck(sp ? { forms: { "أ": scored(ex).map((x) => (x.element === "quran" || x.level === "recall" || x.strand === "memorization" ? null : x)) } } : ex, bankAll)); // كل مفردات الدروس، لا المرفقة وحدها
      if (!errs.length) break;
      messages.push({ role: "assistant", content: raw.slice(0, 12000) });
      messages.push({ role: "user", content: "الفحص الآلي بمواصفات الوثيقة وجد هذه المخالفات؛ صحّحها كلها وأعد JSON كاملاً بالشكل نفسه:\n- " + errs.join("\n- ") });
    }
    if (!ex) { await refundQuota(admin, user.id, user.email || "", "text"); return json({ error: "bad_output", message: "لم يُرجع النموذج اختباراً صالحاً." }, 502); }

    if (sp) attachFigs(ex, figs);
    if (sp) return json({
      kind, spec: sp.sid, subject: sp.meta.subject, subject_name: subject, grade, semester, number, variant: String(b.variant || ""),
      title: String(ex.title || sp.cfg.name), plan: planOn ? plan : null, lessons: lessonsOut, forms: { "أ": ex.forms?.["أ"] || [] },
      tool: { name: sp.cfg.name, total: sp.cfg.total, duration: sp.cfg.duration, rules: sp.cfg.rules, dist: sp.cfg.dist, key: sp.cfg.key },
      fields: sp.meta.fields, types: sp.meta.types, digits: sp.digits, lang: sp.meta.lang, calculator: sp.cfg.calculator ?? null,
      document: sp.meta.document, model, pages_used: images.length, text_lessons: textLessons, src_lessons: srcLessons, bank_used: bankUsed,
      check: { ok: !errs.length, errors: errs },
    });
    const out = {
      kind, spec: SPEC_MATH.id, subject: "math", grade, semester, number,
      title: String(ex.title || `${tool.name} ${number === 1 ? "الأول" : "الثاني"}`),
      grid: gridName || null, plan: planOn ? plan : null, lessons: lessonsOut, forms: { "أ": ex.forms["أ"] },
      tool: { name: tool.name, total: tool.total, duration: tool.duration_short || tool.duration_text, rules: tool.rules, answer_key_columns: tool.answer_key_columns || null, ao: tool.ao, level: tool.level },
      calculator: kind === "short_test" ? !!tool.calculator[band(grade, tool.calculator)] : false,
      document: SPEC_MATH.document, model, pages_used: images.length, text_lessons: textLessons, src_lessons: srcLessons, bank_used: bankUsed,
      check: { ok: !errs.length, errors: errs },
    };
    return json(out);
  } catch (e) {
    console.error("exam-khotta", e);
    return json({ error: "server", message: "خطأ في الخادم." }, 500);
  }
});
