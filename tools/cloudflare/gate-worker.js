// khotta-gate: حماية صفحة الاشتراك من الطلبات الآلية (٢ يناير ٢٠٢٧).
// المتصفّح يرسل رمز Turnstile ورقم الهاتف، فنتحقّق من الرمز لدى Cloudflare ونعيد «تصريحاً» موقّعاً لهذا الرقم وحده، مدته ٥ دقائق.
// دالة subscribe في Supabase تقبل الطلب بالتصريح فقط، وتتحقّق منه بالمفتاح العام.
// الأسرار (في Worker وحده): TURNSTILE_SECRET، وGATE_KEY = مفتاح Ed25519 الخاص (pkcs8 بترميز base64).
const ORIGINS = new Set(["https://khotati.com", "https://www.khotati.com"]);
const b64 = (u) => btoa(String.fromCharCode(...new Uint8Array(u))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const un = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export default {
  async fetch(req, env) {
    const o = req.headers.get("Origin") || "";
    const H = { "Content-Type": "application/json", "Cache-Control": "no-store", Vary: "Origin",
      ...(ORIGINS.has(o) ? { "Access-Control-Allow-Origin": o, "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" } : {}) };
    const out = (x, status = 200) => new Response(JSON.stringify(x), { status, headers: H });
    if (!ORIGINS.has(o)) return out({ error: "origin" }, 403);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: H });
    if (req.method !== "POST") return out({ error: "method" }, 405);
    let b; try { b = await req.json(); } catch { return out({ error: "bad_json" }, 400); }
    const phone = String(b?.phone || ""), token = String(b?.token || "");
    if (!/^[79]\d{7}$/.test(phone) || !token || token.length > 2048) return out({ error: "bad_input" }, 400);
    let v; try {
      const f = new FormData(); f.set("secret", env.TURNSTILE_SECRET); f.set("response", token);
      const ip = req.headers.get("CF-Connecting-IP"); if (ip) f.set("remoteip", ip);
      v = await (await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: f })).json();
    } catch { return out({ error: "verify_unavailable" }, 502); }
    if (!v.success || (v.hostname && !/^(www\.)?khotati\.com$/.test(v.hostname)) || (v.action && v.action !== "subscribe")) return out({ error: "not_human" }, 403);
    const key = await crypto.subtle.importKey("pkcs8", un(env.GATE_KEY), { name: "Ed25519" }, false, ["sign"]);
    const p = b64(new TextEncoder().encode(JSON.stringify({ a: "subscribe", phone, exp: Date.now() + 3e5 })));
    return out({ pass: p + "." + b64(await crypto.subtle.sign("Ed25519", key, new TextEncoder().encode(p))) });
  },
};
