// حصّة استخدام الذكاء الاصطناعي — تُفرض على الخادم (لا يمكن تجاوزها من المتصفح)
// kind: 'text' (خطط/اختبارات/محادثة...) أو 'img' (إنفوجرافيك/شرائح مرسومة)
//       أو 'search' (بحث الويب داخل المحادثة) — يُستعمل الآن فقط للتصنيف في
//       ai_cost_log، لا لحدٍّ منفصل. المشرف بلا حدود.
//
// ⚠️ P1 (٢٠٢٦-٠٨-١٩): استُبدلت الحدود الثلاثة المنفصلة (quota_text/img/search
// كعددٍ خام) بحصّةٍ نقديةٍ موحّدة (budget_omr) تُستهلك بحرّية عبر أي مزيج.
// الفحصُ الآن غير ذرّي عمداً: يقرأ مجموع ai_cost_log.cost_usd منذ
// budget_period_start ويقارنه بالحصّة *قبل* النداء. لا خصمٌ مسبق ولا استرجاع
// — التكلفة الحقيقية تُعرَف فقط بعد نجاح النداء (logAiCost)، فلا شيء
// "يُؤخَذ" مقدَّماً كي يُرَدّ عند الفشل. هذا يعني نداءً واحداً يتجاوز الحصّة
// قد يمرّ (القرار الإداري: تُكمَل العملية الجارية ثم تُرفض التالية) —
// مقبولٌ صراحةً هنا: سقفٌ ناعم لا حارسٌ ماليٌّ صارم.
//
// ٢ الفشلُ يبقى مغلقاً (fail-closed): عطلٌ في القراءة يمنع النداء، لا يُلغي
//   الحصّة.

const ADMIN_EMAIL = "teacherplane2026project@gmail.com";

export interface QuotaResult { ok: boolean; used: number; limit: number; error?: string; feature?: string; expiresAt?: string | null }

// ميزات الذكاء الاصطناعي التي يحدّ المشرف عدد استدعاءاتها لكل باقة (٤ ديسمبر).
// كل ميزة ← أسماء الدوالّ في ai_cost_log (+ نوعٌ اختياري). العدّ من السجلّ نفسه
// الذي يُكتب بعد نجاح النداء فقط، فالمحاولة الفاشلة لا تُحتسب. القائمة نفسها في
// manager.html (AI_FEATURES) — أيّ ميزة جديدة تُضاف في الموضعين.
export const AI_FEATURES: Record<string, { fns: string[]; kind?: string }> = {
  chat:        { fns: ["generate-chat"], kind: "text" },
  chat_img:    { fns: ["generate-chat"], kind: "img" },
  infographic: { fns: ["generate-infographic"] },
  mindmap:     { fns: ["generate-mindmap"] },
  game:        { fns: ["generate-game-content"] },
  plan:        { fns: ["generate-lesson-plan"] },
  exam:        { fns: ["generate-exam", "generate-exam-vision"] },
  exam_khotta: { fns: ["exam-khotta"] },
  summary:     { fns: ["summarize-lesson-pages"] },
  insights:    { fns: ["c1-insights"] },
  noor:        { fns: ["c1-noor-lab"] },
  roster:      { fns: ["extract-roster"] },
};

// دفاعٌ إضافي فوق الحصة الشهرية: نداءان من المستخدمة نفسها أقرب من هذه
// المهلة يُرفض ثانيهما بصرف النظر عن الحصة المتبقية — يمنع ذروةً لحظية
// من ضغطةٍ متكررة أو تبويباتٍ متعددة، لا يستبدل take_quota.
const RATE_LIMIT_MS = 2000;

// deno-lint-ignore no-explicit-any
export async function takeQuota(
  admin: any,
  userId: string,
  email: string,
  kind: "text" | "img" | "search",
  st: Record<string, string>,
  // نداءٌ ثانٍ من نفس الطلب (مثلاً فحص "img" بعد فحص "text" العام، أو
  // فحص "search" بعد أيٍّ منهما) لا يجوز أن يصطدم بحدّ المعدّل — هذا الحدّ
  // مصمَّمٌ لمنع طلباتٍ متكرّرة من المستخدمة نفسها، لا لمنع طلبٍ واحدٍ
  // يحتاج أكثر من فحص حصّةٍ داخلياً. بلا هذا الخيار كانت أي رسالة تطلب
  // صورةً أو بحثاً تُرفض بخطأ "نفد رصيدك" الكاذب لأن الفحص الثاني يقع
  // خلال أقلّ من RATE_LIMIT_MS من الأول.
  // feature: مفتاح الميزة في AI_FEATURES لفرض حدّ الباقة على عدد استدعاءاتها
  opts?: { skipRateLimit?: boolean; feature?: string },
): Promise<QuotaResult> {
  if ((email || "").toLowerCase() === ADMIN_EMAIL) return { ok: true, used: 0, limit: 0 };

  if (!opts?.skipRateLimit) {
    try {
      const { data: allowed, error: rlErr } = await admin.rpc("check_ai_rate_limit", {
        p_user: userId, p_min_ms: RATE_LIMIT_MS,
      });
      // الدالة قد لا تكون منشورةً بعد (مرحلة انتقالية كما في take_quota) —
      // عطلٌ هنا لا يمنع التوليد، فهذه طبقةٌ إضافية لا حارسٌ وحيد.
      if (!rlErr && allowed === false) {
        return { ok: false, used: 0, limit: 0, error: "rate_limited" };
      }
    } catch (_e) { /* طبقةٌ إضافية: تجاهل عطلها ولا نمنع التوليد بسببه */ }
  }

  let budgetOmr = parseFloat(st["budget_omr"] || "") || 13;
  const rate = parseFloat(st["usd_omr_rate"] || "") || 0.3845;
  let budgetUsd = budgetOmr / rate;

  try {
    // الحصّة تُقاس منذ تفعيل حساب هذه المعلّمة تحديداً (allowed_emails.
    // added_at) — توافقاً مع مدّة اشتراكها (٥ أشهر)، لا من تاريخٍ عامٍّ واحد
    // لكل المعلّمات (انظر 20260819_p30_budget_per_account_period.sql).
    const { data: acc } = await admin
      .from("allowed_emails")
      .select("added_at, expires_at, ai_blocked, plan, trial, trial_started_at, loyalty, loyalty_until")
      .ilike("email", email)
      .maybeSingle();

    // انتهاء الاشتراك/التجربة يُخفي الصفّ فقط عن تسجيل دخولٍ جديد (RLS)،
    // لا يُبطل جلسةً قائمة — فهذا الفحص هو الحارس الفعلي لنداءات التوليد.
    if (acc?.expires_at && new Date(acc.expires_at) <= new Date()) {
      return { ok: false, used: 0, limit: 0, error: acc?.trial ? "trial_expired" : "account_expired" };
    }
    // حظرٌ يدويّ من صفحة الإدارة (١٩ نوفمبر): لا توليد مهما بقي من الرصيد.
    if (acc?.ai_blocked) {
      return { ok: false, used: 0, limit: 0, error: "ai_blocked" };
    }
    // التجربة المجانية (٢١ ديسمبر): الساعة من أول دخول (c1_trial_status)، ويثبّتها هنا أيضاً إن لم تبدأ
    // (نداءٌ قبل فتح التطبيق). المدّة trial_hours والرصيد budget_omr_trial. بعد الانتهاء: trial_expired.
    if (acc?.trial) {
      let started = acc.trial_started_at ? new Date(acc.trial_started_at) : null;
      if (!started) {
        started = new Date();
        const h0 = parseFloat(st["trial_hours"] || "") || 72;
        // كما في c1_trial_status: بدء الساعة يضبط expires_at فيسري حارس الحسابات المنتهية على التجربة
        await admin.from("allowed_emails").update({
          trial_started_at: started.toISOString(),
          expires_at: new Date(started.getTime() + h0 * 3600e3).toISOString(),
        }).ilike("email", email).is("trial_started_at", null);
      }
      const hours = parseFloat(st["trial_hours"] || "") || 72;
      if (Date.now() >= started.getTime() + hours * 3600e3) {
        return { ok: false, used: 0, limit: 0, error: "trial_expired" };
      }
      budgetOmr = parseFloat(st["budget_omr_trial"] || "") || 0.3;
      budgetUsd = budgetOmr / rate;
    } else
    // عرض الوفاء (٢٢ ديسمبر): معلّمو الافتتاح الذين جدّدوا بسعر الوفاء رصيدهم budget_omr_loyalty
    // لفصلٍ واحد فقط: بعد loyalty_until يعود الرصيد المعتاد (والمشغّل في القاعدة يُسقط العلم عند التجديد)
    if (acc?.loyalty && acc?.loyalty_until && new Date(acc.loyalty_until) > new Date()) {
      budgetOmr = parseFloat(st["budget_omr_loyalty"] || "") || 7;
      budgetUsd = budgetOmr / rate;
    } else
    // باقة المعلّم المتدرّب (٣ ديسمبر): حدٌّ أقلّ يُضبط من لوحة الإدارة (budget_omr_trainee)
    if (acc?.plan === "trainee") {
      budgetOmr = parseFloat(st["budget_omr_trainee"] || "") || 6;
      budgetUsd = budgetOmr / rate;
    }

    const periodStart = acc?.added_at
      ? String(acc.added_at).slice(0, 10)
      : (st["budget_period_start"] || "2026-01-01");

    // حدّ الميزة في باقة المعلّم (طوال مدّة الاشتراك). NULL أو غيابُ الصفّ = بلا حدّ.
    const feat = opts?.feature && AI_FEATURES[opts.feature];
    if (feat) {
      const { data: lim, error: limErr } = await admin
        .from("plan_feature_limits")
        .select("max_calls")
        .eq("plan", acc?.plan === "trainee" ? "trainee" : "full")
        .eq("feature", opts!.feature)
        .maybeSingle();
      if (limErr) throw limErr;
      const max = lim?.max_calls;
      if (typeof max === "number") {
        let q = admin.from("ai_cost_log").select("id", { count: "exact", head: true })
          .eq("user_id", userId).in("function_name", feat.fns)
          .gte("created_at", periodStart + "T00:00:00Z");
        if (feat.kind) q = q.eq("kind", feat.kind);
        const { count, error: cErr } = await q;
        if (cErr) throw cErr;
        if ((count || 0) >= max) {
          return { ok: false, used: count || 0, limit: max, error: "feature_limit", feature: opts!.feature };
        }
      }
    }

    const { data, error } = await admin
      .from("ai_cost_log")
      .select("cost_usd")
      .eq("user_id", userId)
      .gte("created_at", periodStart + "T00:00:00Z");
    if (error) throw error;

    const used = (data || []).reduce(
      (s: number, r: { cost_usd: number | null }) => s + (r.cost_usd || 0), 0,
    );
    if (used >= budgetUsd) {
      return { ok: false, used, limit: budgetUsd, error: "budget_exhausted" };
    }
    return { ok: true, used, limit: budgetUsd, expiresAt: acc?.expires_at ?? null };
  } catch (e) {
    console.error("quota check failed (fail-closed):", String((e as { message?: string })?.message || e));
    // مغلقٌ عند الفشل: لا نداءَ للذكاء الاصطناعي ما لم نتأكّد من وجود رصيد.
    return { ok: false, used: 0, limit: budgetUsd, error: "quota_unavailable" };
  }
}

// ═══ KHOTTA Autonomous Management — Phase 0 ═══
// تسجيل تكلفة النداء الحقيقية — قراءةٌ صرفة، لا تمسّ الحصة ولا التقييد.
// المصدر الوحيد للتكلفة هو usage.cost القادم من OpenRouter نفسه؛ لا تقدير
// ولا جدول أسعار محليّ. NULL صراحةً إن غاب الرقم أو كان غير صالح — لا
// نخترع صفراً ولا أي قيمةٍ بديلة.
//
// ⚠️ استقلاليةٌ متعمَّدة: يُستدعى بعد نجاح استجابة الذكاء الاصطناعي
// (المكان الوحيد الذي يُعرَف فيه usage.cost أصلاً)، لا من داخل takeQuota
// أو refundQuota — هاتان تعملان قبل نداء المزوّد ولا تريان استجابته إطلاقاً.
// فشل التسجيل هنا لا يُرجع خطأً ولا يُلقي استثناءً: توليد الذكاء الاصطناعي
// أولى بالنجاح من هذا السجل التحليليّ — نكتفي بـconsole.error لرصد العطل.
// ⚠️ Phase 2: kind تضمّ الآن 'ops' — نداءات ops-analyze/ops-copilot
// التحليلية، لا تخصّ معلّمةً بعينها. get_ai_cost() يفرزها بمعزلٍ عن
// تكلفة المستخدمين بهذه القيمة تحديداً — لا تُستعمَل 'ops' لغير ذلك.
// userId قد يكون null لنداءٍ تُطلقه وكيلٌ مجدولة بلا مستخدمٍ محدَّد.
// deno-lint-ignore no-explicit-any
export async function logAiCost(
  admin: any,
  userId: string | null,
  functionName: string,
  kind: "text" | "img" | "search" | "ops",
  model: string | null | undefined,
  usage: unknown,
  // Phase 1.5 — القسم 8: run_id اختياري يربط سطر التكلفة بتشغيلة agent_runs
  // (ops-analyze/ops-copilot فقط، لهما agent_runs الآن) — undefined/null لا
  // يغيّر أي سلوكٍ قائم، فيبقى استدعاء generate-* وغيرها بلا هذا المعامل صحيحاً.
  runId?: string | null,
): Promise<void> {
  try {
    const u = usage as { cost?: unknown } | null | undefined;
    const cost = u && typeof u.cost === "number" && isFinite(u.cost) ? u.cost : null;
    const { error } = await admin.from("ai_cost_log").insert({
      user_id: userId,
      function_name: functionName,
      kind,
      model: model || null,
      cost_usd: cost,
      run_id: runId ?? null,
    });
    if (error) console.error(`ai_cost_log: تعذّر التسجيل (${functionName}):`, error.message);
  } catch (e) {
    console.error(`ai_cost_log: استثناءٌ أثناء التسجيل (${functionName}):`, String(e));
  }
}

// لا خصمَ مقدَّماً بعد التحوّل إلى الحصّة النقدية (انظر تعليق takeQuota
// أعلاه) — التكلفة تُسجَّل فقط بعد نجاحٍ فعلي عبر logAiCost، فتوليدٌ فاشل
// لا يترك أي أثرٍ في ai_cost_log أصلاً ولا شيء يحتاج استرجاعاً. أُبقيت
// الدالة بلا حذفٍ (بلا تنفيذٍ فعلي) كي لا تنكسر نداءاتها القائمة في دوالّ
// الحافة الأخرى أثناء الانتقال — تُحذف نهائياً بعد التأكد من إزالة كل نداء.
// deno-lint-ignore no-explicit-any
export async function refundQuota(
  _admin: any,
  _userId: string,
  _email: string,
  _kind: "text" | "img" | "search",
): Promise<void> {
  // no-op عمداً
}


// إيقاع الصور (٢٢ ديسمبر — قرار الأستاذ عيسى): تنبيهٌ لا منع.
// الإيقاع الطبيعي = الرصيد المتبقّي ÷ (تكلفة الصورة × الأسابيع المتبقية حتى انتهاء الاشتراك)،
// أي صور أسبوعٍ كامل يُسمح بها في يوم. صاحب الدروس القليلة يحظى بصورٍ أكثر لكل درس،
// ومن وفّر يرتفع إيقاعه، ومن أسرف ينخفض. لا يمنع شيئاً: السقف الكلي وحده يوقف التوليد.
// الإعداد pace_img_cost_usd (افتراضه 0.13 ≈ إنفوجرافيك Pro 2K). يعيد {today, normal} عند التجاوز وإلا null.
// deno-lint-ignore no-explicit-any
export async function imagePaceWarning(admin: any, userId: string, st: Record<string, string>, q: QuotaResult): Promise<{ today: number; normal: number } | null> {
  try {
    if (!q || !q.ok || !(q.limit > 0)) return null;
    const now = new Date(Date.now() + 4 * 3600_000);
    const dayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - 4 * 3600_000).toISOString();
    const { count } = await admin.from("ai_cost_log").select("id", { count: "exact", head: true })
      .eq("user_id", userId).eq("kind", "img").in("function_name", ["generate-infographic", "generate-chat"]).gte("created_at", dayStart);
    const today = (count ?? 0) + 1; // هذه الصورة
    const cost = parseFloat(st["pace_img_cost_usd"] || "") || 0.13;
    const end = q.expiresAt ? new Date(q.expiresAt).getTime() : Date.now() + 18 * 7 * 86400_000;
    const weeks = Math.max(1, (end - Date.now()) / (7 * 86400_000));
    const normal = Math.max(2, Math.floor(Math.max(0, q.limit - q.used) / (cost * weeks)));
    return today > normal ? { today, normal } : null;
  } catch { return null; }
}
