# لبنات مشاهد «٤٠ من ٤٠» — مشتركة بين كل الحلقات حتى تبقى الجودة البصرية ثابتة.
import re
# كل مشهد عمودٌ واحد (STACK) تتتابع عناصره بمسافة ثابتة، فلا تراكب. لا مواضع مطلقة داخل المشهد.
# بعد البناء: node check.mjs <الحلقة.html> يجب أن يطبع ✓ قبل التصيير.

AVATAR = ('<div style="width:150px;height:150px;border-radius:50%;background:#14305C;border:5px solid #1E1B18;box-shadow:6px 6px 0 #1E1B18;'
          'margin:0 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff">'
          '<div style="font-weight:900;font-size:44px;line-height:1.1">عيسى</div>'
          '<div style="width:84px;height:6px;border-radius:4px;background:#FFE08A;margin:4px 0 6px"></div>'
          '<div style="font-weight:800;font-size:17px;color:#FFE08A">رياضيات</div></div>')


def STACK(*items, gap=16, justify='flex-start'):
    return f'<div class="stack" style="gap:{gap}px;justify-content:{justify}">{"".join(items)}</div>'


def T(t, html, fx='pop', cls='', style=''):
    """عنصر يظهر في الثانية t من المشهد."""
    return f'<div data-t="{t}" data-fx="{fx}" class="{cls}" style="{style}">{html}</div>'


def QCARD(n, marks, img, t=0, title=''):
    """بطاقة السؤال: رأسه (وعنوانه إن كانت الصورة رسماً فقط) ودرجته وصورته من الامتحان (بارتفاعٍ أقصى ثابت)."""
    head = f'السؤال {n}' + (f' • {title}' if title else '')
    return (f'<div class="card" data-t="{t}" data-fx="up"><div class="qhd"><b>{head}</b><span class="mark">{marks}</span></div>'
            f'<img class="qimg" src="{{{{img:{img}}}}}" style="border-bottom:0;max-height:250px;object-fit:contain;background:#fff"></div>')


def MIX(w, a, b):
    """عدد كسري: العدد الصحيح ثم الكسر، لا يُكسر بين سطرين."""
    return f'<span class="nw">{w} {FR(a, b)}</span>'


def HEAD(title, marks):
    return (f'<div class="qhd" style="border:3.5px solid var(--ink);border-radius:14px;box-shadow:4px 4px 0 var(--ink)">'
            f'<b>{title}</b><span class="mark">{marks}</span></div>')


def RULE(title, lines, t):
    """بطاقة القاعدة. lines: [(الزمن، النص)…] سطرٌ لكل خطوة، كلٌّ في سطره."""
    body = ''.join(f'<div data-t="{lt}" data-fx="fade" style="padding:2px 0">{x}</div>' for lt, x in lines)
    return (f'<div class="card" data-t="{t}" data-fx="up"><div class="qhd" style="background:var(--ink)"><b style="font-size:26px">📌 {title}</b></div>'
            f'<div style="padding:10px 16px 12px;font-weight:800;font-size:22px;line-height:1.55">{body}</div></div>')


def CHIPS(*xs):
    return '<div class="chips">' + ''.join(f'<span class="mark">{x}</span>' for x in xs) + '</div>'


def STEPL(t, label, html, size=28):
    return (f'<div class="steprow" data-t="{t}" data-fx="up" style="font-size:{size}px"><span class="mark">{label}</span>'
            f'<span style="flex:1;text-align:center">{html}</span></div>')


def STEP(t, n, html, size=28):
    return STEPL(t, f'الخطوة {n}', html, size)


def ANS(t, html, size=38):
    return f'<div class="center" data-t="{t}"><span class="ans" style="font-weight:900;font-size:{size}px">{html}</span></div>'


def EXPR(parts, t_arcs=None, size=46):
    """تعبير مثل ٣(٢س + ٥): parts [(النص، المفتاح أو None، اللون أو None)…] بترتيب القراءة.
    المفاتيح a (العامل)، t1، t2 (الحدّان) تحدّد طرفَي قوسَي التوزيع؛ يُحسبان من مواضع الحدود الفعلية في القالب."""
    cells = ''.join(f'<span {"data-k=" + chr(34) + k + chr(34) if k else ""} style="display:inline-block;padding:0 4px;{"color:" + c if c else ""}">{x}</span>'
                    for x, k, c in parts)
    arcs = ''
    if t_arcs is not None:
        arcs = (f'<svg data-arcs="1" data-t="{t_arcs}" data-fx="draw" height="40" style="display:block">'
                '<path fill="none" stroke="#EC5B4F" stroke-width="3.5" stroke-linecap="round"/>'
                '<path fill="none" stroke="#EC5B4F" stroke-width="3.5" stroke-linecap="round"/></svg>')
    return (f'<div style="display:flex;flex-direction:column;align-items:center"><div style="position:relative">{arcs}'
            f'<div class="math" style="font-size:{size}px;white-space:nowrap">{cells}</div></div></div>')


PLACES = {'م': 'مئات', 'ع': 'عشرات', 'ا': 'آحاد', '١': 'أعشار', '٢': 'أجزاء من مئة', '٣': 'أجزاء من ألف'}


def PV(cols, target, decider, t_target, t_dec):
    """لوحة المنازل. cols: [(المنزلة، الرقم)…] من اليسار إلى اليمين كما يُكتب العدد، و('.', '') للفاصلة.
    المنزلة المطلوبة: إطارٌ أحمر داخل مربّعها (لا يتعدّاه)، والرقم الحاسم: مربّعه أصفر."""
    out = []
    for i, (p, d) in enumerate(cols):
        if p == '.':
            out.append('<div class="pvc" style="width:12px"><div class="pvlab"></div><div class="pvsep">٫</div></div>')
            continue
        fx = (f' data-t="{t_target}" data-fx="tgt"' if i == target else f' data-t="{t_dec}" data-fx="dec"' if i == decider else '')
        out.append(f'<div class="pvc"><div class="pvlab">{PLACES[p]}</div><div class="pvbox"{fx}>{d}</div></div>')
    return f'<div class="card" style="padding:12px 8px 14px"><div class="pv">{"".join(out)}</div></div>'


def FR(a, b, size=None):
    """كسر عمودي (بسط فوق مقام)."""
    st = f' style="font-size:{size}px"' if size else ''
    return f'<span class="frac"{st}><span>{a}</span><span>{b}</span></span>'


def OPEN(ep, skill, qcard, t_card=0):
    """افتتاح قصير: شارة السلسلة والحلقة، ثم المهارة، وبطاقة السؤال الأول من الثانية الأولى."""
    return STACK(T(0, f'<span class="pill">٤٠ من ٤٠ • الحلقة {ep}</span>', cls='center'),
                 T(0.2, skill, cls='title', style='font-size:56px;line-height:1.15'),
                 qcard,
                 T(0.6, 'أ. عيسى الحارثي • من امتحان الوزارة', 'fade', 'center', 'font-weight:800;font-size:19px;color:var(--mut)'),
                 gap=18)


def MISTAKE(head, t, wrong, why, right, t_right):
    """⚠️ خطأ شائع: الجواب الخاطئ مشطوباً وسببه، ثم الصحيح."""
    return STACK(head,
                 f'<div class="card" data-t="{t}" data-fx="up"><div class="qhd" style="background:#B3261E"><b style="font-size:28px">⚠️ خطأ شائع</b></div>'
                 f'<div class="center" style="padding:14px 14px 6px"><span class="wrongbox" style="display:inline-block;border:3px dashed #B3261E;border-radius:12px;background:#FDECEA;padding:4px 14px;font-weight:900;font-size:28px;color:#B3261E">'
                 f'<span class="mark" style="background:#B3261E;color:#fff;border-color:#B3261E;font-size:15px;vertical-align:middle">✗ خطأ</span> {wrong}</span></div>'
                 f'<div class="center" style="padding:0 16px 14px;font-weight:800;font-size:21px;line-height:1.5">{why}</div></div>',
                 ANS(t_right, f'✓ الصحيح: {right}', 34 if len(re.sub(r'<[^>]+>', '', right)) < 14 else 28), gap=22)


def CHALLENGE(q, sub, t_comment, t_like, t_follow, t_share, t_bye):
    return STACK(T(0, 'دورك! ✍️', cls='title', style='font-size:58px;line-height:1.1'),
                 '<div class="card" data-t="0.4" data-fx="up"><div class="hd" style="font-size:30px">سؤال التحدّي</div>'
                 f'<div class="center" style="padding:14px 16px 6px;font-weight:900;font-size:30px">{q}</div>'
                 f'<div class="center" style="padding:0 16px 14px;font-weight:800;font-size:23px">{sub}</div></div>',
                 T(t_comment, '💬 اكتب جوابك في التعليقات', 'fade', 'center', 'font-weight:900;font-size:24px'),
                 '<div style="display:flex;gap:10px;justify-content:center">'
                 f'<span class="pill w" data-t="{t_like}" style="font-size:21px">👍 إعجاب</span>'
                 f'<span class="pill w" data-t="{t_follow}" style="font-size:21px">🔔 متابعة</span>'
                 f'<span class="pill" data-t="{t_share}" style="font-size:21px">↗ مشاركة</span></div>',
                 T(t_bye, '<span class="pill" style="background:var(--ink)">نلتقي غداً في سؤالٍ جديد</span>', 'fade', 'center'),
                 T(t_bye, 'إعداد: أ. عيسى الحارثي', 'fade', 'center', 'font-weight:800;font-size:20px'), gap=20)


CTA_NARR = 'واكتب جوابك في التعليقات. وإذا استفدت من الحلقة، اضغط زر الإعجاب، وتابع القناة، وشارك المقطع مع زملائك. ونلتقي غداً إن شاء الله في سؤال جديد.'


def CHALLENGE_AT(q, sub):
    """سؤال التحدّي بأزمنة مربوطة بكلمات التعليق القياسي (CTA_NARR)."""
    return CHALLENGE(q, sub, '@واكتب جوابك', '@اضغط زر', '@وتابع القناة', '@وشارك المقطع', '@ونلتقي')


def GRID(cols, rows, shaded, t):
    """شبكة مربّعات؛ يُظلَّل أول shaded مربّعاً (بترتيب الصفوف) في الثانية t."""
    cells = ''.join(f'<div class="gc" data-t="{t}" data-fx="dec"></div>' if k < shaded else '<div class="gc"></div>'
                    for k in range(cols * rows))
    return f'<div class="grid" style="grid-template-columns:repeat({cols},44px);width:{cols * 44 + 6}px">{cells}</div>'


def PYR(rows):
    """هرم أعداد. rows: [[(القيمة، الزمن أو None)…]…] من الأعلى؛ الترتيب من اليمين كما في الامتحان."""
    out = []
    for r in rows:
        bs = ''.join(f'<div class="b">{v if tt is None else f"<span data-t=\"{tt}\" data-fx=\"pop\">{v}</span>"}</div>' for v, tt in r)
        out.append(f'<div class="r">{bs}</div>')
    return f'<div class="pyr">{"".join(out)}</div>'


def BARS(shapes):
    """أشكال من ٦ أجزاء (عمودان × ٣ صفوف). shapes: عدد الأجزاء المظلّلة في كل شكل، من اليمين."""
    out = []
    for n in shapes:
        out.append('<div class="bar">' + ''.join(f'<i class="{"on" if k < n else ""}"></i>' for k in range(6)) + '</div>')
    return f'<div class="bars">{"".join(out)}</div>'


# ── نبرة التعليق (قرار ٥ ديسمبر): صوت «أحمد» من مكتبة ElevenLabs بأداء عاطفي يتفاعل مع صيغة الكلام.
# وسوم eleven_v4 تُضاف عند التوليد فقط (لا تُكتب في NARRATION، و build.py يتجاهلها في المراسي).
_TONE = [
    (r'^السلام عليكم', '[warmly] [happy] '),
    (r'السؤال (الأول|الثاني):', '[curious] '),
    (r'القاعدة:', '[warmly] '),
    (r'^خطأ شائع:', '[cautiously] '),
    (r'(?<=[.،] )لكن ', '[warmly] '),
    (r'(?<=[.،] )(إذن|فالجواب)', '[happy] '),
    (r'^والحين دورك:', '[excited] '),
    (r'واكتب جوابك', '[warmly] '),
    (r'ونلتقي غداً', '[happy] '),
]


def tone(text, k):
    """التعليق مع وسوم الأداء. مشهد الخطوات (بلا وسم في أوله) يبدأ بنبرة دافئة."""
    for pat, tag in _TONE:
        text = re.sub(pat, lambda m: tag + m.group(0), text, count=1)
    return text if text.startswith('[') else '[warmly] ' + text


# ── لبنات المراجعات (١١ ديسمبر): أسئلةٌ مكتوبة بأعدادٍ جديدة (لا صور من امتحان)، وأشرطة كسور، ومستطيلٌ بشبكة.
def REVOPEN(pill, title, items, t0=0.8, dt=0.35):
    """افتتاح المراجعة: الشارة والعنوان، ثم قائمة المهارات بعلامات ✓."""
    rows = ''.join(f'<div class="row" data-t="{t0 + i * dt:.2f}" data-fx="up" style="font-size:24px;margin:10px 14px;min-height:50px">'
                   f'<span>{x}</span><span class="mark" style="margin-inline-start:auto">{i + 1}</span></div>' for i, x in enumerate(items))
    return STACK(T(0, f'<span class="pill">{pill}</span>', cls='center'),
                 T(0.2, title, cls='title', style='font-size:50px;line-height:1.15'),
                 f'<div class="card" data-t="0.5" data-fx="up"><div class="hd" style="font-size:30px">مهارات المراجعة</div>{rows}<div style="height:6px"></div></div>',
                 T(0.6, 'إعداد: أ. عيسى الحارثي', 'fade', 'center', 'font-weight:800;font-size:19px;color:var(--mut)'), gap=18)


def SEC(n, title, t=0):
    """شارة المهارة في أعلى المشهد."""
    return T(t, f'<span class="pill w" style="font-size:19px;padding:2px 16px">المهارة {n} من ٤</span> '
                f'<span class="pill" style="font-size:19px;padding:2px 16px">{title}</span>', cls='center')


def LINE(t, html, size=24, fx='up', color=''):
    """سطر شرحٍ في بطاقة صغيرة."""
    c = f'color:{color};' if color else ''
    return (f'<div class="steprow" data-t="{t}" data-fx="{fx}" style="font-size:{size}px;justify-content:center;{c}">'
            f'<span style="text-align:center;line-height:1.45">{html}</span></div>')


def QTEXT(kind, html, t=0, size=26):
    """سؤالٌ بأسلوب الاختبار مكتوبٌ (لا صورة)."""
    return (f'<div class="card" data-t="{t}" data-fx="up"><div class="qhd"><b style="font-size:28px">سؤال بأسلوب الاختبار</b><span class="mark">{kind}</span></div>'
            f'<div class="center" style="padding:12px 14px;font-weight:900;font-size:{size}px;line-height:1.55">{html}</div></div>')


def OPTS(opts, t, ok=None, t_ok=None, size=26):
    """خيارات (أ ب ج د) في شبكة ٢×٢؛ الصحيح يتلوّن أخضر في الثانية t_ok."""
    L = 'أبجد'
    cells = ''.join(f'<div class="opt"{f" data-t={chr(34)}{t_ok}{chr(34)} data-fx={chr(34)}dec{chr(34)}" if i == ok else ""} style="font-size:{size}px">'
                    f'<span class="mark">{L[i]}</span><span style="flex:1;text-align:center">{x}</span></div>' for i, x in enumerate(opts))
    return f'<div class="opts" data-t="{t}" data-fx="up">{cells}</div>'


def FB(den, sh, color='#EC5B4F', t=None, w=300, h=46, lab=True, t_sh=None):
    """شريط كسرٍ مقسومٌ إلى den جزءاً، يُظلَّل منه sh جزءاً من اليمين (فوراً، أو في الثانية t_sh)، والكسر بجانبه."""
    cw = w / den
    cells = ''.join(f'<i style="width:{cw:.1f}px;height:{h}px"' + (f' class="on"' if k < sh and t_sh is None else
                    (f' data-t="{t_sh}" data-fx="dec"' if k < sh else '')) + '></i>' for k in range(den))
    bar = f'<span class="fb" style="--c:{color}">{cells}</span>'
    lbl = f'<span style="color:{color};font-weight:900;font-size:30px">{FR(_ar(sh), _ar(den))}</span>' if lab else ''
    inner = f'<div style="display:flex;align-items:center;justify-content:center;gap:14px;direction:rtl">{lbl}{bar}</div>'
    return inner if t is None else f'<div data-t="{t}" data-fx="up">{inner}</div>'


def _ar(n):
    return str(n).translate(str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩'))


def RECTG(cols, rows, l, w, t=0, cell=30, add=0, t_add=None, color='#F7B8AE', add_color='#FFD84D'):
    """مستطيلٌ بشبكة مربّعات الوحدة: الطول l أسفله والعرض w بجانبه؛ add صفوفٌ إضافية تظهر في الثانية t_add (تغيّر العرض)."""
    cells = ''.join(f'<i style="width:{cell}px;height:{cell}px;background:{color}"></i>' for _ in range(cols * rows))
    extra = ''.join(f'<i data-t="{t_add}" data-fx="fade" style="width:{cell}px;height:{cell}px;background:{add_color}"></i>' for _ in range(cols * add))
    g = f'<div class="rg" style="grid-template-columns:repeat({cols},{cell}px)">{extra}{cells}</div>'
    return (f'<div data-t="{t}" data-fx="up" style="display:flex;flex-direction:column;align-items:center;gap:4px">'
            f'<div style="display:flex;align-items:center;gap:10px;direction:rtl"><b class="rlab">{w}</b>{g}</div>'
            f'<b class="rlab">{l}</b></div>')
