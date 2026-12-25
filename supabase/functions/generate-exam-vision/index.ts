// v2026.07.09 ════════════════════════════════════════════════════════════════
// Edge Function: generate-exam-vision
// يولّد أسئلة اختبار من صور صفحات الدرس (رؤية) — الذكاء يقرأ الصفحات
// مباشرةً فيتجاوز مشكلة الخطوط المشوّهة ويفهم المعادلات والأشكال.
// المعلم لا يحمّل شيئاً؛ نمرّر روابط الصور العامة ويجلبها المزوّد.
//
// النشر:  supabase functions deploy generate-exam-vision
// الأسرار: OPENROUTER_API_KEY (نفس مفتاح generate-exam)
// ════════════════════════════════════════════════════════════════
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { takeQuota, refundQuota, logAiCost } from "../_shared/quota.ts";
import { parseAiJson, requireArray } from "../_shared/aiJson.ts";
import { withSubject } from "../_shared/subjectProfile.ts";
import { guardItems } from "../_shared/quran.ts";
import { orFetch, ensureVision, orErrCode } from "../_shared/ai.ts";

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
  match: "توصيل (colA و colB مصفوفتان متساويتان)",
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
    const model = ensureVision(st.model_exam_vision || st.vision_model || "google/gemini-3.5-flash-lite", "google/gemini-3.5-flash-lite");
    const maxQ = parseInt(st.max_questions || "30") || 30;
    const allowedTypes = (st.allowed_types || "mcq,essay,tf,fill,match").split(",");
    const adminPrompt = st.system_prompt || "";

    const b = await req.json().catch(() => ({}));
    const grade = String(b.grade || "");
    const subject = String(b.subject || "");
    const lessonNames: string[] = Array.isArray(b.lessonNames) ? b.lessonNames.map(String) : [];
    const images: string[] = Array.isArray(b.images) ? b.images.slice(0, 40) : [];
    let types = (Array.isArray(b.types) ? b.types : []).filter((t: string) => allowedTypes.includes(t));
    if (!types.length) types = ["mcq"];
    const count = Math.max(1, Math.min(maxQ, parseInt(b.count) || 10));
    const total = Math.max(1, Math.min(100, parseInt(b.total) || 20));
    const teacherPrompt = String(b.teacherPrompt || "").slice(0, 2000);
    if (!images.length) return json({ error: "no_images" }, 400);

    const typesList = types.map((t: string) => TYPE_LABELS[t] || t).join("، ");
    const schema =
      '{"questions":[{"type":"mcq|essay|tf|fill|match","question":"نص السؤال",' +
      '"options":["خيار أ","خيار ب","خيار ج","خيار د"],"colA":["..."],"colB":["..."]}]}';

    const system = [
      "أنت معلّم خبير في إعداد الاختبارات المدرسية في سلطنة عُمان.",
      "الصور المرفقة هي صفحات الدرس من كتاب الطالب. اقرأها بدقّة (نصّاً ومعادلاتٍ وأشكالاً) وابنِ الأسئلة من محتواها حصراً.",
      "لا تسأل عن شيء غير موجود في هذه الصفحات. صُغ بالعربية الفصحى وفق مستوى الصف.",
      "أعد الناتج بصيغة JSON فقط دون أي نص خارجه.",
      adminPrompt,
    ].filter(Boolean).join("\n");

    const content: unknown[] = [
      { type: "text", text: [
        `الصف: ${grade} | المادة: ${subject}`,
        lessonNames.length ? `الدرس: ${lessonNames.join("، ")}` : "",
        `أنواع الأسئلة: ${typesList} | العدد: ${count} | الدرجة الكلية: ${total}`,
        teacherPrompt ? `توجيهات المعلم: ${teacherPrompt}` : "",
        `اقرأ صفحات الدرس التالية وأعد النتيجة بهذا الشكل حصراً (JSON): ${schema}`,
        "options لأسئلة mcq فقط. colA/colB لأسئلة match فقط.",
      ].filter(Boolean).join("\n") },
    ];
    for (const url of images) content.push({ type: "image_url", image_url: { url } });

    const orResp = await orFetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + apiKey,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://khotati.com",
        "X-Title": "Khotta Exam Generator (Vision)",
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: withSubject(system, subject, "exam", grade, lessonNames.length === 1 ? lessonNames[0] : "") },
          { role: "user", content },
        ],
        response_format: { type: "json_object" },
        temperature: 0.5,
        max_tokens: 8000,
      }),
    }, { st, task: "exam_vision" });
    const or = await orResp.json();
    if (!orResp.ok) {
      const _m = String(or?.error?.message || or?.message || "");
      console.error(`openrouter ${orResp.status} في generate-exam-vision: ${_m}`);
      return refund({ error: orErrCode(orResp.status, _m), detail: _m.slice(0, 200) }, 502);
    }

    const text = or?.choices?.[0]?.message?.content || "";
    const p = parseAiJson(text);
    if (!p.ok) {
      console.error(`generate-exam-vision: تعذّر التحليل (${p.reason})`, p.raw);
      return refund({ error: "bad_ai_output", detail: p.raw }, 502);
    }
    const arr = requireArray(p.value, "questions");
    if (!arr.ok) return refund({ error: "bad_ai_output", detail: arr.reason }, 502);
    const questions = guardItems(arr.items, "exam-vision");
    if (!questions.length) return refund({ error: "bad_ai_output", detail: "verses" }, 502);
    await logAiCost(admin, user.id, "generate-exam-vision", "text", model, or?.usage);
    return json({ questions, model, usage: or?.usage || null });
  } catch (e) {
    // لا استرداد هنا: قد يقع الخطأ قبل تعريف refund أصلاً (وقبل خصم الحصّة)
    console.error("server_error:", String(e));
    return json({ error: "server_error" }, 500);
  }
});
