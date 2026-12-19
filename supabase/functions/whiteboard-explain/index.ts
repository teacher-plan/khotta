// Edge Function: whiteboard-explain
// «السبورة الذكية» — يشرح Claude سؤالاً رياضياً (نصّاً أو صورة) على السبورة خطوةً خطوة.
// لا يرسم النموذج إحداثيات: يكتب خطواتٍ «معنوية» (عنوان، سطر، معادلة، شريط كسور، جدول)
// وكل خطوة معها جملة الشرح المنطوقة، والمتصفح هو الذي يصفّها ويحرّكها (whiteboard/engine.js).
// الخطوات تُبثّ سطراً سطراً (NDJSON) فتبدأ الكتابة على السبورة قبل أن ينتهي النموذج.
//
// النموذج: anthropic/claude-sonnet-5.5 عبر OpenRouter (قابل للتغيير من ai_settings: model_whiteboard)
// الأسرار: OPENROUTER_API_KEY — الحصّة والتكلفة كبقية دوال التوليد (takeQuota / logAiCost)
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { takeQuota, logAiCost } from "../_shared/quota.ts";
import { orFetch, orErrCode, pickModel } from "../_shared/ai.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const SYSTEM = `أنت معلّم رياضيات عُماني تشرح لطلاب الصفوف ٥–١٢ على سبورة بيضاء ضيّقة (عرض شاشة هاتف).
تكتب الشرح خطوةً خطوة، وكل خطوة سطرُ JSON مستقلّ (JSON Lines) — لا شيء غير هذه الأسطر: لا مقدّمة ولا \`\`\` ولا تعليق.

كل سطر كائن فيه:
- "say": جملة الشرح المنطوقة بالعربية الفصحى المبسّطة (١٠–٢٥ كلمة)، تُقرأ بصوت المعلّم وتظهر تحت السبورة. اكتب الأعداد فيها كلماتٍ لا أرقاماً («ثلاثة أرباع» لا «٣/٤») لأنها تُنطق.
- "do": ما يُكتب على السبورة مع الجملة، واحد من:
  • "title" مع "text": عنوان الدرس/المسألة (مرة واحدة في البداية، ٢–٥ كلمات).
  • "line" مع "text": سطر نصّي قصير (حتى ٩ كلمات). اختياري "color": "red" للتنبيه، "green" للنتيجة، "blue" للتوضيح.
  • "eq" مع "t": معادلة كقائمة رموز بترتيب القراءة. الرمز إمّا نصّ ("٣"، "+"، "−"، "×"، "÷"، "="، "س"، كلمة قصيرة مثل "إذن:")
      أو كسر {"n":"١","d":"٣"} (اختياري "color") أو {"box":true} ليُحاط الرمز السابق بإطار أحمر (للناتج النهائي).
      الكسر نفسه قد يحوي عملية: {"n":"١ × ٤","d":"٣ × ٤"}. اختياري "color" للمعادلة كلها.
      لا تتجاوز ٩ رموز في المعادلة الواحدة — قسّم الطويلة على سطرين.
  • "bar" مع "n" و"d": شريط مقسوم إلى d أجزاء متساوية يُظلَّل منها n (d بين ٢ و١٢). اختياري "extra": أجزاء إضافية بلون ثانٍ، و"label": كلمة قصيرة بجانبه.
  • "table" مع "rows": جدول صغير، الصف الأول عناوين، حتى ٣ أعمدة و٥ صفوف، خلايا قصيرة.
  • "none": كلام بلا كتابة (للتشجيع أو للسؤال).

قواعد:
- الأرقام على السبورة عربية مشرقية (٠١٢٣٤٥٦٧٨٩) وفاصلة الأعداد «،». العمليات تُكتب من اليمين لليسار بترتيب القراءة العربي.
- ابدأ بـ title، ثم افهم المطلوب، ثم الحلّ بخطوات صغيرة واضحة (أنا أفعل أمامك)، وأنهِ بسطر النتيجة النهائية بالأخضر مع إطار {"box":true}.
- ٦ إلى ١٤ خطوة. استعمل "bar" أو "table" حين يوضّح ذلك الفكرة (الكسور، المضاعفات، النسب).
- إن كانت في الصورة عدة أسئلة فاشرح أولها فقط وقل ذلك في أول جملة.
- إن لم يكن السؤال رياضياً أو لم تُقرأ الصورة، فأخرج سطراً واحداً: {"say":"<اعتذار قصير ولماذا>","do":"none"}.
- تحقّق من صحة كل عملية حسابية قبل كتابتها.

مثال سطرين:
{"say":"نريد أن نجد ناتج جمع ثلث وربع.","do":"eq","t":["نريد:",{"n":"١","d":"٣"},"+",{"n":"١","d":"٤"}]}
{"say":"هذا شريط مقسوم إلى ثلاثة أجزاء، ظلّلنا جزءاً واحداً.","do":"bar","n":1,"d":3,"label":"ثلث"}`;

// ═ التحقّق من الخطوة: ما يخرج عن المخطّط يُهذَّب أو يُسقط، فلا يصل المتصفحَ شيءٌ لا يفهمه ═
const s = (v: unknown, max: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const COLORS = new Set(["red", "green", "blue", "ink"]);
// deno-lint-ignore no-explicit-any
function cleanStep(o: any): Record<string, unknown> | null {
  if (!o || typeof o !== "object") return null;
  const say = s(o.say, 400);
  const color = COLORS.has(o.color) ? o.color : undefined;
  switch (o.do) {
    case "title": case "line": {
      const text = s(o.text, 90);
      return text ? { say, do: o.do, text, color } : (say ? { say, do: "none" } : null);
    }
    case "eq": {
      if (!Array.isArray(o.t)) return null;
      // deno-lint-ignore no-explicit-any
      const t = o.t.slice(0, 14).map((k: any) => {
        if (typeof k === "string" || typeof k === "number") return s(k, 40);
        if (k && k.box === true) return { box: true };
        if (k && (k.n !== undefined || k.d !== undefined)) {
          return { n: s(k.n, 24), d: s(k.d, 24), color: COLORS.has(k.color) ? k.color : undefined };
        }
        return null;
      }).filter((k: unknown) => k !== null && k !== "");
      // الإطار لا يأتي أولاً (لا شيء قبله يحيط به)
      while (t.length && t[0]?.box) t.shift();
      return t.length ? { say, do: "eq", t, color } : null;
    }
    case "bar": {
      const d = Math.round(Number(o.d)), n = Math.round(Number(o.n)), extra = Math.round(Number(o.extra) || 0);
      if (!(d >= 2 && d <= 24) || !(n >= 0 && n <= d)) return null;
      return { say, do: "bar", n, d, extra: Math.max(0, Math.min(extra, d - n)), label: s(o.label, 14) || undefined };
    }
    case "table": {
      if (!Array.isArray(o.rows) || !o.rows.length) return null;
      const cols = Math.min(3, Math.max(...o.rows.map((r: unknown) => Array.isArray(r) ? r.length : 0)));
      if (!cols) return null;
      const rows = o.rows.slice(0, 6).filter(Array.isArray)
        .map((r: unknown[]) => Array.from({ length: cols }, (_, i) => s(r[i], 24)));
      return { say, do: "table", rows };
    }
    case "none": default:
      return say ? { say, do: "none" } : null;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const jwt = (req.headers.get("Authorization") || "").replace("Bearer ", "");
    if (!jwt) return json({ error: "unauthorized" }, 401);
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: { user }, error: userErr } = await admin.auth.getUser(jwt);
    if (userErr || !user) return json({ error: "unauthorized" }, 401);
    if (!Deno.env.get("OPENROUTER_API_KEY")) return json({ error: "server_not_configured" }, 500);

    const { data: rows } = await admin.from("ai_settings").select("key,value");
    const st: Record<string, string> = {};
    (rows || []).forEach((r: { key: string; value: string }) => { st[r.key] = r.value; });
    if (st.generator_enabled === "0") return json({ error: "disabled" }, 403);

    const b = await req.json().catch(() => ({}));
    const question = s(b.question, 1000);
    // صورة السؤال data URI مضغوطة من المتصفح؛ نرفض ما ليس صورة أو ما يتجاوز ~٤ ميغابايت
    const image = typeof b.image === "string" && /^data:image\/(png|jpe?g|webp);base64,/.test(b.image) && b.image.length < 5_600_000
      ? b.image : "";
    const grade = s(b.grade, 20);
    if (!question && !image) return json({ error: "empty" }, 400);

    const quota = await takeQuota(admin, user.id, user.email || "", "text", st);
    if (!quota.ok) return quota.error === "quota_unavailable"
      ? json({ error: "quota_unavailable" }, 503)
      : json({ error: quota.error || "quota_exceeded", used: quota.used, limit: quota.limit }, 429);

    const model = pickModel(st, "whiteboard", "anthropic/claude-sonnet-5.5");
    const ask = (grade ? `الصف: ${grade}\n` : "") + (question || "اشرح السؤال الذي في الصورة.");
    const orResp = await orFetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "HTTP-Referer": "https://khotati.com",
        "X-Title": "Khotta Whiteboard",
      },
      body: JSON.stringify({
        model,
        messages: [
          // التعليمات ثابتة تماماً لتُخزَّن مؤقتاً عند المزوّد
          { role: "system", content: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }] },
          { role: "user", content: image
            ? [{ type: "image_url", image_url: { url: image } }, { type: "text", text: ask }]
            : ask },
        ],
        max_tokens: 3500,
        stream: true,
        usage: { include: true },
        reasoning: { effort: "low" },
        provider: { sort: "throughput" },
      }),
    }, { st, task: "chat" });

    if (!orResp.ok) {
      const j = await orResp.json().catch(() => ({}));
      const m = String(j?.error?.message || j?.message || "");
      console.error(`openrouter ${orResp.status} في whiteboard-explain: ${m}`);
      return json({ error: orErrCode(orResp.status, m) }, 502);
    }

    const enc = new TextEncoder(), dec = new TextDecoder();
    const src = orResp.body!.getReader();
    const out = new ReadableStream({
      async start(ctrl) {
        const send = (o: unknown) => ctrl.enqueue(enc.encode(JSON.stringify(o) + "\n"));
        let sse = "", text = "", usage: unknown = null, steps = 0;
        // كل سطرٍ مكتمل من ردّ النموذج = خطوة؛ يُرسَل فور اكتماله
        const flush = (final = false) => {
          let nl;
          while ((nl = text.indexOf("\n")) >= 0 || (final && text.trim())) {
            const raw = (nl >= 0 ? text.slice(0, nl) : text).trim();
            text = nl >= 0 ? text.slice(nl + 1) : "";
            if (!raw || raw.startsWith("```")) continue;
            try {
              const step = cleanStep(JSON.parse(raw));
              if (step && steps < 20) { steps++; send({ step }); }
            } catch { console.warn("whiteboard: سطر غير صالح", raw.slice(0, 120)); }
          }
        };
        try {
          send({ start: true, model });
          for (;;) {
            const { value, done } = await src.read();
            if (done) break;
            sse += dec.decode(value, { stream: true });
            let nl;
            while ((nl = sse.indexOf("\n")) >= 0) {
              const line = sse.slice(0, nl).trim(); sse = sse.slice(nl + 1);
              if (!line.startsWith("data:")) continue;
              const data = line.slice(5).trim();
              if (data === "[DONE]") continue;
              try {
                const j = JSON.parse(data);
                const d = j?.choices?.[0]?.delta?.content;
                if (typeof d === "string" && d) { text += d; flush(); }
                if (j?.usage) usage = j.usage;
              } catch { /* سطر SSE ناقص */ }
            }
          }
          flush(true);
          await logAiCost(admin, user.id, "whiteboard-explain", "text", model, usage);
          send(steps ? { done: true, steps } : { error: "no_reply" });
        } catch (e) {
          console.error("whiteboard stream", String(e));
          send(steps ? { done: true, steps, cut: true } : { error: "provider_error" });
        }
        ctrl.close();
      },
    });
    return new Response(out, { headers: { ...cors, "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-cache" } });
  } catch (e) {
    console.error("whiteboard-explain", String(e));
    return json({ error: "server_error" }, 500);
  }
});
