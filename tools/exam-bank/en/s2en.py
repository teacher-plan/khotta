"""اختبارات اللغة الإنجليزية للفصل الثاني (٢٣ ديسمبر): أدوات مشتركة لملفات en2_g{N}_{YYYY}{am|pm}.py.
كل ملف يعرّف exam() فتُرجع قاموس الامتحان، وهذا المولّد يكتب الصفحة (mk_en.build) ويحدّث قائمة الاختبارات.
لا تسجيلات منشورة لامتحانات الفصل الثاني، فيقرأ المتصفح نص الاستماع الرسمي آلياً (EX.tts وq.say).
الاستعمال: python3 tools/exam-bank/en/s2en.py en2_g5_2024am …"""
import importlib, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mk_en import build, sec, passage, tr_html, OUT, EMAIL_NOTE  # noqa: F401

AR = '٠١٢٣٤٥٦٧٨٩'
ar = lambda s: re.sub(r'\d', lambda m: AR[int(m.group())], str(s))
GR = {5: 'الخامس', 6: 'السادس', 7: 'السابع', 8: 'الثامن', 9: 'التاسع'}
PER = {'am': 'الفترة الصباحية', 'pm': 'الفترة المسائية'}
FOOT2 = 'الأسئلة والصور ونص الاستماع من امتحان وزارة التربية والتعليم، والإجابات وسلّم التصحيح من دليل التصحيح الرسمي، والاستماع بصوت المتصفح الآلي. في أسئلة الكتابة تقيّم كتابتك بنفسك بسلّم التصحيح.'
NOTE2 = 'لا يوجد تسجيل منشور لهذا الامتحان، فيقرأ المتصفح نص الاستماع الرسمي بصوتٍ آلي عند الضغط على «استمع إلى المقطع»، ويظهر النص بعد التحقّق. وأسئلة الكتابة تقيّمها بنفسك بسلّم التصحيح الرسمي بعد مقارنتها بنموذجٍ إرشادي.'

# سلّما الفصل الثاني (دليل التصحيح الرسمي، الصفوف ٥–٩)
RUBA = [
    (5, 'Presents all the information, fully and clearly. Writing is well-organised and coherent, with only minor language errors.'),
    (4, 'Presents most of the information, clearly enough. Writing contains some noticeable language errors and sometimes lacks coherence.'),
    (3, 'Manages to present only some of the information; important points are missing or unclear. Language contains frequent errors, some of which obscure meaning.'),
    (2, 'Attempts to present information, but the results are obviously inadequate. Writing is poorly-structured, and often unclear with frequent errors.'),
    (1, 'A very feeble attempt at the task, presenting very little information. Language used is extremely limited and/or seriously distorted.'),
    (0, 'No attempt at the task: irrelevant, copied from the question paper, hardly any writing, not in English, or nonsense.'),
]
RUBB = [
    (5, 'Task achievement is very good. Meaning is very clear. Grammar/vocabulary correct and appropriate. Spelling and punctuation very good.'),
    (4, 'Task achievement is good. Meaning is almost always clear. Grammar/vocabulary mostly correct and appropriate. Spelling and punctuation good.'),
    (3, 'Task achievement is adequate. Meaning is clear enough. Grammar/vocabulary reasonably correct. Spelling and punctuation reasonably good.'),
    (2, 'Task achievement is inadequate. Meaning is sometimes unclear. Grammar/vocabulary quite often incorrect. Spelling and punctuation often inaccurate.'),
    (1, 'Task achievement is poor. Meaning is often unclear. Grammar/vocabulary very often incorrect. Spelling and punctuation very poor.'),
    (0, 'No attempt at the task: irrelevant, copied from the question paper, hardly any writing, not in English, or nonsense.'),
]


# سلّما الرأي والسرد (السابع–التاسع)
RUB_OP = [
    (5, 'Expresses opinions in a lively, convincing way. Supports all points effectively with relevant evidence and detail. Very well-organised, clear and coherent. A varied range of grammar and vocabulary with a very good level of accuracy.'),
    (4, 'Expresses opinions in a reasonably convincing way. Supports most points with relevant evidence and detail. Generally well-organised, clear and coherent. A fair range of grammar and vocabulary with a good level of accuracy.'),
    (3, 'Expresses opinions in a somewhat limited way. Is inconsistent in supporting points with evidence and detail. Poorly organised but still reasonably clear. A limited range of grammar and vocabulary.'),
    (2, 'Expresses opinions, but the results are clearly inadequate. Weak in supporting points. Lacks organisation and coherence. Frequent errors.'),
    (1, 'Only very feeble attempts to express opinions. No relevant evidence. Incoherent and confusing. Frequent serious errors.'),
    (0, 'No attempt at the task: irrelevant, hardly any writing, not in English, or nonsense.'),
]
RUB_NAR = [
    (5, 'A narrative fully successful in engaging the reader. Lively, effective use of appropriate detail. Very well-structured, clear and coherent. A varied range of grammar and vocabulary with a very good level of accuracy.'),
    (4, 'Reasonably successful in engaging the reader. Generally good use of detail. Generally well-structured and mostly clear. A fair range of grammar and vocabulary with a good level of accuracy.'),
    (3, 'Only partially successful in engaging the reader. Somewhat limited detail. Still reasonably clear and coherent. A limited range of grammar and vocabulary.'),
    (2, 'Very limited success in engaging the reader. Inadequate detail. Poorly structured and often unclear. Frequent errors.'),
    (1, 'Fails entirely to engage the reader. Little or no detail. Incoherent and confusing. Frequent serious errors.'),
    (0, 'No attempt at the task: irrelevant, hardly any writing, not in English, or nonsense.'),
]


def say(lines):
    """lines: [(speaker, text)] أو نصوص مفردة (يقرؤها راوٍ واحد)."""
    L = [l if isinstance(l, (list, tuple)) else ('Narrator', l) for l in lines]
    return {'say': [list(x) for x in L], 'tr': tr_html([(f'{a}: {b}' if a != 'Narrator' else b) for a, b in L])}


def img(D, n, alt=''):
    return f'<img src="{D}{n}.webp" alt="{alt}" loading="lazy">'


def wr(title, ins, body, tips, model, rub, mn, s=None, rows=8):
    return {'m': 5, 'k': 'wr', 'min': mn, 'rows': rows, 't': sec(title, ins) + body, 'tips': tips, 'model': model, 'rub': rub, 's': s or []}


def meta(g, year, per, Q, mins=90, note=None):
    file = f'g{g}-en-{year}-s2-{per}'
    eid = f'g{g}e-{str(year)[2:]}s2{per}'
    yy = f'{ar(year)}/{ar(year + 1)}'
    return {'id': eid, 'file': file, 'lang': 'en', 'mins': mins, 'tts': True,
            'title': f'اختبار اللغة الإنجليزية · {GR[g]} · {yy} · الفصل الثاني',
            'desc': f'امتحان اللغة الإنجليزية الرسمي للصف {GR[g]}، الفصل الثاني {yy} ({PER[per].replace("الفترة ", "")}) تفاعلياً بالاستماع والتصحيح ونموذج الإجابة.',
            'h1': f'امتحان <em>اللغة الإنجليزية</em><br>للصف {GR[g]}',
            'sub': f'الفصل الدراسي الثاني · الدور الأول ({PER[per]})<br>العام الدراسي {ar(year)} / {ar(year + 1)}',
            'note': note or NOTE2, 'foot': FOOT2, 'Q': Q, '_g': g, '_y': year, '_p': per}


def upsert(ex):
    g, y, p, f = ex['_g'], ex['_y'], ex['_p'], ex['file']
    tot = sum(q['m'] for q in ex['Q'])
    a = (f'    <a class="ex" href="{f}"><span class="g">{ar(g)}</span><div><b>اللغة الإنجليزية · الصف {GR[g]}</b>'
         f'<span>الفصل الثاني · {ar(y)}/{ar(y + 1)} · {PER[p]} · بالاستماع · {ar(len(ex["Q"]))} مفردة · {ar(tot)} درجة</span></div>'
         f'<span class="go" aria-hidden="true">←</span></a>\n')
    ip = os.path.join(OUT, 'index.html')
    I = open(ip, encoding='utf8').read()
    I = re.sub(rf'    <a class="ex" href="{re.escape(f)}">.*\n', '', I)
    I = I.replace('  </nav>', a + '  </nav>', 1)
    open(ip, 'w', encoding='utf8').write(I)


if __name__ == '__main__':
    for name in sys.argv[1:]:
        ex = importlib.import_module(name).exam()
        assert sum(q['m'] for q in ex['Q']) == 40, (name, sum(q['m'] for q in ex['Q']))
        build({k: v for k, v in ex.items() if not k.startswith('_')})
        upsert(ex)
