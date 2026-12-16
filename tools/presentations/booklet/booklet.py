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
    s = ''.join(AR[int(c)] if c.isdigit() else c for c in s)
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

class book:
    def __init__(self, pages): self.pages = pages
    def write(self, out, title='مذكّرة الرياضيات للصف السابع'):
        html = ''
        for n, pg in enumerate(self.pages, 1):
            kind, body = pg
            if kind == 'cover':
                html += f'<section class="page cover">{body}</section>'
            else:
                strip = f'<div class="strip"><span class="brand">أ. عيسى الحارثي</span><span>مذكّرة الرياضيات · الصف السابع · الفصل الدراسي الأول</span><span class="pn">{a(n)}</span></div>'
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
GOV = lambda x: '، '.join(t for t in [f"امتحان الفصل الأول {a(x['year'].replace('-', '/'))}", x.get('governorate'), x.get('session')] if t)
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
    return f'<div class="hw"><b>تدرّب من كتبك</b>كتاب الطالب ص {r(sb)}{(" (" + ex + ")") if ex else ""}، وكتاب النشاط ص {r(ab)}.</div>'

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
