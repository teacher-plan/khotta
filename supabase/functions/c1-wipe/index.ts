// Edge Function: c1-wipe — زرّ «حذف كل بياناتي» في إعدادات الحساب.
//
// يحذف ما يخصّ صاحب الجلسة وحده: ربط نور، وما شاركه في المكتبة، وملفاته المرفوعة
// (R2 وSupabase)، وألعابه ومحادثاته وأصول دروسه واشتراك إشعاراته. ثم يُفرغ المتصفّحُ
// ملفّه (cycle1_profiles) بعد نجاح هذه الدالة، فإن فشل شيءٌ أعاد المعلّم المحاولة كاملة.
// لا يمسّ: حساب الدخول، والاشتراك، وعضوية المدرسة، وسجلّ الاستهلاك.
//
// صور الملخّصات (c1-preps) التي يستعملها زملاؤه الآن تبقى، لأنها محفوظة عندهم إشارةً لا نسخة.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { AwsClient } from "https://esm.sh/aws4fetch@1.0.20";
import { type R2, wipe } from "./wipe.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

function r2FromEnv(): R2 | null {
  const acc = Deno.env.get("R2_ACCOUNT_ID"), key = Deno.env.get("R2_ACCESS_KEY_ID");
  const sec = Deno.env.get("R2_SECRET_ACCESS_KEY"), bucket = Deno.env.get("R2_BUCKET");
  if (!acc || !key || !sec || !bucket) return null;
  const c = new AwsClient({ accessKeyId: key, secretAccessKey: sec, service: "s3", region: "auto" });
  const base = `https://${acc}.r2.cloudflarestorage.com/${bucket}`;
  return {
    async list(prefix) {
      const keys: string[] = [];
      let token = "";
      do {
        const u = new URL(base);
        u.searchParams.set("list-type", "2");
        u.searchParams.set("prefix", prefix);
        u.searchParams.set("max-keys", "1000");
        if (token) u.searchParams.set("continuation-token", token);
        const r = await c.fetch(u.toString());
        if (!r.ok) throw new Error("r2_list_" + r.status);
        const xml = await r.text();
        for (const m of xml.matchAll(/<Key>([^<]*)<\/Key>/g)) keys.push(m[1].replace(/&amp;/g, "&"));
        token = (xml.match(/<NextContinuationToken>([^<]*)</)?.[1] || "").replace(/&amp;/g, "&");
      } while (token);
      return keys;
    },
    async del(k) {
      const r = await c.fetch(`${base}/${k.split("/").map(encodeURIComponent).join("/")}`, { method: "DELETE" });
      await r.body?.cancel();
      if (!r.ok && r.status !== 404) throw new Error("r2_delete_" + r.status);
    },
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const url = Deno.env.get("SUPABASE_URL")!;
  const userClient = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") || "" } },
  });
  const { data: { user } } = await userClient.auth.getUser();
  if (!user) return json({ error: "unauthorized" }, 401);
  const b = await req.json().catch(() => ({}));
  if (!b || b.confirm !== "delete-my-data") return json({ error: "confirm_required" }, 400);
  const r2 = r2FromEnv();
  if (!r2) return json({ error: "not_configured" }, 503);
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  try {
    return json({ ok: true, ...(await wipe(admin, r2, user.id)) });
  } catch (e) {
    console.error("c1-wipe", user.id, e instanceof Error ? e.message : String(e));
    return json({ error: "wipe_failed" }, 500);
  }
});
