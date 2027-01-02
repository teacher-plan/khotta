// «خُطّة الطالب» (talib.khotati.com) — ١٣ ديسمبر، فكرة الأستاذ عيسى. (v2 «المعلّم الخاص» بنموذجٍ أقوى: ١٨ ديسمبر)
// منصّة الطلاب منفصلة عن منصّة المعلّمين: بلا تسجيل دخول، وتقرأ «مستودع الملفات» نفسه
// (curriculum + book_sources + صفحات الكتب في R2 + مستخلصات الدروس).
//
//   catalog  {grade?}            الصفوف ← المواد ← الفصول ← الوحدات ← الدروس (ما له صفحات كتاب فقط)
//   explain  {id}                شرح الدرس كاملاً على السبورة: يُنشأ مرة واحدة من صفحات الكتاب
//                                ومستخلصه، ثم يُحفظ فيأخذه كل طالب بعده بلا تكلفة
//   ask      {q, img?, id?}      أي سؤال يكتبه الطالب أو يصوّره، يُجاب بخطوات على السبورة
//   tts      {id, i} | {text}    صوت الخطوة (١٩ ديسمبر، قرار الأستاذ عيسى): صوت سلسلة يوتيوب «شاكر» المصري
//                                (+10% / -2Hz) عبر العامل voice.khotati.com (workers/voice) بلا تكلفة؛
//                                و«أحمد» من ElevenLabs احتياطٌ فقط إن ضُبط ai_settings.talib_tts_fallback='eleven'.
//                                للدرس يُولَّد مرة واحدة لكل خطوة ويُحفظ في R2 فيسمعه كل طالب بعده بلا تكلفة،
//                                وللسؤال الحرّ يُحفظ بتجزئة نصّه. سقفٌ يومي مستقلّ (talib_tts_daily_cap).
//
// التكلفة (قرار الأستاذ عيسى ١٣ ديسمبر، مرحلة التجربة): الأسئلة بلا حدٍّ للجهاز، مع سقفٍ يومي
// للمنصّة كلها (ai_settings.talib_daily_cap، الافتراضي ٣٠٠ طلب) حمايةً للرصيد من أي إساءة.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { clip, guardLesson } from "./verses.ts";
// ما يلزمها من المشترك منسوخٌ مختصراً هنا، إلا حارس الآيات (٢٧ ديسمبر) فمن _shared/quran.ts عبر verses.ts: مرجعٌ واحد لنصّ المصحف.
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
// أداء عاطفي كسلسلة «٤٠ من ٤٠» (blocks.py → tone): وسوم eleven_v4 تُضاف عند التوليد فقط ولا تظهر للطالب
function tone(t: string): string {
  if (/^\s*\[/.test(t)) return t;
  const plain = t.replace(/[\u064B-\u0652\u0670]/g, "");
  if (/^(أهلا|أهلاً|اهلا|مرحب|السلام)/.test(plain.trim())) return "[warmly] [happy] " + t;
  if (/(ممتاز|أحسنت|رائع|برافو|صح عليك|إجابة صحيحة)/.test(plain)) return "[happy] " + t;
  if (/(تحدّي|تحدي|جرّب بنفسك|دورك)/.test(plain)) return "[excited] " + t;
  if (/(انتبه|احذر|خطأ شائع|لا تخلط)/.test(plain)) return "[cautiously] " + t;
  if (/^(إذن|اذن|إذاً|إذًا)/.test(plain.trim())) return "[happy] " + t;
  if (/[؟?]\s*$/.test(plain)) return "[curious] " + t;
  return "[warmly] " + t;
}
const EDGE_VOICE_DEFAULT = "ar-EG-ShakirNeural";   // صوت سلسلة يوتيوب
// مفتاح العامل: سرّ VOICE_WORKER_KEY إن وُجد، وإلا ai_settings.talib_voice_key (غير مقروء للعموم)
async function edgeTts(text: string, voice: string, k: string): Promise<Uint8Array | null> {
  if (!k) return null;
  try {
    const r = await fetch("https://voice.khotati.com/", { method: "POST", signal: AbortSignal.timeout(45000),
      headers: { "x-key": k, "content-type": "application/json" },
      body: JSON.stringify({ text, voice, rate: "+10%", pitch: "-2Hz" }) });
    if (!r.ok) { console.error("edge tts", r.status, (await r.text()).slice(0, 160)); return null; }
    const a = new Uint8Array(await r.arrayBuffer());
    return a.length > 500 ? a : null;
  } catch (e) { console.error("edge tts", String(e)); return null; }
}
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
  if (!L?.steps?.length) L = guardLesson(await readCache(admin, cacheKey(id)), `voice ${id}`);   // النصّ نفسه الذي يراه الطالب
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
الآيات القرآنية: تُكتب في "ops" فقط، حرفياً كما في صفحات الكتاب، وبين القوسين ﴿ ﴾ دائماً. وفي "say" لا تنطق نصّ الآية، بل وجّه الطالب إليها («اقرأ الآية المكتوبة على السبورة»). وإن لم تكن متأكداً من نصّها فاكتب اسم السورة ورقم الآية وأحِل إلى الكتاب.
"pause" اختياري: سؤال قصير يحاوله الطالب قبل أن يكمل الشرح (لا تُكثر منه: مرّة إلى ثلاث في الدرس).
لا Markdown ولا LaTeX ولا HTML.`;

const OPS_T = new Set(["title", "text", "q", "math", "box", "note", "warn", "sep", "bar", "line"]);
// الحذف حتى الثبات صيغةٌ يطلبها فحص CodeQL. والحماية الفعلية تهريب النصّ في الواجهة (esc)؛ ولا تُحذف «<» وحدها لأنها علامة رياضية
const untag = (t: string) => { let p: string; do { p = t; t = t.replace(/<[^>]*>/g, ""); } while (t !== p); return t; };
const s = (v: unknown, n = 400) => clip(untag(String(v ?? "")), n);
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

// ── قفل الرصيد (٢ يناير ٢٠٢٧ — قرار الأستاذ عيسى): ما يستهلك الرصيد (السؤال الحرّ وإنشاء شرحٍ جديد) موقوف «قريباً».
// الشروح المحفوظة تبقى مفتوحة. للفتح: ai_settings.talib_paid = 'on'.
const paidOn = (st: Record<string, string>) => String(st.talib_paid || "").trim() === "on";
const HAND = new Set([4893,9986,10064]);   // الشروح اليدوية في talib/lessons: ملفات ثابتة مفتوحة دائماً
const soon = () => json({ error: "soon", message: "قريباً! نجهّز لك هذا الشرح." }, 403);
async function readyIds(admin: Any): Promise<Set<number>> {
  const ids = new Set<number>();
  await Promise.all([cacheKey(0), v2Key(0)].map(async (k) => {
    const dir = k.slice(0, k.lastIndexOf("/"));
    for (let offset = 0; offset < 10000; offset += 1000) {
      const { data, error } = await admin.storage.from("library-files").list(dir, { limit: 1000, offset });
      if (error) { console.error("talib ready", error.message); break; }
      (data || []).forEach((f: Any) => { const m = /^(\d+)\.json$/.exec(f.name); if (m) ids.add(+m[1]); });
      if ((data || []).length < 1000) break;
    }
  }));
  return ids;
}

async function callModel(st: Record<string, string>, system: string, content: Any[], maxTokens: number, jsonMode = true) {
  const model = ensureVision(st.model_talib || DEFAULT_MODEL, DEFAULT_MODEL);
  let r: Response;
  try { r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    signal: AbortSignal.timeout(jsonMode ? 140000 : 138000),
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${Deno.env.get("OPENROUTER_API_KEY") || ""}`,
      "HTTP-Referer": "https://talib.khotati.com", "X-Title": "Khotta Talib" },
    body: JSON.stringify({
      model, max_tokens: maxTokens, temperature: 0.3, usage: { include: true },
      ...(jsonMode ? { response_format: { type: "json_object" } } : {}),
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


// ══ الشرح المتكامل v2 (١٨ ديسمبر، قرار الأستاذ عيسى): «المعلّم الخاص» بنموذجٍ أقوى (افتراضه Claude Opus 5.5) ══
// يُكتب الدرس على ثلاثة أجزاء (حدّ الدالة الزمني في الخطة المجانية ١٥٠ ثانية)، ثم يُحفظ في talib/explain/v2/{id}.json لكل طالب بعده بلا تكلفة.
// لا يعمل إلا للدروس المسموح بها في ai_settings.talib_v2 ('all' أو أرقام مفصولة بفواصل)، والنموذج model_talib_v2.
const V2_MODEL = "anthropic/claude-opus-5.5";
const v2Key = (id: number | string) => `talib/explain/v2/${id}.json`;
const v2Draft = (id: number | string) => `talib/explain/v2-draft/${id}.json`;
const v2Lock = (id: number | string) => `talib/explain/v2-lock/${id}.json`;
const v2Allowed = (st: Record<string, string>, id: number) => {
  const v = String(st.talib_v2 || "").trim();
  return v === "all" || v.split(/[\s,]+/).includes(String(id));
};
const PHS = ["hook", "recall", "goal", "learn", "model", "guided", "practice", "mistakes", "map", "exit", "end"];
const COLORS = new Set(["red", "blue", "green", "orange", "purple", "yellow", "ink"]);
const num = (v: unknown, lo: number, hi: number, d = 0) => { const n = Number(v); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, Math.round(n * 10) / 10)) : d; };
const int = (v: unknown, lo: number, hi: number, d = 0) => { const n = parseInt(String(v)); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d; };
const pt = (v: Any) => Array.isArray(v) && v.length === 2 ? [num(v[0], -20, 220), num(v[1], -20, 220)] : null;
const col = (v: unknown) => (COLORS.has(String(v)) ? { color: String(v) } : {});
function cleanItems(arr: Any): Any[] {
  const out: Any[] = [];
  for (const it of (Array.isArray(arr) ? arr : []).slice(0, 36)) {
    const k = String(it?.k || "");
    if (k === "poly") {
      const pts = (Array.isArray(it.pts) ? it.pts : []).map(pt).filter(Boolean).slice(0, 10);
      if (pts.length < 2) continue;
      const fill = COLORS.has(String(it.fill)) || it.fill === "none" ? { fill: String(it.fill) } : {};
      out.push({ k, pts, ...fill, ...col(it.color), labels: (Array.isArray(it.labels) ? it.labels : []).slice(0, 10).map((x: Any) => s(x, 6)) });
    } else if (k === "side" || k === "tick") {
      out.push({ k, p: int(it.p, 0, 12), s: int(it.s, 0, 12), ...(k === "tick" ? { n: int(it.n, 1, 3, 1) } : {}), ...col(it.color), ...(it.label ? { label: s(it.label, 24) } : {}) });
    } else if (k === "right" || k === "arc") {
      out.push({ k, p: int(it.p, 0, 12), v: int(it.v, 0, 12), ...(k === "arc" ? { n: int(it.n, 1, 3, 1) } : {}), ...col(it.color), ...(it.label ? { label: s(it.label, 24) } : {}) });
    } else if (k === "seg") {
      const a = pt(it.a), b = pt(it.b); if (!a || !b) continue;
      out.push({ k, a, b, ...col(it.color), ...(it.dash ? { dash: true } : {}), ...(it.arrow ? { arrow: true } : {}), ...(it.label ? { label: s(it.label, 24) } : {}) });
    } else if (k === "text") {
      const at = pt(it.at); if (!at || !it.text) continue;
      out.push({ k, at, text: s(it.text, 40), ...col(it.color), ...(it.size ? { size: num(it.size, .5, 2, .9) } : {}) });
    } else if (k === "move") {
      out.push({ k, p: int(it.p, 0, 12), to: int(it.to, 0, 12), rot: num(it.rot, -360, 360), ...col(it.color) });
    }
  }
  return out;
}
function cleanOp(o: Any): Any | null {
  const t = String(o?.t || "");
  const tx = (v: unknown, n = 400) => s(v, n).trim();
  switch (t) {
    case "title": case "text": case "q": case "math": case "box": case "note": case "idea": case "warn": {
      const text = tx(o.text); if (!text) return null;
      return { t, text, ...(t === "text" && o.muted ? { muted: true } : {}), ...(t === "title" && o.small ? { small: true } : {}) };
    }
    case "sep": return { t };
    case "term": { const term = tx(o.term, 80); if (!term) return null; return { t, term, ...(o.en ? { en: tx(o.en, 60) } : {}), def: tx(o.def, 320) }; }
    case "why": { const so = tx(o.so, 300); if (!so) return null; return { t, ...(o.because ? { because: tx(o.because, 300) } : {}), so }; }
    case "goal": { const items = (Array.isArray(o.items) ? o.items : []).map((x: Any) => tx(x, 160)).filter(Boolean).slice(0, 5); return items.length ? { t, items } : null; }
    case "table": {
      const head = Array.isArray(o.head) ? o.head.slice(0, 5).map((x: Any) => tx(x, 60)) : undefined;
      const rows = (Array.isArray(o.rows) ? o.rows : []).slice(0, 8).map((r: Any) => (Array.isArray(r) ? r : []).slice(0, 5).map((x: Any) => tx(x, 60)));
      return rows.length ? { t, ...(head ? { head } : {}), rows } : null;
    }
    case "fig": {
      const items = cleanItems(o.items); if (!items.length) return null;
      return { t, id: tx(o.id, 12) || "f", w: num(o.w, 30, 200, 100), h: num(o.h, 20, 200, 60), ...(o.fs ? { fs: num(o.fs, 2, 9, 5) } : {}), ...(o.cap ? { cap: tx(o.cap, 140) } : {}), items };
    }
    case "mark": { const items = cleanItems(o.items); return items.length ? { t, fig: tx(o.fig, 12), items } : null; }
    case "map": {
      const root = tx(o.root, 60); const kids = (Array.isArray(o.kids) ? o.kids : []).slice(0, 6).map((k: Any) => ({ t: tx(k?.t, 50), sub: tx(k?.sub, 140), ...(COLORS.has(String(k?.c)) ? { c: String(k.c) } : {}) })).filter((k: Any) => k.t);
      return root && kids.length ? { t, root, kids } : null;
    }
    case "bar": case "line": { const v = cleanScript({ steps: [{ say: "x", ops: [o] }] }); return v?.steps?.[0]?.ops?.[0] || null; }
  }
  return null;
}
function cleanSteps(arr: Any, max: number, inRemedy = false): Any[] {
  const out: Any[] = [];
  for (const st of (Array.isArray(arr) ? arr : []).slice(0, max)) {
    const ops = (Array.isArray(st?.ops) ? st.ops : []).map(cleanOp).filter(Boolean).slice(0, 4);
    const say = s(st?.say, 700).trim();
    const step: Any = { ...(inRemedy ? {} : { ph: PHS.includes(st?.ph) ? st.ph : "learn" }), say, ops };
    const c = st?.check;
    if (!inRemedy && c && c.q && Array.isArray(c.choices)) {
      const choices = c.choices.slice(0, 4).map((x: Any) => ({ t: s(x?.t, 140).trim(), ...(x?.ok === true ? { ok: true } : {}), fb: s(x?.fb, 260).trim() })).filter((x: Any) => x.t);
      if (choices.length >= 2 && choices.filter((x: Any) => x.ok).length === 1) {
        step.check = { q: s(c.q, 300).trim(), choices, ...(c.hint ? { hint: s(c.hint, 260).trim() } : {}), ...(c.exit ? { exit: true } : {}),
          ...(Array.isArray(c.remedy) && c.remedy.length ? { remedy: cleanSteps(c.remedy, 3, true) } : {}) };
      }
    }
    if (!say && !ops.length && !step.check) continue;
    out.push(step);
  }
  return out;
}
const SYSTEM_V2 = `أنت أمهر معلّم خصوصي عُماني، تُعِدّ درساً تفاعلياً على سبورة رقمية لطالبٍ واحد يجلس أمامك (لا لفصل كامل) في منصّة «خُطّة الطالب».
السبورة صفحة دفتر: ما في "ops" يُكتب بالقلم كلمةً كلمة ويُرسم أمام الطالب، وما في "say" يقوله المعلّم بصوته في الوقت نفسه.

المحتوى: من الكتاب المدرسي الرسمي (منهج سلطنة عُمان) المرفقة صفحاته ومن مستخلص الدرس فقط: بأمثلته المحلولة وأعداده ومصطلحاته ورموزه وأسماء أشكاله كما هي. لا تخترع قاعدة أو تعريفاً ليس في الكتاب. احسب كل ناتج مرتين قبل كتابته.

التسلسل التربوي (حقل "ph" لكل خطوة، وبهذا الترتيب):
hook تهيئة تشدّ الطالب (موقف من حياته أو صورة من الكتاب) ← recall تذكّر متطلّب سابق مع سؤال سريع ← goal أهداف الدرس (عنصر goal واحد، ٢–٤ أهداف بلغة الطالب) ←
learn الفكرة الجديدة: رسم أو نموذج أولاً ثم المصطلح (term) ثم القاعدة (box) ← model «شاهدني أحلّ»: مثال الكتاب المحلول خطوةً خطوة مع التفكير بصوت عالٍ ولماذا كل خطوة (why) ←
guided «نحلّ معاً»: مثال يجيب فيه الطالب عن جزء (check) ← practice «دورك الآن»: تمرين من الكتاب يحلّه وحده (check مع remedy) ← mistakes «احذر الخطأ»: الخطأ الشائع من دليل المعلّم (warn) مع سؤال يكشفه ←
map الخريطة المفاهيمية للدرس (map واحدة) ← exit تذكرة الخروج: ٢–٣ أسئلة "exit":true تقيس الأهداف ← end خلاصة وواجب من الكتاب.

أسلوب المعلّم الخاص: خاطب الطالب بالمفرد (أنت، لاحظ، جرّب)، وامدحه بصدق، واربط بما قاله قبل قليل. كل خطوة فكرة واحدة: "say" جملة إلى ثلاث جمل، و"ops" عنصر إلى ثلاثة.
"say" يُقرأ بصوت عالٍ: لا رموز فيه؛ اكتب الأعداد بالكلمات («ستة فاصلة خمسة») وانطق أسماء الحروف («ألف باء جيم») والكسور («ثلاثة أرباع»).
الأسئلة (check): ٢–٤ خيارات، واحد صحيح "ok":true، ولكل خيار خاطئ "fb" يشرح الخطأ نفسه الذي وقع فيه الطالب (من أخطاء الطلاب الشائعة، لا «خطأ» فقط)، و"hint" تلميح لا يكشف الجواب، و"remedy" (في practice وguided) خطوتان أو ثلاث تعيد الشرح بطريقة أخرى لمن أخطأ مرتين.

الرسوم (fig) كثيرة ودقيقة: كل درس فيه شكل أو نموذج يُرسم (مضلّعات، مستقيمات، خط أعداد، أشرطة كسور، جداول). الإحداثيات في مربع w×h (افتراضه 100×60) والمحور y للأسفل؛ فاحسب الرؤوس لتكون الأطوال والزوايا متناسبة مع القيم الحقيقية. أعطِ كل رسم "id" ثم أبرز أجزاءه في خطوات لاحقة بـ mark (side/arc/tick/right) بالألوان: الأحمر والأخضر والبرتقالي والأزرق للعناصر المتناظرة.
الخريطة المفاهيمية (map): جذر = مفهوم الدرس، و٣–٥ فروع لكل منها "sub" جملة قصيرة، وألوان مختلفة.

صيغة النصوص: [a/b] كسر مكدّس، و{6} رقم دوري، و_أب_ اسم قطعة مستقيمة بخطٍّ فوقها. الأرقام بالأرقام الغربية 0-9 (تُحوَّل تلقائياً) والكسر العشري بنقطة. الرياضيات من اليمين لليسار كالكتاب. لا Markdown ولا LaTeX ولا HTML.
الآيات القرآنية: تُكتب في "ops" فقط، حرفياً كما في صفحات الكتاب، وبين القوسين ﴿ ﴾ دائماً. وفي "say" لا تنطق نصّ الآية، بل وجّه الطالب إليها («اقرأ الآية المكتوبة على السبورة»). وإن لم تكن متأكداً من نصّها فاكتب اسم السورة ورقم الآية وأحِل إلى الكتاب.
المخرَج JSON فقط: {"title":"…","minutes":عدد,"steps":[{"ph":"…","say":"…","ops":[…],"check":{…}?}]}
أنواع ops المسموحة: title text q math box note idea warn sep term why goal table fig mark map bar line، وعناصر الرسم: poly side right arc tick seg text move — بالحقول نفسها التي في المثال المرفق تماماً.`;

// ثلاثة أجزاء، كل جزء أقلّ من دقيقتين وأقل من ٨٠٠٠ رمز (العربية كثيرة الرموز؛ جزءان كانا يُقطعان)
const V2_PARTS = [
  { ph: ["hook", "recall", "goal", "learn"], n: "8 إلى 11", note: "غطِّ كل أفكار الدرس الجديدة ومصطلحاته وقواعده بالرسوم." },
  { ph: ["model", "guided", "practice"], n: "8 إلى 11", note: "أمثلة الكتاب المحلولة ثم تمرين مع الطالب ثم تمرين وحده." },
  { ph: ["mistakes", "map", "exit", "end"], n: "7 إلى 10", note: "أنهِ بخلاصة وواجب من الكتاب." },
];
// يقرأ JSON المخرَج، وإن قُطع في آخره أنقذ الخطوات الكاملة قبله
function parseV2(text: string): Any | null {
  const p = parseAiJson<Any>(text);
  if (p.ok && Array.isArray(p.value?.steps)) return p.value;
  const t = String(text || ""); const a = t.indexOf('"steps"'); if (a < 0) return null;
  const pre = t.slice(0, a); const meta: Any = {};
  const mt = pre.match(/"title"\s*:\s*"([^"]*)"/); if (mt) meta.title = mt[1];
  const mm = pre.match(/"minutes"\s*:\s*(\d+)/); if (mm) meta.minutes = +mm[1];
  let cut = t.length;
  for (let k = 0; k < 400; k++) {
    cut = t.lastIndexOf('}', cut - 1); if (cut <= a) break;
    try { const v = JSON.parse(t.slice(t.indexOf("[", a), cut + 1) + "]"); if (Array.isArray(v) && v.length) return { ...meta, steps: v }; } catch { /* */ }
  }
  return null;
}
async function v2Example(): Promise<string> {
  try { const r = await fetch(`${SITE}/lessons/9986.json`); if (r.ok) { const j = await r.json(); return JSON.stringify({ title: j.lesson, minutes: j.minutes, steps: j.steps }); } } catch { /* */ }
  return "";
}
async function putJson(admin: Any, key: string, obj: unknown) {
  await admin.storage.from("library-files").upload(key, new Blob([JSON.stringify(obj)], { type: "application/json" }), { upsert: true, contentType: "application/json" });
}
async function explainV2(admin: Any, st: Record<string, string>, cur: Any): Promise<Response> {
  const id = cur.id;
  const lock = await readCache(admin, v2Lock(id));
  if (lock?.at && Date.now() - lock.at < 170000) return json({ pending: true, wait: true, part: lock.part || 1, of: V2_PARTS.length });
  if (await overCap(admin, st)) return json({ error: "cap", message: "اكتمل عدد الشروح الجديدة لهذا اليوم. جرّب غداً." }, 429);
  const draft = await readCache(admin, v2Draft(id));
  const part = draft?.steps?.length ? Math.min(V2_PARTS.length, (draft.part || 1) + 1) : 1;
  const P = V2_PARTS[part - 1], last = part === V2_PARTS.length;
  await putJson(admin, v2Lock(id), { at: Date.now(), part });
  try {
    const imgs = await lessonBookImages(admin, cur, 10);
    if (!imgs.length) return json({ error: "no_pages", message: "صفحات هذا الدرس غير متوفّرة بعد." }, 404);
    const ex = await readCache(admin, bookKey(id));
    const exText = ex?.summary ? `\n\nمستخلص الدرس (من الكتاب ودليل المعلّم):\n${String(ex.summary).slice(0, 7000)}` +
      (ex.exam ? `\n\nتفاصيل المحتوى:\n${JSON.stringify(ex.exam).slice(0, 9000)}` : "") : "";
    const sample = await v2Example();
    const head = `الدرس لطالب الصف ${AR(cur.grade)} في مادة ${cur.subject} (${cur.semester}).\nالوحدة: ${cur.unit}\nالدرس: ${cur.lesson}\nصفحات الدرس من كتاب الطالب مرفقة بالترتيب.${exText}` +
      (sample ? `\n\nمثالٌ لدرسٍ آخر مكتوب بهذه الصيغة بالجودة المطلوبة (لا تنقل محتواه، بل صيغته وأسلوبه ومستوى رسومه):\n${sample}` : "");
    const ask = (part > 1 ? `\n\nهذا ما كتبتَه من الدرس حتى الآن:\n${JSON.stringify({ steps: draft.steps })}\n\nأكمِل من حيث انتهيت، بلا تكرار، وبأرقام id جديدة للرسوم.` : "") +
      `\n\nاكتب الآن **الجزء ${AR(part)} من ${AR(V2_PARTS.length)}** فقط: المراحل ${P.ph.join(" و")} (${AR(P.n)} خطوات تقريباً). ${P.note}` +
      (part === 1 ? ` أعطِ "title" و"minutes" (مدة الدرس كاملاً تقريباً).` : "");
    const content: Any[] = [{ type: "text", text: head + ask }, ...imgs.map((url) => ({ type: "image_url", image_url: { url } }))];
    const r = await callModel({ ...st, model_talib: st.model_talib_v2 || V2_MODEL }, SYSTEM_V2, content, 8000, false);
    if (r.error) return json({ error: r.error, message: "تعذّر إعداد الشرح الآن. حاول بعد قليل." }, 502);
    await logAiCost(admin, null, FN, "text", r.model, r.usage);
    const p = parseV2(r.out || "");
    const steps = p ? cleanSteps(guardLesson(p, `explain ${id}`).steps, 30) : [];
    const cost = [...(draft?.cost || []), (r.usage as Any)?.cost ?? null];
    if (steps.length < 3) {
      // نحفظ المخرَج الخام لنعرف السبب بلا إعادة دفع
      await putJson(admin, `talib/explain/v2-debug/${id}-${part}.json`, { out: String(r.out || "").slice(0, 300000), usage: r.usage });
      return json({ error: "bad_output", message: "تعذّر إعداد الشرح. حاول مرة أخرى." }, 502);
    }
    if (!last) {
      await putJson(admin, v2Draft(id), { part, steps: [...(draft?.steps || []), ...steps], title: draft?.title || s(p.title, 120),
        minutes: draft?.minutes || int(p.minutes, 5, 40, 15), cost, model: r.model });
      return json({ pending: true, part: part + 1, of: V2_PARTS.length });
    }
    const out = {
      v: 2, id: String(id), grade: cur.grade, subject: cur.subject, semester: cur.semester, unit: cur.unit, lesson: cur.lesson,
      minutes: draft.minutes || 15, source: `كتاب الطالب (${AR(imgs.length)} صفحات)` + (ex?.summary ? " ومستخلص الدرس" : ""),
      steps: [...draft.steps, ...steps], model: r.model, cost, at: new Date().toISOString(),
    };
    await putJson(admin, v2Key(id), out);
    await admin.storage.from("library-files").remove([v2Draft(id)]);
    return json({ ...out, cached: false });
  } finally {
    await admin.storage.from("library-files").remove([v2Lock(id)]);
  }
}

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
      const { data: all } = await admin.from("book_sources").select("grade,subject,semester,book_no");
      const srcs = (all || []).filter((x: Any) => (x.book_no || 1) === 1);
      const has = new Set((all || []).map((x: Any) => `${x.grade}|${x.subject}|${x.semester}|${x.book_no || 1}`));
      const grade = parseInt(b.grade);
      if (!grade) {
        const grades: Record<number, number> = {};
        srcs.forEach((x: Any) => { const g = parseInt(x.grade); if (g) grades[g] = (grades[g] || 0) + 1; });
        return json({ grades });
      }
      const open = paidOn(await settings(admin)), ready = open ? null : await readyIds(admin);
      const { data: rows } = await admin.from("curriculum").select("id,semester,subject,unit,lesson,sort,page,book_no")
        .eq("grade", grade).order("sort").limit(2000);
      const subjects: Record<string, Any> = {};
      // الجزء الأول ثم الثاني (book_no=2). كتاب النشاط لا يُعرض: ترتيبه ١٠٠٠ فأكثر، أو دروسه هي دروس الجزء الأول نفسها
      const seen = new Set<string>();
      const ordered = (rows || []).slice().sort((x: Any, y: Any) => (x.book_no || 1) - (y.book_no || 1) || (x.sort || 0) - (y.sort || 0));
      for (const r of ordered) {
        const bn = r.book_no || 1, k = `${r.subject}|${r.semester}|${r.unit}|${r.lesson}`;
        if (bn > 1 && ((r.sort || 0) >= 1000 || seen.has(k))) continue;
        if (!parseInt(r.page) || !has.has(`${grade}|${r.subject}|${r.semester}|${bn}`)) continue;
        seen.add(k);
        const sj = subjects[r.subject] ||= {};
        const sem = sj[r.semester] ||= [];
        let u = sem.find((x: Any) => x.unit === r.unit);
        if (!u) sem.push(u = { unit: r.unit, lessons: [] });
        u.lessons.push({ id: r.id, lesson: r.lesson, ...(ready && !ready.has(r.id) && !HAND.has(+r.id) ? { soon: 1 } : {}) });
      }
      return json({ grade, subjects });
    }

    // ── شرح الدرس ──
    if (action === "explain") {
      const id = parseInt(b.id);
      if (!id) return json({ error: "bad_id" }, 400);
      const c2 = await readCache(admin, v2Key(id));
      if (c2?.steps?.length) return json({ ...guardLesson(c2, `cached ${id}`), cached: true });
      const st = await settings(admin);
      const allowV2 = paidOn(st) && v2Allowed(st, id);
      const cached = allowV2 ? null : await readCache(admin, cacheKey(id));
      if (cached?.steps?.length) return json({ ...guardLesson(cached, `cached ${id}`), cached: true });
      if (!paidOn(st)) return soon();
      const { data: cur } = await admin.from("curriculum").select("id,grade,semester,subject,unit,lesson,sort,page,book_no").eq("id", id).maybeSingle();
      if (!cur) return json({ error: "not_found", message: "الدرس غير موجود." }, 404);
      if (allowV2) return await explainV2(admin, st, cur);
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
      const script = p.ok ? cleanScript(guardLesson(p.value, `explain ${id}`)) : null;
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
      if (!paidOn(st)) return soon();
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
      const script = p.ok ? cleanScript(guardLesson(p.value, "ask"), 20) : null;
      if (!script) return json({ error: "bad_output", message: "تعذّرت الإجابة. أعد صياغة سؤالك." }, 502);
      return json({ title: script.title || "سؤالك", steps: script.steps, model: r.model, cost: (r.usage as Any)?.cost ?? null });
    }

    // ── صوت الخطوة ──
    if (action === "tts") {
      const st = await settings(admin);
      const edge = (st.talib_tts_provider || "edge") === "edge";
      const voice = edge ? (st.talib_edge_voice || EDGE_VOICE_DEFAULT) : (st.talib_tts_voice || TTS_VOICE_DEFAULT);
      const model = st.talib_tts_model || TTS_MODEL_DEFAULT;
      // مجلد الحفظ باسم الصوت والنموذج: مقاطع النموذج القديم البارد لا تُعاد مع eleven_v4
      const vdir = edge || model === TTS_MODEL_DEFAULT ? voice : `${voice}-${model}`;
      const id = parseInt(b.id), i = parseInt(b.i);
      let text = "", key = "";
      if (id && i >= 0) {
        text = await stepText(admin, id, i);
        if (!text) return json({ error: "no_text" }, 404);
        // المفتاح يتضمّن تجزئة النصّ: إن عُدّل الشرح وُلِّد صوتُه الجديد
        key = `library-files/talib/voice/v1/${vdir}/${id}/${i}-${(await sha(text)).slice(0, 8)}.mp3`;
      } else {
        text = s(b.text, 600).trim();
        if (!text) return json({ error: "no_text" }, 400);
        key = `library-files/talib/voice/v1/${vdir}/q/${await sha(text)}.mp3`;
      }
      if (await r2Exists(key)) return json({ url: r2PublicUrl(key), cached: true });
      if (edge) {
        const a = await edgeTts(text, voice, Deno.env.get("VOICE_WORKER_KEY") || String(st.talib_voice_key || ""));
        if (a) {
          if (!(await r2Put(key, a, "audio/mpeg"))) return json({ error: "store" }, 502);
          return json({ url: r2PublicUrl(key), cached: false });
        }
        if (st.talib_tts_fallback !== "eleven") return json({ error: "tts_error" }, 502);
      }
      if (!paidOn(st)) return json({ error: "soon" }, 403);   // الصفحة تعود إلى صوت الجهاز
      const xi = Deno.env.get("ELEVENLABS_API_KEY") || "";
      if (!xi) return json({ error: "no_tts" }, 503);
      if (await overTtsCap(admin, st)) return json({ error: "cap" }, 429);
      let r: Response;
      try {
        r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${edge ? (st.talib_tts_voice || TTS_VOICE_DEFAULT) : voice}?output_format=mp3_44100_64`, {
          method: "POST", signal: AbortSignal.timeout(60000),
          headers: { "xi-api-key": xi, "Content-Type": "application/json", Accept: "audio/mpeg" },
          body: JSON.stringify({ text: /eleven_v[34]/.test(model) ? tone(text) : text, model_id: model,
            voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0, use_speaker_boost: true,
              speed: Math.min(1.2, Math.max(0.7, parseFloat(st.talib_tts_speed || "1") || 1)) } }),
        });
      } catch (e) { console.error("tts", String(e)); return json({ error: "busy" }, 504); }
      if (!r.ok) { console.error("tts", r.status, (await r.text()).slice(0, 200)); return json({ error: r.status === 401 ? "no_tts" : r.status === 429 ? "busy" : "tts_error" }, 502); }
      const audio = new Uint8Array(await r.arrayBuffer());
      await admin.from("ai_cost_log").insert({ user_id: null, function_name: TTS_FN, kind: "tts", model: `elevenlabs:${voice}:${text.length}ch`, cost_usd: null });
      if (edge) key = key.replace(`/v1/${vdir}/`, `/v1/${st.talib_tts_voice || TTS_VOICE_DEFAULT}/`);  // الاحتياط لا يُحفظ باسم شاكر
      if (!(await r2Put(key, audio, "audio/mpeg"))) return json({ error: "store" }, 502);
      return json({ url: r2PublicUrl(key), cached: false });
    }

    // ── رصيد OpenRouter (للصيانة فقط): يتطلّب رمزاً مؤقتاً يُكتب في ai_settings.talib_ops_token ثم يُمسح ──
    if (action === "credits") {
      const st = await settings(admin);
      const tok = String(st.talib_ops_token || "");
      if (tok.length < 24 || String(b.token || "") !== tok) return json({ error: "forbidden" }, 403);
      const r = await fetch("https://openrouter.ai/api/v1/credits", { headers: { Authorization: `Bearer ${Deno.env.get("OPENROUTER_API_KEY") || ""}` } });
      const j: Any = await r.json().catch(() => ({}));
      if (!r.ok) return json({ error: "provider", status: r.status }, 502);
      const total = Number(j?.data?.total_credits ?? 0), used = Number(j?.data?.total_usage ?? 0);
      return json({ total, used, remaining: Math.max(0, total - used) });
    }

    return json({ error: "unknown_action" }, 400);
  } catch (e) {
    console.error("talib", String(e));
    return json({ error: "server", message: "حدث خطأ. حاول مرة أخرى." }, 500);
  }
});
