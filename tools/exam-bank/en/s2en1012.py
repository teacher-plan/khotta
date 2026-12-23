"""اختبارات اللغة الإنجليزية للفصل الثاني للصفوف ١٠–١٢ (الدور الأول، ٦٠ درجة): أدوات مشتركة لملفات en2_g{N}_{YYYY}.py.
الصيغة: استماع ١ و٢ (١٥)، مفردات (٥)، قواعد (٥)، قراءة ١ و٢ (٢٠)، كتابة ١ (٥) وكتابة ٢ (١٠).
الاستعمال: python3 tools/exam-bank/en/s2en1012.py en2_g10_2024 …"""
import importlib, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mk_en import build, sec, passage, tr_html, OUT, RUB_W1  # noqa: F401
from s2en import say, ar, FOOT2, NOTE2, RUB_OP  # noqa: F401

GR = {10: 'العاشر', 11: 'الحادي عشر', 12: 'الثاني عشر'}

RUB10 = [
    (10, 'Message to the intended reader(s) is very clear. Writing clearly succeeds in achieving its intended purpose. Very well-organised, clear and coherent. A varied range of grammar and vocabulary, with a very good level of accuracy.'),
    (8, 'Message to the intended reader(s) is fairly clear. Reasonable success in achieving its intended purpose. Generally well-organised, and mostly clear and coherent. A fair range of grammar and vocabulary, with a good level of accuracy.'),
    (6, 'Message to the intended reader(s) is partially clear. Only partially achieves its intended purpose. Not well-organised, but still reasonably clear and coherent. A limited range of grammar and vocabulary, with a reasonable level of accuracy.'),
    (4, 'Message to the intended reader(s) is mostly unclear. Only very limited success in achieving its purpose. Poorly-organised, and often unclear. A very limited range of grammar and vocabulary, and frequent errors.'),
    (2, 'Message to the intended reader(s) is unclear. Clearly fails to achieve its purpose. Incoherent and confusing. Extremely limited range of grammar and vocabulary, and frequent serious errors.'),
    (0, 'No attempt at the task: irrelevant, hardly any writing at all, not written in English, or complete nonsense.'),
]


def wr(title, m, ins, body, tips, model, rub, mn, rows=10):
    return {'m': m, 'k': 'wr', 'min': mn, 'rows': rows, 't': sec(title, ins) + body, 'tips': tips, 'model': model, 'rub': rub, 's': []}


def mcs(title, ins, items, extra='', start=1, sayit=None, psg=None):
    """items: [(stem, options, answer, why)] — كل مفردة سؤال اختيار بدرجة واحدة."""
    Q = []
    for i, (stem, o, a, why) in enumerate(items):
        t = sec(title, ins) + extra + (passage(psg, i + start) if psg else '') + stem
        q = {'m': 1, 't': t, 'k': 'mc', 'o': o, 'a': a, 's': [why]}
        if sayit:
            q.update(sayit)
        Q.append(q)
    return Q


def yn(title, ins, items, extra='', sayit=None, n0=1):
    q = {'m': len(items), 't': sec(title, ins) + extra, 'k': 'yn', 'each': 1, 'cols': ['True', 'False'],
         'p': [{'l': f'{k+n0}. {s}', 'a': a} for k, (s, a, _) in enumerate(items)],
         's': [f'{k+n0}. {"True" if a else "False"}: {w}' for k, (_, a, w) in enumerate(items)]}
    if sayit:
        q.update(sayit)
    return q


def short(title, ins, items, extra='', sayit=None, n0=1):
    q = {'m': len(items), 't': sec(title, ins) + extra, 'k': 'txt',
         'p': [{'l': f'{k+n0}. {s}', 'a': a, 'acc': acc, 'm': 1, 'rows': 1} for k, (s, a, acc) in enumerate(items)],
         's': ['Complete accuracy in grammar & spelling is not required, but answers must be clearly and convincingly correct.']}
    if sayit:
        q.update(sayit)
    return q


def meta(g, year, Q, mins=150, note=None, total=60):
    file = f'g{g}-en-{year}-s2'
    eid = f'g{g}e-{str(year)[2:]}s2'
    yy = f'{ar(year)}/{ar(year + 1)}'
    return {'id': eid, 'file': file, 'lang': 'en', 'mins': mins, 'tts': True,
            'title': f'اختبار اللغة الإنجليزية · {GR[g]} · {yy} · الفصل الثاني',
            'desc': f'امتحان اللغة الإنجليزية الرسمي للصف {GR[g]}، الفصل الثاني {yy} (الدور الأول) تفاعلياً بالاستماع والتصحيح ونموذج الإجابة.',
            'h1': f'امتحان <em>اللغة الإنجليزية</em><br>للصف {GR[g]}',
            'sub': f'الفصل الدراسي الثاني · الدور الأول<br>العام الدراسي {ar(year)} / {ar(year + 1)}',
            'note': note or NOTE2, 'foot': FOOT2, 'Q': Q, '_g': g, '_y': year, '_total': total}


def upsert(ex):
    g, y, f = ex['_g'], ex['_y'], ex['file']
    tot = sum(q['m'] for q in ex['Q'])
    tot = int(tot) if tot == int(tot) else tot
    lis = ' · بالاستماع' if ex.get('tts') else ''
    a = (f'    <a class="ex" href="{f}"><span class="g">{ar(g)}</span><div><b>اللغة الإنجليزية · الصف {GR[g]}</b>'
         f'<span>الفصل الثاني · {ar(y)}/{ar(y + 1)} · الدور الأول{lis} · {ar(len(ex["Q"]))} مفردة · {ar(tot)} درجة</span></div>'
         f'<span class="go" aria-hidden="true">←</span></a>\n')
    ip = os.path.join(OUT, 'index.html')
    I = open(ip, encoding='utf8').read()
    I = re.sub(rf'    <a class="ex" href="{re.escape(f)}">.*\n', '', I)
    I = I.replace('  </nav>', a + '  </nav>', 1)
    open(ip, 'w', encoding='utf8').write(I)


if __name__ == '__main__':
    for name in sys.argv[1:]:
        ex = importlib.import_module(name).exam()
        assert sum(q['m'] for q in ex['Q']) == ex.get('_total', 60), (name, sum(q['m'] for q in ex['Q']))
        build({k: v for k, v in ex.items() if not k.startswith('_')})
        upsert(ex)
