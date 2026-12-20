// Edge Function: whiteboard-tts
// صوت «السبورة الذكية»: يحوّل جملة الشرح إلى صوت بنموذج ElevenLabs Flash، ويحفظه في R2
// باسمٍ مشتقّ من النص نفسه — فالجملة نفسها لا تُدفع مرتين أبداً (دروس المنهج تُعاد لكل الطلاب مجاناً).
//
// الأسرار: ELEVENLABS_API_KEY (إلزامي)، ELEVENLABS_VOICE_ID (اختياري — أو ai_settings.whiteboard_voice)
// إن غاب المفتاح يعيد {error:"tts_not_configured"} فيرجع المتصفح إلى صوت الجهاز المجاني.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { takeQuota, logAiCost } from "../_shared/quota.ts";
import { r2Put, r2Exists, r2PublicUrl, r2Ready } from "../_shared/r2.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const MODEL = "eleven_flash_v2_5";

async function sha(text: string) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 40);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const jwt = (req.headers.get("Authorization") || "").replace("Bearer ", "");
    if (!jwt) return json({ error: "unauthorized" }, 401);
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: { user }, error: userErr } = await admin.auth.getUser(jwt);
    if (userErr || !user) return json({ error: "unauthorized" }, 401);

    const apiKey = Deno.env.get("ELEVENLABS_API_KEY");
    if (!apiKey || !r2Ready()) return json({ error: "tts_not_configured" }, 503);

    const { data: rows } = await admin.from("ai_settings").select("key,value");
    const st: Record<string, string> = {};
    (rows || []).forEach((r: { key: string; value: string }) => { st[r.key] = r.value; });
    const voice = st.whiteboard_voice || Deno.env.get("ELEVENLABS_VOICE_ID") || "";
    if (!voice) return json({ error: "tts_not_configured" }, 503);

    const b = await req.json().catch(() => ({}));
    const text = String(b.text || "").replace(/\s+/g, " ").trim().slice(0, 500);
    if (!text) return json({ error: "empty" }, 400);

    // ١) المخبأ: نفس الصوت + نفس النموذج + نفس النص ⇒ نفس الملف، بلا تكلفة ولا حصّة
    const key = `whiteboard-tts/${await sha(voice + "|" + MODEL + "|" + text)}.mp3`;
    if (await r2Exists(key)) return json({ url: r2PublicUrl(key), cached: true });

    // ٢) جملة جديدة: تُحسب من حصّة المعلّم كبقية التوليد
    const quota = await takeQuota(admin, user.id, user.email || "", "text", st, { skipRateLimit: true });
    if (!quota.ok) return json({ error: quota.error || "quota_exceeded" }, 429);

    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voice)}?output_format=mp3_44100_64`, {
      method: "POST",
      headers: { "xi-api-key": apiKey, "Content-Type": "application/json", "Accept": "audio/mpeg" },
      body: JSON.stringify({
        text, model_id: MODEL, language_code: "ar",
        voice_settings: { stability: 0.5, similarity_boost: 0.75, speed: 0.95 },
      }),
    });
    if (!r.ok) {
      const m = (await r.text().catch(() => "")).slice(0, 200);
      console.error(`elevenlabs ${r.status}: ${m}`);
      return json({ error: r.status === 401 || /quota|credit/i.test(m) ? "no_credit" : "provider_error" }, 502);
    }
    const audio = new Uint8Array(await r.arrayBuffer());
    const url = await r2Put(key, audio, "audio/mpeg");
    if (!url) return json({ error: "storage_error" }, 500);

    // ElevenLabs لا يعيد سعراً، بل عدد الأحرف المحتسبة (character-cost)؛ نضربه في سعر الألف حرف
    // المضبوط في ai_settings.tts_usd_per_1k (افتراضياً ٠٫٠٥$ — أعلى سعرٍ منشور لـ Flash، تقديرٌ محافظ).
    const chars = Number(r.headers.get("character-cost")) || text.length;
    const per1k = parseFloat(st.tts_usd_per_1k || "") || 0.05;
    await logAiCost(admin, user.id, "whiteboard-tts", "text", MODEL, { cost: (chars / 1000) * per1k });
    return json({ url, cached: false });
  } catch (e) {
    console.error("whiteboard-tts", String(e));
    return json({ error: "server_error" }, 500);
  }
});
