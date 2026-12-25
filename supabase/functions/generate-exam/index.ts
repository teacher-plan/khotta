// v2026.07.09 ════════════════════════════════════════════════════════════════
// Edge Function: generate-exam
// تولّد أسئلة اختبار عبر OpenRouter من محتوى الدروس المحدّدة.
// مفتاح OpenRouter يبقى سرياً على الخادم ولا يصل أبداً لكود المتصفح.
// تُفرض حدود المشرف (التفعيل/أقصى أسئلة/الأنواع/النموذج) على الخادم.
//
// النشر:  supabase functions deploy generate-exam
// الأسرار المطلوبة (Supabase → Edge Functions → Secrets):
//   OPENROUTER_API_KEY = مفتاح OpenRouter (sk-or-v1-...)
//   (SUPABASE_URL و SUPABASE_SERVICE_ROLE_KEY متوفّران تلقائياً)
// ════════════════════════════════════════════════════════════════
import { withSubject } from "../_shared/subjectProfile.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { takeQuota, refundQuota, logAiCost } from "../_shared/quota.ts";
import { parseAiJson, requireArray } from "../_shared/aiJson.ts";
import { guardItems } from "../_shared/quran.ts";
import { orFetch, orErrCode } from "../_shared/ai.ts";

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

const TYPE_LABELS: Record<string, string> = {
  mcq: "اختيار من متعدد (مع 4 خيارات في options)",
  essay: "مقالي",
  tf: "صح وخطأ",
  fill: "إكمال الفراغ",
  match: "توصيل (عمودان: colA و colB مصفوفتان متساويتان)",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "unauthorized" }, 401);

    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // مصادقة المعلم
    const jwt = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userErr } = await admin.auth.getUser(jwt);
    if (userErr || !user) return json({ error: "unauthorized" }, 401);

    const apiKey = Deno.env.get("OPENROUTER_API_KEY");
    if (!apiKey) return json({ error: "server_not_configured" }, 500);

    // إعدادات المولّد التي يضبطها المشرف (تُفرض على الخادم)
    const { data: rows } = await admin.from("ai_settings").select("key,value");
    const st: Record<string, string> = {};
    (rows || []).forEach((r: { key: string; value: string }) => { st[r.key] = r.value; });

    // ⛔ حصة الاستخدام الشهرية — تُفرض على الخادم
    const quota = await takeQuota(admin, user.id, user.email || "", "text", st, { feature: "exam" });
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

    if (st.generator_enabled === "0") return json({ error: "disabled" }, 403);

    const model = st.model_exam || st.ai_model || "deepseek/deepseek-chat";
    const maxQ = parseInt(st.max_questions || "30") || 30;
    const allowedTypes = (st.allowed_types || "mcq,essay,tf,fill,match").split(",");
    const adminPrompt = st.system_prompt || "";

    const b = await req.json().catch(() => ({}));
    const grade = String(b.grade || "");
    const subject = String(b.subject || "");
    const lessons = Array.isArray(b.lessons) ? b.lessons : [];
    let types = (Array.isArray(b.types) ? b.types : []).filter((t: string) => allowedTypes.includes(t));
    if (!types.length) types = ["mcq"];
    const count = Math.max(1, Math.min(maxQ, parseInt(b.count) || 10));
    const teacherPrompt = String(b.teacherPrompt || "").slice(0, 2000);
    // مرفقات المعلم: مرجع لتوليد دقيق من المحتوى، ونموذج لمحاكاة الأسلوب والتنسيق
    const referenceText = String(b.referenceText || "").slice(0, 60000);
    const sampleExam = String(b.sampleExam || "").slice(0, 30000);

    if (!lessons.length) return json({ error: "no_lessons" }, 400);

    // بناء سياق الدروس: النص الفعلي إن توفّر، والأنواع/العدد المطلوب لكل درس إن حُدّد
    const lessonCtx = lessons.map((l: { name?: string; text?: string; types?: string[]; count?: number }, i: number) => {
      const name = l.name || `درس ${i + 1}`;
      const text = (l.text || "").slice(0, 20000);
      const lt = Array.isArray(l.types) ? l.types.filter((t) => allowedTypes.includes(t)) : [];
      const spec = (lt.length || l.count)
        ? ` (المطلوب: ${l.count || "?"} سؤال${lt.length ? "، أنواع: " + lt.map((t) => TYPE_LABELS[t] || t).join("، ") : ""})`
        : "";
      return (text ? `### ${name}${spec}\n${text}` : `### ${name}${spec}`);
    }).join("\n\n");

    const perLesson = lessons.some((l: { types?: string[]; count?: number }) => (Array.isArray(l.types) && l.types.length) || l.count);
    const typesList = types.map((t: string) => TYPE_LABELS[t] || t).join("، ");

    const system = [
      "أنت معلّم خبير في إعداد الاختبارات المدرسية في سلطنة عُمان.",
      "صُغ الأسئلة باللغة العربية الفصحى السليمة، وفق مستوى الصف الدراسي المحدد.",
      referenceText
        ? "استند حصراً إلى «المرجع» المُرفق لصياغة الأسئلة؛ لا تختلق معلومات خارجه. إن لم يغطِّ المرجع نقطة، فتجاهلها."
        : "استند إلى محتوى الدروس المُعطى. إن لم يتوفّر نص كافٍ، استعمل موضوع الدرس من عنوانه بحذر، ولا تنسب إلى الكتاب ما لم يُرفق.",
      sampleExam
        ? "حاكِ أسلوب «النموذج» المُرفق وتنسيقه وصياغته وتوزيع درجاته قدر الإمكان، دون نسخ أسئلته حرفياً."
        : "",
      "الأرقام دائماً بالترقيم العربي-الهندي (٠١٢٣٤٥٦٧٨٩) لا اللاتيني، وأي معادلة أو عملية حسابية تُكتب من اليمين إلى اليسار متوافقة مع اتجاه النص العربي.",
      "أعِد الناتج بصيغة JSON فقط دون أي نص خارج JSON.",
      adminPrompt,
    ].filter(Boolean).join("\n");

    const schema =
      '{"questions":[{"type":"mcq|essay|tf|fill|match","question":"نص السؤال",' +
      '"options":["خيار أ","خيار ب","خيار ج","خيار د"],' +
      '"colA":["..."],"colB":["..."]}]}';

    const userMsg = [
      `الصف: ${grade} | المادة: ${subject}`,
      `أنواع الأسئلة المطلوبة: ${typesList}`,
      `العدد الإجمالي للأسئلة: ${count}`,
      perLesson
        ? "التزم بعدد الأسئلة وأنواعها المحدّدة لكل درس بين قوسين تحت اسمه، ورتّب الأسئلة حسب ترتيب الدروس."
        : "",
      teacherPrompt ? `توجيهات المعلم: ${teacherPrompt}` : "",
      "",
      "محتوى الدروس:",
      lessonCtx,
      referenceText ? `\n=== المرجع (استند إليه حصراً) ===\n${referenceText}` : "",
      sampleExam ? `\n=== نموذج للاختبار (حاكِ أسلوبه وتنسيقه فقط) ===\n${sampleExam}` : "",
      "",
      `أعد النتيجة بهذا الشكل حصراً (JSON): ${schema}`,
      "options تُملأ فقط لأسئلة mcq. colA/colB فقط لأسئلة match. وزّع الأنواع المطلوبة على العدد الإجمالي.",
    ].filter(Boolean).join("\n");

    const orResp = await orFetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + apiKey,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://khotati.com",
        "X-Title": "Khotta Exam Generator",
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: withSubject(system, subject, "exam", grade, lessons.length === 1 ? String(lessons[0]?.name || "") : "") },
          { role: "user", content: userMsg },
        ],
        response_format: { type: "json_object" },
        temperature: 0.6,
        max_tokens: 8000,
      }),
    }, { st, task: "exam" });

    const or = await orResp.json();
    if (!orResp.ok) {
      const _m = String(or?.error?.message || or?.message || "");
      console.error(`openrouter ${orResp.status} في generate-exam: ${_m}`);
      return refund({ error: orErrCode(orResp.status, _m), detail: _m.slice(0, 200) }, 502);
    }

    const content = or?.choices?.[0]?.message?.content || "";
    // كان التحليلُ الاحتياطيّ خارج try فيرمي ٥٠٠ بعد خصم الحصّة، وكان
    // ‏?.questions || []‏ يُرجع ٢٠٠ وصفرَ أسئلة حين يردّ النموذج بشكلٍ آخر —
    // فتدفع المعلّمة وتستلم اختباراً فارغاً بلا تفسير. الآن يُستردّ ما خُصم
    // ويُقال لها إنّ المحاولة أخفقت.
    const p = parseAiJson(content);
    if (!p.ok) {
      console.error(`generate-exam: تعذّر تحليل ردّ النموذج (${p.reason})`, p.raw);
      return refund({ error: "bad_ai_output", detail: p.raw }, 502);
    }
    const arr = requireArray(p.value, "questions");
    if (!arr.ok) {
      console.error(`generate-exam: ${arr.reason}`);
      return refund({ error: "bad_ai_output", detail: arr.reason }, 502);
    }

    const questions = guardItems(arr.items, "exam");
    if (!questions.length) return refund({ error: "bad_ai_output", detail: "verses" }, 502);
    await logAiCost(admin, user.id, "generate-exam", "text", model, or?.usage);
    return json({ questions, model, usage: or?.usage || null });
  } catch (e) {
    // لا استرداد هنا: قد يقع الخطأ قبل تعريف refund أصلاً (وقبل خصم الحصّة)
    console.error("server_error:", String(e));
    return json({ error: "server_error" }, 500);
  }
});
