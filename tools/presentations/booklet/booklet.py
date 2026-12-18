# «مذكّرة الرياضيات» للصف السابع: كتيّب طباعة كامل باسم الأستاذ عيسى الحارثي (تجربة ١٦ ديسمبر).
# مبنيّ على قواعد الملخّص (GUIDELINES.md §٧): لا شَرطة فاصلة، دقّة، مثال محلول بخطوات وسبب كل خطوة،
# وتذييل كل صفحة بالاسمين فقط. رقم الصفحة في شريط الرأس (لا في التذييل).
# الشكل رسمي هادئ صالح للطباعة: حبر كحلي ولون واحد مساعد، ويبقى مقروءاً بالأبيض والأسود.
# الاستخدام: exec(open('booklet.py').read()) ثم book([...صفحات...]).write(out)
import os, re
HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.path.dirname(HERE)
AR = '٠١٢٣٤٥٦٧٨٩'
import re as _re
def a(s):
    s = _re.sub(r'(?<=\d)\.(?=\d|$)', '٫', str(s))   # الفاصلة العشرية «٫»
    s = ''.join(AR[int(c)] if c.isdecimal() else c for c in s)
    s = _re.sub(r'[٠-٩][٠-٩٫]*(?: [٠-٩٫]+)+', lambda m: f'<span dir="ltr" style="unicode-bidi:isolate">{m.group(0)}</span>', s)   # الأعداد الكبيرة بمسافات الآلاف
    return s.replace('~', '<sup class="ng">−</sup>')   # العدد السالب كما يكتبه الكتاب: ⁻٣

# ── الرياضيات (من اليمين لليسار، كقالب الملخّص) ──
OP = lambda s: f'<span class="op">{s}</span>'
MI, PL, X, DV, EQ = OP('−'), OP('+'), OP('×'), OP('÷'), OP('=')
LT, GT = OP('&lt;'), OP('&gt;')
def FR(n, d): return f'<span class="fr"><span>{a(n)}</span><span>{a(d)}</span></span>'
def REC(s, rec):
    """عدد عشري دوري: s الجزء الثابت، rec الرقم المتكرر (تُوضع فوقه نقطة)"""
    return f'<span dir="ltr" style="unicode-bidi:isolate">{a(s)}<span class="rec">{a(rec)}</span></span>'
def M(*p):
    p = ['&lt;' if x == '<' else '&gt;' if x == '>' else x for x in p]
    return '<span class="m">' + ' '.join(FR(*x) if isinstance(x, tuple) else (f'<span class="mp">{a(x)}</span>' if '~' in str(x) else a(x)) for x in p) + '</span>'
def V(t): return f'<b class="v">{t}</b>'

# ── رسوم ──
def bar(den, num, label=None, w=300, shade='var(--acc)'):
    """شريط كسور: den أجزاء، يُظلَّل منها num من اليمين"""
    cw = w / den
    rects = ''.join(f'<rect x="{i*cw+1:.1f}" y="2" width="{cw-2:.1f}" height="30" rx="2" fill="{shade if den-1-i < num else "#fff"}" stroke="#1E1B18" stroke-width="1.6"/>' for i in range(den))
    lab = f'<span class="bl">{M((num, den)) if label is None else label}</span>'
    return f'<div class="bar">{lab}<svg viewBox="0 0 {w} 34" width="{w}" height="34">{rects}</svg></div>'

def numline(den, marks, w=430):
    """خط أعداد من ٠ إلى ١ مقسوم den أجزاء (يُقرأ من اليسار كما في الكتاب). marks: [(at, لون)]"""
    pad = 16; L = w - 2 * pad
    x = lambda j: pad + L * j / den
    ticks = ''.join(f'<line x1="{x(j):.1f}" x2="{x(j):.1f}" y1="{30 if j % den else 24}" y2="{50 if j % den else 56}" stroke="#1E1B18" stroke-width="{2.4 if j % den == 0 else 1.6}"/>' for j in range(den + 1))
    lbl = ''.join(f'<foreignObject x="{x(j)-16:.1f}" y="58" width="32" height="40"><div class="nl-t">{a(0) if j == 0 else a(1) if j == den else FR(j, den)}</div></foreignObject>' for j in range(den + 1))
    mk = ''
    for at, col in marks:
        mk += f'<circle cx="{x(at):.1f}" cy="40" r="6" fill="{col}" stroke="#fff" stroke-width="1.5"/>'
    return f'<div class="nl" dir="ltr"><svg viewBox="0 0 {w} 100" width="{w}" height="100"><line x1="{pad}" x2="{w-pad}" y1="40" y2="40" stroke="#1E1B18" stroke-width="2.4"/>{ticks}{mk}{lbl}</svg></div>'

# ── عناصر الصفحة ──
def sec(n, title, *body): return f'<section class="sec"><h2><i>{a(n)}</i>{title}</h2>{"".join(body)}</section>'
def p(t): return f'<p class="tx">{t}</p>'
def rule(t, title='القاعدة'): return f'<div class="rule"><b>{title}</b><div>{t}</div></div>'
def note(t, title='معلومة'): return f'<div class="note"><b>{title}</b><div>{t}</div></div>'
def example(q, steps, ans, title='مثال محلول', fig=''):
    rows = ''.join(f'<tr><td class="n">{a(i + 1)}</td><td class="e">{e}</td><td class="r">{r}</td></tr>' for i, (e, r) in enumerate(steps))
    return f'<div class="ex"><div class="exh"><b>{title}</b><span>{q}</span></div>{fig}<table>{rows}</table><div class="ans">الإجابة: {ans}</div></div>'
def warn(items):
    return '<div class="warn"><b class="wt">انتبه: أخطاء شائعة</b>' + ''.join(
        f'<div class="wr"><span class="bad"><i>✘</i>{b}</span><span class="good"><i>✔</i>{g}</span><small>{w}</small></div>' for b, g, w in items) + '</div>'
def table(head, rows, cls=''):
    return f'<table class="tb {cls}"><tr>' + ''.join(f'<th>{h}</th>' for h in head) + '</tr>' + ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows) + '</table>'
def goals(items): return '<div class="goals"><b>في هذا الدرس سأتعلّم أن</b><ul>' + ''.join(f'<li>{x}</li>' for x in items) + '</ul></div>'
def recall(t): return f'<div class="recall"><b>تذكّر</b><div>{t}</div></div>'
LINES = lambda n=2: '<div class="lines">' + '<i></i>' * n + '</div>'
def exercises(level, title, qs):
    """qs: [(نصّ، عدد أسطر الإجابة، أجزاء اختيارية)]"""
    out = ''
    for i, q in enumerate(qs):
        txt, nl, parts = q[0], q[1], (q[2] if len(q) > 2 else None)
        pp = ''
        if parts:
            pp = '<div class="parts">' + ''.join(f'<span><em>({ch})</em> {pt}</span>' for ch, pt in zip('أبجدهـو', parts)) + '</div>'
        out += f'<li><div class="q">{txt}</div>{pp}{LINES(nl) if nl else ""}</li>'
    start = exercises.n; exercises.n += len(qs)
    return f'<div class="exs lv{level}"><div class="exs-h"><b>{title}</b></div><ol start="{start}">{out}</ol></div>'
exercises.n = 1
def selfcheck(items):
    return '<div class="self"><b>أقيّم نفسي</b><table>' + ''.join(f'<tr><td>{x}</td><td class="c">☐ أتقنته</td><td class="c">☐ أحتاج مراجعة</td></tr>' for x in items) + '</table></div>'

FOOT = '<footer><span>عمل: أ. عيسى الحارثي</span></footer>'

def lesson_head(code, title, unit, pages):
    return f'''<div class="lh"><div class="lc"><small>الدرس</small><b>{a(code)}</b></div><div class="lt"><h1>{title}</h1><span>{unit}</span></div><div class="lp">كتاب الطالب<br>ص {a(pages)}</div></div>'''

GRADE = globals().get('GRADE', 'السابع')
SEM = globals().get('SEM', 'الأول')   # الفصل الدراسي: يضبطه المولّد (--sem 2 ← «الثاني»)
class book:
    def __init__(self, pages): self.pages = pages
    def write(self, out, title=None):
        title = title or f'مذكّرة الرياضيات للصف {GRADE}'
        html = ''
        for n, pg in enumerate(self.pages, 1):
            kind, body = pg
            if kind == 'cover':
                html += f'<section class="page cover">{body}</section>'
            else:
                strip = f'<div class="strip"><span class="brand">أ. عيسى الحارثي</span><span>مذكّرة الرياضيات · الصف {GRADE} · الفصل الدراسي {SEM}</span><span class="pn">{a(n)}</span></div>'
                html += f'<section class="page {kind}">{strip}<div class="body">{body}</div>{FOOT}</section>'
        text = re.sub(r'<[^>]+>', ' ', html)
        bad = [m.group(0) for m in re.finditer(r'(?<![٠-٩0-9])\s[—–-]\s(?![٠-٩0-9])', text)]
        assert not bad, f'شَرطة فاصلة: {bad[:3]}'
        # الهوية: هوية سلسلة «٤٠ من ٤٠» (قرار الأستاذ عيسى) فوق القالب الأساسي
        css = ''.join(open(os.path.join(HERE, f), encoding='utf-8').read() for f in ('fonts4040.css', 'booklet.css', 'theme4040.css'))
        open(out, 'w', encoding='utf-8').write(f'<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>{title}</title><style>{css}</style></head><body>{html}</body></html>')
        print(out)

# ── بنك أسئلة الوزارة، خطوات الحل، الباركود ──
import base64 as _b64, json as _json
def IMG(path, cls=''):
    d = _b64.b64encode(open(os.path.join(HERE, path), 'rb').read()).decode()
    return f'<img class="{cls}" src="data:image/jpeg;base64,{d}" alt="">'
def BF(name, w=70):
    """رسم من صفحات الكتاب (img/<name>.jpg) بعرض w ملم"""
    d = _b64.b64encode(open(os.path.join(HERE, 'img', name + '.jpg'), 'rb').read()).decode()
    return f'<img class="bf" style="width:{w}mm;max-width:100%" src="data:image/jpeg;base64,{d}" alt="">'
GOV = lambda x: '، '.join(t for t in [f"امتحان الفصل {SEM} {a(x['year'].replace('-', '/'))}", x.get('governorate'), x.get('session')] if t)
def EB(cid): return {x['id']: x for x in _json.load(open(os.path.join(HERE, f'eb_{cid}.json'), encoding='utf-8'))}
def bankq(x, n, steps=None, ans=None):
    """سؤال من امتحان وزاري بصورته الأصلية؛ steps = خطوات الحل [(تعبير، سبب)] للأسئلة المحلولة."""
    head = f'<div class="bqh"><b>{a(n)}</b><span>{GOV(x)}</span><em>{a(x["marks"])} {"درجة" if str(x["marks"]) in ("1", "1.0") else "درجتان" if str(x["marks"]) in ("2", "2.0") else "درجات"}</em></div>'
    sol = ''
    if steps:
        rows = ''.join(f'<tr><td class="n">{a(i + 1)}</td><td class="e">{e}</td><td class="r">{r}</td></tr>' for i, (e, r) in enumerate(steps))
        sol = f'<div class="bqs"><b>الحل</b><table>{rows}</table>' + (f'<div class="ans">الإجابة: {ans}</div>' if ans else '') + '</div>'
    return f'<div class="bq{" solved" if steps else ""}">{head}<div class="bqi">{IMG("img/eb/%s.jpg" % x["id"])}</div>{sol}</div>'
def howto(title, items):
    """بطاقة «خطوات حل» نوعٍ من الأسئلة"""
    return f'<div class="how"><b>{title}</b><ol>' + ''.join(f'<li>{t}</li>' for t in items) + '</ol></div>'
def qr(url, cap):
    import segno, io
    b = io.BytesIO(); segno.make(url, error='m').save(b, kind='svg', scale=4, border=1, dark='#1E1B18', light='#FFFFFF', xmldecl=False, svgns=True)
    return f'<div class="qr">{b.getvalue().decode()}<div><b>{cap}</b><span>امسح الباركود بكاميرا الجوال لمشاهدة الشرح على قناة «أ. عيسى الحارثي»</span><small dir="ltr">{url.replace("https://", "")}</small></div></div>'

# ── أدوات مشتركة للدروس ──
def keybox(items):
    return '<div class="key"><b>أهمّ ما يجب أن أحفظه للاختبار</b><ol>' + ''.join(f'<li>{x}</li>' for x in items) + '</ol></div>'
def PART(t): return f'<div class="part"><b>{t}</b><i></i></div>'
BX = '<span class="bx"></span>'
BL = '<span class="blank"></span>'
TF = '<span class="tf">(&nbsp;&nbsp;&nbsp;&nbsp;)</span>'
def hw(sb, ab, ex=''):
    """«تدرّب من كتبك»: sb و ab مدى الصفحات [من، إلى]"""
    r = lambda x: a(x[0]) if x[0] == x[1] else f'{a(x[0])}–{a(x[1])}'
    act = f'، وكتاب النشاط ص {r(ab)}' if ab else ''
    return f'<div class="hw"><b>تدرّب من كتبك</b>كتاب الطالب ص {r(sb)}{(" (" + ex + ")") if ex else ""}{act}.</div>'

def bankt(x, n, q, steps=None, ans=None):
    """سؤال وزاري مكتوب نصّاً (حين لا تصلح صورته المقصوصة): q نصّ السؤال كما ورد."""
    h = bankq(x, n, steps, ans)
    return re.sub(r'<div class="bqi">.*?</div>', f'<div class="bqt">{q}</div>', h, count=1, flags=re.S)

# ── رموز الأسس والجذور ──
def P(b, e): return f'{a(b)}<sup class="pw">{a(e)}</sup>'
def SQ(x, i=''):
    """الجذر بإشارته المقلوبة كما في الكتاب (من اليمين)؛ i دليل الجذر (٣ للتكعيبي)"""
    return f'<span class="rt">{f"<sup class=ri>{a(i)}</sup>" if i else ""}<span class="rs">√</span><span class="ov">{a(x)}</span></span>'

# ── رسوم الوحدة الأولى ──
def intline(lo, hi, marks=(), jump=None, w=520):
    """خط أعداد صحيحة من lo إلى hi (يُقرأ من اليسار كالكتاب). jump=(من، إلى، نص) قوس انتقال."""
    pad = 18; n = hi - lo; x = lambda v: pad + (w - 2 * pad) * (v - lo) / n
    t = ''.join(f'<line x1="{x(v):.1f}" x2="{x(v):.1f}" y1="44" y2="56" stroke="#1E1B18" stroke-width="1.8"/><text x="{x(v):.1f}" y="76" text-anchor="middle" class="nlt">{a(abs(v))}{"⁻" if v < 0 else ""}</text>' for v in range(lo, hi + 1))
    mk = ''.join(f'<circle cx="{x(v):.1f}" cy="50" r="6.5" fill="{c}" stroke="#fff" stroke-width="1.5"/>' for v, c in marks)
    jp = ''
    if jump:
        f, to, lab = jump; mid = (x(f) + x(to)) / 2; hgt = 34
        jp = (f'<path d="M{x(f):.1f} 42 Q{mid:.1f} {42 - hgt} {x(to):.1f} 42" fill="none" stroke="#EC5B4F" stroke-width="2.6"/>'
              f'<path d="M{x(to):.1f} 42 l{6 if to < f else -6} -9 M{x(to):.1f} 42 l{9 if to < f else -9} 2" stroke="#EC5B4F" stroke-width="2.6" fill="none"/>'
              f'<text x="{mid:.1f}" y="{30 - hgt / 2 + 6:.1f}" text-anchor="middle" class="nlj">{lab}</text>')
    return (f'<div class="nl" dir="ltr"><svg viewBox="0 0 {w} 84" width="{w}" height="84"><line x1="{pad - 10}" x2="{w - pad + 10}" y1="50" y2="50" stroke="#1E1B18" stroke-width="2.4"/>'
            f'<path d="M{pad - 10} 50 l9 -5 v10z M{w - pad + 10} 50 l-9 -5 v10z" fill="#1E1B18"/>{t}{jp}{mk}</svg></div>')

def tree(node, w=260, h=None, lvl=58):
    """شجرة عوامل: node = عدد أو (عدد، فرع أيمن، فرع أيسر). الأعداد الأولية في النهايات تُحاط بدائرة."""
    def depth(nd): return 1 if not isinstance(nd, tuple) else 1 + max(depth(nd[1]), depth(nd[2]))
    D = depth(node); H = h or (D * lvl + 10); out = []
    def draw(nd, cx, y, span):
        v = nd[0] if isinstance(nd, tuple) else nd
        if isinstance(nd, tuple):
            for k, ch in ((1, nd[1]), (-1, nd[2])):
                nx = cx + k * span / 2
                out.append(f'<line x1="{cx:.1f}" y1="{y + 9}" x2="{nx:.1f}" y2="{y + lvl - 16}" stroke="#1E1B18" stroke-width="2"/>')
                draw(ch, nx, y + lvl, span / 2)
            out.append(f'<text x="{cx:.1f}" y="{y + 4}" text-anchor="middle" class="trt">{a(v)}</text>')
        else:
            out.append(f'<circle cx="{cx:.1f}" cy="{y - 2}" r="13" fill="#F7B8AE" stroke="#1E1B18" stroke-width="1.6"/><text x="{cx:.1f}" y="{y + 4}" text-anchor="middle" class="trt">{a(v)}</text>')
    draw(node, w / 2, 20, w / 2)
    return f'<div class="tree"><svg viewBox="0 0 {w} {H}" width="{w}" height="{H}">{"".join(out)}</svg></div>'

def numgrid(n, cols=10, hi=(), cross=(), w=None):
    """شبكة أعداد ١..n (غربال إراتوستينس): hi أعداد مظلّلة، cross أعداد مشطوبة"""
    cells = ''.join(f'<i class="{"h" if v in hi else "x" if v in cross else ""}">{a(v)}</i>' for v in range(1, n + 1))
    return f'<div class="ngrid" dir="ltr" style="grid-template-columns:repeat({cols},1fr)">{cells}</div>'

# ── رسوم الوحدة الثانية (الجبر) ──
def strips(segs, total=None, unit=9):
    """شريط أطوال كما في الكتاب (يُقرأ من اليسار): segs = [(النص, عدد الوحدات, 'y'|'g'|'b'|'r'|'w'), …]"""
    cells = ''.join(f'<span class="s-{c}" style="width:{u * unit}mm">{a(t)}</span>' for t, u, c in segs)
    tot = f'<div class="stot"><i></i><b>{a(total)}</b><i></i></div>' if total else ''
    return f'<div class="strips" dir="ltr"><div class="srow">{cells}</div>{tot}</div>'
def wall(rows, w=24):
    """جدار الحدود: rows من الأعلى، وكل خانة = مجموع الخانتين تحتها. '' خانة فارغة، وخانة تبدأ بـ * تُلوَّن (إجابة)."""
    out = ''
    for r in rows:
        out += '<div class="wlr">' + ''.join(f'<span class="{"hl" if t.startswith("*") else ("e" if not t else "")}" style="width:{w}mm">{a(t.lstrip("*"))}</span>' for t in r) + '</div>'
    return f'<div class="wall" dir="rtl">{out}</div>'
def balance(l, r, cap=''):
    """ميزان المعادلة: الطرف الأيمن l والأيسر r"""
    return (f'<div class="bal"><div class="pans"><span>{l}</span><span>{r}</span></div>'
            f'<svg viewBox="0 0 300 60" width="70mm"><line x1="20" y1="10" x2="280" y2="10" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/>'
            f'<polygon points="150,12 128,56 172,56" fill="var(--coral)" stroke="var(--ink)" stroke-width="3"/></svg>'
            + (f'<small>{cap}</small>' if cap else '') + '</div>')
def area(k, terms, prods):
    """نموذج المساحة لفك الأقواس: k خارج القوس، terms حدود القوس، prods نواتج الضرب"""
    head = ''.join(f'<th>{M(t)}</th>' for t in terms)
    cells = ''.join(f'<td>{M(p)}</td>' for p in prods)
    return f'<table class="area"><tr><th class="c">×</th>{head}</tr><tr><th>{M(k)}</th>{cells}</tr></table>'

# ── الوحدة الثالثة: العمليات الرأسية على الأعداد العشرية ──
def col(nums, op, res, carry=None, zeros=False):
    """عملية رأسية بفاصلة عشرية على خط واحد (كالكتاب): nums أعداد نصّية بنقطة عشرية، op العملية، res الناتج.
       carry نصّ بطول عرض الناتج (حرف لكل خانة، والمسافة خانة فارغة، والفاصلة لا تُعدّ)؛ zeros يُظهر الأصفار المضافة باهتة."""
    allv = [str(x) for x in nums] + [str(res)]
    ip = max(len(v.split('.')[0]) for v in allv); fp = max((len(v.split('.')[1]) if '.' in v else 0) for v in allv)
    def cells(v, cls=''):
        i, f = (v.split('.') + [''])[:2]
        out = ['<td></td>'] * (ip - len(i)) + [f'<td class="{cls}">{a(c)}</td>' for c in i]
        if fp: out += [f'<td class="dp">{"٫" if "." in v or zeros else ""}</td>'] + [f'<td class="{cls}">{a(c)}</td>' for c in f] + [f'<td class="z">{"٠" if zeros else ""}</td>' for _ in range(fp - len(f))]
        return out
    rows = ''
    if carry:
        cs = list(carry.ljust(ip + fp)); cr = [f'<td>{a(c.strip())}</td>' for c in cs[:ip]] + (['<td class="dp"></td>'] + [f'<td>{a(c.strip())}</td>' for c in cs[ip:]] if fp else [])
        rows += '<tr class="cr"><td class="op"></td>' + ''.join(cr) + '</tr>'
    for k, v in enumerate(allv[:-1]):
        rows += '<tr>' + ''.join(cells(v)) + f'<td class="op">{op if k == len(allv) - 2 else ""}</td></tr>'
    rows = rows.replace('<tr class="cr"><td class="op"></td>', '<tr class="cr">', 1).replace('</tr>', '<td class="op"></td></tr>', 1) if carry else rows
    rows += '<tr class="res">' + ''.join(cells(allv[-1], 'd')) + '<td class="op"></td></tr>'
    return f'<table class="col" dir="ltr">{rows}</table>'
def sdiv(d, n, q, rem=None):
    """القسمة المختصرة كالكتاب: d المقسوم عليه، n المقسوم، q الناتج (نصوص بنقطة عشرية).
       rem قاموس {موضع الحرف في n: الباقي الصغير المكتوب يسار الرقم}."""
    rem = rem or {}
    w = max(len(n), len(q))
    nn = n.rjust(w); qq = q.rjust(w)
    top = ''.join(f'<td class="{"dp" if c == "." else "d"}">{"٫" if c == "." else a(c.strip())}</td>' for c in qq)
    off = w - len(n)
    bot = ''.join(f'<td class="{"dp" if c == "." else ""}">{"٫" if c == "." else (f"<sup class=rm>{a(rem[k - off])}</sup>" if (k - off) in rem else "") + a(c.strip())}</td>' for k, c in enumerate(nn))
    return f'<table class="sdiv" dir="ltr"><tr><td></td>{top}</tr><tr><td class="dv">{a(d)}</td>{bot}</tr></table>'
def figs(*items, cap=None):
    """صفّ رسوم متجاورة مع تسميات اختيارية"""
    cap = cap or [''] * len(items)
    return '<div class="figs">' + ''.join(f'<div>{x}{f"<small>{c}</small>" if c else ""}</div>' for x, c in zip(items, cap)) + '</div>'
def pvt(nums, ni=1, nf=3, hi=(), zeros=False):
    """جدول القيمة المكانية (يُقرأ من اليسار كالأعداد): ni خانات صحيحة، nf خانات عشرية؛ hi أزواج (صف، عمود) تُلوَّن."""
    IH = ['آحاد', 'عشرات', 'مئات', 'آلاف'][:ni][::-1]; FH = ['أجزاء من عشرة', 'أجزاء من مئة', 'أجزاء من ألف'][:nf]
    head = ''.join(f'<th>{h}</th>' for h in IH) + '<th class="dp">٫</th>' + ''.join(f'<th>{h}</th>' for h in FH)
    body = ''
    for r, v in enumerate(nums):
        i, f = (str(v).split('.') + [''])[:2]
        ci = [''] * (ni - len(i)) + list(i); cf = list(f) + [('٠' if zeros else '')] * (nf - len(f))
        cs = ci + ['٫'] + cf
        body += '<tr>' + ''.join(f'<td class="{"hl" if (r, k) in hi else ("dp" if k == ni else "")}{" z" if (k > ni and k - ni - 1 >= len(f) and zeros) else ""}">{a(c)}</td>' for k, c in enumerate(cs)) + '</tr>'
    return f'<table class="pvt" dir="ltr"><tr>{head}</tr>{body}</table>'

# ── رسوم الوحدة الرابعة: سلّم تحويل الوحدات ──
def chain(units, factors, title=''):
    """units من الأصغر إلى الأكبر (يُرسم الأصغر يميناً)، factors بين كل وحدتين. فوق السهم ÷ نحو الأكبر، وتحته × نحو الأصغر."""
    cells = f'<div class="ch-u">{units[0]}</div>'
    for f, u in zip(factors, units[1:]):
        cells += f'<div class="ch-a"><span class="dv">÷ {a(f)} ←</span><span class="ml">→ × {a(f)}</span></div><div class="ch-u">{u}</div>'
    return f'<div class="chain">{f"<b>{title}</b>" if title else ""}<div class="ch-r">{cells}</div></div>'

# ── رسوم الوحدة الخامسة: الزوايا ──
import math as _m
def AN(p, v, q, ref=False):
    """اسم الزاوية بثلاثة أحرف كما في الكتاب: (ب أ̂ ج)، والرأس في الوسط تعلوه علامة"""
    return f'<span class="an">({p} <span class="hat">{v}</span> {q}){" المنعكسة" if ref else ""}</span>'
def SEG(t): return f'<span style="text-decoration:overline;text-underline-offset:0">{t}</span>'   # قطعة مستقيمة: ل م بخطٍّ فوقها كما في الكتاب
def TALLY(n, h=22):   # علامات العدّ: كل خمس = أربعة خطوط رأسية يقطعها خطٌّ مائل
    g, x, out = 0, 2, []
    for k in range(n):
        if k % 5 == 4:
            out.append(f'<line x1="{x-34}" y1="{h-3}" x2="{x-2}" y2="3" stroke="#1E1B18" stroke-width="2.2"/>'); x += 10; continue
        out.append(f'<line x1="{x+2}" y1="2" x2="{x+2}" y2="{h-2}" stroke="#1E1B18" stroke-width="2.2"/>'); x += 8
    return f'<svg viewBox="0 0 {max(x,6)} {h}" width="{max(x,6)}" height="{h}" style="vertical-align:middle">{"".join(out)}</svg>'
def PSCALE(pts, w=440, words=False):
    """مقياس الاحتمال من ٠ (يسار) إلى ١ كما في الكتاب. pts: [(القيمة ٠–١، تسمية فوق، تسمية تحت)]"""
    pad = 26; L = w - 2 * pad; x = lambda v: pad + L * v
    out = [f'<line x1="{pad}" x2="{w-pad}" y1="46" y2="46" stroke="#1E1B18" stroke-width="2.4"/>']
    base = [(0, 'مستحيل', '٠'), (.25, 'غير مرجّح', ''), (.5, 'متساوٍ', ''), (.75, 'مرجّح', ''), (1, 'مؤكّد', '١')] if words else [(0, '', '٠'), (1, '', '١')]
    for v, t, b in base + list(pts):
        out.append(f'<line x1="{x(v):.1f}" x2="{x(v):.1f}" y1="38" y2="54" stroke="#1E1B18" stroke-width="2"/>')
        if t: out.append(f'<foreignObject x="{x(v)-45:.1f}" y="2" width="90" height="34"><div class="nl-t" style="font-size:10pt;line-height:1.1">{t}</div></foreignObject>')
        if b: out.append(f'<foreignObject x="{x(v)-22:.1f}" y="58" width="44" height="42"><div class="nl-t">{b}</div></foreignObject>')
    for v, t, b in pts: out.append(f'<circle cx="{x(v):.1f}" cy="46" r="5.5" fill="#EC5B4F" stroke="#fff" stroke-width="1.5"/>')
    return f'<div class="nl" dir="ltr"><svg viewBox="0 0 {w} 102" width="{w}" height="102">{"".join(out)}</svg></div>'
PIECOL = ['#F6B6AE', '#FFE08A', '#B9DDF2', '#C9E7C1', '#E3C9F0', '#F9CFA0', '#D6D3CE']
def PIE(sl, w=200, title='', ang=False):
    """مخطط دائري يبدأ من أعلى الدائرة مع عقارب الساعة. sl: [(التسمية، القيمة)]؛ ang=True يكتب قياس الزاوية."""
    tot = sum(v for _, v in sl); R = w / 2 - 6; cx = cy = w / 2; t0 = 90; out = []
    for k, (lab, v) in enumerate(sl):
        d = 360 * v / tot; t1 = t0 - d
        x0, y0 = _pt(R, t0); x1, y1 = _pt(R, t1)
        big = 1 if d > 180 else 0
        if d >= 359.9: out.append(f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="{PIECOL[k % 7]}" stroke="#1E1B18" stroke-width="1.6"/>')
        else: out.append(f'<path d="M{cx},{cy} L{cx+x0:.1f},{cy+y0:.1f} A{R},{R} 0 {big} 1 {cx+x1:.1f},{cy+y1:.1f} Z" fill="{PIECOL[k % 7]}" stroke="#1E1B18" stroke-width="1.6"/>')
        mx, my = _pt(R * (0.58 if d > 40 else 0.7), (t0 + t1) / 2)
        txt = lab + (f'<br>{a(round(d))}°' if ang else '')
        sz = 11 if d > 40 else 9
        out.append(f'<foreignObject x="{cx+mx-42:.1f}" y="{cy+my-17:.1f}" width="84" height="34"><div xmlns="http://www.w3.org/1999/xhtml" style="font:700 {sz}px Cairo,sans-serif;color:#1E1B18;text-align:center;line-height:1.15;display:flex;align-items:center;justify-content:center;height:34px">{txt}</div></foreignObject>')
        t0 = t1
    cap = f'<div style="font-weight:700;font-size:10pt;text-align:center;margin-bottom:2px">{title}</div>' if title else ''
    return f'<div style="display:inline-block;text-align:center">{cap}<svg viewBox="0 0 {w} {w}" width="{w}" height="{w}">{"".join(out)}</svg></div>'
def BARS(data, w=320, h=170, ymax=None, step=None, xl='', yl=''):
    """أعمدة بيانية: data [(التسمية، القيمة)]."""
    ymax = ymax or max(v for _, v in data); step = step or max(1, ymax // 5)
    L, B, T = 34, h - 30, 10; n = len(data); bw = (w - L - 10) / n
    y = lambda v: B - (B - T) * v / ymax
    out = [f'<line x1="{L}" y1="{T}" x2="{L}" y2="{B}" stroke="#1E1B18" stroke-width="1.6"/><line x1="{L}" y1="{B}" x2="{w-6}" y2="{B}" stroke="#1E1B18" stroke-width="1.6"/>']
    v = 0
    while v <= ymax:
        out.append(f'<line x1="{L-4}" x2="{w-6}" y1="{y(v):.1f}" y2="{y(v):.1f}" stroke="#ddd" stroke-width="1"/><text x="{L-7}" y="{y(v)+4:.1f}" font-size="10" text-anchor="end" font-family="Cairo">{a(v)}</text>')
        v += step
    for k, (lab, val) in enumerate(data):
        x0 = L + k * bw + bw * .18
        out.append(f'<rect x="{x0:.1f}" y="{y(val):.1f}" width="{bw*.64:.1f}" height="{B-y(val):.1f}" fill="#EC5B4F" stroke="#1E1B18" stroke-width="1.2"/>')
        out.append(f'<text x="{x0+bw*.32:.1f}" y="{B+15}" font-size="10" text-anchor="middle" font-family="Cairo" font-weight="700">{lab}</text>')
    return f'<svg viewBox="0 0 {w} {h}" width="{w}" height="{h}">{"".join(out)}</svg>'
def NUM(v):
    v = round(v, 2); v = int(v) if v == int(v) else v
    return a(f'~{abs(v)}' if v < 0 else v)
def C(x, y): return f'<span class="m"><span>({NUM(x)}، {NUM(y)})</span></span>'
def GRID(x0, x1, y0, y1, pts=(), segs=(), lines=(), polys=(), s=24, nums=True, cols=(), tags=()):
    """شبكة إحداثيات: pts [(س، ص، تسمية)]، segs [((س١،ص١)،(س٢،ص٢))]، lines [('x',ق) | ('y',ق) | (م، جـ)]، polys [[(س،ص)…]]."""
    P = 22; W = (x1 - x0) * s + 2 * P; H = (y1 - y0) * s + 2 * P
    X = lambda x: P + (x - x0) * s; Y = lambda y: P + (y1 - y) * s
    o = []
    for i in range(x0, x1 + 1): o.append(f'<line x1="{X(i)}" y1="{Y(y0)}" x2="{X(i)}" y2="{Y(y1)}" stroke="#BFE3EA" stroke-width="1"/>')
    for j in range(y0, y1 + 1): o.append(f'<line x1="{X(x0)}" y1="{Y(j)}" x2="{X(x1)}" y2="{Y(j)}" stroke="#BFE3EA" stroke-width="1"/>')
    if y0 <= 0 <= y1: o.append(f'<line x1="{X(x0)-8}" y1="{Y(0)}" x2="{X(x1)+10}" y2="{Y(0)}" stroke="#1E1B18" stroke-width="1.8"/><text x="{X(x1)+14}" y="{Y(0)+4}" font-size="12" font-weight="700" font-family="Cairo">س</text>')
    if x0 <= 0 <= x1: o.append(f'<line x1="{X(0)}" y1="{Y(y0)+8}" x2="{X(0)}" y2="{Y(y1)-10}" stroke="#1E1B18" stroke-width="1.8"/><text x="{X(0)-4}" y="{Y(y1)-12}" font-size="12" font-weight="700" font-family="Cairo">ص</text>')
    if nums:
        ay = Y(0) if y0 <= 0 <= y1 else Y(y0); ax = X(0) if x0 <= 0 <= x1 else X(x0)
        for i in range(x0, x1 + 1):
            if i: o.append(f'<text x="{X(i)}" y="{ay+12}" font-size="9" text-anchor="middle" font-family="Cairo">{NUM(i).replace("<sup class=\"ng\">−</sup>", "−")}</text>')
        for j in range(y0, y1 + 1):
            if j: o.append(f'<text x="{ax-4}" y="{Y(j)+3}" font-size="9" text-anchor="end" font-family="Cairo">{NUM(j).replace("<sup class=\"ng\">−</sup>", "−")}</text>')
    for L in lines:
        if L[0] == 'x': o.append(f'<line x1="{X(L[1])}" y1="{Y(y0)}" x2="{X(L[1])}" y2="{Y(y1)}" stroke="#EC5B4F" stroke-width="2.4"/>')
        elif L[0] == 'y': o.append(f'<line x1="{X(x0)}" y1="{Y(L[1])}" x2="{X(x1)}" y2="{Y(L[1])}" stroke="#EC5B4F" stroke-width="2.4"/>')
        else:
            m, c = L; xs = [x for x in (x0, x1)]
            pa = [(x, m * x + c) for x in xs]
            def clip(x, y):
                if y > y1: return ((y1 - c) / m, y1)
                if y < y0: return ((y0 - c) / m, y0)
                return (x, y)
            (ax_, ay_), (bx_, by_) = clip(*pa[0]), clip(*pa[1])
            col = cols[lines.index(L)] if len(cols) > lines.index(L) else '#EC5B4F'
            o.append(f'<line x1="{X(ax_):.1f}" y1="{Y(ay_):.1f}" x2="{X(bx_):.1f}" y2="{Y(by_):.1f}" stroke="{col}" stroke-width="2.4"/>')
    for pg in polys:
        o.append('<polygon points="' + ' '.join(f'{X(x)},{Y(y)}' for x, y in pg) + '" fill="#FFE08A" fill-opacity=".45" stroke="#1E1B18" stroke-width="2"/>')
    for (xa, ya), (xb, yb) in segs: o.append(f'<line x1="{X(xa)}" y1="{Y(ya)}" x2="{X(xb)}" y2="{Y(yb)}" stroke="#1E1B18" stroke-width="2.2"/>')
    for pt in pts:
        x, y = pt[0], pt[1]; lab = pt[2] if len(pt) > 2 else ''
        o.append(f'<circle cx="{X(x)}" cy="{Y(y)}" r="4" fill="#EC5B4F" stroke="#1E1B18" stroke-width="1.2"/>')
        if lab: o.append(f'<text x="{X(x)+6}" y="{Y(y)-6}" font-size="12" font-weight="800" font-family="Cairo">{lab}</text>')
    for tx, ty, tt in tags: o.append(f'<text x="{X(tx)}" y="{Y(ty)}" font-size="11" font-weight="800" text-anchor="middle" font-family="Cairo" fill="#1E1B18" paint-order="stroke" stroke="#fff" stroke-width="3">{a(tt)}</text>')
    return f'<svg viewBox="0 0 {W+12} {H}" width="{W+12}" height="{H}" style="direction:ltr">{"".join(o)}</svg>'
def PGR(x1, xs, y1, ys, lines=(), segs=(), pts=(), xl='', yl='', w=300, h=190, cols=(), xf=None):
    """رسم بياني عملي في الربع الأول بمقياس: x1, y1 نهاية المحورين، xs, ys خطوة التدريج؛ lines [(م، جـ)]، segs [((س١،ص١)،(س٢،ص٢))]، pts [(س، ص، تسمية)]."""
    P, B = 34, 30; W = w; H = h
    X = lambda x: P + x / x1 * (W - P - 14); Y = lambda y: H - B - y / y1 * (H - B - 14)
    o = []
    nx, ny = round(x1 / xs), round(y1 / ys)
    for i in range(nx * 2 + 1): o.append(f'<line x1="{X(i*xs/2):.1f}" y1="{Y(0):.1f}" x2="{X(i*xs/2):.1f}" y2="{Y(y1):.1f}" stroke="#BFE3EA" stroke-width="{1 if i % 2 else 1.4}"/>')
    for j in range(ny * 2 + 1): o.append(f'<line x1="{X(0):.1f}" y1="{Y(j*ys/2):.1f}" x2="{X(x1):.1f}" y2="{Y(j*ys/2):.1f}" stroke="#BFE3EA" stroke-width="{1 if j % 2 else 1.4}"/>')
    o.append(f'<line x1="{X(0)}" y1="{Y(0)}" x2="{X(x1)+8:.1f}" y2="{Y(0)}" stroke="#1E1B18" stroke-width="1.8"/><line x1="{X(0)}" y1="{Y(0)}" x2="{X(0)}" y2="{Y(y1)-8:.1f}" stroke="#1E1B18" stroke-width="1.8"/>')
    o.append(_t(X(0), Y(0) + 13, xf(0), sz=8) if xf else _t(X(0) - 8, Y(0) + 13, 0, sz=9))
    for i in range(1, nx + 1): o.append(_t(X(i * xs), Y(0) + 13, xf(i * xs) if xf else NUMS(i * xs), sz=8 if xf else 9))
    for j in range(1, ny + 1): o.append(_t(X(0) - 5, Y(j * ys) + 3, NUMS(j * ys), anc='end', sz=9))
    if xl: o.append(_t((X(0) + X(x1)) / 2, H - 3, xl, sz=11, w=800))
    if yl: o.append(f'<text x="11" y="{(Y(0)+Y(y1))/2:.1f}" font-size="11" font-weight="800" text-anchor="middle" font-family="Cairo" transform="rotate(-90 11 {(Y(0)+Y(y1))/2:.1f})">{a(yl)}</text>')
    for k, (m, c) in enumerate(lines):
        xa, xb = 0, x1
        if m: xa = max(0, min((y1 - c) / m, (0 - c) / m)); xb = min(x1, max((y1 - c) / m, (0 - c) / m))
        col = cols[k] if k < len(cols) else '#EC5B4F'
        o.append(f'<line x1="{X(xa):.1f}" y1="{Y(m*xa+c):.1f}" x2="{X(xb):.1f}" y2="{Y(m*xb+c):.1f}" stroke="{col}" stroke-width="2.4"/>')
    for (xa, ya), (xb, yb) in segs: o.append(f'<line x1="{X(xa):.1f}" y1="{Y(ya):.1f}" x2="{X(xb):.1f}" y2="{Y(yb):.1f}" stroke="#EC5B4F" stroke-width="2.4"/>')
    for pt in pts:
        x, y = pt[0], pt[1]; lab = pt[2] if len(pt) > 2 else ''
        o.append(f'<line x1="{X(x):.1f}" y1="{Y(0):.1f}" x2="{X(x):.1f}" y2="{Y(y):.1f}" stroke="#1E1B18" stroke-dasharray="4 3" stroke-width="1.2"/><line x1="{X(0):.1f}" y1="{Y(y):.1f}" x2="{X(x):.1f}" y2="{Y(y):.1f}" stroke="#1E1B18" stroke-dasharray="4 3" stroke-width="1.2"/>')
        o.append(f'<circle cx="{X(x):.1f}" cy="{Y(y):.1f}" r="4" fill="#EC5B4F" stroke="#1E1B18" stroke-width="1.2"/>')
        if lab: o.append(_t(X(x) + 4, Y(y) - 8, lab, anc='start', sz=11, w=800))
    return f'<svg viewBox="0 0 {W} {H}" width="{W}" height="{H}" style="direction:ltr">{"".join(o)}</svg>'
def NUMS(v):
    v = round(v, 3); return int(v) if v == int(v) else v
def _t(x, y, t, anc='middle', sz=12, w=700):
    return f'<text x="{x:.1f}" y="{y:.1f}" font-size="{sz}" font-weight="{w}" text-anchor="{anc}" font-family="Cairo">{a(t)}</text>'
def BOX(L, D, H, lab=None, size=150, fill='#FFE08A'):
    """متوازي مستطيلات بإسقاط مائل: L الطول (أفقي)، D العرض (العمق)، H الارتفاع؛ lab = (نص الطول، العرض، الارتفاع)."""
    k = size / max(L + D * .5, H + D * .38); dx, dy = D * k * .5, D * k * .38
    P = 14; x0, y0 = P, P + dy; w, h = L * k, H * k
    A, B, C, Dd = (x0, y0), (x0 + w, y0), (x0 + w, y0 + h), (x0, y0 + h)
    sh = lambda p: (p[0] + dx, p[1] - dy)
    poly = lambda ps, f: '<polygon points="' + ' '.join(f'{x:.1f},{y:.1f}' for x, y in ps) + f'" fill="{f}" stroke="#1E1B18" stroke-width="2" stroke-linejoin="round"/>'
    hid = sh(Dd); o = []
    for q in (A, sh(C)): o.append(f'<line x1="{hid[0]:.1f}" y1="{hid[1]:.1f}" x2="{(sh(A) if q == A else q)[0]:.1f}" y2="{(sh(A) if q == A else q)[1]:.1f}" stroke="#1E1B18" stroke-width="1.2" stroke-dasharray="4 3"/>')
    o.append(f'<line x1="{hid[0]:.1f}" y1="{hid[1]:.1f}" x2="{Dd[0]:.1f}" y2="{Dd[1]:.1f}" stroke="#1E1B18" stroke-width="1.2" stroke-dasharray="4 3"/>')
    o += [poly([A, B, sh(B), sh(A)], '#FFF3C4'), poly([B, sh(B), sh(C), C], '#F6C945'), poly([A, B, C, Dd], fill)]
    if lab:
        lL, lD, lH = lab
        if lL: o.append(_t(x0 + w / 2, y0 + h + 17, lL))
        if lD: o.append(_t(x0 + w + dx / 2 + 6, y0 + h - dy / 2 + 14, lD, 'start'))
        if lH: o.append(_t(x0 + w + dx + 5, y0 - dy + h / 2 + 4, lH, 'start'))
    W = x0 + w + dx + 52; Hh = y0 + h + 24
    return f'<svg viewBox="0 0 {W:.0f} {Hh:.0f}" width="{W:.0f}" height="{Hh:.0f}" style="direction:ltr">{"".join(o)}</svg>'
def NETBOX(L, D, H, size=190, names=True):
    """شبكة متوازي المستطيلات: عمود (علوي، أمامي، سفلي، خلفي) وعلى جانبي الأمامي الوجهان الجانبيان."""
    k = size / max(L + 2 * D, 2 * D + 2 * H); P = 6
    x1 = P + D * k; cols = [(x1, P, L, D, 'علوي'), (x1, P + D * k, L, H, 'أمامي'), (x1, P + (D + H) * k, L, D, 'سفلي'), (x1, P + (2 * D + H) * k, L, H, 'خلفي'),
                            (P, P + D * k, D, H, 'جانبي'), (x1 + L * k, P + D * k, D, H, 'جانبي')]
    o = []
    for x, y, a_, b_, n in cols:
        o.append(f'<rect x="{x:.1f}" y="{y:.1f}" width="{a_ * k:.1f}" height="{b_ * k:.1f}" fill="{"#FFE08A" if n in ("أمامي", "خلفي") else "#FFF3C4" if n in ("علوي", "سفلي") else "#F6C945"}" stroke="#1E1B18" stroke-width="1.8"/>')
        if names: o.append(_t(x + a_ * k / 2, y + b_ * k / 2 + 4, n, sz=11))
    W = P * 2 + (L + 2 * D) * k; Hh = P * 2 + (2 * D + 2 * H) * k
    return f'<svg viewBox="0 0 {W:.0f} {Hh:.0f}" width="{W:.0f}" height="{Hh:.0f}" style="direction:ltr">{"".join(o)}</svg>'
def NETPRISM(L, b, s_, h, size=200, labs=('أ', 'ب', 'ج', 'د', 'هـ')):
    """شبكة منشور ثلاثي قاعدته مثلث متطابق الضلعين: مستطيل أوسط L×b، ومستطيلان L×s_، ومثلثان قاعدتهما b وارتفاعهما h."""
    k = size / max(b + 2 * s_, L + 2 * h); P = 6
    x1 = P + s_ * k; y1 = P + h * k; o = []
    rect = lambda x, y, w_, hh, n, f: f'<rect x="{x:.1f}" y="{y:.1f}" width="{w_:.1f}" height="{hh:.1f}" fill="{f}" stroke="#1E1B18" stroke-width="1.8"/>' + _t(x + w_ / 2, y + hh / 2 + 4, n, sz=12)
    o.append(rect(x1, y1, b * k, L * k, labs[0], '#FFE08A'))
    o.append(rect(P, y1, s_ * k, L * k, labs[1], '#FFF3C4'))
    o.append(rect(x1 + b * k, y1, s_ * k, L * k, labs[2], '#FFF3C4'))
    for yb, sgn, n in ((y1, -1, labs[3]), (y1 + L * k, 1, labs[4])):
        tip = (x1 + b * k / 2, yb + sgn * h * k)
        o.append(f'<polygon points="{x1:.1f},{yb:.1f} {x1 + b * k:.1f},{yb:.1f} {tip[0]:.1f},{tip[1]:.1f}" fill="#F6C945" stroke="#1E1B18" stroke-width="1.8"/>')
        o.append(_t(tip[0], yb + sgn * h * k * .45 + 4, n, sz=11))
    W = P * 2 + (b + 2 * s_) * k; Hh = P * 2 + (L + 2 * h) * k
    return f'<svg viewBox="0 0 {W:.0f} {Hh:.0f}" width="{W:.0f}" height="{Hh:.0f}" style="direction:ltr">{"".join(o)}</svg>'

def AV(v): return f'<span class="an">(<span class="hat">{v}</span>)</span>'
DEG = lambda x: f'{a(x)}°'
def _pt(r, t): return r * _m.cos(_m.radians(t)), -r * _m.sin(_m.radians(t))
def _txt(x, y, t, sz=13, col='#1E1B18', w=700):
    return (f'<foreignObject x="{x-30:.1f}" y="{y-sz*0.85:.1f}" width="60" height="{sz*1.7:.1f}"><div xmlns="http://www.w3.org/1999/xhtml" '
            f'style="font:{w} {sz}px Cairo,sans-serif;color:{col};text-align:center;line-height:{sz*1.7:.1f}px;direction:rtl;white-space:nowrap">{t}</div></foreignObject>')
def ang(deg, base=0, w=150, lab='', pts=None, R=54):
    """زاوية رأسها في المركز: ضلع عند الاتجاه base وآخر عند base+deg (عكس عقارب الساعة).
    lab: النص داخل القوس (مثل قياسها)، pts: (رأس، طرف الضلع الأول، طرف الضلع الثاني) أسماء نقاط."""
    x1, y1 = _pt(R, base); x2, y2 = _pt(R, base + deg)
    s = f'<line x1="0" y1="0" x2="{x1:.1f}" y2="{y1:.1f}"/><line x1="0" y1="0" x2="{x2:.1f}" y2="{y2:.1f}"/>'
    if deg == 90:
        c = 9; ax, ay = _pt(c, base); bx, by = _pt(c, base + 90); cx, cy = ax + bx, ay + by
        s += f'<path d="M{ax:.1f} {ay:.1f} L{cx:.1f} {cy:.1f} L{bx:.1f} {by:.1f}" fill="none" stroke-width="1.6"/>'
    else:
        r = 13 if deg > 180 else 16
        ax, ay = _pt(r, base); bx, by = _pt(r, base + deg)
        s += f'<path d="M{ax:.1f} {ay:.1f} A{r} {r} 0 {1 if deg > 180 else 0} 0 {bx:.1f} {by:.1f}" fill="none" stroke="#EC5B4F" stroke-width="2.2"/>'
    if lab:
        lx, ly = _pt(28 if deg > 180 else 33 if deg >= 50 else 42, base + deg / 2)
        s += _txt(lx, ly, lab, 12)
    if pts:
        for nm, (px, py) in zip(pts, [(0, 0), _pt(R + 9, base), _pt(R + 9, base + deg)]):
            if nm:
                if (px, py) == (0, 0): px, py = _pt(11, base + deg / 2 + 180)
                s += _txt(px, py, nm, 13, '#26408B')
    return f'<svg class="geo" viewBox="-62 -62 124 124" width="{w}" height="{w}"><g stroke="#1E1B18" stroke-width="2.4" stroke-linecap="round">{s}</g></svg>'
def parl(labs='أبجدهوزح', vals=None, w=300, tilt=62, hl=()):
    """خطّان متوازيان أفقيان يقطعهما قاطع مائل. labs ثمانية أسماء: عند التقاطع العلوي (فوق‑يمين، فوق‑يسار، تحت‑يسار، تحت‑يمين)
    ثم السفلي بالترتيب نفسه. vals قاموس {فهرس: نص} يحلّ محلّ الاسم، hl فهارس تُلوَّن."""
    W, H = 260, 170; y1, y2 = 50, 120; cx = 130
    dx = (y2 - y1) / _m.tan(_m.radians(tilt))
    X1, X2 = cx + dx / 2, cx - dx / 2
    arrow = lambda y: f'<path d="M{W-28} {y-5} L{W-20} {y} L{W-28} {y+5}" fill="none"/>'
    s = f'<line x1="14" y1="{y1}" x2="{W-14}" y2="{y1}"/><line x1="14" y1="{y2}" x2="{W-14}" y2="{y2}"/>{arrow(y1)}{arrow(y2)}'
    e = dx * 40 / (y2 - y1); s += f'<line x1="{X1 + e:.1f}" y1="{y1 - 40}" x2="{X2 - e:.1f}" y2="{y2 + 40}"/>'
    d = _m.radians(tilt); ux, uy = _m.cos(d), -_m.sin(d)   # اتجاه القاطع نحو الأعلى
    out = ''
    for k, (X, Y) in enumerate([(X1, y1), (X2, y2)]):
        # منصّفات الزوايا الأربع: فوق‑يمين، فوق‑يسار، تحت‑يسار، تحت‑يمين
        dirs = [tilt / 2, (180 + tilt) / 2, 180 + tilt / 2, (360 + 180 + tilt) / 2]
        for j, th in enumerate(dirs):
            i = k * 4 + j; px, py = _pt(21, th)
            txt = (vals or {}).get(i, labs[i])
            col = '#EC5B4F' if i in hl else '#26408B'
            out += _txt(X + px, Y + py, txt, 13 if len(txt) > 2 else 15, col)
    return f'<svg class="geo" viewBox="0 0 {W} {H}" width="{w}" height="{w*H/W:.0f}"><g stroke="#1E1B18" stroke-width="2.4" stroke-linecap="round" fill="none">{s}</g>{out}</svg>'
def cross(deg=40, labs=('أ', 'ب', 'ج', 'د'), w=170, right=False):
    """خطّان متقاطعان بزاوية deg؛ labs بالترتيب: يمين، أعلى، يسار، أسفل (الزاوية الأولى بين الخطين من اليمين)."""
    R = 58; base = -deg / 2
    s = ''
    for t in (base, base + deg):
        x1, y1 = _pt(R, t); x2, y2 = _pt(R, t + 180)
        s += f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}"/>'
    if right:
        ax, ay = _pt(10, base); bx, by = _pt(10, base + 90)
        s += f'<path d="M{ax:.1f} {ay:.1f} L{ax+bx:.1f} {ay+by:.1f} L{bx:.1f} {by:.1f}" fill="none" stroke-width="1.6"/>'
    out = ''
    mids = [0, 90, 180, 270]
    for lab, m in zip(labs, mids):
        r = 22 if m in (0, 180) and deg < 60 else 20
        x, y = _pt(r + (8 if m in (0, 180) and deg < 50 else 0), m)
        if lab: out += _txt(x, y, lab, 12, '#26408B')
    return f'<svg class="geo" viewBox="-62 -50 124 100" width="{w}" height="{w*100/124:.0f}"><g stroke="#1E1B18" stroke-width="2.4" stroke-linecap="round" fill="none">{s}</g>{out}</svg>'

def tri(A, B, C, labs=('', '', ''), w=200, names=None):
    """مثلث بزواياه: يُرسم من القياسات A (يسار القاعدة) وB (يمينها) وC (الرأس العلوي)، والتسميات بالترتيب نفسه."""
    import math
    L = 180; ax, ay = 10, 100; bx, by = ax + L, 100
    t = math.tan(math.radians(A)); u = math.tan(math.radians(B))
    cx = ax + L * u / (t + u); cy = ay - (cx - ax) * t
    pts = [(ax, ay), (bx, by), (cx, cy)]
    s = f'<path d="M{ax} {ay} L{bx} {by} L{cx:.1f} {cy:.1f} Z" fill="#fff" stroke="#1E1B18" stroke-width="2.4" stroke-linejoin="round"/>'
    gx, gy = (ax + bx + cx) / 3, (ay + by + cy) / 3
    for (px, py), lab in zip(pts, labs):
        if lab:
            k = 0.36 if (px, py) != (cx, cy) else 0.42
            s += _txt(px + (gx - px) * k, py + (gy - py) * k, lab, 12)
    for (px, py), nm in zip(pts, names or ()):
        if nm: s += _txt(px + (px - gx) * 0.12, py + (py - gy) * 0.16, nm, 13, '#26408B')
    top = min(cy, 0) - 14
    return f'<svg class="geo" viewBox="0 {top:.0f} 200 {112 - top:.0f}" width="{w}" height="{w * (112 - top) / 200:.0f}">{s}</svg>'
def RAYS(n, w=58, R=52):
    s = ''.join(f'<line x1="0" y1="0" x2="{_pt(R, 90 + k * 360 / n)[0]:.1f}" y2="{_pt(R, 90 + k * 360 / n)[1]:.1f}"/>' for k in range(n))
    return f'<svg class="geo" viewBox="-60 -60 120 120" width="{w}" height="{w}"><g stroke="#1E1B18" stroke-width="2.6" stroke-linecap="round">{s}</g><circle r="14" fill="none" stroke="#EC5B4F" stroke-width="2.2"/></svg>'

# ── رسوم الوحدة السادسة ──
def eqv(n1, d1, n2, d2, op):
    """كسران متكافئان مع العملية فوق البسطين وتحت المقامين (الأصلي يميناً كالكتاب): op مثل '÷ 2' أو '× 3'"""
    o = f'<small class="eqo">{a(op)} ←</small>'
    return f'<span class="eqv">{o}{M((n1, d1), EQ, (n2, d2))}{o}</span>'

def MX(w, n, d):
    """عدد كسري كما في الكتاب: العدد الكامل يسار الكسر"""
    return f'<span class="mxn" dir="ltr" style="unicode-bidi:isolate">{a(w)}{FR(n, d)}</span>'

def RECS(s, rep):
    """عدد عشري دوري بأكثر من رقم متكرر: نقطة فوق أول رقم متكرر وآخره كما في الكتاب"""
    d = [a(c) for c in rep]
    mid = ''.join(d[1:-1])
    return f'<span dir="ltr" style="unicode-bidi:isolate">{a(s)}<span class="rec">{d[0]}</span>{mid}<span class="rec">{d[-1]}</span></span>'

def poly(pts, sides=None, hgt=None, right=(), w=220, fill='#FFF3C4', names=None, extra='', ticks=None):
    """مضلّع عام: pts رؤوسه، sides {i: نص} على الضلع من الرأس i إلى التالي (خارج الشكل)،
    hgt (x, y1, y2, نص) ارتفاع متقطّع رأسي، right فهارس رؤوس عليها زاوية قائمة."""
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    gx, gy = sum(xs) / len(xs), sum(ys) / len(ys)
    pad = 26
    x0, y0, x1, y1 = min(xs) - pad, min(ys) - pad, max(xs) + pad, max(ys) + pad
    d = 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in pts) + ' Z'
    s = f'<path d="{d}" fill="{fill}" stroke="#1E1B18" stroke-width="2.4" stroke-linejoin="round"/>'
    n = len(pts)
    for i in right:
        (px, py), (ax, ay), (bx, by) = pts[i], pts[i - 1], pts[(i + 1) % n]
        def u(qx, qy):
            L = _m.hypot(qx - px, qy - py); return (qx - px) / L * 9, (qy - py) / L * 9
        a1, a2 = u(ax, ay); b1, b2 = u(bx, by)
        s += f'<path d="M{px+a1:.1f} {py+a2:.1f} L{px+a1+b1:.1f} {py+a2+b2:.1f} L{px+b1:.1f} {py+b2:.1f}" fill="none" stroke="#1E1B18" stroke-width="1.5"/>'
    if hgt:
        hx, hy1, hy2, ht = hgt
        s += f'<line x1="{hx}" y1="{hy1}" x2="{hx}" y2="{hy2}" stroke="#EC5B4F" stroke-width="2" stroke-dasharray="5 4"/>'
        s += f'<path d="M{hx} {hy2-9} L{hx+9} {hy2-9} L{hx+9} {hy2}" fill="none" stroke="#EC5B4F" stroke-width="1.5"/>'
        if ht: s += _txt(hx + 24, (hy1 + hy2) / 2, ht, 12, '#C0392B')
    for i, t in (sides or {}).items():
        (ax, ay), (bx, by) = pts[i], pts[(i + 1) % n]
        mx, my = (ax + bx) / 2, (ay + by) / 2
        nx, ny = -(by - ay), bx - ax; L = _m.hypot(nx, ny) or 1; nx, ny = nx / L, ny / L
        if (mx + nx - gx) ** 2 + (my + ny - gy) ** 2 < (mx - gx) ** 2 + (my - gy) ** 2: nx, ny = -nx, -ny
        s += _txt(mx + nx * 15, my + ny * 13, t, 12)
    for (px, py), nm in zip(pts, names or ()):
        if nm:
            vx, vy = px - gx, py - gy; L = _m.hypot(vx, vy) or 1
            s += _txt(px + vx / L * 13, py + vy / L * 12, nm, 13, '#26408B')
    s += extra
    W, H = x1 - x0, y1 - y0
    return f'<svg class="geo" viewBox="{x0:.0f} {y0:.0f} {W:.0f} {H:.0f}" width="{w}" height="{w * H / W:.0f}">{s}</svg>'
def circ(lab='', kind='r', w=150, fill='#FFF3C4'):
    """دائرة مع نصف قطر (kind='r') أو قطر (kind='d') مسمّى."""
    s = f'<circle cx="0" cy="0" r="50" fill="{fill}" stroke="#1E1B18" stroke-width="2.4"/><circle cx="0" cy="0" r="2.6" fill="#1E1B18"/>'
    x0 = -50 if kind == 'd' else 0
    s += f'<line x1="{x0}" y1="0" x2="50" y2="0" stroke="#EC5B4F" stroke-width="2.2"/>'
    if lab: s += _txt((x0 + 50) / 2, -11, lab, 12, '#C0392B')
    return f'<svg class="geo" viewBox="-62 -62 124 124" width="{w}" height="{w}">{s}</svg>'

def PLOT(curves, xr, yr, w=60, xs=1, ys=1, xl=None, yl=None, pts=(), hl=(), vl=(), txt=(), W=300, h=None):
    """تمثيل بياني على شبكة إحداثيات (كرسوم الكتاب).
    curves: [(دالة، لون، [تسمية، (س، ص)])]؛ xr/yr: (أصغر، أكبر)؛ xs/ys: تباعد الشبكة؛ xl/yl: تباعد الأرقام.
    pts: [(س، ص، تسمية)] نقاط؛ hl/vl: [(قيمة، تسمية)] مستقيمات متقطّعة؛ txt: [(س، ص، نصّ)]"""
    x0, x1 = xr; y0, y1 = yr; xl = xl or xs; yl = yl or ys
    ux = (W - 40) / (x1 - x0); hh = (y1 - y0) * ux
    uy = (h or min(max(hh, 170), 330)) / (y1 - y0)
    H = (y1 - y0) * uy + 40
    X = lambda x: 22 + (x - x0) * ux
    Y = lambda y: 18 + (y1 - y) * uy
    def lab(v):
        s = ('%g' % abs(v)).replace('.', '٫')
        s = ''.join('٠١٢٣٤٥٦٧٨٩'[int(c)] if c.isdigit() else c for c in s)
        return ('⁻' if v < 0 else '') + s
    o = [f'<rect x="{X(x0)}" y="{Y(y1)}" width="{(x1-x0)*ux}" height="{(y1-y0)*uy}" fill="#fff"/>']
    k = 0
    while x0 + k * xs <= x1 + 1e-9:
        v = x0 + k * xs; o.append(f'<line x1="{X(v):.1f}" x2="{X(v):.1f}" y1="{Y(y0)}" y2="{Y(y1)}" stroke="#A8D8EA" stroke-width="1"/>'); k += 1
    k = 0
    while y0 + k * ys <= y1 + 1e-9:
        v = y0 + k * ys; o.append(f'<line y1="{Y(v):.1f}" y2="{Y(v):.1f}" x1="{X(x0)}" x2="{X(x1)}" stroke="#A8D8EA" stroke-width="1"/>'); k += 1
    ax, ay = X(0 if x0 <= 0 <= x1 else x0), Y(0 if y0 <= 0 <= y1 else y0)
    o.append(f'<line x1="{X(x0)-6}" x2="{X(x1)+12}" y1="{ay}" y2="{ay}" stroke="#1E1B18" stroke-width="1.8"/><path d="M{X(x1)+14} {ay} l-8 -4 v8z" fill="#1E1B18"/>')
    o.append(f'<line y1="{Y(y0)+6}" y2="{Y(y1)-12}" x1="{ax}" x2="{ax}" stroke="#1E1B18" stroke-width="1.8"/><path d="M{ax} {Y(y1)-14} l-4 8 h8z" fill="#1E1B18"/>')
    o.append(f'<text x="{X(x1)+12}" y="{ay-6}" font-size="18" font-weight="700">س</text><text x="{ax+9}" y="{Y(y1)-4}" font-size="18" font-weight="700">ص</text>')
    fs = 15
    k = 0
    while x0 + k * xl <= x1 + 1e-9:
        v = round(x0 + k * xl, 6); k += 1
        if abs(v) > 1e-9: o.append(f'<text x="{X(v):.1f}" y="{ay+17}" font-size="{fs}" text-anchor="middle" direction="rtl">{lab(v)}</text>')
    k = 0
    while y0 + k * yl <= y1 + 1e-9:
        v = round(y0 + k * yl, 6); k += 1
        if abs(v) > 1e-9: o.append(f'<text x="{ax-5}" y="{Y(v)+5:.1f}" font-size="{fs}" text-anchor="start" direction="rtl">{lab(v)}</text>')
    o.append(f'<text x="{ax-4}" y="{ay+17}" font-size="{fs}" text-anchor="end">٠</text>')
    cid = f'c{abs(hash((xr, yr, len(curves), W, str(pts))))%10**8}'
    o.append(f'<clipPath id="{cid}"><rect x="{X(x0)}" y="{Y(y1)}" width="{(x1-x0)*ux}" height="{(y1-y0)*uy}"/></clipPath>')
    for v, t in hl:
        o.append(f'<line x1="{X(x0)}" x2="{X(x1)}" y1="{Y(v):.1f}" y2="{Y(v):.1f}" stroke="#1F3A93" stroke-width="1.6" stroke-dasharray="5 3"/>')
        if t: o.append(f'<text x="{X(x1)-2}" y="{Y(v)-4:.1f}" font-size="15" text-anchor="end" fill="#1F3A93" font-weight="700">{t}</text>')
    for v, t in vl:
        o.append(f'<line y1="{Y(y0)}" y2="{Y(y1)}" x1="{X(v):.1f}" x2="{X(v):.1f}" stroke="#1F3A93" stroke-width="1.6" stroke-dasharray="5 3"/>')
        if t: o.append(f'<text x="{X(v)+3:.1f}" y="{Y(y1)+12}" font-size="15" fill="#1F3A93" font-weight="700">{t}</text>')
    for c in curves:
        f, col = c[0], c[1]
        segs, cur, prev = [], [], None
        n = 500
        for i in range(n + 1):
            x = x0 + (x1 - x0) * i / n
            try: y = f(x)
            except ZeroDivisionError: y = None
            if y is None or abs(y) > 1e4 or (prev is not None and abs(y - prev) > (y1 - y0)):
                if len(cur) > 1: segs.append(cur)
                cur = [] if y is None or abs(y) > 1e4 else [(x, y)]; prev = y if cur else None; continue
            cur.append((x, y)); prev = y
        if len(cur) > 1: segs.append(cur)
        d = ' '.join('M' + ' L'.join(f'{X(x):.1f} {Y(max(min(y, y1 + 5), y0 - 5)):.1f}' for x, y in s) for s in segs)
        o.append(f'<path d="{d}" fill="none" stroke="{col}" stroke-width="3" clip-path="url(#{cid})"/>')
        if len(c) > 2 and c[2]:
            lx, ly = c[3]
            o.append(f'<text x="{X(lx):.1f}" y="{Y(ly):.1f}" font-size="16" fill="{col}" font-weight="700" text-anchor="middle" direction="rtl" style="paint-order:stroke" stroke="#fff" stroke-width="3">{c[2]}</text>')
    for p_ in pts:
        px, py = p_[0], p_[1]
        o.append(f'<circle cx="{X(px):.1f}" cy="{Y(py):.1f}" r="4.5" fill="#1E1B18"/>')
        if len(p_) > 2 and p_[2]: o.append(f'<text x="{X(px)+5:.1f}" y="{Y(py)-5:.1f}" font-size="15" font-weight="700" direction="rtl" style="paint-order:stroke" stroke="#fff" stroke-width="3">{p_[2]}</text>')
    for tx, ty, t in txt:
        o.append(f'<text x="{X(tx):.1f}" y="{Y(ty):.1f}" font-size="16" font-weight="700" text-anchor="middle" direction="rtl" style="paint-order:stroke" stroke="#fff" stroke-width="3">{t}</text>')
    return f'<svg class="plot" viewBox="0 0 {W + 10} {H:.0f}" width="{w}mm" style="max-width:100%">{"".join(o)}</svg>'

def NUM(v):
    """عدد ← نصّ الكتيّب (السالب ⁻، والفاصلة ٫)"""
    if isinstance(v, str): return a(v)
    s = '%g' % round(abs(v), 3)
    return a(('~' if v < 0 else '') + s)
def VT(xs, *rows, lab='س'):
    """جدول قيم: xs قيم س، rows: (تسمية الصف، قيم ص أو دالة)"""
    out = []
    for r in rows:
        name, ys = r
        if callable(ys): ys = [ys(x) for x in xs]
        out.append([f'<b>{name}</b>'] + [NUM(y) if y is not None else '' for y in ys])
    return table([lab] + [NUM(x) for x in xs], out, 'vt')

def NEG(h):
    """السالب الأحادي (−٣) ← ⁻٣ كما في الكتاب"""
    parts = _re.split(r'(<svg.*?</svg>|<img[^>]*>)', h, flags=_re.S)
    return ''.join(x if x.startswith(('<svg', '<img')) else _re.sub(r'−(?=[٠-٩])', '<sup class="ng">−</sup>', x) for x in parts)

_SUPD = str.maketrans('⁰¹²³⁴⁵⁶⁷⁸⁹⁻', '٠١٢٣٤٥٦٧٨٩−')
def SUPS(h):
    """الأسس: ٢^س، (١٫٦)ⁿ، ١٠¹⁸ ← أساس مع أسّ مرفوع بخطّ المذكّرة"""
    def one(x):
        x = _re.sub(r'\^\(([^()]+)\)', lambda m: f'<sup class="pw">{m.group(1)}</sup>', x)
        x = _re.sub(r'\^(−?[^\s<،)\].؛:»]+)', lambda m: f'<sup class="pw">{m.group(1)}</sup>', x)
        x = x.replace('ⁿ⁻¹', '<sup class="pw">ن − ١</sup>').replace('ⁿ', '<sup class="pw">ن</sup>')
        x = _re.sub(r'(?<=[٠-٩)])([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]{1,3})(?![²³])', lambda m: f'<sup class="pw">{m.group(1).translate(_SUPD)}</sup>', x)
        return x
    parts = _re.split(r'(<svg.*?</svg>|<img[^>]*>)', h, flags=_re.S)
    return ''.join(p_ if p_.startswith(('<svg', '<img')) else one(p_) for p_ in parts)

# ── مخططات الوحدة ١٥ (الثامن ف٢) ──
SERCOL = ['#2F6FB5', '#EC5B4F', '#2E9E5B', '#E8A317']
def _axes(L, B, R, T, ymin, ymax, ystep, y):
    o = [f'<line x1="{L}" y1="{T}" x2="{L}" y2="{B}" stroke="#1E1B18" stroke-width="1.6"/><line x1="{L}" y1="{B}" x2="{R}" y2="{B}" stroke="#1E1B18" stroke-width="1.6"/>']
    v = ymin
    while v <= ymax + 1e-9:
        o.append(f'<line x1="{L-3}" x2="{R}" y1="{y(v):.1f}" y2="{y(v):.1f}" stroke="#D6EEF2" stroke-width="1"/>' if v > ymin else '')
        o.append(_t(L - 5, y(v) + 3, NUMS(v), anc='end', sz=9)); v += ystep
    return o
def _ylab(yl, B, T):
    return f'<text x="10" y="{(B+T)/2:.1f}" font-size="10" font-weight="800" text-anchor="middle" font-family="Cairo" transform="rotate(-90 10 {(B+T)/2:.1f})">{a(yl)}</text>' if yl else ''
def HIST(edges, freqs=None, ymax=10, ystep=2, w=280, h=170, xl='', yl='التكرار', polys=(), names=(), title='', leg='r'):
    """مخطط تكراري للبيانات المتصلة (أعمدة متلاصقة) على محور أفقي عددي edges؛ polys [قوائم تكرار] مضلّعات تكرارية عند نقاط المنتصف."""
    L, B, R, T = 36, h - 30, w - 10, 14 + (14 if title else 0)
    x0, x1 = edges[0], edges[-1]
    X = lambda v: L + 8 + (R - L - 16) * (v - x0) / (x1 - x0); y = lambda v: B - (B - T) * v / ymax
    o = _axes(L, B, R, T, 0, ymax, ystep, y)
    if freqs:
        for k, f in enumerate(freqs):
            o.append(f'<rect x="{X(edges[k]):.1f}" y="{y(f):.1f}" width="{X(edges[k+1])-X(edges[k]):.1f}" height="{B-y(f):.1f}" fill="#9CC3E6" stroke="#1E1B18" stroke-width="1.2"/>')
    for e in edges: o.append(_t(X(e), B + 13, NUMS(e), sz=9))
    for j, fs in enumerate(polys):
        col = SERCOL[j % 4]; pts = [((X(edges[k]) + X(edges[k+1])) / 2, y(f)) for k, f in enumerate(fs)]
        o.append(f'<polyline points="{" ".join(f"{px:.1f},{py:.1f}" for px, py in pts)}" fill="none" stroke="{col}" stroke-width="2.4"/>')
        o += [f'<circle cx="{px:.1f}" cy="{py:.1f}" r="3.4" fill="{col}" stroke="#fff" stroke-width="1"/>' for px, py in pts]
    lx = R - 86 if leg == 'r' else L + 12
    for j, nm in enumerate(names): o.append(f'<rect x="{lx}" y="{T+4+j*15}" width="10" height="10" fill="{SERCOL[j%4]}"/>' + _t(lx + 14, T + 13 + j * 15, nm, anc='start', sz=9))
    if title: o.append(_t((L + R) / 2, 12, title, sz=10, w=800))
    if xl: o.append(_t((L + R) / 2, h - 3, xl, sz=10, w=800))
    o.append(_ylab(yl, B, T))
    return f'<svg viewBox="0 0 {w} {h}" width="{w}" height="{h}" style="direction:ltr">{"".join(o)}</svg>'
def LINEG(labels, series, ymin=0, ymax=10, ystep=2, w=300, h=180, xl='', yl='', names=(), rot=False, extend=0, marks=(), leg='r'):
    """رسم بياني خطي: labels تسميات المحور الأفقي بالترتيب، series [قوائم القيم]؛ extend عدد مواضع فارغة إضافية؛ marks [(موضع، قيمة)] قراءة بخط متقطع."""
    L, B, R, T = 38, h - (44 if rot else 30), w - 10, 14
    n = len(labels) + extend
    X = lambda i: L + 12 + (R - L - 24) * i / max(1, n - 1); y = lambda v: B - (B - T) * (v - ymin) / (ymax - ymin)
    o = _axes(L, B, R, T, ymin, ymax, ystep, y)
    for i, lb in enumerate(labels):
        if rot: o.append(f'<text x="{X(i):.1f}" y="{B+10}" font-size="8.5" font-weight="700" text-anchor="end" font-family="Cairo" transform="rotate(-50 {X(i):.1f} {B+10})">{a(lb)}</text>')
        else: o.append(_t(X(i), B + 13, lb, sz=8.5))
    for j, vs in enumerate(series):
        col = SERCOL[j % 4]; pts = [(X(i), y(v)) for i, v in enumerate(vs) if v is not None]
        o.append(f'<polyline points="{" ".join(f"{px:.1f},{py:.1f}" for px, py in pts)}" fill="none" stroke="{col}" stroke-width="2.4"/>')
        o += [f'<circle cx="{px:.1f}" cy="{py:.1f}" r="3.2" fill="{col}" stroke="#fff" stroke-width="1"/>' for px, py in pts]
    for i, v in marks:
        o.append(f'<line x1="{X(i):.1f}" y1="{B}" x2="{X(i):.1f}" y2="{y(v):.1f}" stroke="#EC5B4F" stroke-dasharray="4 3" stroke-width="1.4"/><line x1="{L}" y1="{y(v):.1f}" x2="{X(i):.1f}" y2="{y(v):.1f}" stroke="#EC5B4F" stroke-dasharray="4 3" stroke-width="1.4"/>')
    lx = R - 96 if leg == 'r' else L + 12
    for j, nm in enumerate(names): o.append(f'<rect x="{lx}" y="{T+2+j*14}" width="10" height="10" fill="{SERCOL[j%4]}"/>' + _t(lx + 14, T + 11 + j * 14, nm, anc='start', sz=9))
    if xl: o.append(_t((L + R) / 2, h - 3, xl, sz=10, w=800))
    o.append(_ylab(yl, B, T))
    return f'<svg viewBox="0 0 {w} {h}" width="{w}" height="{h}" style="direction:ltr">{"".join(o)}</svg>'

# ── كسور محسوبة آلياً (Fraction) تُعرض بصورة الكتاب ──
from fractions import Fraction as Fr
def FV(x):
    """Fraction ← كسر أو عدد كسري أو عدد صحيح (في أبسط صورة)"""
    x = Fr(x)
    if x.denominator == 1: return a(str(x.numerator))
    s = '−' if x < 0 else ''
    x = abs(x); w = x.numerator // x.denominator; r = x - w
    return s + (MX(w, r.numerator, r.denominator) if w else FR(r.numerator, r.denominator))
def FI(x):
    """كسر غير اعتيادي كما هو (دون تحويل إلى عدد كسري)"""
    x = Fr(x)
    return a(str(x.numerator)) if x.denominator == 1 else FR(x.numerator, x.denominator)
L8 = 'أبجدهوزحطيكل'
LB = lambda i: '(' + ('هـ' if L8[i] == 'ه' else L8[i]) + ')'
def QROWS(items, per=2, why=''):
    """items = [(نص العملية، الناتج)] ← صفوف خطوات «(أ) … = …، (ب) …»"""
    out = []
    for k in range(0, len(items), per):
        out.append(('، '.join(f'{LB(k + j)} {q} = {r}' for j, (q, r) in enumerate(items[k:k + per])), why))
    return out
