// v2026.07.10 ════════════════════════════════════════════════════════════════
// Edge Function: generate-game-content
// يولّد محتوى لعبة تعليمية (أزواج مطابقة / أسئلة اختيار / قائمة عناصر)
// من درس محدد — ويقرأ صفحات الكتاب الفعلية إن كانت المادة مقطَّعة.
// نموذج نصي اقتصادي؛ المحتوى JSON يُصب داخل قوالب لعب مُختبرة في الواجهة.
//
// النشر: تلقائي عبر GitHub Actions
// الأسرار: OPENROUTER_API_KEY
// ════════════════════════════════════════════════════════════════
import { gmSpellFix } from "./spellfix.ts";
import { withSubject, NO_SOURCE, curriculumName } from "../_shared/subjectProfile.ts";
import { guardVerses, guardItems } from "../_shared/quran.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { takeQuota, refundQuota, logAiCost } from "../_shared/quota.ts";
import { parseAiJson, requireArray } from "../_shared/aiJson.ts";
import { orFetch, ensureVision, orErrCode } from "../_shared/ai.ts";
// deno-lint-ignore no-explicit-any
type Any = any;
import { curFor, ensureExtract } from "../_shared/lessonExtract.ts";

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

// ما تحتاجه اللعبة من المستخلص فقط: الملخّص والمصطلحات والقواعد والأمثلة والتمارين (بلا وصف الأشكال والدليل)
function gameText(ex: Any, max: number): string {
  const e = ex.exam || {}, out: string[] = [`ملخّص الدرس:\n${ex.summary || ""}`];
  const vocab = (e.vocabulary || []).map((v: Any) => `${v.ar || ""}${v.def ? ": " + v.def : ""}`).filter(Boolean);
  if (vocab.length) out.push("المصطلحات:\n" + vocab.join("\n"));
  if ((e.rules || []).length) out.push("القواعد:\n" + e.rules.join("\n"));
  const we = (e.worked_examples || []).map((w: Any) => `${w.problem || ""} ← ${w.answer || ""}`);
  if (we.length) out.push("أمثلة محلولة:\n" + we.join("\n"));
  const exs = (e.exercises || []).map((x: Any) => [x.text, ...(x.parts || [])].filter(Boolean).join(" ") + (x.answer ? ` (الإجابة: ${x.answer})` : ""));
  if (exs.length) out.push("تمارين الكتاب:\n" + exs.join("\n"));
  if ((e.pitfalls || []).length) out.push("أخطاء شائعة:\n" + e.pitfalls.join("\n"));
  return out.join("\n\n").slice(0, max);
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
    const quota = await takeQuota(admin, user.id, user.email || "", "text", st, { feature: "game" });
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
    const lessonNames: string[] = Array.isArray(b.lessonNames) ? b.lessonNames.map(String) : [];
    const structure = ["pairs", "quiz", "items", "groups", "sequence", "blank", "tf", "sort", "words", "spell"].includes(b.structure) ? b.structure : "quiz";
    const count = Math.max(3, Math.min(30, parseInt(b.count) || 6));   // ٣٠ سؤالاً فعلياً (كان السقف ١٥ فيُقصّ الطلب صامتاً)
    const nOut = structure === "sequence" ? Math.max(3, Math.min(6, Math.round(count / 2))) : count;
    // مستوى الأسئلة: كان يُرسَل من الواجهة (cycle1 وindex) ويُتجاهَل هنا صامتاً،
    // فيخرج المحتوى بمستوى واحد مهما اختارت المعلّمة. يُقرأ الآن ويُحقن في المُوجّه.
    const LEVELS: Record<string, string> = {
      "سهل": "مستوى الأسئلة: سهل — تثبيت الأساسيات: مفاهيم مباشرة وصياغة قصيرة، بلا خطوات مركّبة.",
      "متوسط": "مستوى الأسئلة: متوسّط — المستوى المعتاد للصف: فهم وتطبيق بخطوةٍ أو خطوتين.",
      "متقدم": "مستوى الأسئلة: متقدّم — تحدٍّ للمتفوّقين: تحليل وربط واستنتاج وخطوات مركّبة.",
    };
    const levelNote = LEVELS[String(b.level || "").trim()] || LEVELS["متوسط"];
    // لا صور أبداً (قرار ٦ ديسمبر): المرجع «مستخلص الدرس» وحده، والصور تُقرأ مرّة واحدة عند بنائه
    const images: string[] = [];
    let bookContext = String(b.bookContext || "").slice(0, 4000);
    if (!lessonNames.length) return json({ error: "no_lessons" }, 400);
    {
      const exs = await Promise.all(lessonNames.slice(0, 3).map(async (ln: string) => {
        const cur = await curFor(admin, grade, subject, String(b.unit || ""), ln, b.semester ? String(b.semester) : undefined).catch(() => null);
        if (!cur) return "";
        // السرعة (٧ ديسمبر): إن لم يُبنَ المستخلص بعد وأرسلت الواجهة ملخّص الدرس، لا ننتظر بناءه أكثر
        // من ١٢ ثانية — يكمل في الخلفية للمرّة القادمة — ونُرسل للنموذج نسخة مختصرة تكفي اللعبة
        const build = ensureExtract(admin, st, apiKey, cur, { grade, subject, userId: user.id }).catch(() => null);
        (globalThis as Any).EdgeRuntime?.waitUntil?.(build);
        const ex = await Promise.race([build, new Promise<null>((res) => setTimeout(() => res(null), bookContext ? 12_000 : 75_000))]);
        return ex ? `══ ${ln}\n` + gameText(ex, Math.floor(9000 / Math.min(3, lessonNames.length))) : "";
      }));
      const t = exs.filter(Boolean).join("\n\n");
      if (t) bookContext = t;
    }

    // مع صفحات الكتاب: نموذج رؤية مضمون دائماً (ai_model قد يكون نصياً فيُسقط الصور بصمت)
    const model = images.length
      ? ensureVision(st.model_game_vision || st.vision_model || "google/gemini-3.5-flash-lite", "google/gemini-3.5-flash-lite")
      : (st.model_game || st.ai_model || "google/gemini-3.5-flash-lite");

    const gradeNum = parseInt(grade) || 0;
    const age = gradeNum ? gradeNum + 6 : 0;

    // الهيكل المطلوب حسب نوع اللعبة
    const schemas: Record<string, string> = {
      pairs: '{"items":[{"a":"المصطلح أو المفهوم (قصير)","b":"معناه أو مقابله (قصير)"}]}',
      quiz: '{"items":[{"q":"نص السؤال","c":["خيار ١","خيار ٢","خيار ٣","خيار ٤"],"a":0,"e":"لماذا هذه الإجابة صحيحة — سطر قصير"}]}',
      items: '{"items":["سؤال أو عنصر قصير","سؤال آخر"]}',
      groups: '{"groupNames":["اسم المجموعة الأولى","اسم المجموعة الثانية"],"items":[{"t":"عنصر قصير","g":0}]}',
      sequence: '{"items":[{"t":"عنوان الجولة: رتّب …","s":["الخطوة الأولى","الخطوة الثانية","الخطوة الثالثة","الخطوة الرابعة"]}]}',
      blank: '{"items":[{"s":"جملة فيها ___ مكان الكلمة الناقصة","a":"الكلمة الصحيحة","c":["الكلمة الصحيحة","بديل خاطئ","بديل خاطئ"],"e":"لماذا — سطر قصير"}]}',
      tf: '{"items":[{"s":"عبارة قصيرة واضحة","t":true,"e":"لماذا هي صحيحة أو خاطئة — سطر قصير"}]}',
      words: '{"items":[{"w":"كلمة بلا تشكيل","h":"تلميح قصير أو جملة تحتوي الكلمة"}]}',
      spell: '{"items":[{"w":"الكلمة بإملائها الصحيح","c":["الإملاء الصحيح","خطأ إملائي شائع","خطأ إملائي شائع","خطأ إملائي شائع"],"a":0,"s":"جملة قصيرة تحتوي الكلمة","e":"القاعدة الإملائية — سطر قصير"}]}',
      sort: '{"groupNames":["المجموعة ١","المجموعة ٢","المجموعة ٣"],"items":[{"t":"عنصر قصير","g":0}]}',
    };
    const structureNotes: Record<string, string> = {
      words: "بناء الكلمات (مهارة كتابة): كلمات من مفردات الدرس يبنيها الطالب حرفاً حرفاً. كل كلمة (w) من ٣ إلى ٧ حروف، بلا تشكيل ولا مسافات ولا أل التعريف إلا إن كانت مقصودة (مثل اللام الشمسية/القمرية)، مكتوبة إملائياً بدقّة تامة (التاء المربوطة، الهمزات، الألف الممدودة والمقصورة). وفي h تلميحٌ قصير يدلّ على الكلمة (معناها أو جملة تحتويها مكانها ___) دون كتابة الكلمة نفسها. تدرّج من الأقصر إلى الأطول.",
      spell: "الإملاء (اختر الكتابة الصحيحة): كلمات من الدرس (w) بإملاءٍ صحيح، وفي c أربع كتابات للكلمة نفسها: الصحيحة وثلاثة أخطاء إملائية شائعة عند أطفال هذا العمر تحديداً (تاء مربوطة/مفتوحة/هاء، همزة الوصل والقطع وموضع الهمزة، اللام الشمسية تُكتب ولا تُنطق، المدّ: إسقاط أو زيادة حرف مدّ، التنوين يُكتب نوناً، الألف المقصورة والياء، الحروف المتقاربة صوتاً: ث/س، ذ/ز، ض/ظ، ت/ط). الأخطاء كلمات حقيقية الشكل لا عشوائية، وa موضع الصحيحة. شرطٌ لازم: الكتابات الأربع مختلفةٌ كلّها حرفاً واحداً على الأقل، فلا تُكرَّر الصحيحة ولا يكون الفرق في التشكيل وحده، وكل خطأ يغيّر حرفاً أو يزيده أو يحذفه. وفي s جملة قصيرة تحتوي الكلمة الصحيحة.",
      pairs: "أزواج مطابقة: كل زوج مصطلح/مفهوم من الدرس ومعناه. اجعل النصين قصيرين (كلمة إلى ٦ كلمات) ليظهرا على بطاقات لعب صغيرة.",
      quiz: "أسئلة اختيار من متعدد بأربعة خيارات، حقل a هو موضع الإجابة الصحيحة (٠-٣). أسئلة قصيرة مباشرة تناسب مسابقة سريعة موقوتة على شاشة الصف.",
      items: "قائمة أسئلة/مهام قصيرة جداً (سطر واحد) تُكتب على قطاعات عجلة عشوائية أو داخل صناديق مغلقة — يُسأل بها الطالب شفهياً.",
      groups: "تصنيف: اختر تصنيفاً ثنائياً جوهرياً في الدرس (مثل: مذكر/مؤنث، صلب/سائل، أكبر من/أصغر من)، ضع اسمي المجموعتين في groupNames، وكل عنصر قصير مع حقل g يحدد مجموعته الصحيحة (٠ أو ١). وزّع العناصر بالتساوي تقريباً.",
      sequence: "جولات ترتيب: كل عنصرٍ جولةٌ لها عنوانٌ قصير (t) وقائمة s من ٣ إلى ٦ خطوات/أحداث/مراحل/أعداد بترتيبها الصحيح حصراً (خطوات تجربة، مراحل نموّ، أحداث قصة الدرس، أعداد تصاعدية، خطوات حلّ مسألة…). كل خطوة سطرٌ قصير (٢–٨ كلمات) ولا لبس في ترتيبها. في هذه البنية «العدد المطلوب» هو عدد الجولات؛ اجعله بين ٣ و٦ جولات.",
      blank: "أكمل الفراغ: جملة قصيرة من الدرس (s) تُستبدل فيها كلمةٌ مفتاحية واحدة بـ ___ (ثلاث شرطات سفلية)، والكلمة الصحيحة في a، وفي c ثلاثة خيارات أو أربعة تتضمّن a نفسها وبدائل خاطئة معقولة من نفس النوع والصيغة (لا بدائل سخيفة). في اللغة يجوز أن يكون الناقص حرفاً أو حركة في كلمة.",
      tf: "صح أم خطأ: عبارات قصيرة (سطر واحد) من مفاهيم الدرس، t=true للصحيحة وfalse للخاطئة. اجعل نحو نصفها خاطئاً، والخاطئة خطأً مفهومياً حقيقياً يكشف فهم الطالب (لا خطأً إملائياً ولا خدعة لفظية).",
      sort: "تصنيف إلى ٣ مجموعات (أو ٤ إن كان التصنيف الطبيعي في الدرس رباعياً): ضع أسماء المجموعات في groupNames، وكل عنصرٍ قصير مع g رقم مجموعته (من ٠). وزّع العناصر بالتساوي تقريباً، ولا عنصر يصلح لمجموعتين.",
    };

    const system = [
      `أنت معلم خبير في سلطنة عُمان (${curriculumName(subject)}) تعدّ محتوى لعبة صفية تعليمية ممتعة.`,
      age ? `أعمار الطلاب: ${age} سنوات تقريباً (الصف ${grade}) — لغة وأمثلة تناسب هذا العمر تماماً.` : "",
      bookContext
        ? `مستخلص هذا الدرس من كتاب الطالب وكتاب النشاط ودليل المعلم المعتمدة — ابنِ المحتوى منه حصراً (لا من معرفة عامة):\n${bookContext}`
        : images.length
        ? "الصور المرفقة صفحات هذا الدرس من كتاب الطالب المعتمد — ابنِ المحتوى من مفاهيمها وأمثلتها الفعلية حصراً."
        : NO_SOURCE,
      structureNotes[structure],
      ["quiz", "blank", "tf", "spell"].includes(structure)
        ? "حقل e (تغذية راجعة تُعلّم): جملة واحدة قصيرة (٨–١٤ كلمة) بلغة طفلٍ في هذا العمر تشرح لماذا الإجابة الصحيحة صحيحة — القاعدة أو الفكرة أو طريقة الحلّ، لا تكرار الإجابة فقط ولا لوم. في صح/خطأ اشرح الصواب للعبارة الخاطئة. في الإملاء اذكر القاعدة (مثل: التاء المربوطة تُنطق هاءً عند الوقف)."
        : "",
      levelNote,
      `أنشئ ${nOut} عنصراً بالضبط. عربية فصحى سليمة، بلا تكرار، متدرجة السهولة ضمن المستوى المطلوب.`,
      `أعد JSON فقط بهذا الشكل حصراً: ${schemas[structure]}`,
    ].filter(Boolean).join("\n");

    const userMsg = `الصف: ${grade} | المادة: ${subject}\nالدرس: ${lessonNames.join("، ")}`;
    const userContent: unknown[] = [{ type: "text", text: userMsg }];
    for (const u of images) userContent.push({ type: "image_url", image_url: { url: u } });

    const callOr = (withImages: boolean) =>
      orFetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + apiKey,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://khotati.com",
          "X-Title": "Khotta Game Generator",
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: withSubject(system, subject, "game", grade, lessonNames.length === 1 ? lessonNames[0] : "") },
            { role: "user", content: withImages ? userContent : userMsg },
          ],
          response_format: { type: "json_object" },
          temperature: 0.5,
          // الميزانية تنمو بعدد العناصر: ٢٠٠٠ ثابتة كانت تقطع الناتج عند ~١٥ عنصراً فيخرج JSON مبتوراً
          max_tokens: Math.min(14000, 1200 + nOut * 420),
        }),
      }, { st, task: "game" });
    let grounded = !!bookContext || images.length > 0;
    let orResp = await callOr(images.length > 0);
    let or = await orResp.json();
    // النموذج لا يدعم الصور؟ نعيد المحاولة نصياً — مع إعلام الواجهة (grounded=false)
    if (!orResp.ok && images.length && /image input|multimodal|support image/i.test(JSON.stringify(or))) {
      grounded = !!bookContext;
      orResp = await callOr(false);
      or = await orResp.json();
    }
    if (!orResp.ok) {
      const _m = String(or?.error?.message || or?.message || "");
      console.error(`openrouter ${orResp.status} في generate-game-content: ${_m}`);
      return refund({ error: orErrCode(orResp.status, _m), detail: _m.slice(0, 200) }, 502);
    }

    const text = or?.choices?.[0]?.message?.content || "";
    // هذه الدالة كانت تفحص شكلَ الناتج فعلاً (خلافاً لأخواتها)، وما نقصها
    // إلّا أن التحليل الاحتياطيّ كان خارج try فيرمي ٥٠٠ على ردٍّ مشوَّه.
    const _p = parseAiJson<{ items?: unknown[]; groupNames?: string[] }>(text);
    if (!_p.ok) return refund({ error: "bad_output", detail: _p.raw }, 502);
    const _arr = requireArray(_p.value, "items");
    if (!_arr.ok) return refund({ error: "bad_output", detail: _arr.reason }, 502);
    // الآيات: يُحذف كل بندٍ حُرّفت فيه آية أو لا يُعرف نصّها. إن لم يبقَ نصف المطلوب يُستردّ الرصيد
    const _had = _arr.items.length;
    _arr.items = guardItems(_arr.items, "game");
    if (_arr.items.length < _had && _arr.items.length < Math.min(3, Math.ceil(_had / 2))) return refund({ error: "bad_output", detail: "verses" }, 502);
    await logAiCost(admin, user.id, "generate-game-content", "text", model, or?.usage);
    // النموذج يضع الإجابة الصحيحة غالباً في الخيار الأول، فلاحظ الطلاب النمط:
    // نخلط الخيارات هنا ونُحدّث موضع الإجابة (a) بعد الخلط.
    const _shuf = <T,>(a: T[]) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    // «انظر وتذكّر»: النموذج يكرّر الصحيحة كثيراً (١١٠ من ١٤٧ سؤالاً في
    // الألعاب المحفوظة حتى ٢٦ نوفمبر). gmSpellFix يحذف المكرّر ويُكمل بأخطاءٍ
    // إملائيةٍ شائعة، ويخلط الخيارات بنفسه.
    if (structure === "spell") _arr.items = gmSpellFix(_arr.items);
    if (structure === "quiz") {
      for (const it of _arr.items as { c?: unknown[]; a?: number }[]) {
        if (!Array.isArray(it?.c) || it.c.length < 2) continue;
        const ai = Math.min(Math.max(0, Number(it.a) || 0), it.c.length - 1);
        const ord = _shuf(it.c.map((_, i) => i));
        it.c = ord.map((i) => it.c![i]); it.a = ord.indexOf(ai);
      }
    } else if (structure === "blank") {
      for (const it of _arr.items as { c?: unknown[] }[]) if (Array.isArray(it?.c)) _shuf(it.c);
    }
    return json({ items: _arr.items, groupNames: guardVerses(_p.value.groupNames || null, "game"), structure, grounded, model, usage: or?.usage || null });
  } catch (e) {
    // لا استرداد هنا: قد يقع الخطأ قبل تعريف refund أصلاً (وقبل خصم الحصّة)
    console.error("server_error:", String(e));
    return json({ error: "server_error" }, 500);
  }
});
