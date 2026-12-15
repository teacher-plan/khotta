// v2026.11.14 ════════════════════════════════════════════════════════════════
// Edge Function: c1-push — إشعارات الهاتف (Web Push) لمنصّة الحلقة الأولى
//
// من المتصفح (جلسة المعلّم): key · subscribe · unsubscribe · prefs · test
// من القاعدة (مفتاح الخدمة، عبر c1_push_call):
//   • notif   — رسالة إدارة أو استبيان أُدرج في c1_notifications ← إشعار فوري لصاحبه
//   • morning — ٦:٣٠ص: حصص اليوم ودروسها من جدول المعلّم وخطته
//   • reg     — (٤ ديسمبر) تسجيلٌ جديد في pre_registrations ← إشعار لأجهزة المشرف التي فعّلت «تنبيهات التسجيل»
//   • evening — ٧:٣٠م: دروس الغد التي لم يُنشأ لها تحضير بعد (لا يُرسل شيئاً إن كانت كلها جاهزة)
// السرّان: VAPID_PUBLIC_KEY (base64url) وVAPID_PRIVATE_JWK (JWK) — يضعهما تشغيل set-vapid-keys.
// ════════════════════════════════════════════════════════════════
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { sendPush, type PushSub, type Vapid } from "../_shared/webpush.ts";
import { isServiceRoleRequest } from "../_shared/adminGuard.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
}
// deno-lint-ignore no-explicit-any
type Any = any;

const APP_URL = "https://khotati.com/cycle1.html";
const DAYS = ["sun", "mon", "tue", "wed", "thu"];
const AR = (v: number | string) => String(v).replace(/\d/g, (c) => "٠١٢٣٤٥٦٧٨٩"[+c]);
const DEF_PREFS = { msgs: true, morning: true, evening: true };
// لوحة الإدارة: تنبيهات التسجيل تُفعَّل لكل جهازٍ على حدة (prefs.reg) — للمشرف وحده
const ADMIN_EMAIL = "teacherplane2026project@gmail.com";
const ADMIN_URL = "https://khotati.com/manager.html";
const STAGE_LBL: Record<string, string> = {
  "cycle1": "الحلقة الأولى (١–٤)", "5-12": "الصفوف ٥–١٢", "5-9": "الحلقة الثانية (٥–٩)", "10-12": "ما بعد الأساسي (١٠–١٢)",
};
const PLAN_LBL: Record<string, string> = { full: "الباقة الكاملة", trainee: "باقة المعلّم المتدرّب" };

function vapid(): Vapid | null {
  const pub = Deno.env.get("VAPID_PUBLIC_KEY") || "";
  const priv = Deno.env.get("VAPID_PRIVATE_JWK") || "";
  if (!pub || !priv) return null;
  try { return { publicKey: pub, privateJwk: JSON.parse(priv), subject: "mailto:teacherplane2026project@gmail.com" }; } catch { return null; }
}

// تاريخ مسقط (UTC+4) بعد إزاحة أيام: [YYYY-MM-DD، رقم اليوم 0=الأحد]
function mct(addDays = 0): [string, number] {
  const d = new Date(Date.now() + 4 * 3600e3 + addDays * 864e5);
  return [d.toISOString().slice(0, 10), d.getUTCDay()];
}

// حصص يومٍ من جدول المعلّم مع الدرس التالي لكل شعبةٍ ومادّة
function dayLessons(data: Any, dayIdx: number) {
  const dayId = DAYS[dayIdx];
  if (!dayId) return [];
  const row = ((data.timetable || {}).schedule || {})[dayId] || {};
  const classes: Record<string, Any> = {};
  (data.grades || []).forEach((g: Any) => (g.classes || []).forEach((c: Any) => { classes[c.id] = { ...c, grade: g.num }; }));
  const state = data.plan_state || {};
  const out: Any[] = [];
  for (const p of Object.keys(row).map(Number).sort((a, b) => a - b)) {
    const v = row[p];
    if (!v || !v.c) continue;
    const cls = classes[v.c];
    if (!cls) continue;
    const subj = v.s || (cls.subjects || [])[0] || "";
    const units = ((data.plan_units || {})[`${cls.grade}|${subj}`]) || [];
    let next: Any = null;
    for (const u of units) {
      for (const l of (u.lessons || [])) {
        const st = state[l.id] || {};
        if (!st.done && !(st.classes || {})[v.c]) { next = { ...l, prep: !!st.prep }; break; }
      }
      if (next) break;
    }
    out.push({ p, cls: cls.name, subj, lesson: next });
  }
  return out;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const token = (req.headers.get("Authorization") || "").replace("Bearer ", "");
    const b: Any = await req.json().catch(() => ({}));
    const v = vapid();

    // إرسالٌ لكل أجهزة مستخدم، مع حذف الاشتراكات المنتهية
    const pushUser = async (userId: string, pref: string | null, data: Any, topic?: string) => {
      const { data: subs } = await admin.from("c1_push_subs").select("endpoint,sub,prefs").eq("user_id", userId);
      let sent = 0;
      for (const s of subs || []) {
        const pr = { ...DEF_PREFS, ...(s.prefs || {}) };
        if (pref && !(pr as Any)[pref]) continue;
        try {
          const r = await sendPush(s.sub as PushSub, data, v!, { topic, urgency: pref === "msgs" || topic === "period" ? "high" : "normal" });
          if (r.ok) { sent++; await admin.from("c1_push_subs").update({ last_ok: new Date().toISOString() }).eq("endpoint", s.endpoint); }
          else if (r.gone) await admin.from("c1_push_subs").delete().eq("endpoint", s.endpoint);
          else console.warn("push", r.status, r.text);
        } catch (e) { console.warn("push err", String(e)); }
      }
      return sent;
    };

    // ══ نداءات القاعدة (مفتاح الخدمة) ══
    // للمشروع صيغتان لمفتاح الخدمة (JWT قديم و«sb_secret_…»)، فالتحقّق بالصلاحية لا بالحروف (adminGuard)
    if ((await isServiceRoleRequest(req))) {
      if (!v) return json({ error: "vapid_missing" }, 500);
      const mode = String(b.mode || "");

      if (mode === "notif") {
        const { data: n } = await admin.from("c1_notifications").select("*").eq("id", String(b.id || "")).maybeSingle();
        if (!n || !n.user_id) return json({ ok: true, skipped: true });
        if (n.kind === "prep") {
          // التحضير الذي أُعِدّ في الخلفية (c1-prep-job) — يصل وإن كانت المنصّة مغلقة
          const ok = String(n.message || "").startsWith("✅");
          const sent = await pushUser(n.user_id, null, { title: ok ? "✅ التحضير جاهز" : "⚠️ تعذّر إعداد التحضير",
            body: String(n.message || "").replace(/^[✅⚠️]️?\s*/u, "").slice(0, 180), url: APP_URL + "#plan", tag: "c1-prep-" + n.id }, "prep");
          return json({ ok: true, sent });
        }
        const title = n.kind === "survey" ? "📋 استبيان جديد من الإدارة" : "📩 رسالة من الإدارة";
        const body = String(n.message || "").replace(/^(رسالة (خاصة )?جديدة من الإدارة|استبيان جديد):\s*/, "").slice(0, 180);
        const sent = await pushUser(n.user_id, "msgs", { title, body, url: APP_URL + "#msgs", tag: "c1-msg-" + n.id }, "msg");
        return json({ ok: true, sent });
      }

      // تشخيص: إشعارٌ تجريبي لكل أجهزة «تنبيهات التسجيل» مع حالة كل جهاز (من القاعدة فقط)
      if (mode === "regtest") {
        const { data: subs } = await admin.from("c1_push_subs").select("endpoint,sub").eq("prefs->>reg", "true");
        const out: Any[] = [];
        for (const s of subs || []) {
          const r = await sendPush(s.sub as PushSub, { title: "🔔 لوحة الإدارة", body: "تنبيهات التسجيل تعمل على هذا الجهاز ✅", url: ADMIN_URL + "?page=referrals",
            icon: "/khottah_admin_icon_192.png", tag: "adm-test" }, v, { topic: "reg", urgency: "high" }).catch((e) => ({ ok: false, status: 0, text: String(e) }));
          out.push({ host: new URL(s.endpoint).host, ok: r.ok, status: r.status, text: (r as Any).text });
        }
        return json({ ok: true, results: out });
      }

      if (mode === "reg") {
        const { data: r } = await admin.from("pre_registrations").select("id,name,phone,stage,plan,school,gender,referred_by")
          .eq("id", b.id).maybeSingle();
        if (!r) return json({ ok: true, skipped: true });
        const { data: subs } = await admin.from("c1_push_subs").select("endpoint,sub").eq("prefs->>reg", "true");
        const { count } = await admin.from("pre_registrations").select("id", { count: "exact", head: true });
        const who = r.gender === "f" ? "معلّمة" : "معلّم";
        const body = [String(r.name || "بلا اسم").slice(0, 60),
          [STAGE_LBL[String(r.stage || "")] || "", PLAN_LBL[String(r.plan || "")] || ""].filter(Boolean).join(" · "),
          [r.school ? String(r.school).slice(0, 50) : "", r.phone ? AR(String(r.phone)) : ""].filter(Boolean).join(" · "),
          r.referred_by ? "عبر رابط صديق" : ""].filter(Boolean).join("\n");
        let sent = 0;
        for (const s of subs || []) {
          try {
            const res = await sendPush(s.sub as PushSub, { title: `🎉 تسجيل جديد: ${who}${count ? ` (رقم ${AR(count)})` : ""}`, body,
              url: ADMIN_URL + "?page=referrals", icon: "/khottah_admin_icon_192.png", tag: "adm-reg-" + r.id }, v, { topic: "reg", urgency: "high" });
            if (res.ok) { sent++; await admin.from("c1_push_subs").update({ last_ok: new Date().toISOString() }).eq("endpoint", s.endpoint); }
            else if (res.gone) await admin.from("c1_push_subs").delete().eq("endpoint", s.endpoint);
            else console.warn("push reg", res.status, res.text);
          } catch (e) { console.warn("push reg err", String(e)); }
        }
        return json({ ok: true, devices: (subs || []).length, sent });
      }

      if (mode === "morning" || mode === "evening") {
        const [, dow] = mct(mode === "morning" ? 0 : 1);
        if (dow > 4) return json({ ok: true, skipped: "weekend" });
        const { data: subs } = await admin.from("c1_push_subs").select("user_id,prefs");
        const users = [...new Set((subs || []).filter((s: Any) => ({ ...DEF_PREFS, ...(s.prefs || {}) } as Any)[mode]).map((s: Any) => s.user_id))];
        let sent = 0;
        for (const uid of users) {
          const { data: prof } = await admin.from("cycle1_profiles").select("data").eq("id", uid).maybeSingle();
          const data = (prof && prof.data) || {};
          const ls = dayLessons(data, dow);
          if (!ls.length) continue;
          if (mode === "morning") {
            const lines = ls.map((x) => `الحصة ${AR(x.p + 1)}: ${x.cls} · ${x.subj}${x.lesson ? " — " + x.lesson.name : ""}`);
            const body = lines.slice(0, 4).join("\n") + (lines.length > 4 ? `\nو${AR(lines.length - 4)} حصص أخرى` : "");
            sent += await pushUser(uid, "morning", { title: `☀️ صباح الخير — حصصك اليوم (${AR(ls.length)})`, body, url: APP_URL + "#yawmi", tag: "c1-morning" }, "morning");
          } else {
            const seen = new Set<string>();
            const miss = ls.filter((x) => x.lesson && !x.lesson.prep && !seen.has(x.lesson.id) && seen.add(x.lesson.id));
            if (!miss.length) continue;
            const body = miss.slice(0, 4).map((x) => `${x.lesson.name} (${x.cls} · ${x.subj})`).join("\n") + (miss.length > 4 ? `\nو${AR(miss.length - 4)} دروس أخرى` : "");
            sent += await pushUser(uid, "evening", { title: `📝 دروس الغد بلا تحضير (${AR(miss.length)})`, body, url: APP_URL + "#plan", tag: "c1-evening" }, "evening");
          }
        }
        return json({ ok: true, users: users.length, sent });
      }
      // قبل الحصة بخمس دقائق (c1_period_tick يرسلها حين تبدأ حصةٌ في مدرسةٍ بعد ٥ دقائق).
      // إلزاميٌّ لمعلّمي المدارس: لا يمرّ بتفضيلات الإشعار (pref = null).
      if (mode === "period") {
        const schoolId = String(b.school_id || ""), p = Number(b.p);
        if (!schoolId || !Number.isInteger(p) || p < 0) return json({ error: "bad_input" }, 400);
        const [, dow] = mct(0);
        if (dow > 4) return json({ ok: true, skipped: "weekend" });
        const { data: sc } = await admin.from("c1_schools").select("timing").eq("id", schoolId).maybeSingle();
        const per = ((sc?.timing || {}).periods || [])[p];
        if (!per) return json({ ok: true, skipped: "no_period" });
        const { data: mem } = await admin.from("c1_school_members").select("teacher_id").eq("school_id", schoolId);
        let sent = 0, teachers = 0;
        for (const m of mem || []) {
          const { data: prof } = await admin.from("cycle1_profiles").select("data").eq("id", m.teacher_id).maybeSingle();
          const x = dayLessons((prof && prof.data) || {}, dow).find((l) => l.p === p);
          if (!x) continue;   // ليست حصّته
          teachers++;
          const body = `${x.cls} · ${x.subj}${x.lesson ? "\nالدرس: " + x.lesson.name : ""}\nتبدأ الساعة ${AR(per[0])}`;
          sent += await pushUser(m.teacher_id, null, { title: `⏰ بعد ٥ دقائق: الحصة ${AR(p + 1)}`, body, url: APP_URL + "#yawmi", tag: "c1-period-" + p }, "period");
        }
        return json({ ok: true, teachers, sent });
      }
      return json({ error: "bad_mode" }, 400);
    }

    // ══ نداءات المتصفح (جلسة المعلّم) ══
    if (!token) return json({ error: "unauthorized" }, 401);
    const { data: { user }, error: uErr } = await admin.auth.getUser(token);
    if (uErr || !user) return json({ error: "unauthorized" }, 401);
    const action = String(b.action || "");

    if (action === "key") return json({ key: v ? v.publicKey : "" });

    // ══ لوحة الإدارة: تنبيهات التسجيل الجديد على هذا الجهاز ══
    if (action === "admin_reg") {
      if (String(user.email || "").toLowerCase() !== ADMIN_EMAIL) return json({ error: "forbidden" }, 403);
      const s = b.subscription;
      if (!s || typeof s.endpoint !== "string" || !/^https:\/\//.test(s.endpoint)) return json({ error: "bad_sub" }, 400);
      const { data: cur } = await admin.from("c1_push_subs").select("prefs").eq("endpoint", s.endpoint).maybeSingle();
      if (b.on === false) {
        if (cur) await admin.from("c1_push_subs").update({ prefs: { ...(cur.prefs || {}), reg: false } }).eq("endpoint", s.endpoint);
        return json({ ok: true, on: false });
      }
      if (!s.keys || !s.keys.p256dh || !s.keys.auth) return json({ error: "bad_sub" }, 400);
      if (b.on === true) {
        // الجهاز نفسه قد يحمل اشتراك المنصّة أيضاً (المتصفح يعطي اشتراكاً واحداً للموقع): نُبقي تفضيلاته ونضيف reg
        const prefs = { ...((cur && cur.prefs) || { msgs: false, morning: false, evening: false }), reg: true };
        const { error } = await admin.from("c1_push_subs").upsert({ endpoint: s.endpoint, user_id: user.id,
          sub: { endpoint: s.endpoint, keys: { p256dh: String(s.keys.p256dh), auth: String(s.keys.auth) } },
          prefs, ua: String(req.headers.get("user-agent") || "").slice(0, 200) });
        if (error) throw error;
        return json({ ok: true, on: true });
      }
      if (b.test === true) {
        if (!v) return json({ error: "vapid_missing" }, 500);
        // من الجدول لا من المتصفح: ما يُرسَل هو الاشتراك المحفوظ نفسه الذي تستعمله تنبيهات التسجيل
        const { data: row } = await admin.from("c1_push_subs").select("sub").eq("endpoint", s.endpoint).maybeSingle();
        const r = await sendPush((row?.sub || s) as PushSub, { title: "🔔 لوحة الإدارة", body: "تنبيهات التسجيل تعمل على هذا الجهاز ✅", url: ADMIN_URL + "?page=referrals",
          icon: "/khottah_admin_icon_192.png", tag: "adm-test" }, v, { topic: "reg", urgency: "high" });
        if (!r.ok) console.warn("push admin test", r.status, r.text);
        return json({ ok: r.ok, status: r.status, reason: r.ok ? "" : r.text });
      }
      return json({ on: !!(cur && cur.prefs && cur.prefs.reg === true) });
    }

    if (action === "subscribe") {
      const s = b.subscription;
      if (!s || typeof s.endpoint !== "string" || !/^https:\/\//.test(s.endpoint) || !s.keys || !s.keys.p256dh || !s.keys.auth) return json({ error: "bad_sub" }, 400);
      const { data: prev } = await admin.from("c1_push_subs").select("prefs").eq("user_id", user.id).limit(1).maybeSingle();
      const row = { endpoint: s.endpoint, user_id: user.id, sub: { endpoint: s.endpoint, keys: { p256dh: String(s.keys.p256dh), auth: String(s.keys.auth) } },
        prefs: (prev && prev.prefs) || DEF_PREFS, ua: String(req.headers.get("user-agent") || "").slice(0, 200) };
      const { error } = await admin.from("c1_push_subs").upsert(row);
      if (error) throw error;
      return json({ ok: true, prefs: row.prefs });
    }

    if (action === "unsubscribe") {
      await admin.from("c1_push_subs").delete().eq("user_id", user.id).eq("endpoint", String(b.endpoint || ""));
      return json({ ok: true });
    }

    if (action === "prefs") {
      const { data: rows } = await admin.from("c1_push_subs").select("prefs").eq("user_id", user.id).limit(1);
      let prefs = { ...DEF_PREFS, ...((rows && rows[0] && rows[0].prefs) || {}) };
      if (b.prefs && typeof b.prefs === "object") {
        for (const k of Object.keys(DEF_PREFS)) if (typeof b.prefs[k] === "boolean") (prefs as Any)[k] = b.prefs[k];
        await admin.from("c1_push_subs").update({ prefs }).eq("user_id", user.id);
      }
      const { count } = await admin.from("c1_push_subs").select("endpoint", { count: "exact", head: true }).eq("user_id", user.id);
      return json({ prefs, devices: count || 0 });
    }

    if (action === "test") {
      if (!v) return json({ error: "vapid_missing", message: "الإشعارات غير مهيّأة على الخادم بعد." }, 500);
      const sent = await pushUser(user.id, null, { title: "🔔 خُطّة", body: "الإشعارات تعمل على هذا الجهاز ✅", url: APP_URL, tag: "c1-test" });
      return json({ ok: true, sent });
    }

    if (action === "preview") {
      // معاينة نصّ تذكيري اليوم والغد بلا إرسال (للإعدادات)
      const { data: prof } = await admin.from("cycle1_profiles").select("data").eq("id", user.id).maybeSingle();
      const data = (prof && prof.data) || {};
      return json({ today: dayLessons(data, mct(0)[1]), tomorrow: dayLessons(data, mct(1)[1]) });
    }

    return json({ error: "bad_action" }, 400);
  } catch (e) {
    console.error("c1-push", String((e as Error)?.message || e));
    return json({ error: "server" }, 500);
  }
});
