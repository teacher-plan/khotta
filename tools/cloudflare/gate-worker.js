// khotta-gate: حماية صفحة الاشتراك من الطلبات الآلية (٢ يناير ٢٠٢٧).
// المتصفّح يرسل رمز Turnstile ورقم الهاتف، فنتحقّق من الرمز لدى Cloudflare ونعيد «تصريحاً» موقّعاً لهذا الرقم وحده، مدته ٥ دقائق.
// دالة subscribe في Supabase تقبل الطلب بالتصريح فقط، وتتحقّق منه بالمفتاح العام.
// البديل حين لا تُحمَّل Turnstile في شبكة المعلّم: /_gate/task يعطي مسألة موقّعة لرقمه، يحلّها هاتفه (sha256 بعدد BITS أصفار)،
// فيعيدها إلى /_gate/pass. والحدّ LIMIT تصريحاً لكل شبكة في الساعة، يعدّه الكائن Quota.
// الأسرار (في Worker وحده): TURNSTILE_SECRET، وGATE_KEY = مفتاح Ed25519 الخاص (pkcs8 بترميز base64).
const ORIGINS = new Set(["https://khotati.com", "https://www.khotati.com"]);
const b64 = (u) => btoa(String.fromCharCode(...new Uint8Array(u))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const un = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const BITS = 18, LIMIT = 20, HOUR = 3600e3;
const enc = (s) => new TextEncoder().encode(s);
const un64 = (s) => un(s.replace(/-/g, "+").replace(/_/g, "/"));
const hmac = (env) => crypto.subtle.importKey("raw", enc("task|" + env.GATE_KEY), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
// الشبكة: عنوان IPv4 كاملاً، أو أول ٦٤ بت من IPv6
const net = (ip) => ip.includes(":") ? ip.split("::")[0].split(":").slice(0, 4).join(":") : ip;
async function solved(env, phone, task, n) {
  const [p, sig, more] = String(task).split(".");
  if (!p || !sig || more !== undefined || !/^\d{1,12}$/.test(String(n))) return false;
  try {
    if (!await crypto.subtle.verify("HMAC", await hmac(env), un64(sig), enc(p))) return false;
    const x = JSON.parse(new TextDecoder().decode(un64(p)));
    if (x.a !== "task" || x.phone !== phone || !(x.exp > Date.now())) return false;
    const h = new DataView(await crypto.subtle.digest("SHA-256", enc(p + ":" + n)));
    return h.getUint32(0) >>> (32 - BITS) === 0;
  } catch { return false; }
}
async function grant(env, phone) {
  const key = await crypto.subtle.importKey("pkcs8", un(env.GATE_KEY), { name: "Ed25519" }, false, ["sign"]);
  const p = b64(enc(JSON.stringify({ a: "subscribe", phone, exp: Date.now() + 3e5 })));
  return p + "." + b64(await crypto.subtle.sign("Ed25519", key, enc(p)));
}
export class Quota {
  constructor(state) { this.s = state.storage; }
  async fetch() {
    const now = Date.now(), a = ((await this.s.get("t")) || []).filter((x) => x > now - HOUR), ok = a.length < LIMIT;
    if (ok) { a.push(now); await this.s.put("t", a); await this.s.setAlarm(now + HOUR); }
    return Response.json({ ok });
  }
  async alarm() { await this.s.deleteAll(); }
}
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
    if (!/^[79]\d{7}$/.test(phone)) return out({ error: "bad_input" }, 400);
    const ip = req.headers.get("CF-Connecting-IP") || "";
    if (new URL(req.url).pathname.endsWith("/task")) {
      const p = b64(enc(JSON.stringify({ a: "task", phone, exp: Date.now() + 3e5, r: crypto.randomUUID() })));
      return out({ task: p + "." + b64(await crypto.subtle.sign("HMAC", await hmac(env), enc(p))), bits: BITS });
    }
    if (b.task) {
      if (!await solved(env, phone, b.task, b.n)) return out({ error: "bad_task" }, 403);
      const q = await (await env.QUOTA.get(env.QUOTA.idFromName(net(ip))).fetch("https://quota/")).json();
      if (!q.ok) return out({ error: "rate_limited" }, 429);
      return out({ pass: await grant(env, phone) });
    }
    if (!token || token.length > 2048) return out({ error: "bad_input" }, 400);
    let v; try {
      const f = new FormData(); f.set("secret", env.TURNSTILE_SECRET); f.set("response", token);
      if (ip) f.set("remoteip", ip);
      v = await (await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: f })).json();
    } catch { return out({ error: "verify_unavailable" }, 502); }
    if (!v.success || (v.hostname && !/^(www\.)?khotati\.com$/.test(v.hostname)) || (v.action && v.action !== "subscribe")) return out({ error: "not_human" }, 403);
    return out({ pass: await grant(env, phone) });
  },
};
