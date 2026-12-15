"""يستورد كتب مادةٍ (أو أكثر) من plan.json إلى Cloudflare R2 مباشرةً: تنزيل PDF ← صور JPEG للصفحات ←
رفعٌ بروابط موقّعة من دالة r2-files (mirror) ← تسجيل الكتاب في book_sources. لا يستعمل مساحة Supabase.
الاستعمال: SVC=… SBT=… python3 import_pdf_r2.py <id> [<id>…]   (ALL = الكل)"""
import os, sys, json, subprocess, tempfile, glob, re, requests
URL = "https://mkdsnnfkkdwdkywnwnjh.supabase.co"; REF = "mkdsnnfkkdwdkywnwnjh"
K = os.environ["SVC"]; H = {"Authorization": "Bearer " + K, "apikey": K}
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"}
SET = os.environ.get("SET", "s2")   # s2 (الفصل الثاني) أو s1 (الفصل الأول)
plan = {p["id"]: p for p in json.load(open(os.path.join(os.path.dirname(__file__), f"../curriculum/{SET}/plan.json")))}
ids = list(plan) if sys.argv[1:] == ["ALL"] else sys.argv[1:]
SEM = {"s1": "الفصل الأول", "s2": "الفصل الثاني"}[SET]; report = []

def sql(q):
    r = requests.post(f"https://api.supabase.com/v1/projects/{REF}/database/query", headers={"Authorization": "Bearer " + os.environ["SBT"], "Content-Type": "application/json"}, json={"query": q}, timeout=60)
    if r.status_code >= 300: raise RuntimeError(f"sql {r.status_code} {r.text[:200]}")

def esc(s): return str(s).replace("'", "''")

def push_pdf(src, base, tag):
    """تنزيل PDF ← صور ← R2. يعيد (عدد الصفحات، المرفوع، الفاشل) أو None عند تعذّر التنزيل."""
    with tempfile.TemporaryDirectory() as d:
        pdf = f"{d}/b.pdf"
        for _ in range(4):
            try:
                if src.startswith("drive:"):
                    subprocess.run(["gdown", "--quiet", src[6:], "-O", pdf], check=False)
                    if os.path.exists(pdf) and open(pdf, "rb").read(5) == b"%PDF-": break
                    continue
                with requests.get(src, headers=UA, stream=True, timeout=600) as r:
                    r.raise_for_status()
                    with open(pdf, "wb") as f:
                        for c in r.iter_content(1 << 20): f.write(c)
                if open(pdf, "rb").read(5) == b"%PDF-": break
            except Exception as e: print("retry", tag, type(e).__name__, flush=True)
        else:
            return None
        if subprocess.run(["pdfinfo", pdf], capture_output=True).returncode != 0:   # ملفٌّ تالف البنية (كما في Class Book 6A): نصلحه بـ PyMuPDF
            import fitz; fitz.open(pdf).save(f"{d}/fix.pdf", garbage=1); os.replace(f"{d}/fix.pdf", pdf); print("repaired", tag, flush=True)
        n = int(re.search(r"Pages:\s+(\d+)", subprocess.run(["pdfinfo", pdf], capture_output=True, text=True).stdout).group(1))
        subprocess.run(["pdftoppm", "-jpeg", "-r", "110", pdf, f"{d}/p"], check=True)
        files = sorted(glob.glob(f"{d}/p-*.jpg"), key=lambda x: int(re.search(r"-(\d+)\.jpg$", x).group(1)))
        items = [{"key": f"library-files/{base}/p{i}.jpg", "size": os.path.getsize(f), "type": "image/jpeg", "_f": f} for i, f in enumerate(files, 1)]
        up = fail = 0
        for k in range(0, len(items), 40):
            batch = items[k:k + 40]
            rr = requests.post(f"{URL}/functions/v1/r2-files?mirror=1", headers=H, json={"items": [{x: v for x, v in it.items() if x != "_f"} for it in batch]}, timeout=120).json()
            for it, res in zip(batch, rr["items"]):
                if res.get("skip") == "exists": up += 1; continue
                if "putUrl" not in res: fail += 1; continue
                pr = requests.put(res["putUrl"], data=open(it["_f"], "rb"), headers={"Content-Type": "image/jpeg"}, timeout=300)
                if pr.ok: up += 1
                else: fail += 1
        return n, up, fail

def index_guide(gid):
    """فهرسة الدليل بدفعاتٍ متتالية كما تفعل لوحة الإدارة: scan_from ← next_from حتى يُعثر على الفهرس."""
    body = {"teacher_guide_id": gid, "scan_from": 1}
    for _ in range(30):
        r = requests.post(f"{URL}/functions/v1/index-teacher-guide", headers=H, json=body, timeout=200)
        j = r.json() if r.headers.get("content-type", "").startswith("application/json") else {}
        if j.get("done"): return "done"
        if j.get("exhausted") or "error" in j or not r.ok: return j.get("error") or ("exhausted" if j.get("exhausted") else f"http{r.status_code}")
        body = {"teacher_guide_id": gid, "scan_from": j.get("next_from"), "best_entries": j.get("best_entries"), "lookahead": j.get("lookahead")}
    return "too_many_steps"

GUIDES = json.load(open(os.path.join(os.path.dirname(__file__), f"../curriculum/{SET}/guides.json")))
MODE = os.environ.get("MODE", "books")   # books | guides

for sid in ids:
    p = plan[sid]
    if MODE == "guides":
        g = GUIDES.get(sid)
        if not g: continue
        base = f"teacher-guides/{SET}-" + p["books"][0]["base"].split(f"{SET}-")[1].split("-")[0] if p["books"] else None
        res = push_pdf(g["url"], base, sid + " guide")
        if not res: report.append((sid + " guide", "download_failed")); continue
        n, up, fail = res
        if fail == 0:
            sql(f"insert into public.teacher_guides (semester, grade, subject, base_path, page_count, offset_pages, status) values ('{SEM}',{p['grade']},'{esc(p['subject'])}','{base}',{n},1,'uploaded') "
                f"on conflict (grade, subject, semester) do update set base_path=excluded.base_path, page_count=excluded.page_count, offset_pages=1, status='uploaded', updated_at=now();")
            gid = requests.get(f"{URL}/rest/v1/teacher_guides?select=id&semester=eq.{SEM}&grade=eq.{p['grade']}&subject=eq.{p['subject']}", headers=H, timeout=60).json()[0]["id"]
            # لا فهرسة مدفوعة هنا (٧ ديسمبر — قرار الأستاذ عيسى): ربط الدروس بالدليل يتمّ يدوياً
            # بقراءة نصّ الدليل وصفحاته بلا ذكاء اصطناعي. index_guide() تبقى للتشغيل اليدوي بإذنه فقط.
            ix = "manual" if os.environ.get("ALLOW_PAID_INDEX") != "1" else index_guide(gid)
            st = requests.get(f"{URL}/rest/v1/teacher_guides?select=status,toc&id=eq.{gid}", headers=H, timeout=60).json()[0]
            linked = sum(1 for e in (st.get("toc") or []) if e.get("matched_curriculum_id"))
            report.append((sid + " guide", f"pages={n} uploaded={up} failed=0 index={ix}:{st['status']} linked={linked}"))
        else:
            report.append((sid + " guide", f"pages={n} uploaded={up} failed={fail}"))
        print("GUIDE", report[-1], flush=True)
        continue
    for b in p["books"]:
        tag = f"{sid} b{b['book_no']} ({b['role']})"
        res = push_pdf(b["url"], b["base"], tag)
        if not res: report.append((tag, "download_failed")); continue
        n, up, fail = res
        if fail == 0:
            sql(f"insert into public.book_sources (grade, subject, semester, book_no, base_path, page_count, offset_pages) values ('{p['grade']}','{esc(p['subject'])}','{SEM}',{b['book_no']},'{b['base']}',{n},{b['offset']}) "
                f"on conflict (grade, subject, semester, book_no) do update set base_path=excluded.base_path, page_count=excluded.page_count, offset_pages=excluded.offset_pages, updated_at=now();")
        report.append((tag, f"pages={n} uploaded={up} failed={fail}"))
        print("BOOK", tag, f"pages={n} uploaded={up} failed={fail}", flush=True)
print("REPORT", json.dumps(report, ensure_ascii=False))
sys.exit(1 if any("failed=0" not in r[1] for r in report) else 0)
