// منطق الحذف وحده بلا شبكة ولا أسرار، ليُختبر في tools/check-wipe.mjs.
export interface R2 {
  list(prefix: string): Promise<string[]>;
  del(key: string): Promise<void>;
}
// deno-lint-ignore no-explicit-any
type Any = any;

// مفتاح ملف المكتبة القديمة من رابطه. لا يُقبل غير مجلد c1-library: الرابط يكتبه المتصفّح،
// فلا يجوز أن يقود الحذفَ إلى كتابٍ أو ملف معلّمٍ آخر.
export function libraryKey(url: unknown): string | null {
  const m = String(url || "").match(/\/library-files\/(c1-library\/[^?#]+)/);
  if (!m) return null;
  let k = "";
  try { k = decodeURIComponent(m[1]); } catch { return null; }
  return /^c1-library\/[A-Za-z0-9_-]+\/[A-Za-z0-9._-]+$/.test(k) && !k.includes("..") ? k : null;
}

async function each<T>(items: T[], f: (x: T) => Promise<unknown>) {
  for (let i = 0; i < items.length; i += 20) await Promise.all(items.slice(i, i + 20).map(f));
}
// جدولٌ أو عمودٌ غير موجود في القاعدة ليس فشلاً؛ وما عداه يوقف الحذف فلا نُعلن ما لم يقع
const missing = (e: Any) => ["42P01", "PGRST205"].includes(String(e?.code || ""));

async function listBucket(admin: Any, bucket: string, folder: string): Promise<string[]> {
  const out: string[] = [];
  for (let offset = 0;; offset += 1000) {
    const { data, error } = await admin.storage.from(bucket).list(folder, { limit: 1000, offset });
    if (error) throw new Error("storage_list");
    for (const f of data || []) if (f.id) out.push(folder + "/" + f.name);
    if (!data || data.length < 1000) return out;
  }
}
async function removeBucket(admin: Any, bucket: string, paths: string[]) {
  for (let i = 0; i < paths.length; i += 100) {
    const { error } = await admin.storage.from(bucket).remove(paths.slice(i, i + 100));
    if (error) throw new Error("storage_remove");
  }
}

// جداول صاحبها user_id. الترتيب: نور أولاً (كلمة المرور أهمّها)، ثم المشارَك، ثم ما يخصّه وحده.
export const TABLES = [
  "c1_noor_accounts", "c1_shared_assets", "c1_community_messages",
  "games", "ai_chats", "ai_chat_feedback", "c1_lesson_assets", "c1_prep_jobs",
  "c1_push_subs", "c1_notifications",
];

export async function wipe(admin: Any, r2: R2, uid: string) {
  if (!/^[0-9a-f-]{36}$/.test(uid)) throw new Error("bad_uid");
  // ١) ما يجب معرفته قبل الحذف: الصور المستعملة عند الزملاء، وملفات المكتبة القديمة
  const used = await admin.rpc("c1_prep_images_in_use", { p_uid: uid });
  if (used.error) throw new Error("in_use_check");
  const keep = new Set<string>((used.data || []).map((x: Any) => {
    const s = String(typeof x === "string" ? x : Object.values(x || {})[0] || "");
    try { return decodeURIComponent(s); } catch { return s; }
  }));
  const mine = new Set<string>(), others = new Set<string>();
  for (let from = 0;; from += 1000) {
    const { data, error } = await admin.from("c1_library_items").select("id,user_id,file_url").order("id").range(from, from + 999);
    if (error) throw new Error("library_read");
    for (const r of data || []) {
      const k = libraryKey(r.file_url);
      if (k) (r.user_id === uid ? mine : others).add(k);
    }
    if (!data || data.length < 1000) break;
  }
  const lib = [...mine].filter((k) => !others.has(k));

  // ٢) ربط نور والمشارَك وبقية الصفوف
  for (const t of TABLES) {
    const { error } = await admin.from(t).delete().eq("user_id", uid);
    if (error && !missing(error)) throw new Error("delete_" + t);
  }

  // ٣) الملفات، ثم سجلّاتها: إن تعذّر حذف ملفٍّ بقي سجلّه فتنجح المحاولة التالية
  const info = `c1-preps/${uid}`;
  const keys = [
    ...await r2.list(`user-files/${uid}/`),
    ...(await r2.list(`library-files/${info}/`)).filter((k) => !keep.has(k.slice("library-files/".length))),
    ...lib.map((k) => "library-files/" + k),
  ];
  await each(keys, (k) => r2.del(k));
  await removeBucket(admin, "user-files", await listBucket(admin, "user-files", uid));
  await removeBucket(admin, "library-files", [
    ...(await listBucket(admin, "library-files", info)).filter((p) => !keep.has(p)),
    ...lib,
  ]);
  for (const t of ["user_files", "c1_library_items"]) {
    const { error } = await admin.from(t).delete().eq("user_id", uid);
    if (error && !missing(error)) throw new Error("delete_" + t);
  }
  return { files: keys.length, kept: keep.size };
}
