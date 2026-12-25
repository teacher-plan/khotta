"""نسخة من صور كتابٍ مرقّمة من جديد: الورقة i تصير p(i+SHIFT) في مجلدٍ جديد، والأوراق الأولى صفحات بيضاء.
لكتابٍ حُذفت أوراقه الأولى عند التصوير (الورقة = الصفحة − SHIFT)، فلا تصلح له offset_pages (أقلّها ١).
لا يغيّر القاعدة ولا المجلد القديم. الاستعمال: SVC=… python3 shift_book_r2.py <المجلد القديم> <الجديد> <العدد> [SHIFT]"""
import os, sys, io, hashlib, requests
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
URL, PUB = "https://mkdsnnfkkdwdkywnwnjh.supabase.co", "https://files.khotati.com/library-files"
H = {"Authorization": "Bearer " + os.environ["SVC"], "apikey": os.environ["SVC"]}
old, new, n = sys.argv[1], sys.argv[2], int(sys.argv[3]); shift = int(sys.argv[4]) if len(sys.argv) > 4 else 1

def get(url):
    for _ in range(4):
        r = requests.get(url, timeout=60)
        if r.ok: return r.content
    sys.exit(f"تعذّر تنزيل {url} ({r.status_code})")

with ThreadPoolExecutor(12) as ex: src = list(ex.map(lambda i: get(f"{PUB}/{old}/p{i}.jpg"), range(1, n + 1)))
b = io.BytesIO(); Image.new("RGB", Image.open(io.BytesIO(src[0])).size, "white").save(b, "JPEG", quality=80)
pages = [b.getvalue()] * shift + src
items = [{"key": f"library-files/{new}/p{i}.jpg", "size": len(d), "type": "image/jpeg"} for i, d in enumerate(pages, 1)]
urls = []
for k in range(0, len(items), 40):
    r = requests.post(f"{URL}/functions/v1/r2-files?mirror=1", headers=H, json={"items": items[k:k + 40]}, timeout=120); r.raise_for_status(); urls += r.json()["items"]
def put(a):
    res, d = a
    if res.get("skip") == "exists": return "exists"
    return "up" if "putUrl" in res and requests.put(res["putUrl"], data=d, headers={"Content-Type": "image/jpeg"}, timeout=300).ok else "fail"
with ThreadPoolExecutor(12) as ex: st = list(ex.map(put, zip(urls, pages)))
print({s: st.count(s) for s in set(st)}, "صفحات", len(pages), flush=True)
if "fail" in st: sys.exit("فشل رفع بعض الصفحات")
h = lambda x: hashlib.md5(x).hexdigest()
with ThreadPoolExecutor(12) as ex: bad = [i for i, ok in enumerate(ex.map(lambda i: h(get(f"{PUB}/{new}/p{i}.jpg")) == h(pages[i - 1]), range(1, len(pages) + 1)), 1) if not ok]
print("التحقّق:", "كل الصفحات مطابقة" if not bad else f"مختلفة {bad}")
sys.exit(1 if bad else 0)
