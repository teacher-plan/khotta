// v2026.12.05 ════════════════════════════════════════════════════════════════
// Edge Function: exam-bank-ingest — «مستودع أسئلة الدروس» (فكرة الأستاذ عيسى)
// يقرأ امتحاناً وزارياً ونموذج إجابته (صور صفحاتهما، من مكتبة زاويتي الرسمية) ويفكّكه إلى مفردات،
// ثم ينسب كل مفردة إلى درسها من «المخرج التعليمي» (رمز الدرس، ويُطبع مقلوباً أحياناً: «١-٧» = ٧-١)
// ورقم الصفحة في نموذج الإجابة (قد يختلف قليلاً بين طبعات الكتاب)، ويخزّنها في exam_bank_items.
// بمفتاح الخدمة وحده — يناديه سير GitHub (exam-bank-ingest.yml) لا المتصفّح.
// ════════════════════════════════════════════════════════════════
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { orFetch, orErrCode } from "../_shared/ai.ts";
import { logAiCost } from "../_shared/quota.ts";
import { parseAiJson } from "../_shared/aiJson.ts";
import { isServiceRoleRequest } from "../_shared/adminGuard.ts";

// deno-lint-ignore no-explicit-any
type Any = any;
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });
const AR = "٠١٢٣٤٥٦٧٨٩";
const toEn = (s: string) => String(s ?? "").replace(/[٠-٩]/g, (d) => String(AR.indexOf(d)));
const toAr = (s: string | number) => String(s).replace(/[0-9]/g, (d) => AR[+d]);
const AO: Record<string, string> = { "معرفة": "AO1", "تطبيق": "AO2", "استدلال": "AO3" };
const LV: Record<string, string> = { "منخفض": "L", "متوسط": "M", "مرتفع": "H" };
const TYPES = ["mcq", "short", "fill", "tf", "match", "order", "table", "explain", "creative", "long"];

const PROMPT = `أنت تفرّغ امتحاناً رسمياً من وزارة التعليم بسلطنة عُمان ونموذج إجابته المعتمد إلى بياناتٍ منظّمة، بأمانةٍ حرفية.
المرفق: صور صفحات ورقة الأسئلة (موسومة «أسئلة ص…») ثم صور صفحات نموذج الإجابة (موسومة «نموذج ص…»).
نموذج الإجابة جدولٌ أعمدته غالباً: المفردة، الإجابة، الدرجة، الصفحة، المخرج التعليمي، المستوى المعرفي، مستوى الصعوبة، الإرشادات.

لكل مفردةٍ في نموذج الإجابة أخرج عنصراً واحداً (المفردة ذات الأجزاء أ، ب، ج عنصرٌ واحد وأجزاؤها في parts):
- item_no: رقم المفردة كما في النموذج.
- stem: نصّ السؤال من ورقة الأسئلة حرفياً كاملاً (بلا أجزائه إن كانت له أجزاء). الكسور بالصيغة {بسط/مقام}، والأسس ^{ }، والجذور √{ }.
- parts: [{"label":"أ","stem":"…"}] إن وُجدت أجزاء، وإلا اتركه فارغاً.
- choices: بدائل الاختيار من متعدد بنصّها إن وُجدت.
- figure: إن اعتمد السؤال على شكل أو جدول أو رسم فصِفه وصفاً دقيقاً كافياً لإعادة رسمه (الأبعاد والقيم والتسميات)، وإلا "".
- q_page: رقم صورة صفحة الأسئلة التي فيها السؤال (١ لأول صورة أسئلة).
- q_box: [ymin, xmin, ymax, xmax] مستطيلٌ على صورة q_page بمقياس ٠–١٠٠٠ يحيط بالمفردة كاملةً (رقمها ونصّها وأجزاؤها وبدائلها وشكلها)، بلا المفردة التالية.
- answer: الإجابة من النموذج (ولكل جزء سطر «(أ) …»).
- guidance: الإرشادات/توزيع الدرجات من النموذج حرفياً، أو "".
- marks: الدرجة رقماً.
- book_page: رقم عمود «الصفحة» في جدول النموذج رقماً (صفحة كتاب الطالب) — فقط إن وُجد هذا العمود؛ لا تضع رقم صفحة ورقة الامتحان أبداً، وإلا null.
- outcome: «المخرج التعليمي» كما طُبع بالأرقام الإنجليزية (مثل "1-7")، أو "".
- level_cog: المستوى المعرفي كما طُبع (معرفة/تطبيق/استدلال).
- level_diff: مستوى الصعوبة كما طُبع (منخفض/متوسط/مرتفع).
- type: نوع المفردة بمصطلحات وثيقة التقويم: mcq اختيار من متعدد، short إجابة قصيرة، fill إكمال، tf صواب وخطأ، match مزاوجة/توصيل، order ترتيب، table إكمال جدول أو شكل، explain تفسير/تبرير، creative إبداعي، long إجابة طويلة متعددة الأجزاء.
لا تخترع شيئاً غير موجود. إن تعذّرت قراءة حقلٍ فاتركه فارغاً.
أعد JSON فقط: {"total_marks": رقم أو null, "items":[…]}`;

// ── المرحلة الثانية: تصنيف المفردة إلى درسها من مضمونها ──
// رموز «المخرج التعليمي» نوعان: رقم الدرس (١-٧، ويُطبع مقلوباً أحياناً) أو رمز إطار كامبريدج (7Nf1 — موضوعٌ لا درس)،
// وبعض النماذج بلا عمود صفحة، والرمز نفسه يخطئ أحياناً (جذرٌ تكعيبيّ مرمّز ١-٦ وهو في ١-٨). فالحَكَم المضمون،
// والرمز والصفحة قرائن. نصٌّ فقط بلا صور — رخيص.
const CPROMPT = `أنت خبير مناهج في سلطنة عُمان. لديك فهرس دروس فصلٍ دراسي (رمز الدرس، عنوانه، صفحة بدايته في كتاب الطالب)، ومفردات امتحانٍ نهائي رسمي مع إجاباتها.
انسب كل مفردة إلى الدرس الذي تقيس مهارته الأساسية، من مضمون السؤال وإجابته أولاً.
قرائن مساعدة: «صفحة النموذج» صفحة كتاب الطالب في نموذج الإجابة (قد تقلّ عن صفحة الفهرس بصفحة أو صفحتين لاختلاف الطبعة) فالدرس غالباً الذي تقع الصفحة في مداه؛ و«رمز النموذج» قد يكون رقم الدرس (ويُطبع مقلوباً أحياناً) أو رمز إطار كامبريدج — وكلاهما قد يخطئ، فالمضمون هو الحَكَم.
إن لم يناسب المفردةَ أيُّ درسٍ في الفهرس فاجعل lesson "".
conf: "high" إن كان الدرس واضحاً، "low" إن ترددت بين درسين أو أكثر.
أعد JSON فقط: {"items":[{"i":رقم المفردة في القائمة,"lesson":"مفتاح الدرس كما في الفهرس (٧-١ أو #١٤)","conf":"high"}]}`;

async function classify(apiKey: string, st: Record<string, string>, model: string, rows: Any[], items: Any[], codeOf: (l: string) => string, admin: Any) {
  const idx = rows.map((x) => `${codeOf(x.lesson) ? toAr(codeOf(x.lesson)) : "#" + x.sort} | ${String(x.lesson).replace(/^\s*[0-9٠-٩]+\s*[-–]\s*[0-9٠-٩]+\s*/, "")} | ص${toAr(x.page ?? "؟")}`).join("\n");
  const cut = (s: unknown, n: number) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, n);
  const list = items.map((it, i) => {
    const parts = Array.isArray(it.parts) ? it.parts.map((p: Any) => `(${p.label}) ${cut(p.stem, 120)}`).join(" ") : "";
    return `#${i} [مفردة ${toAr(String(it.item_no ?? ""))}] ${cut(it.stem, 260)} ${parts}${it.figure ? " | الشكل: " + cut(it.figure, 160) : ""} | الإجابة: ${cut(it.answer, 160)} | صفحة النموذج: ${it.book_page ?? "—"} | رمز النموذج: ${it.outcome || "—"}`;
  }).join("\n");
  const r = await orFetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: { "Authorization": "Bearer " + apiKey, "Content-Type": "application/json", "HTTP-Referer": "https://khotati.com", "X-Title": "Khotta exam-bank" },
    body: JSON.stringify({ model, messages: [{ role: "system", content: CPROMPT }, { role: "user", content: `فهرس الدروس:\n${idx}\n\nالمفردات:\n${list}` }], temperature: 0, max_tokens: 4000, reasoning: { effort: "low" }, response_format: { type: "json_object" } }),
  }, { st, task: "exam-bank" });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) return null;
  await logAiCost(admin, null, "exam-bank-ingest", "text", model, j?.usage);
  const p = parseAiJson(String(j?.choices?.[0]?.message?.content || ""));
  const arr: Any[] = p.ok && Array.isArray((p.value as Any)?.items) ? (p.value as Any).items : [];
  const out = new Map<number, { code: string; conf: string }>();
  arr.forEach((x) => { const i = parseInt(toEn(x?.i)); const L = toEn(String(x?.lesson || "")).replace(/\s|–/g, (ch) => (ch === "–" ? "-" : "")); const c = L.match(/\d+-\d+/); const h = c ? null : L.match(/#?(\d+)/); if (i >= 0) out.set(i, { code: c ? c[0] : h ? "#" + h[1] : String(x?.lesson || "").trim() ? "t:" + String(x.lesson).trim() : "", conf: x?.conf === "low" ? "low" : "high" }); });
  return out;
}

// فهرس الفصل + نسبةٌ نهائية: الدرس من التصنيف، والرمز والصفحة يُسجَّلان قرائنَ موافِقة في match
// (ai+code+page أقواها). إن فشل التصنيف رجعنا إلى الرمز ثم الصفحة كما كان.
async function placer(admin: Any, s: { subject: string; grade: number; semester: string }) {
  const { data: cur } = await admin.from("curriculum").select("id,unit,lesson,page,book_no")
    .eq("subject", s.subject).eq("grade", +s.grade).eq("semester", s.semester).order("sort");
  // صفوف المراجعة والتمارين العامة والقاموس ليست دروساً تُنسب إليها مفردة
  const rows: Any[] = (cur || []).filter((x: Any) => (x.book_no || 1) === 1 && !/تمارين ومسائل عامة|مراجعة نهاية|قاموس المصطلحات/.test(String(x.lesson)));
  const codeOf = (l: string) => toEn((String(l).match(/^\s*([0-9٠-٩]+\s*[-–]\s*[0-9٠-٩]+)/) || [])[1] || "").replace(/\s|–/g, (c) => (c === "–" ? "-" : ""));
  const byCode = new Map(rows.map((x) => [codeOf(x.lesson) || "#" + x.sort, x]));
  const tnorm = (t: string) => String(t).replace(/^\s*[0-9٠-٩]+\s*[-–]\s*[0-9٠-٩]+\s*/, "").replace(/[أإآ]/g, "ا").replace(/[^\p{L}\p{N}]+/gu, "");
  const byTitle = new Map(rows.map((x) => [tnorm(x.lesson), x]));
  const byPage = (pg: number) => { let best: Any = null; for (const x of rows) { const p = parseInt(x.page); if (p && p <= pg) best = x; } return best; };
  const det = (it: Any) => {
    const pg = parseInt(toEn(it.book_page)) || 0;
    const oc = toEn(it.outcome).match(/(\d+)\s*[-–.]\s*(\d+)/);
    const cands: Any[] = [];
    if (oc) for (const c of [`${oc[1]}-${oc[2]}`, `${oc[2]}-${oc[1]}`]) { const x = byCode.get(c); if (x && !cands.includes(x)) cands.push(x); }
    if (cands.length) {
      cands.sort((a, b2) => Math.abs((parseInt(a.page) || 0) - pg) - Math.abs((parseInt(b2.page) || 0) - pg));
      const x = cands[0];
      const ok = pg && Math.abs((parseInt(x.page) || 0) - pg) <= 8;
      return { x, cands, match: pg ? (ok ? "code+page" : "code") : "code" };
    }
    if (pg) { const x = byPage(pg + 1); if (x) return { x, cands, match: "page" }; }
    return { x: null, cands, match: "none" };
  };
  const finalize = (it: Any, c?: { code: string; conf: string }) => {
    const d = det(it);
    const pg = parseInt(toEn(it.book_page)) || 0;
    // النموذج يعيد أحياناً عنوان الدرس بدل مفتاحه: نطابقه بعد تطبيع الترقيم
    const ax = c?.code ? (c.code.startsWith("t:") ? byTitle.get(tnorm(c.code.slice(2))) : byCode.get(c.code)) : null;
    let x: Any = d.x, match = d.match;
    if (ax) {
      x = ax; match = "ai";
      if (d.cands.includes(ax)) match += "+code";
      if (pg && [pg, pg + 1, pg + 2].some((q) => byPage(q) === ax)) match += "+page";
    } else if (c && !c.code) { x = null; match = "ai:none"; }
    const code = x ? codeOf(x.lesson) : "";
    return { curriculum_id: x?.id || null, lesson_code: code ? toAr(code) : null, lesson: x?.lesson || null, unit: x?.unit || null, match, conf: c ? c.conf : null };
  };
  return { rows, codeOf, finalize };
}

Deno.serve(async (req) => {
  if (!(await isServiceRoleRequest(req))) return json({ error: "unauthorized" }, 401);
  try {
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const apiKey = Deno.env.get("OPENROUTER_API_KEY");
    if (!apiKey) return json({ error: "server_not_configured" }, 500);
    const b = await req.json().catch(() => ({}));

    // ── إعادة التصنيف وحدها لمصدرٍ مُفرَّغ (بلا صور ولا تفريغٍ جديد) ──
    if (b.reclassify) {
      const { data: s0 } = await admin.from("exam_bank_sources").select("id,subject,grade,semester").eq("id", +b.reclassify).single();
      if (!s0) return json({ error: "not_found" }, 404);
      const { data: its } = await admin.from("exam_bank_items").select("id,item_no,stem,parts,figure,answer,book_page,outcome").eq("source_id", s0.id).order("id");
      const { data: stRows } = await admin.from("ai_settings").select("key,value");
      const st: Record<string, string> = {};
      (stRows || []).forEach((x: { key: string; value: string }) => { st[x.key] = x.value; });
      const model = String(b.model || st.model_exam_bank || "google/gemini-3.8-flash");
      const P = await placer(admin, s0);
      const cls = await classify(apiKey, st, model, P.rows, its || [], P.codeOf, admin);
      if (!cls) return json({ error: "ai" }, 502);
      const matches: Record<string, number> = {};
      for (let i = 0; i < (its || []).length; i++) {
        const it = its![i]; const f = P.finalize(it, cls.get(i));
        matches[f.match] = (matches[f.match] || 0) + 1;
        await admin.from("exam_bank_items").update(f).eq("id", it.id);
      }
      return json({ ok: true, source_id: s0.id, items: (its || []).length, matches });
    }

    const m = b.meta || {};
    const qi: string[] = Array.isArray(b.q_images) ? b.q_images : [], ki: string[] = Array.isArray(b.key_images) ? b.key_images : [];
    if (!m.ext_id || !m.subject || !m.grade || !m.semester || !m.year || !qi.length || !ki.length) return json({ error: "bad_request" }, 400);

    const { data: src, error: se } = await admin.from("exam_bank_sources").upsert({
      source: m.source || "zawity", ext_id: String(m.ext_id), key_ext_id: m.key_ext_id ? String(m.key_ext_id) : null,
      subject: m.subject, grade: +m.grade, semester: m.semester, year: m.year, governorate: m.governorate || null, session: m.session || null,
      title: m.title || null, pages: m.pages || null, pdf_url: m.pdf_url || null, key_url: m.key_url || null, status: "new", error: null, updated_at: new Date().toISOString(),
    }, { onConflict: "source,ext_id" }).select("id").single();
    if (se || !src) return json({ error: "db", message: se?.message }, 500);

    const { data: stRows } = await admin.from("ai_settings").select("key,value");
    const st: Record<string, string> = {};
    (stRows || []).forEach((x: { key: string; value: string }) => { st[x.key] = x.value; });
    // التفريغ قراءةٌ أمينة لا تأليف: نموذجٌ سريع بتفكيرٍ قليل يكفي ويبقى دون مهلة الدالة (~١٢٥ث)
    const model = String(b.model || st.model_exam_bank || "google/gemini-3.8-flash");

    const content: Any[] = [{ type: "text", text: `${m.subject} — الصف ${m.grade} — ${m.semester} — ${m.year}${m.governorate ? " — " + m.governorate : ""}${m.session ? " — " + m.session : ""}` }];
    qi.forEach((u, i) => { content.push({ type: "text", text: `أسئلة ص${i + 1}` }); content.push({ type: "image_url", image_url: { url: u } }); });
    ki.forEach((u, i) => { content.push({ type: "text", text: `نموذج ص${i + 1}` }); content.push({ type: "image_url", image_url: { url: u } }); });
    const r = await orFetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": "Bearer " + apiKey, "Content-Type": "application/json", "HTTP-Referer": "https://khotati.com", "X-Title": "Khotta exam-bank" },
      body: JSON.stringify({ model, messages: [{ role: "system", content: PROMPT }, { role: "user", content }], temperature: 0.1, max_tokens: 20000, reasoning: { effort: "low" }, response_format: { type: "json_object" } }),
    }, { st, task: "exam-bank" });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      const msg = orErrCode(r.status, String(j?.error?.message || "")) || "ai_error";
      await admin.from("exam_bank_sources").update({ status: "error", error: msg }).eq("id", src.id);
      return json({ error: "ai", message: msg }, 502);
    }
    await logAiCost(admin, null, "exam-bank-ingest", "text", model, j?.usage);
    const raw = String(j?.choices?.[0]?.message?.content || "");
    const p = parseAiJson(raw);
    const out: Any = p.ok ? p.value : null;
    const items: Any[] = Array.isArray(out?.items) ? out.items : [];
    if (!items.length) {
      const dbg = { finish: j?.choices?.[0]?.finish_reason, len: raw.length, head: raw.slice(0, 300), tail: raw.slice(-200), usage: j?.usage, model };
      await admin.from("exam_bank_sources").update({ status: "error", error: "no_items " + JSON.stringify(dbg).slice(0, 900) }).eq("id", src.id);
      return json({ error: "no_items", dbg }, 502);
    }

    // ── نسبة المفردة إلى درسها: تصنيفٌ من المضمون + قرائن الرمز والصفحة ──
    const P = await placer(admin, { subject: m.subject, grade: +m.grade, semester: m.semester });
    const cls = await classify(apiKey, st, model, P.rows, items, P.codeOf, admin).catch(() => null);

    await admin.from("exam_bank_items").delete().eq("source_id", src.id);
    const recs = items.map((it: Any, i: number) => {
      return {
        source_id: src.id, subject: m.subject, grade: +m.grade, semester: m.semester,
        item_no: toAr(String(it.item_no ?? "").trim() || "?"), stem: String(it.stem || "").trim() || "—",
        parts: Array.isArray(it.parts) && it.parts.length ? it.parts : null,
        choices: Array.isArray(it.choices) && it.choices.length ? it.choices : null,
        figure: String(it.figure || "").trim() || null, q_page: parseInt(toEn(it.q_page)) || null,
        answer: String(it.answer ?? "").trim() || null, guidance: String(it.guidance ?? "").trim() || null,
        marks: parseFloat(toEn(it.marks)) || null, book_page: parseInt(toEn(it.book_page)) || null,
        outcome: String(it.outcome || "").trim() || null,
        ao: AO[String(it.level_cog || "").trim()] || null, level: LV[String(it.level_diff || "").trim()] || null,
        type: TYPES.includes(it.type) ? it.type : null,
        q_box: Array.isArray(it.q_box) && it.q_box.length === 4 && it.q_box.every((v: unknown) => Number.isFinite(+toEn(String(v)))) ? it.q_box.map((v: unknown) => Math.max(0, Math.min(1000, +toEn(String(v))))) : null,
        ...P.finalize(it, cls?.get(i)),
      };
    });
    const { data: ins, error: ie } = await admin.from("exam_bank_items").insert(recs).select("id,q_page,q_box").order("id");
    if (ie) { await admin.from("exam_bank_sources").update({ status: "error", error: ie.message }).eq("id", src.id); return json({ error: "db", message: ie.message }, 500); }
    await admin.from("exam_bank_sources").update({ status: "done", items: recs.length, model, total_marks: parseInt(toEn(out.total_marks)) || null, updated_at: new Date().toISOString() }).eq("id", src.id);
    const sum = recs.reduce((a: number, x: Any) => a + (x.marks || 0), 0);
    const matches: Record<string, number> = {};
    recs.forEach((x: Any) => { matches[x.match] = (matches[x.match] || 0) + 1; });
    // للسكربت: يقصّ صورة كل مفردة من صفحتها ويرفعها إلى exam-bank/{source}/{id}.jpg
    return json({ ok: true, source_id: src.id, boxes: ins || [], items: recs.length, marks_sum: sum, total_marks: out.total_marks ?? null, matches, usage: j?.usage || null });
  } catch (e) {
    console.error("exam-bank-ingest", e);
    return json({ error: "server", message: String((e as Error).message) }, 500);
  }
});
