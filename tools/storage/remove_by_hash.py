"""حذف ملفاتٍ من مكتبة المعلّمين ببصمتها (MD5) من المخزنين معاً، ومعها بطاقاتها في المكتبة.

السجلّ عامّ: يُطبع العدد فقط، لا اسم ملف ولا رابط ولا صاحبه. الوضع الافتراضي تجريبي (DRY=1).
الحذف محصورٌ في library-files/c1-library/ أو library-files/c1-preps/ (المتغيّر DIR)؛ وما طابق في غيره يُعدّ ولا يُحذف.
المتغيّرات: SVC (مفتاح الخدمة)، HASHES (بصمات مفصولة بفاصلة)، DRY.
"""
import os, re, sys, requests

U = "https://mkdsnnfkkdwdkywnwnjh.supabase.co"
S = os.environ["SVC"]
H = {"Authorization": "Bearer " + S, "apikey": S}
DRY = os.environ.get("DRY", "1") != "0"
T = [h.strip() for h in os.environ["HASHES"].split(",") if h.strip()]
if not T or not all(re.fullmatch("[0-9a-f]{32}", h) for h in T):
    sys.exit("بصمات غير صالحة")
DIR = os.environ.get("DIR") or "c1-library/"
if DIR not in ("c1-library/", "c1-preps/"):
    sys.exit("مجلد غير مسموح")


def call(m, path, **k):
    r = requests.request(m, U + path, headers={**H, **k.pop("headers", {})}, timeout=120, **k)
    if not r.ok:
        sys.exit(f"فشل {m} {path.split('?')[0]}: {r.status_code}")
    return r.json() if r.content else None


def walk(bucket, prefix=""):
    off = 0
    while True:
        rows = call("POST", f"/storage/v1/object/list/{bucket}", json={"prefix": prefix, "limit": 1000, "offset": off})
        for x in rows:
            if x.get("id") is None:
                # صفحات الكتب آلافٌ ولا يرفعها المعلّمون
                if not (bucket == "library-files" and not prefix and x["name"] in ("books", "teacher-guides", "book-cache")):
                    yield from walk(bucket, prefix + x["name"] + "/")
            else:
                yield prefix + x["name"], (x.get("metadata") or {}).get("eTag", "").strip('"')
        if len(rows) < 1000:
            return
        off += 1000


def r2(prefix, dry=True):
    return call("POST", "/functions/v1/r2-files?purge=1", json={"prefix": prefix, "etags": T, "dry": dry})


sb = [p for b in ("library-files",) for p, t in walk(b) if t in T]
other = [p for p in sb if not p.startswith(DIR)]
sb = [p for p in sb if p.startswith(DIR)]
cf = r2("library-files/" + DIR)
uf = r2("user-files/")
print(f"Supabase: {len(sb)} في المكتبة، {len(other)} خارجها | R2: {len(cf['keys'])} من {cf['scanned']} في المكتبة، {len(uf['keys'])} من {uf['scanned']} في ملفات المعلّمين الخاصة")

paths = sorted(set(sb) | {k[len("library-files/"):] for k in cf["keys"]})
items = [i for i in call("GET", "/rest/v1/c1_library_items?select=id,user_id,file_url&file_url=not.is.null&limit=5000")
         if any(i["file_url"].split("?")[0].endswith("/" + p) for p in paths)]
ids = ",".join(i["id"] for i in items)
print(f"بطاقات المكتبة المرتبطة: {len(items)}، أصحابها: {len({i['user_id'] for i in items})}")
for t in ("c1_messages", "c1_notifications"):
    print(f"{t}: {len(call('GET', f'/rest/v1/{t}?select=id&item_id=in.({ids})')) if ids else 0}")
if DIR == "c1-preps/":
    names = [p.split("/")[-1] for p in paths]
    hit = lambda v: any(n in v for n in names)
    st = call("GET", "/rest/v1/cycle1_profiles?select=ps:data->plan_state&limit=5000")
    sh = call("GET", "/rest/v1/c1_shared_assets?select=image_url&kind=eq.info&limit=10000")
    print(f"دروس ما زالت تشير إليها: {sum(hit(str(x)) for r in st for x in (r['ps'] or {}).values())} من {len(st)} حساباً، ومشاركات: {sum(hit(r['image_url'] or '') for r in sh)} من {len(sh)}")
if DRY:
    print("تجريبي: لم يُحذف شيء"); sys.exit()

if ids:
    for t, c in (("c1_messages", "item_id"), ("c1_notifications", "item_id"), ("c1_library_items", "id")):
        print(f"حُذف من {t}: {len(call('DELETE', f'/rest/v1/{t}?{c}=in.({ids})', headers={'Prefer': 'return=representation'}))}")
if sb:
    print("حُذف من Supabase:", len(call("DELETE", "/storage/v1/object/library-files", json={"prefixes": sb})))
print("حُذف من R2:", r2("library-files/" + DIR, False)["deleted"])
left = [p for p in paths for b in (U + "/storage/v1/object/public/library-files/", "https://files.khotati.com/library-files/")
        if requests.get(b + requests.utils.quote(p) + "?v=" + os.urandom(4).hex(), timeout=60).status_code == 200]
print("روابط ما زالت تفتح:", len(left))
sys.exit(1 if left else 0)
