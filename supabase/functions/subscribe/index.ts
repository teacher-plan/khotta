// طلب الاشتراك من subscribe.html: يُقبل بتصريح Turnstile فقط (khotta-gate)، ثم يُحفظ بـ submit_subscription.
// الدالة في القاعدة لم تعد مفتوحة للزوار (20270102_subscribe_gate.sql)، فلا طريق إليها إلا من هنا.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { passOk } from "../_shared/gatePass.ts";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
// 200 دائماً مع error في الردّ: الصفحة تقرأ السبب مباشرة
const json = (b: unknown) => new Response(JSON.stringify(b), { headers: { ...cors, "Content-Type": "application/json" } });
const KNOWN = ["rate_limited", "invalid_phone", "invalid_plan", "invalid_input", "invalid_setup", "account_expired", "already_active"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method" });
  try {
    // deno-lint-ignore no-explicit-any
    const b: any = await req.json().catch(() => ({}));
    const phone = String(b?.p_phone || "");
    if (!await passOk(b?.pass, "subscribe", phone)) return json({ error: "not_human" });
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data, error } = await admin.rpc("submit_subscription", { p_name: b.p_name, p_phone: phone, p_school: b.p_school, p_plan: b.p_plan, p_setup: b.p_setup, p_gender: b.p_gender, p_ref: b.p_ref });
    if (error) {
      const k = KNOWN.find((x) => error.message.includes(x));
      if (!k) console.error("subscribe", error.message);
      return json({ error: k || "server" });
    }
    return json(data);
  } catch (e) { console.error("subscribe", String(e)); return json({ error: "server" }); }
});
