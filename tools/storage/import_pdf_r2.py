"""يستورد كتب مادةٍ (أو أكثر) من plan.json إلى Cloudflare R2 مباشرةً: تنزيل PDF ← صور JPEG للصفحات ←
رفعٌ بروابط موقّعة من دالة r2-files (mirror) ← تسجيل الكتاب في book_sources. لا يستعمل مساحة Supabase.
الاستعمال: SVC=… SBT=… python3 import_pdf_r2.py <id> [<id>…]   (ALL = الكل)"""
import os, sys, json, subprocess, tempfile, glob, re, requests
URL = "https://mkdsnnfkkdwdkywnwnjh.supabase.co"; REF = "mkdsnnfkkdwdkywnwnjh"
K = os.environ["SVC"]; H = {"Authorization": "Bearer " + K, "apikey": K}
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"}
plan = {p["id"]: p for p in json.load(open(os.path.join(os.path.dirname(__file__), "../curriculum/s2/plan.json")))}
ids = list(plan) if sys.argv[1:] == ["ALL"] else sys.argv[1:]
SEM = "الفصل الثاني"; report = []

def sql(q):
    r = requests.post(f"https://api.supabase.com/v1/projects/{REF}/database/query", headers={"Authorization": "Bearer " + os.environ["SBT"], "Content-Type": "application/json"}, json={"query": q}, timeout=60)
    if r.status_code >= 300: raise RuntimeError(f"sql {r.status_code} {r.text[:200]}")

def esc(s): return str(s).replace("'", "''")

for sid in ids:
    p = plan[sid]
    for b in p["books"]:
        tag = f"{sid} b{b['book_no']} ({b['role']})"
        with tempfile.TemporaryDirectory() as d:
            pdf = f"{d}/b.pdf"
            for _ in range(4):
                try:
                    with requests.get(b["url"], headers=UA, stream=True, timeout=600) as r:
                        r.raise_for_status()
                        with open(pdf, "wb") as f:
                            for c in r.iter_content(1 << 20): f.write(c)
                    if open(pdf, "rb").read(5) == b"%PDF-": break
                except Exception as e: print("retry", tag, type(e).__name__, flush=True)
            else:
                report.append((tag, "download_failed")); continue
            n = int(re.search(r"Pages:\s+(\d+)", subprocess.run(["pdfinfo", pdf], capture_output=True, text=True).stdout).group(1))
            subprocess.run(["pdftoppm", "-jpeg", "-r", "110", pdf, f"{d}/p"], check=True)
            files = sorted(glob.glob(f"{d}/p-*.jpg"), key=lambda x: int(re.search(r"-(\d+)\.jpg$", x).group(1)))
            items = [{"key": f"library-files/{b['base']}/p{i}.jpg", "size": os.path.getsize(f), "type": "image/jpeg", "_f": f} for i, f in enumerate(files, 1)]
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
            if fail == 0:
                sql(f"insert into public.book_sources (grade, subject, semester, book_no, base_path, page_count, offset_pages) values ('{p['grade']}','{esc(p['subject'])}','{SEM}',{b['book_no']},'{b['base']}',{n},{b['offset']}) "
                    f"on conflict (grade, subject, semester, book_no) do update set base_path=excluded.base_path, page_count=excluded.page_count, offset_pages=excluded.offset_pages, updated_at=now();")
            report.append((tag, f"pages={n} uploaded={up} failed={fail}"))
            print("BOOK", tag, f"pages={n} uploaded={up} failed={fail}", flush=True)
print("REPORT", json.dumps(report, ensure_ascii=False))
sys.exit(1 if any("failed=0" not in r[1] for r in report) else 0)
