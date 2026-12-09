"""يكتب ملفات المستخلص اليدوي لدرسٍ واحد من ملفّ مصدره (٩ ديسمبر — جدول مستخلصات الفصل الثاني).

المصدر: tools/extracts/src/{id}.json بالمفاتيح:
  id, lesson, unit, guide_id, sb_pages, ab_pages, guide_pages, summary (نص),
  exam (كائن المحتوى المنقول), guide (ملخّص الدليل), versions {exam, games, prep, summary}
الناتج (بالشكل نفسه للمستخلصات اليدوية السابقة):
  supabase/_uploads/manual-extracts/book-extracts/{id}.json            (v3, claude-manual-read)
  supabase/_uploads/manual-extracts/guide-summaries/{guide_id}-{id}.json
  supabase/_uploads/manual-extracts/lesson-src/{id}/{kind}.json        (v4, claude-manual)
الاستعمال: python3 tools/extracts/write_lesson.py 9251 [9252 ...]
"""
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'tools/extracts/src')
OUT = os.path.join(ROOT, 'supabase/_uploads/manual-extracts')
AT = '2026-12-09T00:00:00Z'


def dump(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, indent=1)


def check(s):
    ex = s['versions']['exam']['seeds']
    assert len(ex) >= 8, 'seeds < 8'
    for i, sd in enumerate(ex):
        for k in ('ao', 'level', 'type', 'marks', 'stem', 'answer'):
            assert k in sd, f'seed {i} missing {k}'
        if sd['type'] == 'mcq':
            assert isinstance(sd['answer'], int) and 0 <= sd['answer'] < len(sd['choices']), f'seed {i} bad mcq'
    for m in s['versions']['games'].get('mcq', []):
        assert 0 <= m['answer'] < len(m['choices'])


def write(cid):
    s = json.load(open(os.path.join(SRC, f'{cid}.json'), encoding='utf-8'))
    check(s)
    base = {'lesson': s['lesson'], 'unit': s['unit']}
    dump(os.path.join(OUT, f'book-extracts/{cid}.json'), {
        'v': 3, **base, 'summary': s['summary'], 'exam': s['exam'], 'guide': s['guide'],
        'model': 'claude-manual-read', 'source': 'manual', 'at': AT,
        'pages': len(s['sb_pages']), 'act': len(s.get('ab_pages', [])), 'guide_pages': len(s['guide_pages']),
        'sb_pages': s['sb_pages'], 'ab_pages': s.get('ab_pages', []), 'guide_pages_list': s['guide_pages']})
    if s.get('guide_id'):  # درس بلا دليل معلم: لا ملخّص دليل
        dump(os.path.join(OUT, f"guide-summaries/{s['guide_id']}-{cid}.json"), s['guide'])
    for kind, data in s['versions'].items():
        dump(os.path.join(OUT, f'lesson-src/{cid}/{kind}.json'), {
            'v': 4, 'kind': kind, **base, 'master_at': AT, 'model': 'claude-manual', 'at': AT, 'data': data})
    print('ok', cid, s['lesson'])


if __name__ == '__main__':
    for a in sys.argv[1:]:
        write(int(a))
