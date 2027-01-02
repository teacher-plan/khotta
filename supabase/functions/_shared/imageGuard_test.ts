// تشغيل: node --experimental-strip-types supabase/functions/_shared/imageGuard_test.ts
import { guardImageBody, IMAGE_GUARD } from "./imageGuard.ts";
const is = (n: string, ok: boolean) => { if (!ok) throw new Error("فشل: " + n); console.log("✓", n); };
const C = "https://openrouter.ai/api/v1/chat/completions", I = "https://openrouter.ai/api/v1/images";
const g = (u: string, b: unknown) => JSON.parse(guardImageBody(u, JSON.stringify(b)));
const img = { model: "m", modalities: ["image", "text"] };
is("رسم بنصّ", g(C, { ...img, messages: [{ role: "user", content: "ارسم" }] }).messages[0].content === "ارسم\n\n" + IMAGE_GUARD);
const e = g(C, { ...img, messages: [{ role: "user", content: [{ type: "text", text: "عدّل" }, { type: "image_url", image_url: { url: "data:x" } }] }] }).messages[0].content;
is("تعديل بصورة", e.length === 3 && e[2].text === IMAGE_GUARD && e[1].type === "image_url");
is("واجهة الصور", g(I, { model: "m", prompt: "ارسم" }).prompt.endsWith(IMAGE_GUARD));
const t = JSON.stringify({ model: "m", messages: [{ role: "user", content: "لخّص" }] });
is("طلب نصّي لا يتغيّر", guardImageBody(C, t) === t);
const once = guardImageBody(C, JSON.stringify({ ...img, messages: [{ role: "user", content: "ارسم" }] }));
is("لا يتكرّر", guardImageBody(C, once) === once);
is("جسم غير صالح يمرّ كما هو", guardImageBody(I, "x") === "x");
