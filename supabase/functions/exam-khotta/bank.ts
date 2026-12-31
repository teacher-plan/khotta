// اختيار أمثلة المخزن التي تُرفق للمولّد: حتى ستّ مفردات للدرس، متنوّعة النوع والهدف، والأقرب إلى شبكة الاختبار أولاً.
// deno-lint-ignore no-explicit-any
type Any = any;
const cat = (t: string) => (t === "mcq" ? "mcq" : t === "long" ? "long" : "other");

export function pickBank(pool: Any[], grid: Any[], max = 6): Any[] {
  const score = (x: Any) => {
    let s = 0;
    for (const [c, ao, lv, m] of grid) {
      if (c !== cat(x.type) || (x.ao && x.ao !== ao)) continue;
      s = Math.max(s, 2 + (x.ao === ao ? 2 : 0) + (x.level === lv ? 2 : 0) + (Number(x.marks) === m ? 1 : 0));
    }
    // المفردة بلا نموذج إجابة أو التي تعتمد على شكلٍ لا يراه النموذج أضعف مثالاً
    if (!String(x.answer || "").trim()) s -= 4;
    if (x.figure) s -= 1;
    return s;
  };
  const list = pool.map((x) => ({ x, s: score(x) })).sort((a, b) => b.s - a.s).map((o) => o.x);
  const seen = new Set<string>(), pick: Any[] = [];
  for (const pass of [0, 1, 2]) for (const x of list) {
    const k = pass === 0 ? x.type : pass === 1 ? x.type + "|" + x.ao : x.type + "|" + x.ao + "|" + x.level;
    if (pick.length >= max) return pick;
    if (pick.includes(x) || seen.has(pass + k)) continue;
    seen.add(pass + k); pick.push(x);
  }
  return pick;
}
