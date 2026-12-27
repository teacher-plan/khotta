// v2026.07.25 ════════════════════════════════════════════════════════════════
// Edge Function: summarize-lesson-pages
// تقرأ صفحات الكتاب المصوّرة لدرس واحد (نصاً وصوراً) مرة واحدة، وتنتج
// ملخصاً نصياً دقيقاً بمحتواه الفعلي — يُعاد استخدام هذا الملخص في كل
// عمليات التوليد اللاحقة للدرس نفسه (تحضير، أسئلة لعبة، إنفوجرافيك،
// عرض تقديمي) بدل إرفاق الصور الخام في كل استدعاء على حدة (أرخص وأسرع).
//
// النشر: تلقائي عبر GitHub Actions
// الأسرار: OPENROUTER_API_KEY
// ════════════════════════════════════════════════════════════════
import { withSubject, curriculumName } from "../_shared/subjectProfile.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { takeQuota, refundQuota, logAiCost } from "../_shared/quota.ts";
import { guardVerses } from "../_shared/quran.ts";
import { orFetch, ensureVision, orErrCode } from "../_shared/ai.ts";
import { curFor, ensureExtract, readCache, bookKey, EXTRACT_VERSION, extractVersionFor } from "../_shared/lessonExtract.ts";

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

    const b = await req.json().catch(() => ({}));
    const grade = String(b.grade || "");
    const subject = String(b.subject || "");
    const unit = String(b.unit || "");
    const lesson = String(b.lesson || "");
    // الدرس مقروءٌ من قبل على المنصّة (من أي معلّم): نعيد ملخّصه بلا تكلفة ولا خصم حصّة
    const cur = grade && subject && lesson ? await curFor(admin, grade, subject, unit, lesson).catch(() => null) : null;
    if (cur) {
      const c = await readCache(admin, bookKey(cur.id));
      if (c && c.v === extractVersionFor(subject) && c.summary) return json({ summary: c.summary, cached: true });
    }

    // حصة اقتصادية (نص) رغم أن المدخل صور — المخرج نص قصير فقط
    const quota = await takeQuota(admin, user.id, user.email || "", "text", st, { feature: "summary" });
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

    // عشرون صفحةً لا ستّ عشرة: الدرس ثلاث صفحاتٍ وسطياً، لكنّ دروس المراجعة
    // وآخر الوحدة تطول — وما يزيد كان يُقصّ صامتاً فيُلخَّص الدرس ناقصاً بلا
    // أن يُلحظ، ويُبنى على الملخّص الناقص خطةٌ وانفوجرافيك ولعبةٌ وأسئلة.
    const images: string[] = Array.isArray(b.images) ? b.images.slice(0, 20) : [];

    // الدرس معروف في المنهج: «مستخلص الدرس» الشامل — الخادم يجمع صفحات كتاب الطالب والنشاط والدليل
    // بنفسه ويقرؤها بالنموذج القوي مرّة واحدة للمنصّة كلها (٦ ديسمبر)
    if (cur) {
      const ex = await ensureExtract(admin, st, apiKey, cur, { grade, subject, userId: user.id }).catch(() => null);
      if (ex?.summary) return json({ summary: ex.summary, model: ex.model, extracted: true });
    }
    if (!images.length) return refund({ error: "no_images" }, 400);

    const model = ensureVision(st.model_summary || st.vision_model || "google/gemini-3.5-flash-lite", "google/gemini-3.5-flash-lite");

    const hasAct = images.some((u: string) => /-ab\/p\d+\.jpg/.test(String(u)));
    const system = [
      `أنت مساعد بحث تربوي دقيق. أمامك صفحات درس واحد من كتاب طالب معتمد في سلطنة عُمان (${curriculumName(subject)}).`,
      "اقرأ الصفحات بدقّة تامة واستخرج ملخصاً نصياً كثيفاً بمحتواها الفعلي حصراً — لا تُضف أي معلومة من عندك ولا من معرفة عامة.",
      "اكتب: المفاهيم الأساسية بالترتيب، الأمثلة والأرقام والقواعد كما وردت حرفياً، الأنشطة أو التمارين الموجودة في الصفحات، وأي مصطلحات أو تعريفات نصّت عليها الصفحات.",
      "الملخص نصّ متصل بالعربية الفصحى بلا عناوين JSON — فقرات قصيرة مباشرة، بلا حشو ولا تعليق، ~250-450 كلمة.",
      ...(hasAct ? ["آخر الصور (المعلَّمة أدناه) صفحات «كتاب النشاط» لهذا الدرس: اختم الملخص بفقرة تبدأ بـ«كتاب النشاط:» تذكر تمارينه وأنشطته بأرقامها وما يطلبه كل تمرين، ليستعملها المعلّم في التحضير والتقويم."] : []),
    ].join("\n");

    const userMsg = `الصف: ${grade} | المادة: ${subject}${unit ? " | الوحدة: " + unit : ""} | الدرس: ${lesson}`;
    const actCount = images.filter((u: string) => /-ab\/p\d+\.jpg/.test(String(u))).length;
    const userMsgFull = actCount ? `${userMsg}\nالصور: ${images.length - actCount} من كتاب الطالب ثم ${actCount} من كتاب النشاط.` : userMsg;
    const userContent: unknown[] = [{ type: "text", text: userMsgFull }];
    for (const u of images) userContent.push({ type: "image_url", image_url: { url: u } });

    const r = await orFetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + apiKey,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://khotati.com",
        "X-Title": "Khotta Lesson Page Summarizer",
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: withSubject(system, subject, "summary", grade, lesson) },
          { role: "user", content: userContent },
        ],
        temperature: 0.2,
        max_tokens: 1200,
      }),
    }, { st, task: "summary" });
    const or = await r.json();
    if (!r.ok) {
      const _m = String(or?.error?.message || or?.message || "");
      console.error(`openrouter ${r.status} في summarize-lesson-pages: ${_m}`);
      return refund({ error: orErrCode(r.status, _m), detail: _m.slice(0, 200) }, 502);
    }
    const summary = guardVerses(String(or?.choices?.[0]?.message?.content || "").trim(), "summary");
    if (!summary) return refund({ error: "no_summary" }, 502);
    await logAiCost(admin, user.id, "summarize-lesson-pages", "text", model, or?.usage);
    return json({ summary, model, usage: or?.usage || null });
  } catch (e) {
    // لا استرداد هنا: قد يقع الخطأ قبل تعريف refund أصلاً (وقبل خصم الحصّة)
    console.error("server_error:", String(e));
    return json({ error: "server_error" }, 500);
  }
});
