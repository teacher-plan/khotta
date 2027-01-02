// التحقّق من تصريح khotta-gate (tools/cloudflare/gate-worker.js). هذا المفتاح عامّ وليس سرّاً.
const PUB = "YDN1Ww/NKAvWfqB4Tx+/ZvSbjMh9mJIrcYuo4ByQ/HA=";
const un = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
export async function passOk(pass: unknown, action: string, phone: string): Promise<boolean> {
  try {
    const [p, sig, more] = String(pass || "").split(".");
    if (!p || !sig || more !== undefined) return false;
    const key = await crypto.subtle.importKey("raw", un(PUB), { name: "Ed25519" }, false, ["verify"]);
    if (!await crypto.subtle.verify("Ed25519", key, un(sig), new TextEncoder().encode(p))) return false;
    const x = JSON.parse(new TextDecoder().decode(un(p)));
    return x.a === action && x.phone === phone && Number(x.exp) > Date.now();
  } catch { return false; }
}
