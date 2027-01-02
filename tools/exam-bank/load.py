"""نقل مخزن الأسئلة (bank/items) إلى جدول exam_bank_items الذي تقرأ منه أداة الاختبارات القصيرة (٣١ ديسمبر).
للخادم وحده: الجدول بلا صلاحية للمتصفّح. لا نموذج ذكاء اصطناعي ولا تكلفة. يُعاد تشغيله بأمان: يستبدل صفوف المخزن
(source = khotta-bank) ولا يمسّ ما جلبه ingest.py من زاويتي.
  python3 load.py --dry   ← فحص التحويل دون اتصال        SVC=… python3 load.py   ← الرفع (سير exam-bank-load.yml)
"""
import collections, glob, json, os, sys, time, urllib.request, urllib.error
H = os.path.dirname(os.path.abspath(__file__)); B = H + '/bank'; SRC = 'khotta-bank'
URL = os.environ.get('SUPABASE_URL', 'https://mkdsnnfkkdwdkywnwnjh.supabase.co') + '/rest/v1/'
TYPES = {'mcq', 'short', 'fill', 'tf', 'match', 'order', 'table', 'explain', 'creative', 'long'}
LAB = 'أبجدهوزحطي'


def lessons():
    out = {}
    for f in glob.glob(B + '/lessons/g*.json'):
        d = json.load(open(f, encoding='utf-8'))
        for s, sems in d['subjects'].items():
            for sem, units in sems.items():
                for u in units:
                    for l in u['lessons']: out[l['id']] = (d['grade'], s, sem, u['unit'], l['lesson'])
    return out


def table(tb):
    rows = [tb.get('h') or []] + (tb.get('r') or []) if isinstance(tb, dict) else tb
    return '\n'.join(' | '.join(str(c) for c in r) if isinstance(r, list) else str(r) for r in rows if r)


def rows():
    """[(مصدر، [مفردات])]؛ ومادّة الامتحان وصفّه من دروسه."""
    L = lessons(); U = json.load(open(B + '/units.json', encoding='utf-8')); out = []
    for f in sorted(glob.glob(B + '/items/*/*.json')):
        d = json.load(open(f, encoding='utf-8')); g = f.split(os.sep)[-2]
        # المادة من دروس مجموعتها كلها، أو من units.json للمواد التي ليست دروسها في المنهج
        subj = U[g]['name'] if g in U else next(L[q['l']][1] for q in d['q'] if q.get('l') in L)
        grade = int(g.split('-')[0][1:]); items = []
        for q in d['q']:
            l = q.get('l'); m = L.get(l)
            if m and (m[0], m[1]) != (grade, subj): raise SystemExit(f'{d["id"]}#{q["n"]}: درس من مادة أخرى {m}')
            if q['t'] not in TYPES: raise SystemExit(f'{d["id"]}#{q["n"]}: نوع {q["t"]}')
            if q.get('dup'): continue      # المفردة نفسها موجودة في امتحان آخر
            fig = '\n'.join(x for x in (q.get('f'), 'جدول:\n' + table(q['tb']) if q.get('tb') else '') if x)
            items.append(dict(subject=subj, grade=grade, semester='الفصل الثاني', item_no=str(q['n']), stem=q['s'],
                parts=[{'label': LAB[i % 10], 'stem': p if isinstance(p, str) else json.dumps(p, ensure_ascii=False)} for i, p in enumerate(q.get('pt') or [])] or None,
                choices=q.get('c') or None, figure=fig or None, answer=q['an'], guidance=q.get('g') or None, marks=q['m'],
                book_page=q.get('p'), outcome=q.get('o') or None, ao=q['a'] or None, level=q['v'] or None, type=q['t'],
                curriculum_id=l if m else None, lesson=m[4] if m else None, unit=m[3] if m else None,
                match='bank' if m else 'none', conf='high' if m else None, status='ok'))
        s = dict(source=SRC, ext_id=d['id'], subject=subj, grade=grade, semester='الفصل الثاني', year=d['year'], governorate=d['gov'] or None,
                 session=d['session'], title=d['id'], pages=d['pages'], total_marks=int(d['total']) if d.get('total') else None, status='done', items=len(items), model=None)
        out.append((s, items))
    return out


def req(method, path, body=None, prefer=''):
    k = os.environ['SVC']; data = None if body is None else json.dumps(body, ensure_ascii=False).encode()
    for i in range(4):
        r = urllib.request.Request(URL + path, data=data, method=method, headers={'Authorization': 'Bearer ' + k, 'apikey': k, 'Content-Type': 'application/json', 'Prefer': prefer})
        try:
            with urllib.request.urlopen(r, timeout=90) as x: t = x.read(); return json.loads(t) if t else None, x.headers
        except urllib.error.HTTPError as e:
            msg = e.read().decode()[:400]
            if e.code < 500 or i == 3: raise SystemExit(f'{method} {path[:80]} → {e.code} {msg}')
        except OSError:
            if i == 3: raise
        time.sleep(3 * (i + 1))


def count(q):
    return int(req('GET', q + '&limit=1', prefer='count=exact')[1]['Content-Range'].split('/')[1])


def main():
    R = rows(); n = sum(len(i) for _, i in R)
    print(f'{len(R)} امتحاناً، {n} مفردة، منها {sum(bool(q["curriculum_id"]) for _, i in R for q in i)} منسوبة إلى درس في المنهج')
    if '--dry' in sys.argv: return
    ids = sorted({q['curriculum_id'] for _, i in R for q in i if q['curriculum_id']}); live = {}
    for a in range(0, len(ids), 150):
        for x in req('GET', f'curriculum?select=id,grade,subject,semester,lesson,book_no&id=in.({",".join(map(str, ids[a:a+150]))})')[0]: live[x['id']] = x
    want = {q['curriculum_id']: q for _, i in R for q in i if q['curriculum_id']}
    off = [i for i in ids if i not in live or (int(live[i]['grade']), live[i]['subject'], live[i]['semester']) != (want[i]['grade'], want[i]['subject'], want[i]['semester'])]
    print(f'دروس المخزن {len(ids)}، غير موجودة في المنهج الآن أو تغيّرت مادّتها: {len(off)} {off[:15]}؛ من كتاب غير الأول:', sum((live[i].get('book_no') or 1) != 1 for i in ids if i in live))
    bad = set(off)
    src = req('POST', 'exam_bank_sources?on_conflict=source,ext_id&select=id,ext_id', [s for s, _ in R], 'resolution=merge-duplicates,return=representation')[0]
    sid = {x['ext_id']: x['id'] for x in src}; assert len(sid) == len(R)
    for s, items in R:
        for q in items:
            q['source_id'] = sid[s['ext_id']]
            if q['curriculum_id'] in bad: q.update(curriculum_id=None, match='none')
    allq = [q for _, i in R for q in i]
    v = list(sid.values())
    for a in range(0, len(v), 100): req('DELETE', f'exam_bank_items?source_id=in.({",".join(map(str, v[a:a+100]))})')
    for a in range(0, len(allq), 400): req('POST', 'exam_bank_items', allq[a:a + 400], 'return=minimal')
    lo, hi = min(v), max(v)
    got = count(f'exam_bank_items?select=id&match=in.(bank,none)&source_id=gte.{lo}&source_id=lte.{hi}')
    print(f'في الجدول الآن: {got} مفردة من المخزن (المطلوب {n})؛ والكلّ مع زاويتي {count("exam_bank_items?select=id")}')
    if got < n: raise SystemExit('ناقص: أعد التشغيل')


if __name__ == '__main__': main()
