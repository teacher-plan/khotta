// أدوات مشتركة لنداء الذكاء الاصطناعي عبر OpenRouter.
//
// تحلّ مشكلتين:
//  ١) الازدحام: حدّ الطلبات في الدقيقة مربوط بالحساب لا بالمفتاح، فلو ضغطت
//     عدّة معلّمات زرّ التوليد في اللحظة نفسها رُفض بعضها بـ 429. كان ذلك
//     يظهر للمعلّمة خطأً فورياً؛ صار الطلب ينتظر ويعيد المحاولة بهدوء.
//  ٢) النموذج الواحد لكل المهامّ: تلخيصٌ قصير كان يُنفَّذ بالنموذج نفسه الذي
//     تُبنى به خطّة درسٍ كاملة. صار لكل مهمّة مفتاحها في ai_settings.

import { guardImageBody } from "./imageGuard.ts";

// أخطاء تستحقّ إعادة المحاولة: ازدحام (429) أو عطل مؤقّت عند المزوّد (5xx).
// أما 4xx الأخرى فخطأٌ في الطلب نفسه، وإعادته تكرّر الفشل وتضيّع الوقت.
function worthRetry(status: number) {
  return status === 429 || (status >= 500 && status < 600);
}

// سقفٌ إجمالي محافظ: دوالّ الحافة عندها مهلة تنفيذ، فطول الانتظار يعني
// انقطاعاً بلا نتيجة — وهو أسوأ للمعلّمة من رسالة خطأٍ سريعة.
const MAX_ATTEMPTS = 3;
const MAX_WAIT_MS = 9000;

function waitMs(attempt: number, retryAfter: string | null) {
  // المزوّد أدرى بموعد انفراج الازدحام، فرأيه مقدَّم على حسابنا.
  const ra = parseFloat(retryAfter || "");
  if (isFinite(ra) && ra > 0) return Math.min(ra * 1000, MAX_WAIT_MS);
  // تباعدٌ أُسّي مع تشويشٍ عشوائي: بدونه ترتدّ الطلبات المرفوضة كلها في
  // اللحظة نفسها فتصنع ازدحاماً ثانياً بدل أن تنفرج.
  const base = 1200 * Math.pow(2, attempt - 1);
  return Math.min(base + Math.random() * 400, MAX_WAIT_MS);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const DEADLINE_MS = 125000;
const timeoutResp = () =>
  new Response(JSON.stringify({ error: { message: "timeout: the model took too long" } }),
    { status: 504, headers: { "Content-Type": "application/json" } });

// ═══ مفاتيح متعدّدة ═══
// مفتاحٌ واحد يعني نقطة انهيارٍ واحدة: نفاد رصيده أو تعطّل حسابه يوقف المنصّة
// كلَّها — وهو ما وقع فعلاً. المفاتيح الإضافية اختيارية: يُقرأ ما وُجد منها.
// وتوزيع المهامّ عليها يعزل الأعطال أيضاً: خللٌ في مفتاح الصور لا يُسكت المحادثة.
const KEY_ENV = ["OPENROUTER_API_KEY", "OPENROUTER_API_KEY_2", "OPENROUTER_API_KEY_3", "OPENROUTER_API_KEY_4"];

// الخانات بمواضعها لا مضغوطة: رقم المفتاح مرتبطٌ باسم المتغيّر لا بترتيب
// الموجود. لو أُضيف _3 دون _2 لصار مفتاح الشرائح يعمل بمفتاح الإنفوجرافيك
// بلا أن يظهر شيء — إسنادٌ خاطئ صامت، وهو أسوأ من غياب المفتاح.
export function orKeySlots(): (string | null)[] {
  const seen = new Set<string>();
  return KEY_ENV.map((name) => {
    const v = (Deno.env.get(name) || "").trim();
    if (!v || seen.has(v)) return null;
    seen.add(v);
    return v;
  });
}

export function orKeys(): string[] {
  return orKeySlots().filter((k): k is string => !!k);
}

// عطلٌ يخصّ المفتاح نفسه لا الطلب: انتهاء صلاحية (401)، نفاد رصيد (402)،
// حظر (403)، أو بلوغ حدّ الحساب (429). عندها لا معنى لإعادة المحاولة بالمفتاح
// ذاته — ننتقل إلى التالي فوراً.
function keyFault(status: number) {
  return status === 401 || status === 402 || status === 403 || status === 429;
}

// ═ مجموعات المهامّ ═
// أربع مجموعاتٍ بدل أربع عشرة مهمّة: ضبطُ كلٍّ على حدة بابُ خطأ، والتقسيم
// المنطقي يجمع ما يتعطّل معاً ويفصل ما يجب أن ينجو منفرداً.
//  ١ التحضير: الخطة والمحادثة والألعاب وقراءة الكتاب — قلب عمل المعلّمة اليومي.
//  ٢ الإنفوجرافيك: أغلى بندٍ وأكثره استهلاكاً، فعزله يقي البقية من نفاده.
//  ٣ الشرائح: العرض المصوَّر وصوره.
//  ٤ الإدارة: تقطيع الكتب والاختبارات وكشوف الأسماء — عملٌ ثقيل يجري مرّةً
//    واحدة، ولا يصحّ أن يستهلك رصيد الصفّ اليومي.
const KEY_GROUP: Record<string, number> = {
  plan: 1, plan_vision: 1, chat: 1, chat_vision: 1, game: 1, game_vision: 1, summary: 1,
  infographic: 2,
  slides: 3, slide_image: 3, presentation: 3,
  extract: 4, segment: 4, exam: 4, exam_vision: 4, game_theme: 4, roster: 4,
};

// ترتيب المفاتيح لمهمّةٍ بعينها: ما يختاره المشرف أولاً، ثم مجموعتها، ثم
// الباقي احتياطاً — فالتحوّل التلقائي يبقى قائماً مهما كان التقسيم.
// key_<task> في ai_settings يتقدّم على المجموعة، فيبقى الضبط الدقيق ممكناً.
export function keyOrder(st: Record<string, string>, task?: string): string[] {
  const keys = orKeys();
  if (!task || keys.length < 2) return keys;
  const slots = orKeySlots();
  const explicit = parseInt(st["key_" + task] || "") || 0;
  const group = parseInt(st["keygrp_" + (KEY_GROUP[task] || 0)] || "") || KEY_GROUP[task] || 0;
  // خانةٌ فارغة تعني أن المفتاح لم يُضَف بعد: نسقط إلى الترتيب الطبيعي بدل
  // تعطيل المهمّة، ولا نأخذ مفتاح خانةٍ أخرى ظنّاً أنه المقصود.
  for (const pick of [explicit, group]) {
    const first = pick >= 1 && pick <= slots.length ? slots[pick - 1] : null;
    if (first) return [first, ...keys.filter((k) => k !== first)];
  }
  return keys;
}

function withKey(init: RequestInit, key: string): RequestInit {
  const h = new Headers(init.headers || {});
  h.set("Authorization", "Bearer " + key);
  return { ...init, headers: h };
}

// ══ صفحات الكتب وأدلّة المعلّم: Cloudflare R2 أولاً، وSupabase احتياطاً ══
// نُسخت الصفحات إلى R2 (files.khotati.com) لتُحذف من مخزن Supabase. كل رابط صفحةٍ
// (books/ أو teacher-guides/) في طلبٍ إلى الذكاء الاصطناعي — أيّاً كان مصدره،
// خادماً أو واجهة — يُرسَل برابط R2 إن وُجدت الصفحة هناك، وإلا برابط Supabase
// (كتابٌ رُفع للتوّ ولم يُنسخ بعد). فحصٌ HEAD واحد لكل صفحةٍ مختلفة، بالتوازي.
const R2_LIB = "https://files.khotati.com/library-files/";
const SB_LIB = "https://mkdsnnfkkdwdkywnwnjh.supabase.co/storage/v1/object/public/library-files/";
const LIB_PAGE_RE = /https:\/\/(?:files\.khotati\.com|mkdsnnfkkdwdkywnwnjh\.supabase\.co\/storage\/v1\/object\/public)\/library-files\/((?:books|teacher-guides)\/[^"\s?#\\]+)/g;
async function libPagesPreferR2(body: string): Promise<string> {
  const paths = [...new Set([...body.matchAll(LIB_PAGE_RE)].map((m) => m[1]))];
  if (!paths.length) return body;
  const onR2 = new Set<string>();
  await Promise.all(paths.map(async (p) => {
    try { const r = await fetch(R2_LIB + p, { method: "HEAD" }); if (r.ok) onR2.add(p); } catch { /* احتياطاً: Supabase */ }
  }));
  return body.replace(LIB_PAGE_RE, (_m, p) => (onR2.has(p) ? R2_LIB : SB_LIB) + p);
}


// ══ النماذج المتقاعدة (٥ ديسمبر) ══
// أوقف OpenRouter نموذج gemini-2.5-flash فصار كلُّ طلبٍ «ثقيل» في المساعد (ورقة عمل،
// اختبار، خطة) أو بصورة يفشل بـ 404، وتنجح الأسئلة القصيرة لأنها على نموذجٍ آخر —
// فبدا العطل عشوائياً. وكان النموذج نفسه افتراضيَّ عشرين دالّة. العلاج هنا لا في كل دالّة:
//   ١) كل نموذجٍ معروفٍ تقاعدُه يُستبدل قبل الإرسال ببديله (بالسعر نفسه، ويقرأ الصور).
//   ٢) وأيّ نموذجٍ يتقاعد مستقبلاً يردّ 404 «غير متاح» فيُعاد الطلب مرةً بالبديل الآمن،
//      مع تحذيرٍ في السجلّ — فلا يتوقّف المعلّم أبداً بسبب نموذجٍ أوقفه المزوّد.
export const SAFE_MODEL = "google/gemini-3.5-flash-lite";
// بديل نماذج الرسم: لا يصحّ أن يسقط طلب صورةٍ إلى نموذجٍ نصّي فيعود بلا صورة.
export const SAFE_IMAGE_MODEL = "google/gemini-3.1-flash-image";
const RETIRED: Record<string, string> = {
  "google/gemini-2.5-flash": SAFE_MODEL,
  "google/gemini-2.5-pro": "google/gemini-3.5-flash",
  "deepseek/deepseek-reasoner": "deepseek/deepseek-r1-0528",
  // نماذج الرسم المعاينة سُحبت من الراوتر؛ البديل الرسمي للنموذج نفسه (٢ يناير ٢٠٢٧)
  "google/gemini-3.1-flash-image-preview": "google/gemini-3.1-flash-image",
  "google/gemini-3-pro-image-preview": "google/gemini-3-pro-image",
};
const MODEL_GONE = /no longer available|no endpoints found|not a valid model|model .*(not found|does not exist)|is not available/i;

function swapModel(body: string, forceSafe = false): { body: string; from?: string; to?: string } {
  try {
    const o = JSON.parse(body);
    if (!o || typeof o.model !== "string") return { body };
    const from = o.model;
    const isImage = Array.isArray(o.modalities) && o.modalities.includes("image");
    const safe = isImage ? SAFE_IMAGE_MODEL : SAFE_MODEL;
    const next = forceSafe ? safe : RETIRED[from];
    if (!next || next === from) return { body };
    o.model = next;
    return { body: JSON.stringify(o), from, to: next };
  } catch { return { body }; }
}

// حارسٌ استباقي (٥ ديسمبر): يقارن كل نموذجٍ مضبوط في ai_settings بقائمة OpenRouter الحيّة،
// ويُرجع ما اختفى منها — ليُنبَّه المشرف قبل أن يصطدم به معلّم. ما في RETIRED مستثنى
// (يُستبدل تلقائياً). عطل جلب القائمة نفسه لا يُعدّ إنذاراً (يُرجَع null).
export async function missingModels(st: Record<string, string>): Promise<{ key: string; model: string }[] | null> {
  try {
    const r = await fetch("https://openrouter.ai/api/v1/models", { signal: AbortSignal.timeout(15000) });
    if (!r.ok) return null;
    const ids = new Set(((await r.json())?.data || []).map((m: { id: string }) => m.id));
    if (ids.size < 50) return null;
    return Object.entries(st)
      .filter(([k, v]) => /^(model_|ai_model$|chat_model$|vision_model$|slide_model$|info_model$|seg_model$)/.test(k)
        && /^[a-z0-9~-]+\/[A-Za-z0-9._:-]+$/.test(String(v || "")) && !RETIRED[v] && !ids.has(v))
      .map(([key, model]) => ({ key, model }));
  } catch { return null; }
}

export interface OrOpts { st?: Record<string, string>; task?: string }

// بديلٌ مباشر عن fetch لنداءات OpenRouter — نفس التوقيع ونفس المخرَج،
// فلا يحتاج ما بعده أيّ تغيير. يتنقّل بين المفاتيح عند عطلٍ يخصّها.
export async function orFetch(url: string, init: RequestInit, opts?: OrOpts): Promise<Response> {
  // حارس الصور: يُلحَق بكل طلب صورة مهما كانت الدالة
  if (typeof init.body === "string") init = { ...init, body: guardImageBody(url, init.body) };
  if (typeof init.body === "string" && init.body.includes("/library-files/")) {
    try { init = { ...init, body: await libPagesPreferR2(init.body) }; } catch { /* يبقى الطلب كما هو */ }
  }
  if (typeof init.body === "string" && init.body.includes('"model"')) {
    const sw = swapModel(init.body);
    if (sw.from) { console.warn(`model retired: ${sw.from} → ${sw.to}`); init = { ...init, body: sw.body }; }
  }
  let swapped = false;
  const keys = keyOrder(opts?.st || {}, opts?.task);
  // بلا مفاتيح في البيئة نمضي بما في الترويسة كما هي (توافقاً مع القديم)
  const pool: (string | null)[] = keys.length ? keys : [null];
  let last: Response | null = null;
  let lastErr: unknown = null;
  const started = Date.now();

  for (let ki = 0; ki < pool.length; ki++) {
    const key = pool[ki];
    const req: RequestInit = { ...(key ? withKey(init, key) : init) };
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      let r: Response;
      // ٢٧ نوفمبر: سقفٌ زمنيّ للنداء كله. المنصّة تقتل الدالة عند ١٥٠ ثانية
      // (546) قبل أن يُستردّ رصيد المعلّم أو تُكتب له رسالةٌ مفهومة؛ فنقطع
      // نحن قبلها ونُرجع ٥٠٤ يعالجه المستدعي كأيّ عطلٍ من المزوّد.
      const left = DEADLINE_MS - (Date.now() - started);
      if (left < 5000) return last || timeoutResp();
      try {
        const tsig = AbortSignal.timeout(left);
        r = await fetch(url, { ...req, signal: req.signal ? AbortSignal.any([req.signal, tsig]) : tsig });
      } catch (e) {
        if ((e as Error)?.name === "TimeoutError" || (e as Error)?.name === "AbortError") {
          console.warn(`openrouter: انتهت المهلة بعد ${Date.now() - started}ms`);
          return timeoutResp();
        }
        lastErr = e;
        // انقطاع شبكة بين الحافة والمزوّد — يستحقّ محاولةً أخرى.
        if (attempt === MAX_ATTEMPTS) break;
        await sleep(waitMs(attempt, null));
        continue;
      }
      if (r.ok) return r;
      if (!swapped && (r.status === 404 || r.status === 400) && typeof init.body === "string") {
        const txt = await r.clone().text().catch(() => "");
        if (MODEL_GONE.test(txt)) {
          const sw = swapModel(init.body, true);
          if (sw.from) {
            console.warn(`model unavailable: ${sw.from} → ${sw.to} (${txt.slice(0, 120)})`);
            swapped = true;
            init = { ...init, body: sw.body };
            const again = key ? withKey(init, key) : init;
            Object.assign(req, again);
            attempt--;
            continue;
          }
        }
      }
      if (keyFault(r.status) && ki < pool.length - 1) {
        console.warn(`openrouter ${r.status} على المفتاح ${ki + 1} — الانتقال إلى ${ki + 2}`);
        try { await r.text(); } catch { /* تجاهُل */ }
        last = r;
        break;                              // مفتاحٌ آخر، بلا انتظار
      }
      // ٥ ديسمبر: عطلُ المزوّد المستمرّ (5xx) بعد استنفاد المحاولات لا يُرَدّ للمعلّم مباشرة:
      // محاولةٌ أخيرة واحدة بالنموذج البديل إن بقي وقت. 429 و504 ازدحامٌ/مهلة لا يحلّهما تبديل.
      if (attempt === MAX_ATTEMPTS && !swapped && r.status >= 500 && r.status !== 504
          && typeof init.body === "string" && DEADLINE_MS - (Date.now() - started) > 30000) {
        const sw = swapModel(init.body, true);
        if (sw.from) {
          console.warn(`openrouter ${r.status} مستمرّ على ${sw.from} — محاولة أخيرة بـ ${sw.to}`);
          try { await r.text(); } catch { /* تجاهُل */ }
          swapped = true;
          init = { ...init, body: sw.body };
          Object.assign(req, key ? withKey(init, key) : init);
          attempt--;
          continue;
        }
      }
      if (!worthRetry(r.status) || attempt === MAX_ATTEMPTS) return r;
      const d = waitMs(attempt, r.headers.get("retry-after"));
      // لا نبدأ انتظاراً يتجاوز ميزانية الوقت المتبقّية بلا طائل.
      if (Date.now() - started + d > MAX_WAIT_MS * 2) return r;
      console.warn(`openrouter ${r.status} — إعادة المحاولة ${attempt}/${MAX_ATTEMPTS} بعد ${d}ms`);
      try { await r.text(); } catch { /* تجاهُل */ }
      last = r;
      await sleep(d);
    }
  }
  if (last) return last;
  throw lastErr || new Error("openrouter unreachable");
}

// تصنيف عطل المزوّد. كان كلُّ عطلٍ يُردّ «provider_error» فتقرأه المعلّمة
// «تعذّر التوليد، حاولي مرّة أخرى» — وهي جملةٌ تدعوها إلى التكرار. لكنّ
// نفاد الرصيد لا يُصلحه تكرار، والازدحام يُصلحه انتظارٌ لا إلحاح. وكلّ
// محاولةٍ فاشلة تقتطع من حصتها. فالتصنيف هنا ليس تجميلاً: هو الفرق بين
// معلّمةٍ تراسل الإدارة وأخرى تظنّ العطل في جهازها فتترك المنصة.
export function orErrCode(status: number, msg: string): string {
  if (status === 402 || /credit|quota|insufficient|balance|payment/i.test(msg)) return "no_credit";
  if (status === 429 || status === 504 || /^timeout/i.test(msg)) return "busy";
  return "provider_error";
}

// اختيار النموذج حسب المهمّة.
// الترتيب: مفتاح المهمّة → الإعداد العام (ai_model) → الافتراضي.
// أُبقي ai_model قبل الافتراضي عمداً: المشرفة ضبطته صراحةً، فتجاهله يغيّر
// جودة المخرجات في منصّةٍ حيّة بلا إذنها. الاقتصاد يبدأ حين تضبط مفاتيح المهامّ.
export function pickModel(
  st: Record<string, string>,
  task: string,
  fallback: string,
): string {
  return st["model_" + task] || st.ai_model || fallback;
}

// عائلاتٌ نصّية معروفة لا تقرأ الصور. الضبط اليدويّ لأحدها في مهمّةٍ تقرأ
// صفحات الكتاب لا يُنتج خطأً: المزوّد يقبل الطلب ويُسقط الصور بصمت، فيؤلّف
// النموذج درساً من معرفته العامة ويظنّه أحدٌ مأخوذاً من الكتاب المعتمد.
// الخطأ الصامت أسوأ من الصاخب، فنمنعه هنا بدل انتظار من يلحظه.
const TEXT_ONLY_MODELS =
  /deepseek-(chat|v3|v4|r1)|tencent\/hy3|qwen3-30b|inclusionai\/|meituan\/|poolside\//i;

// حارسُ الرؤية: يُعيد النموذج المضبوط إن كان يقرأ الصور، وإلا عاد إلى
// الاحتياطيّ. يُلَفّ به كل سلسلة اختيارٍ في مهمّةٍ ترفق صوراً.
export function ensureVision(model: string, fallback: string): string {
  if (model && TEXT_ONLY_MODELS.test(model)) {
    console.warn("vision guard: " + model + " نصّيٌّ لا يقرأ الصور — رُدّ إلى " + fallback);
    return fallback;
  }
  return model || fallback;
}

// مثلها للمهامّ التي تقرأ صور صفحات الكتاب — لا يجوز أن تسقط إلى نموذجٍ نصّي،
// لأنه يُسقط الصور بصمت فيخرج الدرس من معرفةٍ عامة لا من الكتاب المعتمد.
export function pickVisionModel(
  st: Record<string, string>,
  task: string,
  fallback: string,
): string {
  return ensureVision(st["model_" + task] || st.vision_model || fallback, fallback);
}
