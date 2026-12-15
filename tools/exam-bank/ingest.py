"""مستودع أسئلة الدروس (٥ ديسمبر — فكرة الأستاذ عيسى).

يجلب امتحانات الوزارة ونماذج إجابتها من مكتبة «زاويتي» الرسمية (home.moe.gov.om/ar/zawity)
لأقسامٍ محدّدة (CATS: أرقام أقسام المادة، مثل 279 = رياضيات الصف السابع، الفصل الأول ٢٠٢٣-٢٠٢٤)،
ويقرن كل ملف «الأسئلة» بـ«نموذج الإجابة» للمحافظة والفترة نفسيهما، ويحوّل صفحاتهما صوراً،
ويرسلهما إلى دالّة exam-bank-ingest فتفكّكهما إلى مفردات منسوبة إلى دروسها.
المتغيّرات: SVC (مفتاح الخدمة)، CATS، LIMIT (اختياري: أقصى عدد امتحانات)، ONLY (اختياري: رقم ملف أسئلة)،
RECLASSIFY (اختياري: أرقام مصادر تُعاد نسبة مفرداتها إلى الدروس فقط)، SKIP (أرقام ملفات تُستثنى).\nالملفات المجمّعة («الامتحان» أو «الأسئلة ونموذج الإجابة») تُقسَّم إلى امتحاناتها من نصّ صفحاتها،\nوصورة كل مفردة تُقصّ من صفحتها وتُرفع إلى الدلو الخاص exam-bank.
"""
import os, re, sys, io, json, html, base64, subprocess, tempfile, glob, time
import requests
from PIL import Image

B = "https://home.moe.gov.om/"
FN = "https://mkdsnnfkkdwdkywnwnjh.supabase.co/functions/v1/exam-bank-ingest"
SVC = os.environ["SVC"]
UA = {"User-Agent": "Mozilla/5.0"}
SEM = {"الفصل الدراسي الأول": "الفصل الأول", "الفصل الدراسي الثاني": "الفصل الثاني"}
GR = {"الصف الخامس": 5, "الصف السادس": 6, "الصف السابع": 7, "الصف الثامن": 8, "الصف التاسع": 9,
      "الصف العاشر": 10, "الصف الحادي عشر": 11, "الصف الثاني عشر": 12}


def get(u):
    for i in range(3):
        try:
            r = requests.get(B + u.lstrip("/"), headers=UA, timeout=60)
            if r.ok: return r.text
        except Exception: pass
        time.sleep(2 * (i + 1))
    return ""


def links(s):
    s = re.sub(r"<script.*?</script>|<style.*?</style>", "", s, flags=re.S)
    return [(h.replace(B, ""), re.sub(r"<[^>]+>|\s+", " ", html.unescape(x)).strip())
            for h, x in re.findall(r'<a\s[^>]*?href="([^"]*)"[^>]*>(.*?)</a>', s, flags=re.S)]  # <a> وحده: «<use href>» قبل أول بطاقة كان يبتلعها


def category(cid):
    L = links(get(f"ar/zawity/{cid}"))
    crumbs, on = [], False
    for h, x in L:
        if x == "مكتبة زاويتي": on = True; continue
        if on:
            if not re.fullmatch(r"ar/zawity/\d+", h) or "ملف" in x: break
            crumbs.append(x)
            if h == f"ar/zawity/{cid}": break
    items = {}
    for h, x in L:
        m = re.fullmatch(rf"ar/zawity/{cid}/show/(\d+)", h)
        if m: items[m.group(1)] = re.sub(r"\s+(تحميل|استماع).*", "", x)
    return crumbs, items


def pdf_of(cid, sid):
    u = re.findall(r'href="([^"]+\.pdf)"', get(f"ar/zawity/{cid}/show/{sid}"))
    return (B + u[0].lstrip("/")) if u else None


def fetch_pdf(url, d, tag):
    p = os.path.join(d, tag + ".pdf")
    open(p, "wb").write(requests.get(url, headers=UA, timeout=180).content)
    return p


def render(pdf, d, tag, first=None, last=None):
    """صفحاتٌ بدقّة ١٥٠ للقصّ، وتُرسَل للنموذج مصغّرةً (~١١٠) كما كانت."""
    rng = (["-f", str(first), "-l", str(last)] if first else [])
    subprocess.run(["pdftoppm", "-r", "150", "-jpeg", "-jpegopt", "quality=85", *rng, pdf, os.path.join(d, tag)], check=True)
    fs = sorted(glob.glob(os.path.join(d, tag + "-*.jpg")), key=lambda f: int(re.findall(r"-(\d+)\.jpg$", f)[0]))
    return fs


def data_urls(fs):
    out = []
    for f in fs:
        im = Image.open(f).convert("RGB"); im = im.resize((round(im.width * 110 / 150), round(im.height * 110 / 150)))
        b = io.BytesIO(); im.save(b, "JPEG", quality=72)
        out.append("data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode())
    return out


def page_texts(pdf):
    n = int(re.search(r"Pages:\s+(\d+)", subprocess.run(["pdfinfo", pdf], capture_output=True, text=True).stdout).group(1))
    return [subprocess.run(["pdftotext", "-f", str(i), "-l", str(i), pdf, "-"], capture_output=True, text=True).stdout for i in range(1, n + 1)]


def sess_of(t):
    if re.search(r"الدور\W{0,6}الثان", t): return "الدور الثاني"
    if re.search(r"مسائ|املسائ", t): return "الفترة المسائية"
    if re.search(r"صباح", t): return "الفترة الصباحية"
    return None


def is_key(t):
    return bool(re.search(r"دليل\s*تصحيح|نموذج\s*(اإل|الإ)جابة|7[A-Z][a-z]{1,2}\d|[0-9][A-Z][a-z]{1,2}\d{1,2}\b|(اإل|الإ)رشادات|المخرج", t))


def units(T):
    """الملف المجمّع: كل امتحانٍ صفحاتُ أسئلةٍ متتالية يليها نموذجه؛ صفحةُ أسئلةٍ بعد نموذجٍ تبدأ امتحاناً جديداً."""
    U, cur = [], None
    for i, t in enumerate(T, 1):
        k = is_key(t)
        if cur is None or (not k and cur["k"]): cur = {"q": [], "k": [], "sess": None, "head": ""}; U.append(cur)
        cur["k" if k else "q"].append(i)
        if not cur["sess"]: cur["sess"] = sess_of(t)
        if not cur["head"] and not k: cur["head"] = re.sub(r"\s+", " ", t)[:400]
    return [u for u in U if u["q"] and u["k"]]


REST = FN.split("/functions/")[0]
H = {"Authorization": "Bearer " + SVC, "apikey": SVC}


def duplicate_of(pdf_url, pages, ext_id):
    """زاويتي تنشر الملف نفسه لأكثر من محافظة: لا نفرّغه مرتين."""
    q = {"select": "id,ext_id", "pdf_url": "eq." + pdf_url, "status": "eq.done", "ext_id": "neq." + ext_id}
    q["or"] = "(pages.eq.all,pages.is.null)" if pages == "all" else None
    if pages != "all": q["pages"] = "eq." + pages
    r = requests.get(REST + "/rest/v1/exam_bank_sources", headers=H, params={k: v for k, v in q.items() if v}, timeout=30)
    rows = r.json() if r.ok else []
    return rows[0] if rows else None


def crop_upload(res, qfiles):
    """يقصّ صورة كل مفردة من صفحة أسئلتها (q_box بمقياس ٠–١٠٠٠) ويرفعها إلى الدلو الخاص exam-bank."""
    n = 0
    for b in res.get("boxes") or []:
        qp, box = b.get("q_page"), b.get("q_box")
        if not qp or not box or not (1 <= qp <= len(qfiles)): continue
        im = Image.open(qfiles[qp - 1]).convert("RGB"); W, Hh = im.size
        y0, x0, y1, x1 = box
        if y1 <= y0 or x1 <= x0: continue
        pad = 12
        c = im.crop((max(0, x0 * W / 1000 - pad), max(0, y0 * Hh / 1000 - pad), min(W, (x1 + 45) * W / 1000 + pad), min(Hh, y1 * Hh / 1000 + pad)))
        if c.width > 1000: c = c.resize((1000, round(c.height * 1000 / c.width)))
        buf = io.BytesIO(); c.save(buf, "JPEG", quality=78)
        path = f"{res['source_id']}/{b['id']}.jpg"
        u = requests.post(f"{REST}/storage/v1/object/exam-bank/{path}", headers={**H, "Content-Type": "image/jpeg", "x-upsert": "true"}, data=buf.getvalue(), timeout=60)
        if not u.ok: continue
        requests.patch(REST + "/rest/v1/exam_bank_items", headers={**H, "Content-Type": "application/json"}, params={"id": f"eq.{b['id']}"}, data=json.dumps({"image_path": path}), timeout=30)
        n += 1
    return n


def ingest(meta, qfiles, kfiles):
    body = {"meta": meta, "q_images": data_urls(qfiles), "key_images": data_urls(kfiles), **({"model": os.environ["MODEL"]} if os.environ.get("MODEL") else {})}
    t0 = time.time()
    for attempt in range(2):  # ردٌّ بـ JSON معطوب يحدث أحياناً — محاولة ثانية
        res = call(body)
        if res.get("ok") or res.get("error") != "no_items": break
    if res.get("ok"): res["images"] = crop_upload(res, qfiles)
    res.pop("boxes", None)
    return res, round(time.time() - t0)


def call(body, timeout=200):
    try:
        r = requests.post(FN, headers={"Authorization": "Bearer " + SVC, "apikey": SVC, "Content-Type": "application/json"},
                          data=json.dumps(body), timeout=timeout)
        return r.json() if r.headers.get("content-type", "").startswith("application/json") else {"status": r.status_code, "text": r.text[:300]}
    except Exception as e:
        return {"error": str(e)}


def main():
    # إعادة التصنيف وحدها: RECLASSIFY=1,4,5 (أرقام exam_bank_sources) — بلا تحميل ولا تفريغ
    rc = [x.strip() for x in os.environ.get("RECLASSIFY", "").split(",") if x.strip()]
    if rc:
        for sid in rc:
            t0 = time.time(); res = call({"reclassify": int(sid), **({"model": os.environ["MODEL"]} if os.environ.get("MODEL") else {})}, 150)
            print(f"   مصدر {sid} | {round(time.time()-t0)}ث → {json.dumps(res, ensure_ascii=False)}", flush=True)
        return
    cats = [c.strip() for c in os.environ.get("CATS", "").split(",") if c.strip()]
    limit = int(os.environ.get("LIMIT") or 0); only = os.environ.get("ONLY", "").strip()
    skip = {x.strip() for x in os.environ.get("SKIP", "").split(",") if x.strip()}
    norm = lambda x: re.sub(r"\s+", " ", x).strip()
    done = 0; report = []
    for cid in cats:
        crumbs, items = category(cid)
        grade = GR.get(crumbs[0]) if crumbs else None
        year = next((x for x in crumbs if re.match(r"20\d\d-20\d\d", x)), "")
        sem = next((SEM[x] for x in crumbs if x in SEM), "")
        subject = crumbs[-1] if crumbs else ""
        base = dict(source="zawity", subject=subject, grade=grade, semester=sem, year=year)
        print(f"## قسم {cid}: {' > '.join(crumbs)} — {len(items)} ملف", flush=True)
        qs = {k: t for k, t in items.items() if " - الأسئلة - " in t}
        keys = {norm(t.split(" - نموذج الإجابة - ", 1)[1]): k for k, t in items.items() if " - نموذج الإجابة - " in t}
        combined = {k: t for k, t in items.items() if k not in qs and " - نموذج الإجابة - " not in t and not re.search(r"استماع", t)}
        # ١) ملفا أسئلةٍ ونموذجٍ منفصلان
        for qid, t in sorted(qs.items(), key=lambda x: int(x[0])):
            if (only and qid != only) or qid in skip: continue
            if limit and done >= limit: break
            suffix = norm(t.split(" - الأسئلة - ", 1)[1])
            kid = keys.get(suffix)
            if not kid: print(f"   لا نموذج إجابة لـ {qid} {suffix}", flush=True); continue
            gov, _, sess = suffix.partition(" - ")
            qurl, kurl = pdf_of(cid, qid), pdf_of(cid, kid)
            dup = duplicate_of(qurl, "all", qid)
            if dup: print(f"   {qid} مكرّر (الملف نفسه مفرَّغ في المصدر {dup['id']} / {dup['ext_id']}) — تخطٍّ", flush=True); continue
            with tempfile.TemporaryDirectory() as d:
                qf, kf = render(fetch_pdf(qurl, d, "q"), d, "q"), render(fetch_pdf(kurl, d, "k"), d, "k")
                meta = dict(base, ext_id=qid, key_ext_id=kid, governorate=gov, session=sess, title=t, pages="all", pdf_url=qurl, key_url=kurl)
                res, sec = ingest(meta, qf, kf)
            print(f"   {qid}+{kid} {gov} | {sess} | صفحات {len(qf)}+{len(kf)} | {sec}ث → {json.dumps(res, ensure_ascii=False)[:600]}", flush=True)
            report.append(res); done += 1
        # ٢) ملفٌ مجمّع فيه عدة امتحانات بنماذجها: يُقسَّم من نصّ صفحاته
        for fid, t in sorted(combined.items(), key=lambda x: int(x[0])):
            if (only and fid != only) or fid in skip: continue
            url = pdf_of(cid, fid)
            if not url: continue
            with tempfile.TemporaryDirectory() as d:
                pdf = fetch_pdf(url, d, "f")
                U = units(page_texts(pdf))
                print(f"   {fid} ملف مجمّع «{t}»: {len(U)} امتحان", flush=True)
                for n, u in enumerate(U, 1):
                    if limit and done >= limit: break
                    pages = f"{u['q'][0]}-{u['q'][-1]}|{u['k'][0]}-{u['k'][-1]}"
                    ext = f"{fid}-{n}"
                    if len(u["q"]) > 12 or len(u["k"]) > 8 or not u["sess"]:
                        print(f"     {ext} ص{pages} غير واضح ({u['sess']}، {u['head'][:90]}) — تخطٍّ", flush=True); continue
                    if duplicate_of(url, pages, ext): print(f"     {ext} مفرَّغ سابقاً — تخطٍّ", flush=True); continue
                    gm = re.search(r"محافظة\s+(\S+(?:\s+\S+)?)", u["head"])
                    qf = render(pdf, d, f"u{n}q", u["q"][0], u["q"][-1]); kf = render(pdf, d, f"u{n}k", u["k"][0], u["k"][-1])
                    meta = dict(base, ext_id=ext, key_ext_id=None, governorate=gm.group(1) if gm else None, session=u["sess"],
                                title=f"{t} — {u['sess']}", pages=pages, pdf_url=url, key_url=url)
                    res, sec = ingest(meta, qf, kf)
                    print(f"     {ext} {u['sess']} | ص{pages} | {sec}ث → {json.dumps(res, ensure_ascii=False)[:600]}", flush=True)
                    report.append(res); done += 1
    ok = sum(1 for r in report if r.get("ok"))
    print(f"\nتمّ: {ok}/{len(report)} امتحاناً، {sum(r.get('items', 0) for r in report)} مفردة", flush=True)


main()
