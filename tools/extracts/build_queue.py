"""طابور مستخلصات الفصل الثاني (٩ ديسمبر — طلب الأستاذ عيسى).
يرتّب كل دروس الفصل الثاني في أربع موجات حسب الحاجة، ويحسب ما أُنجز من الملفات الموجودة.
المدخلات: s2.json (صفوف curriculum للفصل الثاني) و load.json (عدد المعلّمين لكل مادة).
الاستعمال: python3 build_queue.py <s2.json> <load.json> > tools/extracts/s2_queue.json"""
import json, sys, os, collections
rows = json.load(open(sys.argv[1])); load = json.load(open(sys.argv[2]))
teachers = {(r['grade'], r['subject']): r['teachers'] for r in load}
guide = {(r['grade'], r['subject']): bool(r['toc']) for r in load}
by = collections.defaultdict(list)
for r in rows: by[(r['grade'], r['subject'])].append(r)
lessons = []
for key, rs in by.items():
    seen = {}
    for r in sorted(rs, key=lambda r: (r['sort'] or 0, r['book_no'], r['id'])):
        k = (r['unit'], r['lesson'])
        if k in seen: seen[k]['also'].append(r['id']); continue   # صفّ كتاب النشاط للدرس نفسه
        seen[k] = {'id': r['id'], 'also': [], 'grade': r['grade'], 'subject': r['subject'], 'unit': r['unit'], 'lesson': r['lesson']}
    for i, l in enumerate(seen.values()):
        t = teachers.get(key, 0); l['teachers'] = t; l['guide'] = guide.get(key, False); l['n'] = i
        l['wave'] = 4 if t == 0 else (1 if i < 3 else 2 if i < 10 else 3)   # ١: أول ٣ دروس، ٢: حتى العاشر، ٣: الباقي، ٤: مادة بلا معلّمين
        lessons.append(l)
lessons.sort(key=lambda l: (l['wave'], -l['teachers'], l['n'], l['grade'], l['subject']))
done_dir = os.path.join(os.path.dirname(__file__), '../../supabase/_uploads/manual-extracts/book-extracts')
done = {int(f[:-5]) for f in os.listdir(done_dir) if f.endswith('.json')} if os.path.isdir(done_dir) else set()
for l in lessons: l['done'] = l['id'] in done
json.dump(lessons, sys.stdout, ensure_ascii=False, indent=0)
