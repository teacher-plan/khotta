// Edge Function: lesson-source — يبني «مصدر الدرس» (النسخة الأمّ + نسخ الاختبار/الألعاب/التحضير/الملخّص)
// لدرسٍ واحد في كل طلب (حدّ زمن الدالة). المرحلة الأولى: حسابات المختبر ومفتاح الخدمة (تجربة من GitHub).
// انظر _shared/lessonSource.ts.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { isServiceRoleRequest } from "../_shared/adminGuard.ts";
import { curFor, lessonBookImages, readCache } from "../_shared/lessonExtract.ts";
import { buildMaster, deriveVersion, srcKey, MASTER_VERSION, VERSIONS, type SrcKind } from "../_shared/lessonSource.ts";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-lab-as", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
// deno-lint-ignore no-explicit-any
type Any = any;
const LAB_EMAILS = ["xx@y.com", "teacherplane2026project@gmail.com"];
const KINDS: SrcKind[] = ["exam", "games", "prep", "summary"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const auth = req.headers.get("Authorization") || "";
    if (!auth) return json({ error: "unauthorized" }, 401);
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    let user: Any = null;
    const labAs = (req.headers.get("x-lab-as") || "").trim().toLowerCase();
    if (labAs && isServiceRoleRequest(req)) {
      if (!LAB_EMAILS.includes(labAs)) return json({ error: "forbidden" }, 403);
      const { data } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
      user = (data?.users || []).find((u: Any) => String(u.email || "").toLowerCase() === labAs) || null;
    } else {
      const { data: { user: u } } = await admin.auth.getUser(auth.replace("Bearer ", ""));
      user = u;
    }
    if (!user) return json({ error: "unauthorized" }, 401);
    if (!LAB_EMAILS.includes(String(user.email || "").toLowerCase())) return json({ error: "forbidden" }, 403);
    const apiKey = Deno.env.get("OPENROUTER_API_KEY");
    if (!apiKey) return json({ error: "server_not_configured" }, 500);

    const b = await req.json().catch(() => ({}));
    const grade = parseInt(b.grade) || 0, subject = String(b.subject || ""), semester = String(b.semester || "");
    const cur = await curFor(admin, grade, subject, String(b.unit || ""), String(b.lesson || ""), semester || undefined);
    if (!cur) return json({ error: "lesson_not_found" }, 400);
    const kinds: SrcKind[] = (Array.isArray(b.kinds) && b.kinds.length ? b.kinds : KINDS).filter((k: string) => KINDS.includes(k as SrcKind));
    const { data: stRows } = await admin.from("ai_settings").select("key,value");
    const st: Record<string, string> = {};
    (stRows || []).forEach((x: { key: string; value: string }) => { st[x.key] = x.value; });
    const meta = { grade, subject, semester: cur.semester, userId: user.id };
    const T0 = Date.now();
    // force: «all» يعيد قراءة الصفحات، و«versions» يعيد اشتقاق النسخ من الأمّ المخزّنة فقط
    let master: Any = b.force === "all" ? null : await readCache(admin, srcKey(cur.id, "master"));
    if (!(master && master.v === MASTER_VERSION && master.data))
      master = await buildMaster(admin, st, apiKey, cur, await lessonBookImages(admin, cur, grade, subject, 22), { ...meta, force: true });
    if (!master) return json({ error: "master_failed" }, 502);
    const tM = Date.now() - T0;
    // stage «master»: القراءة وحدها (حدّ زمن الدالة)، ثم طلبٌ ثانٍ للنسخ من الأمّ المخزّنة
    if (b.stage === "master") return json({ cur: { id: cur.id, lesson: cur.lesson, unit: cur.unit }, master, ms: { master: tM } });
    const out: Record<string, Any> = {};
    await Promise.all(kinds.map(async (k) => {
      if (!b.force) { const c = await readCache(admin, srcKey(cur.id, k)); if (c && c.v === VERSIONS[k] && c.data) { out[k] = c; return; } }
      out[k] = await deriveVersion(admin, st, apiKey, cur, master, k, meta);
    }));
    return json({ cur: { id: cur.id, lesson: cur.lesson, unit: cur.unit }, master, ms: { master: tM, total: Date.now() - T0 }, versions: out });
  } catch (e) {
    console.error("lesson-source", e);
    return json({ error: "server", message: String((e as Error).message || e) }, 500);
  }
});
