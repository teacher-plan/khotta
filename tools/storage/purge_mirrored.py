"""تحرير مساحة Supabase Storage (٥ ديسمبر — طلب الأستاذ عيسى).

يحذف من Supabase نسخة كل ملفٍّ في الباكِت المحدّد **بعد** التحقّق من أن نسخته في
Cloudflare R2 (files.khotati.com) موجودة وبالحجم نفسه بالبايت. ما لم يُطابِق يبقى.
ملفات JSON النصية تبقى في Supabase دائماً (التطبيق يقرؤها من هناك).

الوضع الافتراضي تجريبي (يعدّ فقط ولا يحذف). الحذف الفعلي بـ DRY=0.
المتغيّرات: SVC (مفتاح الخدمة)، BUCKET (user-files افتراضياً)، PREFIX (اختياري)، DRY.
يطبع أعداداً فقط، لا أسماء ملفات ولا بيانات معلّمين.
"""
import os, sys, json, requests
from urllib.parse import quote

URL = "https://mkdsnnfkkdwdkywnwnjh.supabase.co"
R2 = "https://files.khotati.com"
K = os.environ["SVC"]
H = {"Authorization": "Bearer " + K, "apikey": K}
BUCKET = os.environ.get("BUCKET", "user-files")
PREFIX = os.environ.get("PREFIX", "")
DRY = os.environ.get("DRY", "1") != "0"


def walk(bucket, prefix=""):
    off = 0
    while True:
        r = requests.post(f"{URL}/storage/v1/object/list/{bucket}", headers=H,
                          json={"prefix": prefix, "limit": 1000, "offset": off}, timeout=60)
        r.raise_for_status(); rows = r.json()
        for x in rows:
            p = (prefix + "/" if prefix else "") + x["name"]
            if x.get("id") is None: yield from walk(bucket, p)
            else: yield p, int((x.get("metadata") or {}).get("size") or 0)
        if len(rows) < 1000: break
        off += 1000


st = {"total": 0, "json_kept": 0, "verified": 0, "missing_r2": 0, "size_mismatch": 0, "deleted": 0, "mb_freed": 0.0}
todo = []

def flush():
    global todo
    if not todo: return
    if not DRY:
        r = requests.delete(f"{URL}/storage/v1/object/{BUCKET}", headers=H, json={"prefixes": [p for p, _ in todo]}, timeout=120)
        r.raise_for_status()
        gone = {o.get("name") for o in r.json()}
        for p, n in todo:
            if p in gone: st["deleted"] += 1; st["mb_freed"] += n / 1048576
    todo = []

for path, size in walk(BUCKET, PREFIX):
    st["total"] += 1
    if path.lower().endswith(".json"): st["json_kept"] += 1; continue
    # بلا ضغط: Cloudflare يضغط النصوص إن طُلب ذلك فيتغيّر الحجم المُعلَن (أو يغيب)
    h = requests.head(f"{R2}/{BUCKET}/{quote(path)}", timeout=60, allow_redirects=True, headers={"Accept-Encoding": "identity"})
    if h.status_code != 200: st["missing_r2"] += 1; continue
    if int(h.headers.get("Content-Length") or -1) != size: st["size_mismatch"] += 1; continue
    st["verified"] += 1
    if DRY: st["mb_freed"] += size / 1048576
    todo.append((path, size))
    if len(todo) == 50: flush()
flush()

st["mb_freed"] = round(st["mb_freed"], 1)
print(("DRY-RUN " if DRY else "PURGED ") + BUCKET, json.dumps(st), flush=True)
sys.exit(0)
