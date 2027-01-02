// khotta-backup: يستقبل النسخة الاحتياطية المشفّرة من GitHub Actions ويحفظها في مخزن R2 خاصّ (khotta-backups).
// لا سرّ مشترك: يتحقّق من هوية السير نفسه (GitHub OIDC)، فلا يقبل إلا db-backup.yml من فرع main في مستودعنا.
// للكتابة فقط: لا مسار للقراءة ولا للحذف. المدة (٣٠ يوماً) قاعدة في المخزن نفسه.
const REPO = "teacher-plan/khotta", WF = `${REPO}/.github/workflows/db-backup.yml@refs/heads/main`, AUD = "khotta-backup", ISS = "https://token.actions.githubusercontent.com";
const un = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const js = (s) => JSON.parse(new TextDecoder().decode(un(s)));
async function allowed(jwt) {
  try {
    const [h, p, s] = jwt.split("."), head = js(h), c = js(p), now = Date.now() / 1000;
    if (head.alg !== "RS256" || c.iss !== ISS || c.aud !== AUD || c.repository !== REPO || c.workflow_ref !== WF || c.ref !== "refs/heads/main" || !(c.exp > now) || c.nbf > now + 60) return false;
    const { keys } = await (await fetch(ISS + "/.well-known/jwks")).json(), k = keys.find((x) => x.kid === head.kid);
    if (!k) return false;
    const key = await crypto.subtle.importKey("jwk", { kty: k.kty, n: k.n, e: k.e, alg: "RS256", ext: true }, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    return await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, un(s), new TextEncoder().encode(h + "." + p));
  } catch { return false; }
}
export default {
  async fetch(req, env) {
    const out = (x, status = 200) => Response.json(x, { status });
    const name = new URL(req.url).pathname.split("/").pop();
    if (req.method !== "PUT" || !/^\d{4}-\d{2}-\d{2}T\d{4}Z\.tar\.gz\.cms$/.test(name)) return out({ error: "bad_request" }, 400);
    if (!await allowed((req.headers.get("Authorization") || "").replace(/^Bearer /, ""))) return out({ error: "forbidden" }, 403);
    const sha = req.headers.get("X-Sha256") || "";
    if (!/^[0-9a-f]{64}$/.test(sha)) return out({ error: "no_sha" }, 400);
    // R2 يرفض الحفظ إن خالف المحتوى البصمة؛ والشرط يمنع استبدال نسخة موجودة
    const o = await env.BUCKET.put("db/" + name, req.body, { sha256: sha, onlyIf: { etagDoesNotMatch: "*" } });
    return o ? out({ key: o.key, size: o.size }) : out({ error: "exists" }, 409);
  },
};
