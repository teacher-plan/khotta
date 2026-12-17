// «خُطّة الطالب» (talib.khotati.com) — ١٣ ديسمبر، فكرة الأستاذ عيسى.
// منصّة الطلاب منفصلة عن منصّة المعلّمين: بلا تسجيل دخول، وتقرأ «مستودع الملفات» نفسه
// (curriculum + book_sources + صفحات الكتب في R2 + مستخلصات الدروس).
//
//   catalog  {grade?}            الصفوف ← المواد ← الفصول ← الوحدات ← الدروس (ما له صفحات كتاب فقط)
//   explain  {id}                شرح الدرس كاملاً على السبورة: يُنشأ مرة واحدة من صفحات الكتاب
//                                ومستخلصه، ثم يُحفظ فيأخذه كل طالب بعده بلا تكلفة
//   ask      {q, img?, id?}      أي سؤال يكتبه الطالب أو يصوّره، يُجاب بخطوات على السبورة
//   tts      {id, i} | {text}    صوت الخطوة من ElevenLabs (١٥ ديسمبر، قرار الأستاذ عيسى: صوت «أحمد»):
//                                للدرس يُولَّد مرة واحدة لكل خطوة ويُحفظ في R2 فيسمعه كل طالب بعده بلا تكلفة،
//                                وللسؤال الحرّ يُحفظ بتجزئة نصّه. سقفٌ يومي مستقلّ (talib_tts_daily_cap).
//
// التكلفة (قرار الأستاذ عيسى ١٣ ديسمبر، مرحلة التجربة): الأسئلة بلا حدٍّ للجهاز، مع سقفٍ يومي
// للمنصّة كلها (ai_settings.talib_daily_cap، الافتراضي ٣٠٠ طلب) حمايةً للرصيد من أي إساءة.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
// مكتفية بنفسها (بلا _shared) لتُنشر وحدها دون المساس ببقية الدوال؛ ما يلزمها من المشترك منسوخٌ مختصراً هنا.
const R2_PUBLIC = (Deno.env.get("R2_PUBLIC_BASE") || "https://files.khotati.com").replace(/\/$/, "");
const r2PublicUrl = (k: string) => `${R2_PUBLIC}/${k.split("/").map(encodeURIComponent).join("/")}`;
const bookKey = (curId: number | string) => `book-extracts/${curId}.json`;
const TEXT_ONLY = /deepseek-(chat|v3|v4|r1)|tencent\/hy3|qwen3-30b|inclusionai\/|meituan\/|poolside\//i;
const ensureVision = (m: string, fb: string) => (m && !TEXT_ONLY.test(m) ? m : fb);
const orErrCode = (status: number, msg: string) =>
  status === 402 || /credit|quota|insufficient|balance|payment/i.test(msg) ? "no_credit" : status === 429 || status === 504 ? "busy" : "provider_error";
// deno-lint-ignore no-explicit-any
function parseAiJson<T = any>(text: string): { ok: true; value: T } | { ok: false } {
  let t = String(text || "").trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "");
  const a = t.indexOf("{"), b = t.lastIndexOf("}");
  if (a >= 0 && b > a) t = t.slice(a, b + 1);
  try { return { ok: true, value: JSON.parse(t) }; } catch { return { ok: false }; }
}
// deno-lint-ignore no-explicit-any
async function logAiCost(admin: any, _u: null, fn: string, kind: string, model: string, usage: any) {
  const cost = typeof usage?.cost === "number" ? usage.cost : null;
  const { error } = await admin.from("ai_cost_log").insert({ user_id: null, function_name: fn, kind, model, cost_usd: cost });
  if (error) console.error("ai_cost_log", error.message);
}
// deno-lint-ignore no-explicit-any
async function readCache(admin: any, key: string) {
  try {
    const r = await admin.storage.from("library-files").download(key);
    if (r.error || !r.data) return null;
    const j = JSON.parse(await r.data.text());
    return j && typeof j === "object" ? j : null;
  } catch { return null; }
}
// صور صفحات الدرس من كتاب الطالب (الورقة = الصفحة + الإزاحة − ١)، كما في lessonExtract.ts
// deno-lint-ignore no-explicit-any
async function lessonBookImages(admin: any, cur: any, max = 10): Promise<string[]> {
  const bookNo = cur.book_no || 1;
  const { data: rows } = await admin.from("curriculum").select("id,sort,page,book_no").eq("grade", Number(cur.grade))
    .eq("subject", cur.subject).eq("semester", cur.semester).order("sort");
  // deno-lint-ignore no-explicit-any
  const sorted = (rows || []).filter((r: any) => (r.book_no || 1) === bookNo);
  // deno-lint-ignore no-explicit-any
  const i = sorted.findIndex((r: any) => r.id === cur.id);
  const start = parseInt(cur.page) || 0;
  if (!start || i < 0) return [];
  const { data: bs } = await admin.from("book_sources").select("base_path,page_count,offset_pages").eq("grade", String(cur.grade))
    .eq("subject", cur.subject).eq("semester", cur.semester).eq("book_no", bookNo).maybeSingle();
  if (!bs?.base_path) return [];
  let end = start;
  for (let j = i + 1; j < sorted.length; j++) { const np = parseInt(sorted[j].page); if (np && np > start) { end = np - 1; break; } }
  if (end === start && i === sorted.length - 1) end = Math.min(start + 5, bs.page_count || start);
  const off = bs.offset_pages || 1, out: string[] = [];
  for (let p = start; p <= end && out.length < max; p++) {
    const sh = p + off - 1; if (sh < 1 || sh > (bs.page_count || 9999)) continue;
    out.push(r2PublicUrl(`library-files/${bs.base_path}/p${sh}.jpg`));
  }
  return out;
}
// deno-lint-ignore no-explicit-any
type Any = any;
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const FN = "talib";
const DEFAULT_MODEL = "google/gemini-3.8-flash";
const SCRIPT_V = 1;
const cacheKey = (id: number | string) => `talib/explain/v${SCRIPT_V}/${id}.json`;
const AR = (n: number | string) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d]);

// ── صيغة السبورة (هي نفسها في talib/index.html) ──
// ── الصوت (ElevenLabs) ──
const TTS_VOICE_DEFAULT = "etJo0VNXVmjmd5XDR7lJ";   // Ahmed - intellectual, Calm & Educational (سعودي/خليجي)
const TTS_MODEL_DEFAULT = "eleven_multilingual_v2";
const TTS_FN = "talib_tts";
const SITE = "https://talib.khotati.com";
async function sha(t: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}
async function r2Exists(key: string) {
  try { const r = await fetch(r2PublicUrl(key), { method: "HEAD" }); return r.ok; } catch { return false; }
}
async function r2Put(key: string, body: Uint8Array, type: string) {
  const svc = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const m = await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/r2-files?mirror=1`, {
    method: "POST", headers: { Authorization: `Bearer ${svc}`, apikey: svc, "Content-Type": "application/json" },
    body: JSON.stringify({ items: [{ key, size: body.byteLength, type }] }),
  }).then((r) => r.json()).catch(() => null);
  const it = m?.items?.[0];
  if (it?.skip === "exists") return true;
  if (!it?.putUrl) return false;
  const r = await fetch(it.putUrl, { method: "PUT", body: new Blob([body as BlobPart], { type }), headers: { "Content-Type": type } });
  return r.ok;
}
// نصّ الخطوة من مصدرٍ موثوق (لا من المتصفّح): الشرح اليدوي في الموقع أولاً ثم الشرح المحفوظ
// deno-lint-ignore no-explicit-any
async function stepText(admin: any, id: number, i: number): Promise<string> {
  let L: Any = null;
  try { const r = await fetch(`${SITE}/lessons/${id}.json`); if (r.ok) L = await r.json(); } catch { /* */ }
  if (!L?.steps?.length) L = await readCache(admin, cacheKey(id));
  return String(L?.steps?.[i]?.say || "").trim();
}
async function overTtsCap(admin: Any, st: Record<string, string>) {
  const cap = parseInt(st.talib_tts_daily_cap || "1500") || 1500;
  const since = new Date(); since.setUTCHours(0, 0, 0, 0);
  const { count } = await admin.from("ai_cost_log").select("id", { count: "exact", head: true })
    .eq("function_name", TTS_FN).gte("created_at", since.toISOString());
  return (count || 0) >= cap;
}

const OPS_SPEC = `صيغة المخرَج: JSON فقط بهذا الشكل:
{"title":"عنوان قصير","steps":[{"say":"ما يقوله المعلّم بصوته في هذه الخطوة","ops":[...],"pause":"سؤال للطالب (اختياري)"}]}
كل خطوة: جملة أو جملتان في "say" (عربية فصحى سهلة لطالب، تُقرأ بصوت عالٍ فلا رموز فيها: اكتب «ثلاثة أرباع» لا 3/4)،
و"ops" ما يُكتب على السبورة في الخطوة نفسها (عنصر إلى ثلاثة). الأنواع المسموحة فقط:
{"t":"title","text":"…"}  عنوان
{"t":"text","text":"…","muted":true?}  سطر شرح قصير
{"t":"q","text":"…"}  سؤال أو مسألة
{"t":"math","text":"…"}  سطر حساب (يُكتب من اليمين لليسار كالكتاب)
{"t":"box","text":"…"}  نتيجة أو قاعدة مهمة في إطار
{"t":"note","text":"…"}  ملاحظة/تذكير
{"t":"warn","text":"…"}  خطأ شائع ينبّه عليه
{"t":"sep"}  فاصل
{"t":"bar","den":4,"num":3,"label":"[3/4]","color":"blue"?}  شريط كسور مقسوم den أجزاء مظلّل منها num (den ≤ 12)
{"t":"line","den":8,"marks":[{"at":6,"label":"[3/4]"}]}  خط أعداد من ٠ إلى ١ مقسوم den أجزاء، والعلامات عند at/den
في النصوص: [a/b] يُرسم كسراً، و{6} رقماً دورياً بنقطة فوقه. اكتب الأرقام بالأرقام الغربية 0-9 (تُحوَّل تلقائياً).
"pause" اختياري: سؤال قصير يحاوله الطالب قبل أن يكمل الشرح (لا تُكثر منه: مرّة إلى ثلاث في الدرس).
لا Markdown ولا LaTeX ولا HTML.`;

const OPS_T = new Set(["title", "text", "q", "math", "box", "note", "warn", "sep", "bar", "line"]);
const s = (v: unknown, n = 400) => String(v ?? "").replace(/<[^>]*>/g, "").slice(0, n);
function cleanScript(raw: Any, maxSteps = 40): Any | null {
  const steps: Any[] = [];
  for (const st of Array.isArray(raw?.steps) ? raw.steps : []) {
    const say = s(st?.say, 600).trim();
    const ops: Any[] = [];
    for (const o of Array.isArray(st?.ops) ? st.ops : []) {
      const t = String(o?.t || "");
      if (!OPS_T.has(t)) continue;
      if (t === "sep") { ops.push({ t }); continue; }
      if (t === "bar") {
        const den = Math.max(1, Math.min(12, parseInt(o.den) || 0)), num = Math.max(0, Math.min(den, parseInt(o.num) || 0));
        if (den) ops.push({ t, den, num, label: s(o.label, 40), ...(o.color === "blue" ? { color: "blue" } : {}) });
        continue;
      }
      if (t === "line") {
        const den = Math.max(1, Math.min(20, parseInt(o.den) || 0));
        const marks = (Array.isArray(o.marks) ? o.marks : []).slice(0, 4).map((m: Any) => ({
          at: Math.max(0, Math.min(den, parseInt(m?.at) || 0)), label: s(m?.label, 40), ...(m?.color === "blue" ? { color: "blue" } : {}),
        }));
        ops.push({ t, den, marks });
        continue;
      }
      const text = s(o.text).trim();
      if (text) ops.push({ t, text, ...(t === "text" && o.muted ? { muted: true } : {}) });
    }
    if (!say && !ops.length) continue;
    const pause = s(st?.pause, 200).trim();
    steps.push({ say: say || "", ops: ops.slice(0, 4), ...(pause ? { pause } : {}) });
    if (steps.length >= maxSteps) break;
  }
  return steps.length ? { title: s(raw?.title, 120), steps } : null;
}

async function settings(admin: Any) {
  const { data } = await admin.from("ai_settings").select("key,value").or("key.like.talib%,key.like.model_talib%");
  const st: Record<string, string> = {};
  (data || []).forEach((x: Any) => { st[x.key] = x.value; });
  return st;
}

// سقفٌ يومي للمنصّة كلها (لا للجهاز): عدد نداءات النموذج المسجّلة اليوم
async function overCap(admin: Any, st: Record<string, string>) {
  const cap = parseInt(st.talib_daily_cap || "300") || 300;
  const since = new Date(); since.setUTCHours(0, 0, 0, 0);
  const { count } = await admin.from("ai_cost_log").select("id", { count: "exact", head: true })
    .eq("function_name", FN).gte("created_at", since.toISOString());
  return (count || 0) >= cap;
}

async function callModel(st: Record<string, string>, system: string, content: Any[], maxTokens: number) {
  const model = ensureVision(st.model_talib || DEFAULT_MODEL, DEFAULT_MODEL);
  let r: Response;
  try { r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    signal: AbortSignal.timeout(140000),
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${Deno.env.get("OPENROUTER_API_KEY") || ""}`,
      "HTTP-Referer": "https://talib.khotati.com", "X-Title": "Khotta Talib" },
    body: JSON.stringify({
      model, max_tokens: maxTokens, temperature: 0.3, usage: { include: true },
      response_format: { type: "json_object" },
      messages: [{ role: "system", content: system }, { role: "user", content }],
    }),
  }); } catch (e) { console.error("talib model", String(e)); return { error: "busy", status: 504, model }; }
  const txt = await r.text();
  if (!r.ok) return { error: orErrCode(r.status, txt), status: r.status, model };
  let j: Any = null; try { j = JSON.parse(txt); } catch { /* */ }
  const out = j?.choices?.[0]?.message?.content || "";
  return { out: String(out), usage: j?.usage, model };
}

const SYSTEM = `أنت معلّم عُماني خبير يشرح لطالبٍ في منصّة «خُطّة الطالب» على سبورة، خطوةً خطوة، كأنك تكتب بالقلم وتتكلّم.
الشرح مأخوذ من الكتاب المدرسي الرسمي (منهج سلطنة عُمان) بأمثلته وأعداده ومصطلحاته، لا من معرفتك العامة.
تدرّج: من الفكرة إلى المثال المحلول بخطواته، ثم تنبيه على الخطأ الشائع، ثم تمرين يحاوله الطالب، ثم خلاصة.
كل خطوة صغيرة: فكرة واحدة. الحسابات صحيحة تماماً — راجع كل ناتج قبل كتابته.
${OPS_SPEC}`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  let b: Any = {};
  try { b = await req.json(); } catch { return json({ error: "bad_json" }, 400); }
  const action = String(b.action || "");

  try {
    // ── الفهرس ──
    if (action === "catalog") {
      const { data: srcs } = await admin.from("book_sources").select("grade,subject,semester").eq("book_no", 1);
      const has = new Set((srcs || []).map((x: Any) => `${x.grade}|${x.subject}|${x.semester}`));
      const grade = parseInt(b.grade);
      if (!grade) {
        const grades: Record<number, number> = {};
        (srcs || []).forEach((x: Any) => { const g = parseInt(x.grade); if (g) grades[g] = (grades[g] || 0) + 1; });
        return json({ grades });
      }
      const { data: rows } = await admin.from("curriculum").select("id,semester,subject,unit,lesson,sort,page,book_no")
        .eq("grade", grade).order("sort").limit(2000);
      const subjects: Record<string, Any> = {};
      for (const r of rows || []) {
        if ((r.book_no || 1) !== 1 || !parseInt(r.page) || !has.has(`${grade}|${r.subject}|${r.semester}`)) continue;
        const sj = subjects[r.subject] ||= {};
        const sem = sj[r.semester] ||= [];
        let u = sem.find((x: Any) => x.unit === r.unit);
        if (!u) sem.push(u = { unit: r.unit, lessons: [] });
        u.lessons.push({ id: r.id, lesson: r.lesson });
      }
      return json({ grade, subjects });
    }

    // ── شرح الدرس ──
    if (action === "explain") {
      const id = parseInt(b.id);
      if (!id) return json({ error: "bad_id" }, 400);
      const cached = await readCache(admin, cacheKey(id));
      if (cached?.steps?.length) return json({ ...cached, cached: true });
      const { data: cur } = await admin.from("curriculum").select("id,grade,semester,subject,unit,lesson,sort,page,book_no").eq("id", id).maybeSingle();
      if (!cur) return json({ error: "not_found", message: "الدرس غير موجود." }, 404);
      const st = await settings(admin);
      if (await overCap(admin, st)) return json({ error: "cap", message: "اكتمل عدد الشروح الجديدة لهذا اليوم. جرّب غداً." }, 429);
      const imgs = await lessonBookImages(admin, cur, 10);
      if (!imgs.length) return json({ error: "no_pages", message: "صفحات هذا الدرس غير متوفّرة بعد." }, 404);
      const ex = await readCache(admin, bookKey(id));
      const exText = ex?.summary ? `\n\nمستخلص الدرس (مقروء من الكتاب ودليل المعلّم، اعتمد عليه مع الصفحات):\n${String(ex.summary).slice(0, 6000)}` +
        (ex.exam ? `\n\nتفاصيل المحتوى:\n${JSON.stringify(ex.exam).slice(0, 9000)}` : "") : "";
      const content: Any[] = [
        { type: "text", text: `اشرح هذا الدرس كاملاً لطالب الصف ${AR(cur.grade)} في مادة ${cur.subject} (${cur.semester}).\nالوحدة: ${cur.unit}\nالدرس: ${cur.lesson}\nصفحات الدرس من كتاب الطالب مرفقة بالترتيب.${exText}\n\nاكتب ١٨ إلى ٣٠ خطوة تغطّي كل أفكار الدرس وأمثلته المحلولة، وأنهِ بخلاصة في إطار.` },
        ...imgs.map((url) => ({ type: "image_url", image_url: { url } })),
      ];
      const r = await callModel(st, SYSTEM, content, 9000);
      if (r.error) return json({ error: r.error, message: "تعذّر إعداد الشرح الآن. حاول بعد قليل." }, 502);
      await logAiCost(admin, null, FN, "text", r.model, r.usage);
      const p = parseAiJson<Any>(r.out || "");
      const script = p.ok ? cleanScript(p.value) : null;
      if (!script) return json({ error: "bad_output", message: "تعذّر إعداد الشرح. حاول مرة أخرى." }, 502);
      const out = {
        id: String(id), grade: cur.grade, subject: cur.subject, semester: cur.semester, unit: cur.unit, lesson: cur.lesson,
        source: `كتاب الطالب (${imgs.length === 1 ? "صفحة واحدة" : imgs.length === 2 ? "صفحتان" : AR(imgs.length) + " صفحات"})` + (ex?.summary ? " ومستخلص الدرس" : ""),
        steps: script.steps, model: r.model, at: new Date().toISOString(), v: SCRIPT_V,
      };
      await admin.storage.from("library-files").upload(cacheKey(id), new Blob([JSON.stringify(out)], { type: "application/json" }),
        { upsert: true, contentType: "application/json" });
      return json({ ...out, cached: false });
    }

    // ── سؤال حرّ (نص أو صورة) ──
    if (action === "ask") {
      const q = s(b.q, 1500).trim();
      const img = typeof b.img === "string" && /^data:image\/(jpeg|png|webp);base64,/.test(b.img) && b.img.length < 2_800_000 ? b.img : "";
      if (!q && !img) return json({ error: "empty", message: "اكتب سؤالك أو صوّره." }, 400);
      const st = await settings(admin);
      if (await overCap(admin, st)) return json({ error: "cap", message: "اكتمل عدد الأسئلة لهذا اليوم. جرّب غداً." }, 429);
      let ctx = "";
      const id = parseInt(b.id);
      if (id) {
        const { data: cur } = await admin.from("curriculum").select("id,grade,subject,unit,lesson").eq("id", id).maybeSingle();
        if (cur) {
          ctx = `\nالسؤال في سياق درس «${cur.lesson}» (${cur.unit}) للصف ${AR(cur.grade)} في ${cur.subject}.`;
          const ex = await readCache(admin, bookKey(id));
          if (ex?.summary) ctx += `\nمستخلص الدرس من الكتاب:\n${String(ex.summary).slice(0, 5000)}`;
        }
      } else if (parseInt(b.grade)) ctx = `\nالطالب في الصف ${AR(parseInt(b.grade))}.`;
      const sys = SYSTEM + `\nهنا الطالب يسأل سؤالاً بنفسه (قد يكون مكتوباً أو صورة من كتابه أو دفتره). أجبه بخطوات على السبورة (٤ إلى ١٤ خطوة):
اقرأ السؤال أولاً في خطوة "q"، ثم الحل خطوةً خطوة مع سبب كل خطوة، ثم الناتج في "box". إن كان في الصورة أكثر من سؤال فحلّ أوّلها وأشر إلى الباقي.
إن لم يكن سؤالاً دراسياً، أو كان غير لائق، فاكتب خطوة واحدة تعتذر فيها بلطف وتدعوه إلى سؤال عن دروسه. ولا تطلب أي بيانات شخصية.`;
      const content: Any[] = [{ type: "text", text: (q ? `سؤال الطالب: ${q}` : "سؤال الطالب في الصورة المرفقة.") + ctx }];
      if (img) content.push({ type: "image_url", image_url: { url: img } });
      const r = await callModel(st, sys, content, 5000);
      if (r.error) return json({ error: r.error, message: "تعذّرت الإجابة الآن. حاول بعد قليل." }, 502);
      await logAiCost(admin, null, FN, "text", r.model, r.usage);
      const p = parseAiJson<Any>(r.out || "");
      const script = p.ok ? cleanScript(p.value, 20) : null;
      if (!script) return json({ error: "bad_output", message: "تعذّرت الإجابة. أعد صياغة سؤالك." }, 502);
      return json({ title: script.title || "سؤالك", steps: script.steps, model: r.model, cost: (r.usage as Any)?.cost ?? null });
    }

    // ── صوت الخطوة ──
    if (action === "tts") {
      const st = await settings(admin);
      const voice = st.talib_tts_voice || TTS_VOICE_DEFAULT;
      const id = parseInt(b.id), i = parseInt(b.i);
      let text = "", key = "";
      if (id && i >= 0) {
        text = await stepText(admin, id, i);
        if (!text) return json({ error: "no_text" }, 404);
        // المفتاح يتضمّن تجزئة النصّ: إن عُدّل الشرح وُلِّد صوتُه الجديد
        key = `library-files/talib/voice/v1/${voice}/${id}/${i}-${(await sha(text)).slice(0, 8)}.mp3`;
      } else {
        text = s(b.text, 600).trim();
        if (!text) return json({ error: "no_text" }, 400);
        key = `library-files/talib/voice/v1/${voice}/q/${await sha(text)}.mp3`;
      }
      if (await r2Exists(key)) return json({ url: r2PublicUrl(key), cached: true });
      const xi = Deno.env.get("ELEVENLABS_API_KEY") || "";
      if (!xi) return json({ error: "no_tts" }, 503);
      if (await overTtsCap(admin, st)) return json({ error: "cap" }, 429);
      let r: Response;
      try {
        r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_64`, {
          method: "POST", signal: AbortSignal.timeout(60000),
          headers: { "xi-api-key": xi, "Content-Type": "application/json", Accept: "audio/mpeg" },
          body: JSON.stringify({ text, model_id: st.talib_tts_model || TTS_MODEL_DEFAULT,
            voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0, use_speaker_boost: true } }),
        });
      } catch (e) { console.error("tts", String(e)); return json({ error: "busy" }, 504); }
      if (!r.ok) { console.error("tts", r.status, (await r.text()).slice(0, 200)); return json({ error: r.status === 401 ? "no_tts" : r.status === 429 ? "busy" : "tts_error" }, 502); }
      const audio = new Uint8Array(await r.arrayBuffer());
      await admin.from("ai_cost_log").insert({ user_id: null, function_name: TTS_FN, kind: "tts", model: `elevenlabs:${voice}:${text.length}ch`, cost_usd: null });
      if (!(await r2Put(key, audio, "audio/mpeg"))) return json({ error: "store" }, 502);
      return json({ url: r2PublicUrl(key), cached: false });
    }

    return json({ error: "unknown_action" }, 400);
  } catch (e) {
    console.error("talib", String(e));
    return json({ error: "server", message: "حدث خطأ. حاول مرة أخرى." }, 500);
  }
});
