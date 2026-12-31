#!/usr/bin/env python3
"""اختبار المواصفات نفسها: لكل مادّة ونطاق صفوف توزيعٌ صحيح يجب أن يُقبل، ثم مخالفات متعمّدة يجب أن تُرفض.
الاستعمال: python3 engine/spec_selftest.py"""
import copy, glob, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
from exam_lib import load_spec, validate, tool_cfg

M, S, L, T, P, F, C = 'mcq', 'short', 'long', 'tf', 'match', 'fill', 'creative'
ao = lambda *x: [(t, m, {'ao': a}) for t, m, a in x]
lv = lambda *x: [(t, m, {'level': l, 'qtype': 'obj' if t == M else 'essay'}) for t, m, l in x]
sk = lambda *x: [(t, m, {'skill': s}) for t, m, s, n in x for _ in range(n)]
SCI5 = ao((M, 1, 'AO1'), (M, 1, 'AO2'), (M, 1, 'AO1'), (S, 2, 'AO1'), (S, 2, 'AO1'), (F, 2, 'AO2'), (S, 2, 'AO2'), (S, 1, 'AO2'), (S, 2, 'AO3'), (S, 1, 'AO3'))
SCI9 = ao((M, 1, 'AO1'), (M, 1, 'AO2'), (M, 1, 'AO1'), (S, 2, 'AO1'), (S, 2, 'AO1'), (S, 2, 'AO2'), (S, 1, 'AO2'), (S, 2, 'AO2'), (L, 3, 'AO3'))
SCI10 = ao((M, 1, 'AO1'), (M, 1, 'AO2'), (S, 1, 'AO1'), (S, 2, 'AO1'), (S, 2, 'AO3'), (L, 3, 'AO2'))
SCI11 = ao((M, 1, 'AO1'), (M, 1, 'AO2'), (S, 2, 'AO1'), (S, 2, 'AO2'), (L, 4, 'AO2'))
IT = {8: ao((M, 1, 'know'), (M, 1, 'know'), (S, 2, 'know'), (S, 1, 'know'), (S, 2, 'apply'), (S, 1, 'apply'), (S, 2, 'reason')),
      10: ao(*[(M, 1, 'know')] * 4, *[(S, 2, 'know')] * 3, *[(S, 2, 'apply')] * 3, (S, 1, 'reason'), (L, 3, 'reason')),
      12: ao((M, 1, 'know'), (M, 1, 'know'), (S, 2, 'know'), (S, 1, 'know'), (L, 3, 'apply'), (S, 2, 'reason'))}
SOC9 = lv(*[(M, 1, 'know')] * 3, *[(M, 1, 'apply')] * 2, (S, 2, 'know'), (S, 3, 'apply'), (S, 2, 'apply'), (S, 3, 'higher'))
SOC11 = lv(*[(M, 1, 'know')] * 2, (M, 1, 'apply'), (S, 1, 'know'), (S, 4, 'apply'), (S, 2, 'higher'))
sp = lambda *u: [x for n, k in u for x in [(M, 1, {'unit': n, 'qtype': 'obj'})] * k + [(S, 2, {'unit': n, 'qtype': 'essay'})]]
mth = lambda *x: [(t, m, {'ao': a, 'level': l}) for t, m, a, l in x]
GV_WR = lambda c: sk((M, 1, 'GV', 5), (L, 5, 'WRT', 1))
EN = {(5, 1): [(P, 5, {'skill': 'LST'})] + sk((T, 1, 'RDG', 5)), (5, 2): sk((M, 1, 'LST', 5), (S, 1, 'RDG', 5)),
      (6, 1): [(P, 5, {'skill': 'LST'})] + sk((T, 1, 'RDG', 5)), (6, 2): sk((M, 1, 'LST', 5), (S, 1, 'RDG', 5)),
      (7, 1): sk((M, 1, 'LST', 5)) + [(P, 5, {'skill': 'RDG'})], (7, 2): sk((T, 1, 'LST', 5), (S, 1, 'RDG', 5)),
      (8, 1): sk((M, 1, 'LST', 5)) + [(P, 5, {'skill': 'RDG'})], (8, 2): sk((T, 1, 'LST', 5), (S, 1, 'RDG', 5)),
      (9, 1): sk((M, 1, 'LST', 5), (S, 1, 'RDG', 5)), (9, 2): sk((F, 1, 'LST', 5), (M, 1, 'RDG', 5))}

# (المواصفات، الأداة، الصف، الفصل، الرقم، عدد الدروس، المفردات، بدائل الاختيار)
CASES = [('science-5-10', 'short_test', g, 1, 1, 3, x, 4) for g, x in ((5, SCI5), (6, SCI5), (7, SCI5), (8, SCI5), (9, SCI9), (10, SCI10))]
CASES += [('science-11-12', 'short_test', g, 1, 1, 3, SCI11, 4) for g in (11, 12)]
for g in (11, 12):
    CASES += [('math-11-12', 'quiz', g, 1, 1, 2, mth((S, 2, 'AO1', 'L'), (L, 3, 'AO2', 'M')), 4),
              ('math-11-12', 'short_test', g, 1, 1, 5, mth((M, 1, 'AO1', 'L'), (S, 2, 'AO1', 'L'), (S, 2, 'AO1', 'H'), (M, 1, 'AO2', 'L'), (L, 4, 'AO2', 'M')), 4),
              ('sport-11-12', 'short_test', g, 1, 1, 3, sp(('fitness', 1), ('athletics', 2), ('gym_football', 1)), 4),
              ('sport-11-12', 'short_test', g, 2, 1, 3, sp(('volleyball', 1), ('basketball', 1), ('handball', 2)), 4),
              ('music-11-12', 'short_test', g, 1, 1, 2, [(M, 1, {'qtype': 'obj'})] * 4 + [(S, 3, {'qtype': 'essay'})] * 2, 4),
              ('visual-arts-11-12', 'short_test', g, 1, 1, 2, [(M, 1, {'qtype': 'obj', 'level': l}) for l in ('recall', 'understand', 'higher') for _ in 'abc']
               + [(S, m, {'qtype': 'essay', 'level': l}) for l, m in (('understand', 1), ('understand', 2), ('higher', 3))], 4),
              ('english-11-12', 'quiz', g, 1, 'RDG', 1, sk((M, 1, 'RDG', 5)), 3), ('english-11-12', 'quiz', g, 1, 'WRT', 1, sk((L, 5, 'WRT', 1)), 3),
              ('english-elective-11-12', 'quiz', g, 1, 'WRT', 1, sk((L, 10, 'WRT', 1)), 3),
              ('english-elective-11-12', 'quiz', g, 1, 'RDG', 1, sk((M, 1, 'RDG', 10 if g == 11 else 5)), 3)]
CASES += [('english-11-12', 'quiz', 11, 1, 'GV', 1, sk((M, 1, 'GV', 5)), 3), ('english-elective-11-12', 'quiz', 12, 1, 'WRT-informative', 1, sk((L, 5, 'WRT', 1)), 3)]
CASES += [('social-5-12', 'short_test', g, 1, 1, 3, SOC9 if g < 10 else SOC11, 4) for g in range(5, 13)]
CASES += [('social-5-12', 'quiz', g, 1, 1, 1, lv((M, 1, 'know'), (S, 2, 'apply'), (S, 2, 'higher')), 4) for g in range(5, 13)]
CASES += [('it-5-12', 'quiz', g, 1, 1, 1, ao((M, 1, 'know'), (M, 1, 'apply'), (S, 1, 'know'), (S, 2, 'reason')), 4) for g in (5, 6)]
CASES += [('it-5-12', 'short_test', g, 1, 1, 3, IT[g + g % 2], 4) for g in range(7, 13)]
for (g, s), x in EN.items():
    CASES += [('english-5-10', 'short_test', g, s, 1, 2, x, 3), ('english-5-10', 'short_test', g, s, 2, 2, GV_WR(g), 4 if g == 9 else 3)]
for g in range(5, 11):
    CASES += [('english-5-10', 'quiz', g, 1, 'RDG', 1, sk((M, 1, 'RDG', 10 if g < 10 else 5)), 3), ('english-5-10', 'quiz', g, 1, 'GV', 1, sk((M, 1, 'GV', 5)), 3)]
CASES += [('french-11-12', 'quiz', 11, 1, 1, 1, sk((M, 1, 'CE', 4)), 3), ('german-11', 'quiz', 11, 1, 1, 1, sk((T, 1, 'LV', 4)), 3)]


def build(c):
    sid, kind, g, sem, num, nl, items, ch = c
    out = []
    for k, (t, m, f) in enumerate(items):
        i = {'type': t, 'marks': m, **f, 'objective': f'هدف {k}', 'lesson': f'د{k % nl}', 'page': '١', 'stem': f'سؤال {k}', 'answer': 'جواب'}
        if t == M: i.update(choices=[f'بديل {x}' for x in range(ch)], answer=0)
        if t == P: i.update(left=list('أبجده'), right=list('١٢٣٤٥٦'))
        out.append(i)
    return {'kind': kind, 'spec': sid, 'grade': g, 'semester': sem, 'number': num, 'lessons': [{'code': f'د{x}'} for x in range(nl)], 'forms': {'أ': out}}


def main():
    bad = 0; rejected = 0; seen = set()
    for c in CASES:
        spec = load_spec(ROOT, c[0]); name = ' '.join(map(str, c[:5])); ex = build(c); seen.add(c[0])
        E, _ = validate(ex, spec)
        if E:
            bad += 1; print('✗ رُفض الصحيح:', name, E[:3])
        tool = tool_cfg(spec, c[1], c[2], c[4], c[3])
        def must_fail(why, fn):
            nonlocal bad, rejected
            x = copy.deepcopy(ex); fn(x['forms']['أ'], x)
            if validate(x, spec)[0]: rejected += 1
            else: bad += 1; print('✗ قُبلت مخالفة:', name, '—', why)
        if tool.get('total'):
            must_fail('درجة زائدة', lambda i, x: i[-1].update(marks=i[-1]['marks'] + 1))
            must_fail('مفردة محذوفة', lambda i, x: i.pop())
        for f, want in (tool.get('dist') or {}).items():
            if len(want) > 1:
                one = next(iter(want))
                must_fail(f'توزيع {f}', lambda i, x: [k.update({f: one}) for k in i])
        if tool.get('forbid_types'):
            must_fail('نوع ممنوع', lambda i, x: i[-1].update(type=tool['forbid_types'][0]))
        if any(s.get('types') for s in tool.get('sections') or []):
            must_fail('نوع غير نوع القسم', lambda i, x: i[-1].update(type=C))
        if tool.get('lessons'):
            must_fail('عدد الدروس', lambda i, x: x.update(lessons=x['lessons'] * 12))
        if any(i['type'] == M for i in ex['forms']['أ']):
            must_fail('بدائل ناقصة', lambda i, x: next(k for k in i if k['type'] == M)['choices'].pop())
        if tool.get('slots'):
            must_fail('بنية ثابتة', lambda i, x: (i[0].update(marks=2), i[-1].update(marks=i[-1]['marks'] - 1)))
    # صفوف بلا أداة في الوثيقة
    for sid, kind, g in (('english-5-10', 'short_test', 10), ('it-5-12', 'short_test', 6), ('it-5-12', 'quiz', 8), ('german-11', 'quiz', 12), ('english-11-12', 'short_test', 11), ('science-5-10', 'quiz', 7)):
        ex = build((sid, kind, g, 1, 1, 1, [(S, 1, {})], 4))
        if validate(ex, load_spec(ROOT, sid))[0]: rejected += 1
        else: bad += 1; print('✗ قُبلت أداة غير موجودة:', sid, kind, g)
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'specs')
    every = {os.path.basename(p)[:-5] for p in glob.glob(os.path.join(root, '*.json'))}
    print(f'الحالات الصحيحة {len(CASES)} · المخالفات المرفوضة {rejected} · الأخطاء {bad}')
    print('مواصفات تختبرها ملفات examples/ لا هذا الملف:', '، '.join(sorted(every - seen)) or '—')
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
