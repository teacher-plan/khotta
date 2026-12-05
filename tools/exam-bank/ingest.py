"""مستودع أسئلة الدروس (٥ ديسمبر — فكرة الأستاذ عيسى).

يجلب امتحانات الوزارة ونماذج إجابتها من مكتبة «زاويتي» الرسمية (home.moe.gov.om/ar/zawity)
لأقسامٍ محدّدة (CATS: أرقام أقسام المادة، مثل 279 = رياضيات الصف السابع، الفصل الأول ٢٠٢٣-٢٠٢٤)،
ويقرن كل ملف «الأسئلة» بـ«نموذج الإجابة» للمحافظة والفترة نفسيهما، ويحوّل صفحاتهما صوراً،
ويرسلهما إلى دالّة exam-bank-ingest فتفكّكهما إلى مفردات منسوبة إلى دروسها.
المتغيّرات: SVC (مفتاح الخدمة)، CATS، LIMIT (اختياري: أقصى عدد امتحانات)، ONLY (اختياري: رقم ملف أسئلة)،
RECLASSIFY (اختياري: أرقام مصادر تُعاد نسبة مفرداتها إلى الدروس فقط).
"""
import os, re, sys, json, html, base64, subprocess, tempfile, glob, time
import requests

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
            for h, x in re.findall(r'href="([^"]*)"[^>]*>(.*?)</a>', s, flags=re.S)]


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


def pages(url, d, tag):
    p = os.path.join(d, tag + ".pdf")
    open(p, "wb").write(requests.get(url, headers=UA, timeout=180).content)
    subprocess.run(["pdftoppm", "-r", "110", "-jpeg", "-jpegopt", "quality=72", p, os.path.join(d, tag)], check=True)
    fs = sorted(glob.glob(os.path.join(d, tag + "-*.jpg")), key=lambda f: int(re.findall(r"-(\d+)\.jpg$", f)[0]))
    return ["data:image/jpeg;base64," + base64.b64encode(open(f, "rb").read()).decode() for f in fs]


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
    done = 0; report = []
    for cid in cats:
        crumbs, items = category(cid)
        grade = GR.get(crumbs[0]) if crumbs else None
        year = next((x for x in crumbs if re.match(r"20\d\d-20\d\d", x)), "")
        sem = next((SEM[x] for x in crumbs if x in SEM), "")
        subject = crumbs[-1] if crumbs else ""
        print(f"## قسم {cid}: {' > '.join(crumbs)} — {len(items)} ملف", flush=True)
        qs = {k: t for k, t in items.items() if " - الأسئلة - " in t}
        keys = {t.split(" - نموذج الإجابة - ", 1)[1]: k for k, t in items.items() if " - نموذج الإجابة - " in t}
        for k, t in items.items():
            if k not in qs and " - نموذج الإجابة - " not in t and "نص الاستماع" not in t:
                print(f"   تخطّي (ملف مجمّع، المرحلة الثانية): {k} {t}", flush=True)
        for qid, t in sorted(qs.items(), key=lambda x: int(x[0])):
            if only and qid != only: continue
            if limit and done >= limit: break
            suffix = t.split(" - الأسئلة - ", 1)[1]
            kid = keys.get(suffix)
            if not kid: print(f"   لا نموذج إجابة لـ {qid} {suffix}", flush=True); continue
            gov, _, sess = suffix.partition(" - ")
            qurl, kurl = pdf_of(cid, qid), pdf_of(cid, kid)
            with tempfile.TemporaryDirectory() as d:
                qi, ki = pages(qurl, d, "q"), pages(kurl, d, "k")
                meta = dict(source="zawity", ext_id=qid, key_ext_id=kid, subject=subject, grade=grade, semester=sem, year=year,
                            governorate=gov, session=sess, title=t, pdf_url=qurl, key_url=kurl)
                t0 = time.time()
                body = {"meta": meta, "q_images": qi, "key_images": ki, **({"model": os.environ["MODEL"]} if os.environ.get("MODEL") else {})}
                for attempt in range(2):  # ردٌّ بـ JSON معطوب يحدث أحياناً — محاولة ثانية
                    res = call(body)
                    if res.get("ok") or res.get("error") != "no_items": break
            print(f"   {qid}+{kid} {gov} | {sess} | صفحات {len(qi)}+{len(ki)} | {round(time.time()-t0)}ث → {json.dumps(res, ensure_ascii=False)}", flush=True)
            report.append(res); done += 1
    ok = sum(1 for r in report if r.get("ok"))
    print(f"\nتمّ: {ok}/{len(report)} امتحاناً، {sum(r.get('items', 0) for r in report)} مفردة", flush=True)


main()
