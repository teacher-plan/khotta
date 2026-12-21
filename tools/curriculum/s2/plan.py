"""يبني خطة استيراد الفصل الثاني من pages.json (مرجع الأستاذ عيسى) وmanifest.json:
plan.json (كتب كل مادة: الرابط، المسار في R2، رقم الكتاب، الإزاحة) وهجرة المنهج SQL."""
import json, hashlib, os, sys
H = os.path.dirname(os.path.abspath(__file__))
P = json.load(open(f"{H}/pages.json")); M = json.load(open(f"{H}/manifest.json"))
SEM = "الفصل الثاني"; MOE = "https://home.moe.gov.om/files/manaheg/"
AR = str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")
def pname(s):
    n = s["subject"]
    if s["grade"] <= 4 and n in M["names"]["1-4"]: return M["names"]["1-4"][n]
    return M["names"]["all"].get(n, n)
def url(u): return MOE + u[2:] if u.startswith("M:") else u   # drive:<id> يُنزَّل بـ gdown
def slug(g, n): return hashlib.md5(f"{g}|{n}|{SEM}".encode()).hexdigest()[:10]
def q(s): return "'" + str(s).replace("'", "''") + "'"

subs = {s["id"]: s for s in P["subjects"]}
next_no = {}; plan = []; sql = ["-- منهج الفصل الثاني (الصفوف ١–١٢) من مرجع تقسيم الصفحات (٥ ديسمبر). متعادلة: تُعاد بأمان.", "begin;"]
cleared = set(); sorts = {}
for s in P["subjects"]:
    sid = s["id"]; man = M["books"].get(sid, {}); g = s["grade"]; name = pname(s); key = (g, name)
    if key not in cleared:
        sql.append(f"delete from public.curriculum where semester={q(SEM)} and grade={g} and subject={q(name)};"); cleared.add(key)
    sl = slug(g, name); books = {}
    for part, u in (man.get("sb") or {}).items():
        n = next_no.get(key, 0) + 1; next_no[key] = n
        books[part] = {"book_no": n, "url": url(u), "base": f"books/s2-{sl}-b{n}", "role": "student"}
    if "a" in books: books["b"] = books["a"]          # الملف نفسه بجزأين
    ab = None
    if man.get("ab"):
        n = next_no.get(key, 0) + 1; next_no[key] = n
        ab = {"book_no": n, "url": url(man["ab"]), "base": f"books/s2-{sl}-ab", "role": "activity"}
    # الإزاحة لكل كتاب: موحّدة ← المطبوع + الإزاحة؛ وإلا رقم PDF بإزاحة ١
    def offset_for(pairs):
        ds = {b - a for a, b in pairs}
        return (min(ds) + 1, True) if len(ds) == 1 else (1, False)
    by_book = {}
    for l in s["lessons"]:
        sb = l["student_book"]; part = sb.get("part") or "p1"
        if part not in books: continue
        by_book.setdefault(id(books[part]), (books[part], []))[1].extend(zip(sb["printed"] or sb["pdf"], sb["pdf"]))
    for bk, pairs in by_book.values():
        bk["offset"], bk["printed"] = offset_for(pairs)
    if ab:
        pairs = [x for l in s["lessons"] if l["activity_book"] for x in zip(l["activity_book"].get("printed") or l["activity_book"]["pdf"], l["activity_book"]["pdf"])]
        ab["offset"], ab["printed"] = offset_for(pairs) if pairs else (1, False)
    missing = []
    base_sort = sorts.get(key, 0)
    for i, l in enumerate(s["lessons"]):
        sb = l["student_book"]; part = sb.get("part") or "p1"; bk = books.get(part)
        lesson = (l['title'] if name == "اللغة الإنجليزية" else f"{l['code'].translate(AR)} {l['title']}").strip(); unit = l["unit"]
        if not bk:   # الكتاب غير متاح بعد: يُسجَّل الدرس بصفحته المطبوعة، وتظهر صفحاته حين يُستورد كتابه
            missing.append(lesson); bk = {"book_no": 2 if part == "p2" else 1, "printed": True}
        page = (sb["printed"] or sb["pdf"])[0] if bk["printed"] else sb["pdf"][0]
        sql.append(f"insert into public.curriculum (semester,grade,subject,unit,lesson,sort,page,book_no) values ({q(SEM)},{g},{q(name)},{q(unit)},{q(lesson)},{base_sort+i+1},{page},{bk['book_no']});")
        a = l["activity_book"]
        if ab and a and a.get("pdf"):
            ap = (a.get("printed") or a["pdf"])[0] if ab["printed"] else a["pdf"][0]
            sql.append(f"insert into public.curriculum (semester,grade,subject,unit,lesson,sort,page,book_no) values ({q(SEM)},{g},{q(name)},{q(unit)},{q(lesson)},{1000+base_sort+i+1},{ap},{ab['book_no']});")
    sorts[key] = base_sort + len(s["lessons"])
    uniq = []
    for b in list(books.values()) + ([ab] if ab else []):
        if b not in uniq: uniq.append(b)
    plan.append({"id": sid, "grade": g, "subject": name, "books": uniq, "missing_source": man.get("missing"), "lessons_without_book": len(missing)})
sql.append("commit;")
if os.path.exists(f"{H}/plan_extra.json"):   # المواد الناقصة المضافة يدوياً (extra.py)
    ex = json.load(open(f"{H}/plan_extra.json")); ids = {e["id"] for e in ex}; plan = [p for p in plan if p["id"] not in ids] + ex
json.dump(plan, open(f"{H}/plan.json", "w"), ensure_ascii=False, indent=1)
open(sys.argv[1] if len(sys.argv) > 1 else f"{H}/curriculum_s2.sql", "w").write("\n".join(sql) + "\n")
print("subjects", len(plan), "books", sum(len(p["books"]) for p in plan), "no-source", [p["id"] for p in plan if p["lessons_without_book"]])
