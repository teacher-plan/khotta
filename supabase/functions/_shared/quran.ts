// حارس الآيات (٢٤ ديسمبر): كل ما بين ﴿ ﴾ في ناتج الذكاء يُقابَل بنصّ المصحف (مشروع تنزيل، tanzil.net)
// قبل أن يُحفظ أو يصل إلى المعلّم:
//   • مطابقٌ للمصحف ← يبقى كما هو.
//   • قريبٌ منه (حرفٌ أو كلمةٌ أو حركةٌ خطأ) ← يُستبدل بنصّ المصحف.
//   • لا يُعرف له موضع ← لا يُعرض على أنه آية: يحلّ محلّه تنبيهٌ يحيل إلى كتاب الطالب.
// بلا أي نداءٍ لنموذج، فلا تكلفة. النصّ يُفهرس مرّة واحدة عند أول آية.
import { QURAN_TEXT } from "./quranText.ts";

// deno-lint-ignore no-explicit-any
type Any = any;
export const VERSE_NOTE = "(نصّ الآية في كتاب الطالب)";

const MARK = /[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u08d3-\u08ff]/;
const MARKS = new RegExp(MARK.source, "g");
const LETTER = /[\u0621-\u063a\u0641-\u064a\u0671]/;

// الحرف بعد توحيد صور الهمزة والألف والتاء المربوطة ("" = يُسقط)
function norm(c: string): string {
  if ("أإآٱا".includes(c)) return "ا";
  if (c === "ؤ") return "و";
  if (c === "ئ" || c === "ى") return "ي";
  if (c === "ة") return "ت";
  if (c === "ء" || c === "ـ") return "";
  return LETTER.test(c) ? c : "";
}
export function strict(s: string): string { let o = ""; for (const c of s) o += norm(c); return o; }
// بلا حروف العلّة: يجمع الرسم العثماني (الصلوة) والإملائي (الصلاة)
const loose = (k: string) => k.replace(/[اوي]/g, "");

type Index = { words: string[]; surah: Uint8Array; S: string; sAt: Int32Array; L: string; lAt: Int32Array };
let IDX: Index | null = null;
function index(): Index {
  if (IDX) return IDX;
  const words: string[] = [], sur: number[] = [], sAt: number[] = [], lAt: number[] = [], S: string[] = [], L: string[] = [];
  let a = 0, b = 0;
  for (const line of QURAN_TEXT.split("\n")) {
    const i = line.indexOf("|"), j = line.indexOf("|", i + 1);
    if (i < 1 || j < 0) continue;
    const su = +line.slice(0, i);
    for (const w of line.slice(j + 1).split(" ")) {
      const k = strict(w);
      if (!k) continue;                       // علامات الوقف المستقلة
      const l = loose(k);
      words.push(w); sur.push(su); sAt.push(a); lAt.push(b); S.push(k); L.push(l);
      a += k.length; b += l.length;
    }
  }
  sAt.push(a); lAt.push(b);
  IDX = { words, surah: Uint8Array.from(sur), S: S.join(""), sAt: Int32Array.from(sAt), L: L.join(""), lAt: Int32Array.from(lAt) };
  return IDX;
}
// أول كلمة تبدأ عند الموضع p تماماً، وإلا −١
function wordAt(at: Int32Array, p: number): number {
  let lo = 0, hi = at.length - 1;
  while (lo < hi) { const m = (lo + hi) >> 1; if (at[m] < p) lo = m + 1; else hi = m; }
  return at[lo] === p ? lo : -1;
}
function wordBefore(at: Int32Array, p: number): number {
  let lo = 0, hi = at.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (at[m] <= p) lo = m; else hi = m - 1; }
  return lo;
}
function lev(a: string, b: string): number {
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const q = [i];
    for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    p = q;
  }
  return p[b.length];
}
const clean = (w: string) => w.replace(/[\u06d6-\u06ed]/g, "");   // بلا علامات الوقف
const span = (I: Index, i: number, j: number) => I.words.slice(i, j).map(clean).join(" ");

// حركات كل حرفٍ أساسي بعد إسقاط ما يختلف فيه الرسم الصحيح: السكون، والمدّ، والألف الخنجرية، وصور التنوين
const HARAKA: Record<string, string> = { "\u064b": "F", "\u064c": "N", "\u064d": "K", "\u064e": "a", "\u064f": "u", "\u0650": "i", "\u0651": "w", "\u08f0": "F", "\u08f1": "N", "\u08f2": "K", "\u0657": "F", "\u065e": "N", "\u0656": "K" };
function harakat(s: string): string[] {
  const out: string[] = [], ch: string[] = [];
  let first = true, start: boolean[] = [];
  for (const c of s) {
    if (/\s/.test(c)) { first = true; continue; }
    const k = norm(c);
    if (k) { out.push(""); ch.push(c); start.push(first); first = false; continue; }
    if (c === "ء" && out.length) continue;
    const h = HARAKA[c];
    if (!h || !out.length) continue;
    let at = out.length - 1;
    if (h === "F" && ch[at] === "ا" && at > 0) at--;     // كتابًا = كتاباً
    out[at] += h;
  }
  return out.map((x, i) => {
    if (start[i]) x = x.replace("w", "");                 // تشديد الإدغام في أول الكلمة
    if (start[i] && "اٱ".includes(ch[i])) x = "";         // حركة همزة الوصل
    return [...new Set(x)].sort().join("");
  });
}
// عدد الحروف التي كُتبت عليها حركةٌ تخالف المصحف (الناقص لا يُعدّ خطأ)
function markErrors(a: string[], b: string[]): number {
  if (a.length !== b.length) return 99;
  let n = 0;
  for (let i = 0; i < a.length; i++) {
    if (!a[i]) continue;
    if (i === a.length - 1 && !/[FNK]/.test(b[i]) && a[i] === b[i]) continue;
    for (const c of a[i]) if (!b[i].includes(c)) { n++; break; }
  }
  return n;
}
function hits(H: string, k: string, cap = 400): number[] {
  const r: number[] = [];
  for (let p = H.indexOf(k); p >= 0 && r.length < cap; p = H.indexOf(k, p + 1)) r.push(p);
  return r;
}

export type Verdict = { state: "ok" | "fixed" | "unknown"; text: string };
// جزءٌ متّصل واحد من آية
export function checkPart(part: string): Verdict {
  const s = strict(part);
  if (s.length < 3) return { state: "ok", text: part };
  const I = index();
  // ١) الحروف مطابقة
  const at = hits(I.S, s);
  if (at.length) {
    const hp = harakat(part);
    let best = 99, txt = "";
    for (const p of at) {
      const i = wordAt(I.sAt, p), j = wordAt(I.sAt, p + s.length);
      if (i < 0 || j < 0) continue;
      const c = span(I, i, j), e = markErrors(hp, harakat(c));
      if (e < best) { best = e; txt = c; if (!e) break; }
    }
    // جزء كلمة، أو حركاته سليمة: يبقى كما كُتب
    return best === 0 || !txt ? { state: "ok", text: part } : { state: "fixed", text: txt };
  }
  // ٢) يختلف في حروف العلّة وحدها (الرسم العثماني، أو يعملوا/يعملون…)
  const l = loose(s);
  if (l.length >= 5) {
    let best = 1e9, txt = "";
    for (const p of hits(I.L, l)) {
      const i = wordAt(I.lAt, p), j = wordAt(I.lAt, p + l.length);
      if (i < 0 || j < 0) continue;
      const d = lev(s, I.S.slice(I.sAt[i], I.sAt[j]));
      if (d < best) { best = d; txt = span(I, i, j); }
    }
    if (txt && best <= Math.max(2, s.length * 0.34)) return { state: "fixed", text: txt };
  }
  // ٣) كلمةٌ أو حرفٌ زائد أو ناقص أو مبدَّل: أقرب موضعٍ في المصحف
  if (s.length >= 8 && s.length <= 900) {
    const G = 4, B = 8, votes = new Map<number, number>();
    for (let q = 0; q + G <= s.length; q++) for (const p of hits(I.S, s.slice(q, q + G), 3000)) {
      const b = Math.floor((p - q) / B); votes.set(b, (votes.get(b) || 0) + 1);
    }
    const top = [...votes].sort((a, b) => b[1] - a[1]).slice(0, 4);
    let best = 1e9, len = 1, bi = 0, bj = 0;
    for (const [b] of top) {
      const w0 = wordBefore(I.sAt, Math.max(0, b * B)), w1 = wordBefore(I.sAt, Math.min(I.S.length, b * B + s.length));
      for (let i = Math.max(0, w0 - 3); i <= w0 + 3; i++) for (let j = Math.max(i + 1, w1 - 3); j <= Math.min(I.words.length, w1 + 5); j++) {
        const len2 = I.sAt[j] - I.sAt[i];
        if (Math.abs(len2 - s.length) >= best) continue;
        const d = lev(s, I.S.slice(I.sAt[i], I.sAt[j]));
        if (d < best) { best = d; len = len2; bi = i; bj = j; }
      }
    }
    const lim = s.length < 12 ? 1 : Math.min(s.length, len) * (s.length < 20 ? 0.18 : 0.25);
    if (best <= lim) return { state: "fixed", text: span(I, bi, bj) };
  }
  return { state: "unknown", text: part };
}

// letters: ما اختلفت حروفه لا حركاته وحدها
export type VerseStats = { ok: number; fixed: number; unknown: number; letters: number; log: string[] };
export const newStats = (): VerseStats => ({ ok: 0, fixed: 0, unknown: 0, letters: 0, log: [] });

// ما بين القوسين: يُقسَّم عند أرقام الآيات والحذف (…) والفراغ (___)، ويُفحص كل جزء
function checkInner(inner: string, st: VerseStats): string | null {
  const bits = inner.split(/(\.{2,}|…+|_{2,}|[\d٠-٩]+|[()\[\]{}۝*،,:؛\/|"«»\n]+)/);
  let bad = false;
  const out = bits.map((b, i) => {
    if (i % 2 || !b.trim()) return b;
    const v = checkPart(b);
    st[v.state]++;
    if (v.state === "ok") return b;
    st.log.push(`${v.state}: ${b.trim().slice(0, 90)}${v.state === "fixed" ? " ← " + v.text.slice(0, 90) : ""}`);
    if (v.state === "unknown") { bad = true; return b; }
    if (strict(b) !== strict(v.text)) st.letters++;
    return (/^\s/.test(b) ? " " : "") + v.text + (/\s$/.test(b) ? " " : "");
  }).join("");
  return bad ? null : out;
}

const M = "[\\u064b-\\u0652\\u0670]*";
const soft = (w: string) => [...w].map((c) => c === "ا" ? "[اٱ]" + M : c === "ى" ? "[ىي]" + M : c + M).join("");
// «قال تعالى: "…"» بلا قوسَي الآية: يُعامل معاملة الآية
const SAID = new RegExp(`((?:${["قال", "قوله", "يقول", "قول", "قائل"].map(soft).join("|")})\\s+(?:${soft("الله")}\\s+)?(?:${["تعالى", "سبحانه", "عزوجل"].map(soft).join("|")}|${soft("عز")}\\s+${soft("وجل")})[^«"“﴿({\\n]{0,24})(?:«([^«»]{6,900})»|"([^"]{6,900})"|“([^“”]{6,900})”|\\{([^{}]{6,900})\\})`, "g");

export function fixText(s: string, st: VerseStats = newStats()): string {
  if (typeof s !== "string" || s.length < 6) return s;
  let t = s;
  if (t.includes("تعال") || t.includes("سبحان") || t.replace(MARKS, "").match(/تعال|سبحان|عز\s?وجل/)) {
    t = t.replace(SAID, (_m, pre, a, b, c, d) => { const r = checkInner(a || b || c || d, st); return pre + (r === null ? VERSE_NOTE : `﴿${r}﴾`); });
  }
  if (!t.includes("﴿")) return t;
  // بعض النماذج تعكس القوسين: ﴾…﴿
  return t.replace(/﴿([^﴿﴾]{1,3000})﴾/g, (_m, inner) => { const r = checkInner(inner, st); return r === null ? VERSE_NOTE : `﴿${r}﴾`; });
}

const walkFix = (v: Any, st: VerseStats): Any => {
  const walk = (x: Any): Any => typeof x === "string" ? fixText(x, st) : Array.isArray(x) ? x.map(walk)
    : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, y]) => [k, walk(y)])) : x;
  return walk(v);
};
// يمرّ على كل نصّ في الناتج (كائن أو مصفوفة أو نصّ) ويعيد نسخةً مصحّحة
export function guardVerses<T>(v: T, where = ""): T {
  const st = newStats();
  try {
    const out = walkFix(v, st);
    if (st.fixed || st.unknown) console.warn(`verses ${where} ok=${st.ok} fixed=${st.fixed} unknown=${st.unknown}`, st.log.slice(0, 6).join(" ¦ "));
    return out;
  } catch (e) { console.error("guardVerses", where, String(e)); return v; }
}
export const hasVerseNote = (x: unknown): boolean => JSON.stringify(x ?? "").includes(VERSE_NOTE);

// بنود الأسئلة والألعاب: السؤال الذي لا يُعرف نصّ آيته يُحذف. وسؤال صح/خطأ أو الاختيار من متعدد الذي كُتبت
// فيه آيةٌ محرّفة يُحذف أيضاً: تصحيحها قد يقلب إجابته (عبارةٌ «خاطئة» تصير صحيحة) أو يكرّر بديلاً
export function guardItems<T>(items: T[], where = ""): T[] {
  const out: T[] = [];
  let dropped = 0;
  for (const it of items) {
    const st = newStats();
    let x: Any = it;
    try { x = walkFix(it, st); } catch (e) { console.error("guardItems", where, String(e)); }
    const o: Any = it && typeof it === "object" ? it : {};
    const list = (a: Any) => Array.isArray(a) && a.some((c: Any) => typeof c === "string" && c.trim());
    const judged = typeof o.t === "boolean" || list(o.c) || list(o.choices) || list(o.options) || /^(tf|mcq)$/.test(String(o.type || ""));
    if (st.unknown || (judged && st.letters)) { dropped++; console.warn(`verses ${where} dropped`, st.log.slice(0, 2).join(" ¦ ")); continue; }
    out.push(x);
  }
  if (dropped) console.warn(`verses ${where} dropped=${dropped}/${items.length}`);
  return out;
}

// البثّ حرفاً بحرف: يُحبس النصّ من «﴿» إلى «﴾» ثم يُرسل بعد فحصه، وما عداه يمرّ فوراً
export function verseStream(): { push: (d: string) => string; end: () => string } {
  let held = "";
  const push = (d: string): string => {
    held += d;
    let out = "";
    for (;;) {
      const i = held.indexOf("﴿");
      if (i < 0) { out += held; held = ""; return out; }
      out += held.slice(0, i); held = held.slice(i);
      const j = held.indexOf("﴾");
      if (j < 0) {
        if (held.length > 3000) { out += VERSE_NOTE; held = ""; }   // قوسٌ لم يُغلق
        return out;
      }
      out += guardVerses(held.slice(0, j + 1), "chat"); held = held.slice(j + 1);
    }
  };
  // انقطع الردّ داخل آية: لا يُعرض نصفها
  const end = () => { const r = held ? VERSE_NOTE : ""; held = ""; return r; };
  return { push, end };
}
