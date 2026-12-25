"""مولّد اختبارات اللغة الإنجليزية التفاعلية لـ«خُطّة الطالب» (٢٢ ديسمبر).

البيانات في ملفٍّ لكل امتحان (en_g7_2025.py …) تعرّف الدالة exam() فتُرجع قاموس الامتحان،
والمولّد يكتب talib/exams/{id}.html. الأسئلة منقولة حرفياً من امتحان الوزارة («زاويتي»)،
والإجابات من دليل التصحيح، ونص الاستماع مفرَّغ من التسجيل الرسمي.
الاستعمال: python3 tools/exam-bank/en/mk_en.py en_g7_2025 en_g8_2025
"""
import importlib, json, os, sys, html

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
OUT = os.path.join(ROOT, 'talib', 'exams')

# سلّما التصحيح الرسميان (موحّدان في امتحانات الصفوف ٥–٩)
RUB_W1 = [
    (5, 'Presents relevant information clearly and in an interesting way. Very good use of details and examples. Very well-structured, clear and coherent. A varied range of grammar and vocabulary with a very good level of accuracy.'),
    (4, 'Presents relevant information with reasonable success. Good use of details and examples. Generally well-structured, mostly clear and coherent. A fair range of grammar and vocabulary with a good level of accuracy.'),
    (3, 'Presents relevant information, but only in a somewhat limited way. Minimal use of details and examples. Not well-structured, but still reasonably clear. A limited range of grammar and vocabulary.'),
    (2, 'Attempts to present information, but the results are obviously inadequate. Poor use of details and examples. Poorly structured and often unclear. Frequent errors.'),
    (1, 'Presents very little relevant information. No use of details and examples. Incoherent and confusing. Frequent serious errors.'),
    (0, 'No attempt at the task: irrelevant, hardly any writing, not in English, or nonsense.'),
]
RUB_W2 = [
    (5, 'Message to the reader is very clear. Clearly succeeds in its purpose. Very well-organised, clear and coherent. A varied range of grammar and vocabulary with a very good level of accuracy.'),
    (4, 'Message is fairly clear. Reasonable success in its purpose. Generally well-organised, mostly clear. A fair range of grammar and vocabulary with a good level of accuracy.'),
    (3, 'Message is partially clear. Only partially achieves its purpose. Not well-organised, but still reasonably clear. A limited range of grammar and vocabulary.'),
    (2, 'Message is mostly unclear. Very limited success in its purpose. Poorly organised, often unclear. Frequent errors.'),
    (1, 'Message is unclear. Fails to achieve its purpose. Incoherent and confusing. Frequent serious errors.'),
    (0, 'No attempt at the task: irrelevant, copied from the question paper, hardly any writing, not in English, or nonsense.'),
]
FOOT = 'الأسئلة والصور والتسجيل الصوتي من امتحان وزارة التربية والتعليم، والإجابات وسلّم التصحيح من دليل التصحيح الرسمي، ونص الاستماع مفرَّغ من التسجيل. في أسئلة الكتابة تقيّم كتابتك بنفسك بسلّم التصحيح.'
EMAIL_NOTE = 'في الرسالة أو البريد الإلكتروني: إن نقصت التحية في البداية أو الخاتمة في النهاية تُخصم درجة واحدة من درجة المحتوى، ولا درجة للعنوان.'


def sec(name, ins=''):
    return f'<span class="sec">{name}</span>' + (f'<span class="ins">{ins}</span>' if ins else '')


def passage(paras, cur=None):
    """فقرة القواعد: (n) تُستبدل بفراغٍ مرقّم، ويُبرز الفراغ الحالي."""
    import re
    out = []
    for p in paras:
        p = re.sub(r'\((\d+)\)', lambda m: f'<span class="blank{" cur" if cur == int(m.group(1)) else ""}">{m.group(1)}</span>', p)
        out.append(f'<p>{p}</p>')
    return '<div class="psg">' + ''.join(out) + '</div>'


def tr_html(lines):
    return ''.join(f'<p>{html.escape(l)}</p>' for l in lines)


def build(ex):
    Q = ex['Q']
    total = sum(q['m'] for q in Q)
    page = f'''<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{ex['title']}</title>
<meta name="description" content="{ex['desc']}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@500;600;700;800&family=Harmattan:wght@500;600;700&display=swap">
<script src="../kh.js"></script>
<link rel="stylesheet" href="exam.css?v=2">
</head>
<body>
<div class="wrap">
  <header>
    <a class="brand" href="./" aria-label="رجوع إلى الاختبارات"></a>
    <span class="pill" id="meta"></span>
  </header>
  <div class="bar" aria-hidden="true"><i id="prog"></i></div>
  <main id="app"></main>
  <p class="note">{ex.get("foot",FOOT)}</p>
  <p class="by">إعداد: أ. عيسى الحارثي</p>
</div>
<div class="dock"><div class="in2" id="dock"></div></div>
<script>
window.EXAM={{{json.dumps({k: ex[k] for k in ('id', 'h1', 'sub', 'mins', 'note', 'lang', 'audio', 'tts') if k in ex}, ensure_ascii=False)[1:-1]},Q:{json.dumps(Q, ensure_ascii=False, indent=0)}}};
</script>
<script src="pv.js"></script>
<script src="exam.js?v=2"></script>
</body>
</html>
'''
    path = os.path.join(OUT, ex['file'] + '.html')
    open(path, 'w').write(page)
    print(path, len(Q), 'مفردة', total, 'درجة')


if __name__ == '__main__':
    sys.path.insert(0, os.path.dirname(__file__))
    for name in sys.argv[1:]:
        build(importlib.import_module(name).exam())
