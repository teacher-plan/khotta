"""اللغة الإنجليزية (الاختياري) للفصل الثاني للصفين ١١ و١٢: نفس أدوات s2en1012 مع معرّف وعنوان مستقلين.
الاستعمال: python3 tools/exam-bank/en/ens1112.py ens2_g11_2024 …"""
import importlib, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mk_en import build, OUT
from s2en import ar
import s2en1012
from s2en1012 import GR

RUB_REP10 = [
    (10, 'Summarises the information fully and clearly. Texts show a very good awareness of the structure, style and content of survey reports. Not many language errors.'),
    (8, 'Summarises the information reasonably well. Texts show a good awareness of the structure, style and content of survey reports. There are noticeable language errors, which occasionally obscure meaning.'),
    (6, 'Reports the main information, but only in a limited way. Texts show some awareness of the structure, style and content of reports. Writing generally lacks clarity and coherence and contains frequent errors.'),
    (4, 'Attempts to report the information, but important points are either missing or unclear. Only limited awareness of the structure, style and content of reports. Language is very limited and/or contains many serious errors.'),
    (2, 'Very feeble attempts at reporting the information. Little or no awareness of the structure, style and content of reports. The language used is extremely limited and/or seriously distorted.'),
    (0, 'No attempt at the task: irrelevant, just copied from the question paper, hardly any writing at all, not written in English, or complete nonsense.'),
]
RUB_OP10 = [
    (10, 'Expresses opinions on topics in a lively, convincing way. Supports all points effectively with relevant evidence and detail. Very well-organised, clear and coherent. A varied range of grammar and vocabulary with a very good level of accuracy.'),
    (8, 'Expresses opinions in a reasonably convincing way. Supports most points with relevant evidence and detail. Generally well-organised, clear and coherent. A fair range of grammar and vocabulary with a good level of accuracy.'),
    (6, 'Expresses opinions in a somewhat limited way. Is inconsistent in supporting points with relevant evidence and detail. Poorly organised, but still reasonably clear and coherent. A limited range of grammar and vocabulary with a reasonable level of accuracy.'),
    (4, 'Expresses opinions, but the results are clearly inadequate. Generally weak in supporting points with relevant evidence. Lacks organisation and coherence. A very limited range of grammar and vocabulary with frequent errors.'),
    (2, 'Only very feeble attempts to express opinions. Fails to support points with any relevant evidence. Incoherent and confusing. Extremely limited range of grammar and vocabulary with frequent serious errors.'),
    (0, 'No attempt at the task: irrelevant, hardly any writing at all, not written in English, or complete nonsense.'),
]


def meta(g, year, Q, mins=150, note=None, total=60):
    ex = s2en1012.meta(g, year, Q, mins=mins, note=note, total=total)
    yy = f'{ar(year)}/{ar(year + 1)}'
    ex['file'] = f'g{g}-ens-{year}-s2'
    ex['id'] = f'g{g}n-{str(year)[2:]}s2'
    ex['title'] = f'اختبار اللغة الإنجليزية (اختياري) · {GR[g]} · {yy} · الفصل الثاني'
    ex['desc'] = f'امتحان اللغة الإنجليزية (المادة الاختيارية) الرسمي للصف {GR[g]}، الفصل الثاني {yy} (الدور الأول) تفاعلياً بالاستماع والتصحيح ونموذج الإجابة.'
    ex['h1'] = f'امتحان <em>اللغة الإنجليزية</em> (اختياري)<br>للصف {GR[g]}'
    return ex


def upsert(ex):
    g, y, f = ex['_g'], ex['_y'], ex['file']
    tot = sum(q['m'] for q in ex['Q'])
    tot = int(tot) if tot == int(tot) else tot
    lis = ' · بالاستماع' if ex.get('tts') else ''
    a = (f'    <a class="ex" href="{f}"><span class="g">{ar(g)}</span><div><b>اللغة الإنجليزية (اختياري) · الصف {GR[g]}</b>'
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
