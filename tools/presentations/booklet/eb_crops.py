"""أسئلة امتحانات الوزارة لدرسٍ من «مستودع أسئلة الدروس» (exam_bank_items) مقصوصةً من ملفات الوزارة العامّة نفسها.
   python3 eb_crops.py <curriculum_id> [<مجلد>] [--src <المعرّف القديم>]  ← img/eb/<id>.jpg لكل مفردة، وeb_<curriculum_id>.json بالنصّ والإجابة والمصدر.
القصّ بإحداثيات q_box (مقياس ٠–١٠٠٠) كما في tools/exam-bank/ingest.py، بدقّة ٢٢٠ للطباعة."""
import os, sys, json, subprocess, tempfile, requests
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
av = sys.argv[1:]
src = int(av[av.index('--src') + 1]) if '--src' in av else None   # معرّف الدرس القديم الذي رُبطت به المفردات (الفصل الثاني)
if src: i = av.index('--src'); del av[i:i + 2]
cid = int(av[0]); out = av[1] if len(av) > 1 else os.path.join(HERE, 'img', 'eb'); os.makedirs(out, exist_ok=True)
sql = f"""select i.id,i.source_id,i.item_no,i.stem,i.parts,i.choices,i.figure,i.answer,i.guidance,i.marks,i.type,i.q_page,i.q_box,
 s.pdf_url,s.pages,s.year,s.governorate,s.session from exam_bank_items i join exam_bank_sources s on s.id=i.source_id
 where i.curriculum_id={src or cid} and i.status<>'rejected' order by s.year,i.id"""
r = subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'extracts', 'q.py'), sql], capture_output=True, text=True).stdout
rows = [json.loads(l) for l in r.splitlines() if l.strip().startswith('{')]
tmp = tempfile.mkdtemp(); pdfs = {}
# الوزارة تنشر امتحانات الفترات في ملف واحد؛ و«pages» في المصدر = «صفحات الامتحان|صفحات الإجابة» داخله،
# وq_page محفوظ نسبةً إلى صفحات الامتحان؛ فالإزاحة = أول صفحة − ١.
def off(x):
    pg = (x.get('pages') or 'all').split('|')[0]
    return int(pg.split('-')[0]) - 1 if pg[:1].isdigit() else 0
for x in rows:
    u = x['pdf_url']
    if u not in pdfs:
        p = os.path.join(tmp, f'{len(pdfs)}.pdf')
        import hashlib, shutil
        cache = os.path.join(os.environ.get('EB_CACHE', os.path.join(tmp, 'cache')), hashlib.md5(u.encode()).hexdigest() + '.pdf')
        if os.path.exists(cache): shutil.copy(cache, p); pdfs[u] = p
        for k in range(6 if u not in pdfs else 0):   # موقع الوزارة يقطع الاتصال أحياناً
            try: open(p, 'wb').write(requests.get(u, headers={'User-Agent': 'Mozilla/5.0'}, timeout=180).content); break
            except requests.RequestException:
                if k == 5: raise
                import time; time.sleep(5 * (k + 1))
        pdfs[u] = p
        if os.path.isdir(os.path.dirname(cache)) and not os.path.exists(cache): shutil.copy(p, cache)
    pg = os.path.join(tmp, f"{x['id']}")
    subprocess.run(['pdftoppm', '-r', '220', '-png', '-f', str(x['q_page'] + off(x)), '-l', str(x['q_page'] + off(x)), '-singlefile', pdfs[u], pg], check=True)
    im = Image.open(pg + '.png').convert('RGB'); W, H = im.size; y0, x0, y1, x1 = x['q_box']; pad = 14
    c = im.crop((max(0, x0 * W / 1000 - pad), max(0, y0 * H / 1000 - pad), min(W, (x1 + 45) * W / 1000 + pad), min(H, y1 * H / 1000 + pad)))
    if c.width > 1400: c = c.resize((1400, round(c.height * 1400 / c.width)))
    c.save(os.path.join(out, f"{x['id']}.jpg"), 'JPEG', quality=82)
    x.pop('q_box'); x.pop('pdf_url'); x.pop('pages'); x.pop('source_id')
json.dump(rows, open(os.path.join(HERE, f'eb_{cid}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(rows), 'مفردة ←', out)
