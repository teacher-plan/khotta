# الآيات بالمرجع لا بالكتابة: Q(سورة، آية، من_كلمة، إلى_كلمة، [كلمات ملوّنة]) من نصّ تنزيل في المستودع (حرفياً).
# ترقيم الكلمات من الصفر. البسملة مُدرجة في أول الآية الأولى من السور في هذا النصّ.
import os, base64
def _find():
    d = os.environ.get('QURAN_TEXT')
    p = d or os.path.join(ENGINE_LIB, '..', '..', '..', '..', '..', '..', 'supabase', 'functions', '_shared', 'quranText.ts')
    return open(p, encoding='utf-8').read()
ENGINE_LIB = os.environ.get('KHOTAH_LIB', '/home/user/khotta/khotah-skill/.claude/skills/khotah/engine/lib')
_V = {}
for _l in _find().split('`')[1].split('\n'):
    _p = _l.split('|')
    if len(_p) == 3: _V[(int(_p[0]), int(_p[1]))] = _p[2]
def Q(s, a_, i=0, j=None, hl=(), ref=''):
    w = _V[(s, a_)].split()
    j = len(w) - 1 if j is None else j
    body = ' '.join(f'<em>{w[k]}</em>' if k in hl else w[k] for k in range(i, j + 1))
    r = f' <span class="src">({ref})</span>' if ref else ''
    return f'<span class="aya">\ufd3f{body}\ufd3e</span>{r}'
def quran_font_css():
    f = os.path.join(ENGINE_LIB, 'AmiriQuran.ttf')
    return "@font-face{font-family:'Amiri Quran';src:url(data:font/ttf;base64," + base64.b64encode(open(f, 'rb').read()).decode() + ") format('truetype')}\n"
