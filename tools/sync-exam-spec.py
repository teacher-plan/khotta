#!/usr/bin/env python3
"""ينسخ مواصفات الرياضيات وقواعد الكتابة من exam-khotta-skill إلى دالّة exam-khotta (supabase/functions/exam-khotta/spec.ts)."""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = os.path.join(ROOT, 'exam-khotta-skill/.claude/skills/exam-khotta')
spec = json.load(open(os.path.join(S, 'specs/math-5-10.json'), encoding='utf-8'))
writing = open(os.path.join(S, 'guides/WRITING.md'), encoding='utf-8').read()
mathr = open(os.path.join(S, 'subjects/math.md'), encoding='utf-8').read()
out = '''// مولَّد من exam-khotta-skill (specs/math-5-10.json، guides/WRITING.md، subjects/math.md) — لا يُعدَّل يدوياً.
// أعد توليده بعد أي تحديث للمهارة: python3 tools/sync-exam-spec.py
// deno-lint-ignore no-explicit-any
export const SPEC_MATH: any = %s;
export const WRITING = %s;
export const MATH_RULES = %s;
''' % (json.dumps(spec, ensure_ascii=False, indent=1), json.dumps(writing, ensure_ascii=False), json.dumps(mathr, ensure_ascii=False))
open(os.path.join(ROOT, 'supabase/functions/exam-khotta/spec.ts'), 'w', encoding='utf-8').write(out)
print('ok')

# ══ بقية المواد (٣١ ديسمبر، «ابدأ توسيع المواد») ══════════════════════════════════════════════
# لكل مادة وصف وأداة وفصل: شبكة مفردات تفصيلية. الوثائق تحدّد المجاميع (الهدف، النوع، الدرجات)، والشبكة هنا
# توزيعٌ من إعدادنا يحقّقها، يفحصه محرّك المهارة نفسه (exam_lib.validate) قبل الكتابة: أي شبكة تخالف وثيقتها توقف التوليد.
# الناتج: specs.ts للدالّة، وek-specs.json للواجهة (يُجلب عند فتح الأداة).
import re, sys
sys.path.insert(0, os.path.join(S, 'engine'))
import exam_lib as X
SPEC = {n: X.load_spec(S, n) for n in ('math-11-12', 'science-5-10', 'science-11-12', 'arabic-5-12', 'islamic-5-12', 'social-5-12',
        'english-5-10', 'english-11-12', 'it-5-12', 'music-11-12', 'visual-arts-11-12', 'sport-11-12')}
SCI = ('الفيزياء', 'الكيمياء', 'الأحياء')
# اسم المادة في المنهج ← (المواصفات، الصفوف)
SUBJECTS = [('الرياضيات الأساسية', 'math-11-12', (11, 12)), ('الرياضيات المتقدمة', 'math-11-12', (11, 12)), ('العلوم', 'science-5-10', (5, 8))]
SUBJECTS += [(s, 'science-5-10', (9, 10)) for s in SCI] + [(s, 'science-11-12', (11, 12)) for s in SCI + ('العلوم البيئية',)]
SUBJECTS += [('اللغة العربية', 'arabic-5-12', (5, 12)), ('التربية الإسلامية', 'islamic-5-12', (5, 12)), ('الدراسات الاجتماعية', 'social-5-12', (5, 10))]
SUBJECTS += [(s, 'social-5-12', (11, 12)) for s in ('هذا وطني', 'العالم من حولي', 'الحضارة الإسلامية', 'الجغرافيا الاقتصادية', 'الجغرافيا والتقنيات الحديثة')]
SUBJECTS += [('اللغة الإنجليزية', 'english-5-10', (5, 10)), ('اللغة الإنجليزية', 'english-11-12', (11, 12)), ('تقنية المعلومات', 'it-5-12', (5, 12)),
             ('المهارات الموسيقية', 'music-11-12', (11, 12)), ('الفنون التشكيلية', 'visual-arts-11-12', (11, 12)), ('الرياضة المدرسية', 'sport-11-12', (11, 12))]
M, LG = ['mcq'], ['long']
ESSAY = ['short', 'explain', 'table', 'creative']
OTH = ['short', 'fill', 'tf', 'order', 'table', 'explain']     # الأنواع الأخرى (المزاوجة تحتاج أربعة بنود فلا تناسب درجتين)
R = lambda t, m, h='', **f: [t, f, m, h]


def science(g):
    o = [x for x in OTH if not (g >= 9 and x == 'order')]
    a = lambda k, m, t=o: R(t, m, ao='AO%d' % k)
    if g <= 8: return [a(1, 1, M), a(1, 2), a(1, 2), a(2, 1, M), a(2, 2), a(2, 2), a(1, 1), a(2, 1), a(3, 1, M), a(3, 2)]
    if g == 9: return [a(1, 1, M), a(1, 1, M), a(1, 2), a(1, 2), a(2, 1, M), a(2, 2), a(2, 3, LG), a(3, 2), a(3, 1)]
    if g == 10: return [a(1, 1, M), a(1, 2), a(1, 1), a(2, 1, M), a(2, 3, LG), a(3, 2)]
    e = ['short', 'explain', 'table']
    return [a(1, 1, M), a(1, 2, e), a(2, 1, M), a(2, 2, e), a(2, 4, LG)]


def social(g, kind):
    e = ['short', 'explain', 'table']
    k = lambda l, m, t: R(t, m, level=l, qtype='obj' if t is M else 'essay')
    if kind == 'quiz': return [k('know', 1, M), k('apply', 2, e), k('higher', 2, ['explain', 'short'])]
    if g <= 9: return [k('know', 1, M)] * 3 + [k('apply', 1, M)] * 2 + [k('know', 2, e), k('apply', 3, e), k('apply', 2, e), k('higher', 3, ['explain', 'short'])]
    return [k('know', 1, M)] * 3 + [k('apply', 3, e), k('apply', 2, e), k('higher', 2, ['explain', 'short'])]


def it(g, kind):
    a = lambda k, m, t=OTH: R(t, m, ao=k)
    if kind == 'quiz': return [a('know', 1, M), a('apply', 1, M), a('know', 1, ['short', 'fill']), a('reason', 2, ['short', 'explain'])]
    if g <= 8: return [a('know', 1, M), a('apply', 1, M), a('know', 2), a('know', 2), a('apply', 2), a('reason', 2, ['short', 'explain'])]
    if g <= 10: return [a('know', 1, M)] * 2 + [a('apply', 1, M)] * 2 + [a('know', 2)] * 4 + [a('apply', 1), a('apply', 3, LG)] + [a('reason', 2, ['short', 'explain'])] * 2
    return [a('know', 1, M)] * 2 + [a('know', 2), a('know', 1), a('apply', 3, LG), a('reason', 2, ['short', 'explain'])]


def arabic(g, kind, n):
    ob = lambda s, l, h, m=1: R(M, m, h, strand=s, level=l, qtype='obj')
    es = lambda s, l, h, m=1, t=('short', 'explain', 'table'): R(list(t), m, h, strand=s, level=l, qtype='essay')
    if kind == 'quiz': return [['A', 1], ['B', 2]]
    lit = {4: [ob('literature', 'know', 'معالجة التراكيب'), es('literature', 'know', 'المعنى الإجمالي')],
           3: [ob('literature', 'know', 'معالجة التراكيب')], 2: [ob('literature', 'know', 'معالجة التراكيب')]}
    LIT = lambda m: lit[m] + ([es('literature', 'analyze', 'الصور الشعرية أو السمات العامة', 2)] if m == 4 and g <= 9 else [es('literature', 'analyze', 'الصور الشعرية أو السمات العامة')]
                              + ([es('literature', 'evaluate', 'تقييم المعارف والمهارات النقدية')] if m > 2 else []))
    gr = {2: [ob('grammar', 'know', 'معالجة موضوعات المقرر'), es('grammar', 'apply', 'إعراب بعض الكلمات')],
          3: [ob('grammar', 'know', 'معالجة موضوعات المقرر'), es('grammar', 'apply', 'إعراب بعض الكلمات', 2)]}
    gr[4] = gr[3] + [ob('grammar', 'apply', 'ضبط بعض الكلمات')]
    gr[5] = gr[4] + [es('grammar', 'apply', 'استخراج بعض الكلمات')]
    rd = [ob('reading', 'know', 'العلاقات بين أجزاء النص القرائي'), es('reading', 'know', 'الأفكار العامة والجزئية'), es('reading', 'analyze', 'تحليل المعارف والمعلومات'), es('reading', 'evaluate', 'إبداء الرأي')]
    if g <= 9: rd = [ob('reading', 'know', 'معالجة اللغويات سياقيّاً'), rd[0], es('reading', 'know', 'الأفكار العامة والجزئية', 2), rd[2], rd[3], es('reading', 'create', 'تقديم المقترحات')]
    sp = [es('spelling', 'apply', 'إملاء اختباري لفقرة فيها ٦ مواضع', 6, ['long'])] if g == 8 else \
         [ob('spelling', 'know', 'معالجة موضوعات المقرر'), es('spelling', 'apply', 'توظيف علامات الترقيم', 2), es('spelling', 'apply', 'معالجة الموضوعات المقررة في فقرة', 3)]
    rh = {4: [ob('rhetoric', 'know', 'معالجة موضوعات المقرر'), es('rhetoric', 'apply', 'معالجة الموضوعات المقررة'), es('rhetoric', 'analyze', 'معالجة الموضوعات المقررة', 2)]}
    rh[3] = rh[4][:2] + [es('rhetoric', 'analyze', 'معالجة الموضوعات المقررة')]; rh[2] = rh[4][:2]
    pr = [es('prosody', 'apply', 'معالجة الموضوعات المقررة (تقطيع البيت وتسمية بحره)', 2)]
    if g <= 9: return rd + LIT(4) + gr[4] if n == 1 else LIT(4) + gr[5] + sp
    if g == 10: return rd + LIT(3) + gr[3] if n == 1 else LIT(3) + gr[3] + rh[4]
    if g == 11: return rd + LIT(3) + gr[3] if n == 1 else LIT(4) + gr[2] + rh[2] + pr
    return rd + LIT(2) + gr[2] + pr if n == 1 else LIT(3) + gr[2] + rh[3] + [es('memorization', 'know', 'كتابة أبيات من المحفوظ المقرر', 2, ['long'])]


def slots(cfg, sid):
    """بنية ثابتة في الوثيقة: كل خانة صفٌّ في الشبكة."""
    H = {'islamic-5-12': {('quran', 'recall'): 'كتابة نص قرآني من المحفوظ المقرر', ('skills', 'recall', 'essay'): 'كتابة حديث شريف من المقرر', ('skills', 'apply', 'obj'): 'مفردة تجويد'}}.get(sid, {})
    out = []
    for s in cfg['slots']:
        f = {k: v for k, v in s.items() if k != 'marks'}
        ob = f['qtype'] == 'obj'
        t = (M if sid.startswith('sport') else ['mcq', 'fill', 'tf'] if sid.startswith('islamic') else ['mcq', 'fill', 'tf', 'match']) if ob else ['short', 'explain']
        h = H.get((f.get('element'), f.get('level'))) or H.get((f.get('element'), f.get('level'), f['qtype'])) or '' if sid.startswith('islamic') else ''
        if sid.startswith('islamic') and 'items' in cfg and cfg.get('total', 0) <= 6 and h: h = ''   # السؤال القصير: لا بنية نصوص
        if h.startswith('كتابة'): t = ['long', 'short']
        out.append([t, f, s['marks'], h])
    return out


def english(cfg):
    out = []
    for s in cfg['sections']:
        t, m, n = s.get('types'), s['marks'], s.get('count')
        h = '; '.join(x for x in (s.get('material'), s.get('task')) if x)
        if s['skill'] == 'WRT': out.append([LG, {'skill': 'WRT'}, m, h]); continue
        if t == ['match']: out.append([t, {'skill': s['skill']}, m, h]); continue
        n = n or m
        out += [[t or ['mcq', 'short', 'fill', 'tf'], {'skill': s['skill']}, m // n, h] + ([s['choices']] if s.get('choices') else []) for _ in range(n)]
    return out


def grid(sid, g, kind, n, cfg):
    if cfg.get('slots'): return slots(cfg, sid)
    if cfg.get('sections'): return english(cfg)
    if sid.startswith('science'): return science(g)
    if sid.startswith('social'): return social(g, kind)
    if sid.startswith('it'): return it(g, kind)
    if sid.startswith('arabic'):
        if kind == 'quiz':
            v = SPEC[sid]['fields']
            return [[M, {'level': 'know', 'qtype': 'obj'}, 1, ''], [['short', 'explain', 'table'], {'level': 'apply', 'qtype': 'essay'}, 2, '']]
        return arabic(g, kind, n)
    if sid.startswith('math'):
        o = ['short', 'fill', 'order', 'table', 'explain', 'creative']
        if kind == 'quiz': return [R(o, 2, ao='AO1', level='L'), R(LG, 3, ao='AO2', level='M')]
        return [[M if t == 'mcq' else LG if t == 'long' else o, {'ao': a, 'level': l}, m, ''] for t, a, l, m in cfg['grids']['مقترح']]
    if sid.startswith('music'): return [R(['mcq', 'fill', 'order'], 1, qtype='obj')] * 4 + [R(['short', 'explain', 'table'], 3, qtype='essay')] * 2
    raise SystemExit('لا شبكة: ' + sid)


def check(spec, kind, g, sem, n, rows, cfg):
    """مفردات وهمية على الشبكة تمرّ بفاحص المهارة، بأول الأنواع المتاحة ثم بآخرها."""
    for pick in (0, -1):
        L = [{'code': str(i)} for i in range((cfg.get('lessons') or [2])[0])]
        its = []
        for i, (t, f, m, _, *ch) in enumerate(rows):
            t = t[pick]; q = {'type': t, **f, 'marks': m, 'lesson': L[i % len(L)]['code'], 'page': '١', 'objective': 'هدف %d' % i, 'stem': 'حوّط', 'answer': 'جواب', 'explain': True}
            for k, v in X.fields(spec).items():
                if k not in q and not v.get('optional'): q[k] = next(iter(v['values']))
            if t == 'mcq': q.update(choices=['أ', 'ب', 'ج', 'د'][:(ch or [cfg.get('choices') or 4])[0]], answer=0)
            if t == 'match': q.update(left=['أ', 'ب', 'ج'], right=['١', '٢', '٣', '٤'])
            if t == 'order': q.update(items=['أ', 'ب', 'ج'])
            its.append(q)
        E, _ = X.validate({'kind': kind, 'grade': g, 'semester': sem, 'number': n, 'lessons': L, 'forms': {'أ': its}}, spec)
        if E: raise SystemExit(f'شبكة تخالف الوثيقة: {spec["id"]} {kind} الصف {g} ف{sem} ({n}):\n' + '\n'.join(E))


CFG, INDEX = [], {}
VLAB = {'RDG': 'القراءة', 'GV': 'القواعد والمفردات', 'WRT': 'الكتابة'}
for sid, spec in SPEC.items():
    for g in spec['grades']:
        for kind in spec['tools']:
            raw = X.tool_cfg(spec, kind, g, 1, 1)
            if not raw or raw.get('_no_band'): continue
            tool = spec['tools'][kind]; bd = (tool.get('bands') or {}).get(raw.get('_band')) or {}
            for sem in (1, 2):
                src = (bd.get('semesters') or {}).get(str(sem), bd) if bd.get('semesters') else bd
                vs = list((src.get('variants') or tool.get('variants') or {}))
                if not vs: vs = ['1'] if raw.get('per_semester') == 1 else ['1', '2']
                for v in vs:
                    c = X.tool_cfg(spec, kind, g, v, sem); rows = grid(sid, g, kind, int(v) if v.isdigit() else v, c)
                    check(spec, kind, g, sem, v, rows, c)
                    e = {'name': c['name'], 'total': c.get('total') or sum(r[2] for r in rows), 'graded': c.get('graded') is not False,
                         'lessons': c.get('lessons') or ([1, 3] if kind == 'quiz' else [2, 8]), 'fixed_lessons': bool(c.get('lessons')),
                         'duration': c.get('duration_short'), 'page': c.get('page'), 'choices': c.get('choices') or 4,
                         'calculator': c.get('calculator'), 'forbid': c.get('forbid_types') or [], 'rules': c.get('rules') or [], 'dist': c.get('dist') or {},
                         'key': c.get('answer_key'), 'rows': rows}
                    if e not in CFG: CFG.append(e)
                    INDEX.setdefault(sid, {}).setdefault(str(g), {}).setdefault(kind, {}).setdefault(str(sem), {})[v] = CFG.index(e)
RULES = {k: open(os.path.join(S, f'subjects/{k}.md'), encoding='utf-8').read() for k in ('science', 'arabic')}
meta = {sid: {'id': sid, 'subject': s['subject'], 'document': s['document'], 'fields': X.fields(s), 'types': s['types'], 'lang': s.get('lang') or 'ar',
              'digits': s.get('digits') or 'ar'} for sid, s in SPEC.items()}
D = lambda o, **k: json.dumps(o, ensure_ascii=False, **k)
open(os.path.join(ROOT, 'supabase/functions/exam-khotta/specs.ts'), 'w', encoding='utf-8').write(
    '// مولَّد من exam-khotta-skill/specs — لا يُعدَّل يدوياً: python3 tools/sync-exam-spec.py\n// deno-lint-ignore-file no-explicit-any\n'
    f'export const SUBJECTS: [string, string, [number, number]][] = {D(SUBJECTS)};\nexport const META: Record<string, any> = {D(meta)};\n'
    '// الأداة لكل مواصفات ← صف ← أداة ← فصل ← رقم (أو مهارة) ← موضعها في CFG\n'
    f'export const INDEX: Record<string, any> = {D(INDEX)};\nexport const CFG: any[] = [\n' + ',\n'.join(D(c) for c in CFG) + f'\n];\nexport const SUBJECT_RULES: Record<string, string> = {D(RULES)};\n')
# الواجهة: ما يلزم العرض فقط
ui = {'s': SUBJECTS, 'm': {k: {'t': re.sub(r'\s*للصفوف.*', '', v['document']['title']), 'u': v['subject'], 'e': v['document']['edition'], 'f': {a: b['values'] for a, b in v['fields'].items()}, 'y': v['types'], 'l': v['lang'], 'd': v['digits']} for k, v in meta.items()},
      'i': INDEX, 'c': [[c['name'], c['total'], c['lessons'], c['duration'], c['dist'], c["rows"], int(c['graded'])] for c in CFG]}
out = D(ui, separators=(',', ':'))
open(os.path.join(ROOT, 'ek-specs.json'), 'w', encoding='utf-8').write(out)
print(f'{len(CFG)} أداة لـ{len(SPEC)} مواصفات، كل شبكاتها مطابقة لوثائقها؛ ملف الواجهة ek-specs.json {len(out.encode()) // 1024} ك.ب')
