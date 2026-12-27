// v2026.07.09 ════════════════════════════════════════════════════════════════
// Edge Function: generate-lesson-plan
// مساعد التحضير اليومي — يولّد خطة حصة (40 دقيقة) منظمة لدرس محدد
// بنموذج نصي اقتصادي، وتُخزَّن في lesson_preps لإعادة الاستخدام.
//
// النشر:  supabase functions deploy generate-lesson-plan
// الأسرار: OPENROUTER_API_KEY
// ════════════════════════════════════════════════════════════════
import { withSubject, NO_SOURCE, curriculumName } from "../_shared/subjectProfile.ts";
import { guardVerses } from "../_shared/quran.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { takeQuota, refundQuota, logAiCost } from "../_shared/quota.ts";
import { parseAiJson, requireArray } from "../_shared/aiJson.ts";
import { orFetch, ensureVision, orErrCode } from "../_shared/ai.ts";
// deno-lint-ignore no-explicit-any
type Any = any;
import { guideContextFor, curFor, ensureExtract, extractText } from "../_shared/lessonExtract.ts";

/* ══ دليل المعلم ══
   صفحات الدرس نفسه من دليل المعلم الرسمي (المرفوع والمفهرس من لوحة المشرف)
   تُقرأ بالرؤية مرّةً واحدة لكل درس، ويُخزَّن ما استُخرج منها (JSON) في
   library-files/guide-summaries/ — فكل معلّمٍ بعد الأول يأخذه جاهزاً بلا تكلفة.
   أيّ عطلٍ هنا لا يُفشل التحضير: نكمل بالكتاب وحده كما كان. */
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "unauthorized" }, 401);
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const jwt = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userErr } = await admin.auth.getUser(jwt);
    if (userErr || !user) return json({ error: "unauthorized" }, 401);

    const apiKey = Deno.env.get("OPENROUTER_API_KEY");
    if (!apiKey) return json({ error: "server_not_configured" }, 500);

    const { data: rows } = await admin.from("ai_settings").select("key,value");
    const st: Record<string, string> = {};
    (rows || []).forEach((r: { key: string; value: string }) => { st[r.key] = r.value; });
    if (st.generator_enabled === "0") return json({ error: "disabled" }, 403);

    // ⛔ حصة الاستخدام الشهرية — تُفرض على الخادم
    const quota = await takeQuota(admin, user.id, user.email || "", "text", st, { feature: "plan" });
    // حدّ الميزة في الباقة (٤ ديسمبر): الرمز يحمل الميزة والحدّ لتسمّيهما رسالة المعلّم
    if (!quota.ok && quota.error === "feature_limit") return json({ error: `feature_limit:${quota.feature}:${quota.limit}` }, 429);
    if (!quota.ok && quota.error === "trial_expired") return json({ error: "trial_expired", message: "انتهت تجربتك المجانية" }, 403);
    // تمييزٌ لازم: fail-closed يعني أنّ عطلاً في القاعدة يمنع التوليد أيضاً —
    // فلو قلنا «نفد رصيدك» لكذبنا على المعلّمة وأرسلناها تشكو رصيداً سليماً.
    if (!quota.ok) return quota.error === "quota_unavailable"
      ? json({ error: "quota_unavailable" }, 503)
      : json({ error: "quota_exceeded", used: quota.used, limit: quota.limit }, 429);
    // كل مخرجٍ بخطأٍ بعد هذه النقطة يستردّ ما خُصم: المعلمة لا تُحاسَب
    // على توليدٍ لم تستلمه.
    const refund = async (body: Record<string, unknown>, status: number) => {
      await refundQuota(admin, user.id, user.email || "", "text");
      return json(body, status);
    };

    const b = await req.json().catch(() => ({}));
    const grade = String(b.grade || "");
    const subject = String(b.subject || "");
    const unit = String(b.unit || "");
    const lesson = String(b.lesson || "");
    // لا صور أبداً (قرار ٦ ديسمبر): المرجع «مستخلص الدرس» وحده، والصور تُقرأ مرّة واحدة عند بنائه
    const images: string[] = [];
    // ملخص نصي جاهز من صفحات الكتاب (مُعَدّ مسبقاً بدالة summarize-lesson-pages) —
    // بديل أرخص عن إرفاق الصور نفسها في كل استدعاء توليد
    let bookContext = String(b.bookContext || "").slice(0, 4000);
    const semester = String(b.semester || "");
    if (!lesson) return json({ error: "no_lesson" }, 400);
    // ⏱️ ميزانية وقت: دوال الحافة تُقطع عند ~١٥٠ث، وكانت قراءة الدليل (رؤية) ثم خطةٌ
    // طويلة بنموذجٍ بطيء ثم إعادتان تتجاوزها معاً فيفشل أغلب الطلبات بلا ردّ.
    const T0 = Date.now();
    // من طابور التحضير (c1-prep-job) تُرسَل ميزانيةٌ أقصر: هناك دالّةٌ تنتظر الردّ وحدُّها
    // ١٥٠ث أيضاً، فلو استهلكنا ١٤٠ث كاملة قُطعت المنتظِرة وعلقت المهمة بلا نتيجة.
    const LIMIT = Math.min(140_000, Math.max(60_000, Number(b.budget_ms) || 140_000));
    const left = () => LIMIT - (Date.now() - T0);
    // قراءة الدليل أوّل مرة لكل درس تستغرق وقتاً (وتُخزَّن بعدها): نحدّها بـ٤٥ث،
    // وإن لم تكتمل نمضي بلا سياق الدليل بدل أن نخسر الطلب كلّه.
    // مستخلص الدرس الشامل (كتاب الطالب والنشاط والدليل) — يُبنى هنا إن لم يكن محفوظاً، بحدّ زمني
    const cur = await curFor(admin, grade, subject, unit, lesson, semester || undefined).catch(() => null);
    const ex: Any = cur ? await Promise.race([
      ensureExtract(admin, st, apiKey, cur, { grade, subject, userId: user.id }).catch(() => null),
      new Promise<null>((res) => setTimeout(() => res(null), 30_000)),
    ]) : null;
    if (ex && ex.summary) bookContext = extractText({ summary: ex.summary, exam: ex.exam }, 16000);
    const guideContext = ex && ex.guide && Object.keys(ex.guide).length ? JSON.stringify(ex.guide).slice(0, 9000) : (await Promise.race([
      guideContextFor(admin, st, apiKey, grade, subject, unit, lesson, semester).catch(() => ""),
      new Promise<string>((res) => setTimeout(() => res(""), 45_000)),
    ])).slice(0, 9000);

    // عند إرفاق صفحات الكتاب نحتاج نموذجاً يدعم الرؤية
    // مع صفحات الكتاب: نموذج رؤية مضمون (لا نمرّ بـ ai_model النصي)
    const model = images.length
      ? ensureVision(st.model_plan_vision || st.vision_model || "google/gemini-3.5-flash-lite", "google/gemini-3.5-flash-lite")
      : (st.model_plan || st.ai_model || "google/gemini-3.5-flash-lite");

    // عمر الطلاب في عُمان: الصف الأول = ٧ سنوات (العمر = الصف + ٦)
    const gradeNum = parseInt(grade) || 0;
    const age = gradeNum ? gradeNum + 6 : 0;

    // هيكل التحضير المعتمد في منصة نور (سلطنة عُمان)
    const schema = JSON.stringify({
      outcomes: [{ level: "التذكر", text: "أنا أستطيع أن أذكر ..." }],
      strategies: ["استراتيجية تدريس مناسبة"],
      resources: ["مصدر أو وسيلة تعليمية"],
      concepts: ["مفهوم أساسي في الدرس"],
      warmup: "التهيئة والتمهيد والتعلم القبلي: نص تفصيلي — ماذا يفعل المعلم بالضبط وماذا يقول حرفياً بين قوسي اقتباس، وكيف يستدعي التعلم القبلي",
      procedures: [{ title: "الخطوة/النشاط", minutes: 10, detail: "سير مفصل: ما يفعله المعلم، ما يقوله حرفياً، ما يعمله الطلاب، وكيف ينتقل للتالي" }],
      formative: "التقويم التكويني أثناء الدرس: كيف يتحقق المعلم من الفهم لحظياً (أسئلة سريعة، ملاحظة، إشارات)",
      summative: [{ q: "سؤال ختامي يقيس مخرجاً محدداً", a: "الإجابة النموذجية", outcome: "المخرج الذي يقيسه" }],
      homework: "واجب منزلي قصير مناسب",
      tip: "نصيحة تربوية خاصة بهذا الدرس",
      // ── ما يتجاوز الترويسة المعتمدة: كل ما في دليل المعلم ──
      vocabulary: [{ ar: "المصطلح", en: "term" }],
      prior_knowledge: "التعلّم القبلي الذي يُبنى عليه الدرس",
      success_criteria: ["معيار نجاح يلاحظه المعلم"],
      misconceptions: [{ error: "خطأ شائع متوقّع في هذا الدرس", fix: "كيف يعالجه المعلم عملياً" }],
      differentiation: { support: "دعم المتعثرين بخطوات محددة", extension: "إثراء المتقدمين بمهمة محددة" },
      thinking: ["سؤال تفكير عليا أو استقصاء"],
      exercises: [{ ex: "رقم التمرين في الكتاب", note: "توجيه التنفيذ أو الإجابة أو التعليق" }],
      cross_links: "الربط بالحياة اليومية والمواد الأخرى",
      guide_notes: ["أي توجيه مهم آخر من دليل المعلم لم يرد في الحقول السابقة"],
    });

    const system = [
      "أنت خبير مناهج وطرائق تدريس متمرس في سلطنة عُمان، تعدّ تحضيراً رسمياً بهيكل منصة نور، مبنياً على أسس تربوية بحتة.",
      `المنهج المعتمد: ${curriculumName(subject)} كما يطبَّق في مدارس سلطنة عُمان — راعِ فلسفته: الفهم العميق، الاستقصاء، وربط التعلم بالحياة.`,
      guideContext
        ? `ما ورد في دليل المعلم الرسمي لهذا الدرس (JSON مستخرج من صفحاته) — هو المرجع التربوي الأول: خذ منه نقاط التعلّم والأنشطة المقترحة والأخطاء الشائعة والمفردات والتمايز والتعليق على التمارين والواجب، ولا تُسقط شيئاً منه:\n${guideContext}`
        : "",
      guideContext
        ? "المطلوب تحضيرٌ شاملٌ يغطّي كل ما في دليل المعلم، لا الاكتفاء بخانات الترويسة المعتمدة: املأ حقول الترويسة (المخرجات… الواجب) ثم الحقول الإضافية (المفردات، التعلّم القبلي، معايير النجاح، الأخطاء الشائعة، التمايز، أسئلة التفكير، التمارين، الربط، ملاحظات الدليل). ابنِ الإجراءات على أنشطة الدليل نفسها بأسمائها."
        : "إلى جانب خانات الترويسة املأ الحقول الإضافية (المفردات، التعلّم القبلي، معايير النجاح، الأخطاء الشائعة، التمايز، أسئلة التفكير، التمارين، الربط) بما يناسب محتوى الدرس، واترك guide_notes فارغة.",
      bookContext
        ? `ملخص فعلي لمحتوى هذا الدرس من كتاب الطالب المعتمد — استخدمه كمصدر أساسي حصري (لا من معرفة عامة):\n${bookContext}`
        : images.length
        ? "الصور المرفقة هي صفحات هذا الدرس من كتاب الطالب المعتمد. اقرأها بدقّة وابنِ التحضير من محتواها الفعلي حصراً (المفاهيم، الأمثلة، الأنشطة، الأرقام كما وردت) لا من معرفة عامة."
        : guideContext ? "صفحات كتاب الطالب غير متوفّرة: اعتمد دليل المعلم أعلاه وحده، ولا تخمّن ما في الكتاب." : NO_SOURCE,
      age ? `أعمار الطلاب: ${age} سنوات تقريباً (الصف ${grade}) — كل الصياغات والأنشطة والأمثلة يجب أن تناسب هذا العمر النمائي بدقة.` : "",
      "المخرجات التعليمية (outcomes): 3-5 مخرجات بصيغة «أنا أستطيع أن …» موزعة على مستويات بلوم مختلفة، وحقل level يحدد المستوى (التذكر، الفهم، التطبيق، التحليل...).",
      "الاستراتيجيات (strategies): 2-3 استراتيجيات تدريس حقيقية مناسبة للدرس والعمر (التعلم التعاوني، لعب الأدوار، الاستقصاء...).",
      "المصادر (resources): مصادر ووسائل واقعية متاحة في الصف العماني.",
      "المفاهيم (concepts): المفاهيم الأساسية التي يبنى عليها الدرس.",
      "التهيئة (warmup): فقرة تفصيلية عملية — ماذا يفعل المعلم خطوة خطوة وماذا يقول حرفياً (ضع أقواله بين «») وكيف يستحضر التعلم القبلي المرتبط.",
      "الإجراءات (procedures): سير الدرس كاملاً من البداية للنهاية في 3-5 خطوات موقوتة (مجموعها مع التهيئة والتقويم الختامي 40 دقيقة)، كل خطوة بتفصيل عملي: فعل المعلم، قوله الحرفي، عمل الطلاب.",
      "التقويم التكويني (formative): آليات تحقق لحظية أثناء الدرس.",
      "التقويم الختامي (summative): 3 أسئلة تقيس المخرجات تحديداً، كل سؤال مرتبط بمخرج (حقل outcome) مع إجابته النموذجية.",
      "صُغ بالعربية الفصحى بلغة تربوية رسمية دقيقة.",
      "الأرقام داخل النصوص دائماً بالترقيم العربي-الهندي (٠١٢٣٤٥٦٧٨٩) لا اللاتيني، أمّا القيم الرقمية في JSON (مثل minutes) فبالأرقام اللاتينية 0-9 لتبقى JSON صالحاً، وأي معادلة أو عملية حسابية تُكتب من اليمين إلى اليسار متوافقة مع اتجاه النص العربي.",
      `أعد الناتج JSON فقط بهذا الشكل حصراً، مضغوطاً في سطر واحد بلا مسافات بادئة ولا أسطر فارغة: ${schema}`,
    ].filter(Boolean).join("\n");

    const userMsg = [
      `الصف: ${grade} | المادة: ${subject}`,
      unit ? `الوحدة: ${unit}` : "",
      `الدرس: ${lesson}`,
    ].filter(Boolean).join("\n");

    // محتوى المستخدم: نص + صور صفحات الدرس إن وُجدت
    const userContent: unknown[] = [{ type: "text", text: userMsg }];
    for (const u of images) userContent.push({ type: "image_url", image_url: { url: u } });

    // الخطة هي أساس التحضير كله — لا نستسلم من أول محاولة:
    // (١) محاولة كاملة (بالصور إن وُجدت) → (٢) إعادة عند خروج غير سليم → (٣) تراجع نصي بلا صور
    // النموذج السريع للإعادة: الإعادة بالنموذج البطيء نفسه هي ما كان يستهلك الميزانية
    const FAST = "google/gemini-3.5-flash-lite";
    const callOnce = async (withImages: boolean, fast = false) => {
      const budget = left() - 6_000;
      if (budget < 15_000) return { ok: false as const, detail: "timeout_budget", status: 504, msg: "انتهت ميزانية الوقت" };
      let r: Response;
      try { r = await orFetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        signal: AbortSignal.timeout(budget),
        headers: {
          "Authorization": "Bearer " + apiKey,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://khotati.com",
          "X-Title": "Khotta Lesson Prep",
        },
        body: JSON.stringify({
          model: fast ? FAST : withImages ? model : (st.model_plan || st.ai_model || "google/gemini-3.5-flash-lite"),
          messages: [
            { role: "system", content: withSubject(system, subject, "plan", grade, lesson, unit) },
            { role: "user", content: withImages && images.length ? userContent : userMsg },
          ],
          response_format: { type: "json_object" },
          temperature: 0.4,
          // كان ٦٠٠٠: التحضير العربي بحقوله العشرين (ومع سياق الدليل) يقارب الحدّ، و«تفكير»
          // Gemini 2.5 يُحسَب من الحدّ نفسه قبل الكتابة — فيُبتَر الـJSON أحياناً فيُرفض bad_output
          // في المحاولات الثلاث. نرفع الحدّ ونقيّد التفكير ليبقى معظم الحدّ للناتج.
          max_tokens: 16000,
          reasoning: { max_tokens: 1024 },
        }),
      }, { st, task: "plan" }); } catch (e) {
        return { ok: false as const, detail: String(e), status: 504, msg: "انتهت مهلة النموذج" };
      }
      const j = await r.json();
      // رمزُ الحالة يُمرَّر مع الفشل: بدونه يُبتلع نفادُ الرصيد داخل
      // «bad_output» فيُقرأ عطلاً في المحتوى لا في الحساب
      if (!r.ok) return { ok: false as const, detail: j, status: r.status, msg: String(j?.error?.message || j?.message || "") };
      const text = j?.choices?.[0]?.message?.content || "";
      // هذه وحدها كانت تحرس التحليلين معاً وتفحص الشكل — بقي أن نُبدّل
      // الـregex الجشع بمسحٍ متوازنٍ يحترم النصوص، فلا يُهزم بشرحٍ فيه قوس.
      const _pp = parseAiJson(text);
      const plan: unknown = _pp.ok ? _pp.value : null;
      const pl = plan as { procedures?: unknown[]; outcomes?: unknown[]; phases?: unknown[] } | null;
      if (!pl || !(pl.procedures || pl.phases)) {
        const fr = j?.choices?.[0]?.finish_reason;
        console.error(`plan bad_output finish=${fr} len=${text.length} usage=${JSON.stringify(j?.usage || {})}`);
        let why = "";
        if (!_pp.ok) {
          why = "parse=" + _pp.reason;
          try { JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)); } catch (e) { why += " err=" + String(e).slice(0, 120); }
        } else why = "keys=" + Object.keys((plan as Record<string, unknown>) || {}).join(",");
        return { ok: false as const, detail: `[finish=${fr} len=${text.length} ${why}] tail=` + text.slice(-200) };
      }
      return { ok: true as const, plan, usage: j?.usage || null };
    };

    let attempt = await callOnce(images.length > 0);
    // إعادةٌ واحدة بنموذجٍ سريع (بالصور إن وُجدت — gemini flash يدعم الرؤية)، ثم تراجع نصي سريع
    if (!attempt.ok) attempt = await callOnce(images.length > 0, true);
    if (!attempt.ok && images.length) attempt = await callOnce(false, true);
    if (!attempt.ok) {
      const st_ = (attempt as { status?: number }).status;
      const m_ = (attempt as { msg?: string }).msg || "";
      if (st_) {
        console.error(`openrouter ${st_} في generate-lesson-plan: ${m_}`);
        return refund({ error: orErrCode(st_, m_), detail: m_.slice(0, 200) }, 502);
      }
      return refund({ error: "bad_output", detail: attempt.detail }, 502);
    }
    await logAiCost(admin, user.id, "generate-lesson-plan", "text", model, attempt.usage);
    const plan = guardVerses(attempt.plan, "plan") as Record<string, unknown>;
    const grounded = !!(bookContext || guideContext);
    // بلا مصدر: يعرف المعلّم من التحضير نفسه أنه إطارٌ عام لا نقلٌ من الكتاب
    if (!grounded) plan.tip = "تنبيه: لم تتوفّر صفحات هذا الدرس، فهذا التحضير إطار عام من عنوانه، راجعه مع كتاب الطالب." + (plan.tip ? " " + String(plan.tip) : "");
    return json({ plan: { ...plan, _guide: !!guideContext }, grounded, model, usage: attempt.usage });
  } catch (e) {
    // لا استرداد هنا: قد يقع الخطأ قبل تعريف refund أصلاً (وقبل خصم الحصّة)
    console.error("server_error:", String(e));
    return json({ error: "server_error" }, 500);
  }
});
