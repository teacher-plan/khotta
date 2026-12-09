# أدوات مشتركة لدرسي الوحدة التاسعة (٩-١ المتتاليات، ٩-٢ المجموعات) — الصف التاسع، الفصل الأول.
# تُحمَّل من ملف الشرائح: exec(open(os.path.join(HERE, '..', 'g9u9_common.py'), encoding='utf-8').read())
use('frac_common')
LT, GT = '&#60;', '&#62;'                     # < و > بانعكاس المتصفّح الطبيعي كما في كتاب الصف التاسع (لا LRM)
LE, GE = '≤', '≥'
def HN(k='ن'): return f'<span class="nw">ح<sub class="sb">{a(k)}</sub></span>'          # ح_ن : الحد ذو الرتبة ن
def SET(*els): return '{' + '، '.join(a(e) for e in els) + '}'  # مجموعة بين حاصرتين
U = '<b class="ush">ش</b>'                                      # المجموعة الشاملة
CUP, CAP = '<span class="x">∪</span>', '<span class="x">∩</span>'
SUBS, NSUB = '<span class="x">⊂</span>', '<span class="x">⊄</span>'
IN, NIN = '<span class="x">∈</span>', '<span class="x">∉</span>'
def CMP(s): return f'{s}<span class="cmp">′</span>'               # المتمّمة
def NUM(s): return f'ع({s})'

def SEQD(terms, ops, w=1100):
    """مخطّط المتتالية كما في الكتاب: الحدود من اليمين، وأقواس تحتها عليها قانون الانتقال."""
    n = len(terms); step = (w - 200) / max(n - 1, 1); y = 70
    xs = [w - 70 - i * step for i in range(n)]
    o = []
    for i, t in enumerate(terms):
        o.append(f'<text x="{xs[i]:.0f}" y="{y}" text-anchor="middle" class="sq-t">{t}</text>')
    for i, op in enumerate(ops):
        x1, x2 = xs[i] - 12, xs[i + 1] + 12; mx = (x1 + x2) / 2
        o.append(f'<path d="M{x1:.0f},{y+22} Q{mx:.0f},{y+92} {x2:.0f},{y+22}" fill="none" stroke="#1E3A8A" stroke-width="4" marker-end="url(#sqa)"/>')
        o.append(f'<text x="{mx:.0f}" y="{y+120}" text-anchor="middle" class="sq-o">{op}</text>')
    o.append(f'<text x="40" y="{y}" text-anchor="middle" class="sq-t">…</text>')
    return (f'<svg class="seqd" viewBox="0 0 {w} 205" role="img" aria-label="مخطّط المتتالية">'
            '<defs><marker id="sqa" viewBox="0 0 10 10" markerWidth="5" markerHeight="5" refX="7" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#1E3A8A"/></marker></defs>'
            + ''.join(o) + '</svg>')

def TBL(r1, r2, h1='ن', h2='الحد', ans=False):
    """جدول الرتبة والقيمة (رأس الجدول يمين). ans=True: صفّ القيم يُكشف خانةً خانة."""
    c1 = ''.join(f'<td>{a(x)}</td>' for x in r1)
    c2 = ''.join((f'<td class="st">{a(x)}</td>' if ans else f'<td>{a(x)}</td>') for x in r2)
    return f'<table class="ntb"><tr><th>{h1}</th>{c1}</tr><tr><th>{h2}</th>{c2}</tr></table>'

def DOTS(kind, ns, color='#DC2626'):
    """أنماط النقاط: kind='sq' مربّعات، 'tri' مثلّثات."""
    out = []; x0 = 0
    for n in ns:
        pts = []
        if kind == 'sq':
            for r in range(n):
                for c in range(n): pts.append((c, r, (r == n - 1 or c == n - 1)))
            wd = n
        else:
            for r in range(n):
                for c in range(r + 1): pts.append((c - r / 2, r, r == n - 1))
            wd = n
        g = 34; cx = x0
        for (c, r, edge) in pts:
            px = cx + (c + (n / 2 if kind == 'tri' else 0)) * g + 20; py = 40 + r * g + (5 - n) * g
            out.append(f'<circle cx="{px:.0f}" cy="{py:.0f}" r="11" fill="{color if edge else "#1E293B"}"/>')
        val = n * n if kind == 'sq' else n * (n + 1) // 2
        out.append(f'<text x="{cx + wd * g / 2 + 4:.0f}" y="{40 + 5 * g + 20}" text-anchor="middle" class="sq-o">{a(val)}</text>')
        x0 += wd * g + 50
    W = x0
    # الأصغر يميناً كما في الكتاب: نعكس الإحداثيات الأفقية
    return f'<svg class="dots" viewBox="0 0 {W} {40 + 5 * 34 + 40}" role="img" aria-label="نمط نقاط">' + _mirror(out, W) + '</svg>'

def _mirror(items, W):
    import re as _r
    res = []
    for s in items:
        s = _r.sub(r'(c?x)="([\d.]+)"', lambda m: f'{m[1]}="{W - float(m[2]):.0f}"', s)
        res.append(s)
    return ''.join(res)

def VENN(L='ب', R='ج', onlyL=(), both=(), onlyR=(), out=(), shade=(), w=640, h=400, uni=True, color='#38BDF8'):
    """مخطّط ڤن لمجموعتين داخل المستطيل ش. shade: من 'L' (الأيمن فقط… انظر الأسماء) 'l' و'lr' و'r' و'o'.
    الدائرة L يساراً وR يميناً كما في الكتاب (ب يسار، ج يمين)."""
    cl, cr, cy, rr = w * 0.39, w * 0.61, h * 0.52, h * 0.34
    uid = 'v' + str(abs(hash((L, R, onlyL, both, onlyR, out, shade))) % 99999)
    defs = (f'<defs><clipPath id="{uid}cl"><circle cx="{cl}" cy="{cy}" r="{rr}"/></clipPath>'
            f'<mask id="{uid}nr"><rect width="{w}" height="{h}" fill="#fff"/><circle cx="{cr}" cy="{cy}" r="{rr}" fill="#000"/></mask>'
            f'<mask id="{uid}nl"><rect width="{w}" height="{h}" fill="#fff"/><circle cx="{cl}" cy="{cy}" r="{rr}" fill="#000"/></mask>'
            f'<mask id="{uid}no"><rect width="{w}" height="{h}" fill="#fff"/><circle cx="{cl}" cy="{cy}" r="{rr}" fill="#000"/><circle cx="{cr}" cy="{cy}" r="{rr}" fill="#000"/></mask></defs>')
    sh = []
    if 'o' in shade: sh.append(f'<rect x="8" y="8" width="{w-16}" height="{h-16}" fill="{color}" mask="url(#{uid}no)"/>')
    if 'l' in shade: sh.append(f'<circle cx="{cl}" cy="{cy}" r="{rr}" fill="{color}" mask="url(#{uid}nr)"/>')
    if 'r' in shade: sh.append(f'<circle cx="{cr}" cy="{cy}" r="{rr}" fill="{color}" mask="url(#{uid}nl)"/>')
    if 'lr' in shade: sh.append(f'<circle cx="{cr}" cy="{cy}" r="{rr}" fill="{color}" clip-path="url(#{uid}cl)"/>')
    def place(items, x, y0, dy=46):
        items = list(items); k = len(items); o = []
        for i, t in enumerate(items):
            o.append(f'<text x="{x:.0f}" y="{y0 + (i - (k - 1) / 2) * dy:.0f}" text-anchor="middle" class="vn-e">{a(t)}</text>')
        return ''.join(o)
    def cols(items, xs, y0):
        items = list(items); o = []
        for j, x in enumerate(xs):
            o.append(place(items[j::len(xs)], x, y0))
        return ''.join(o)
    body = ''.join(sh) + (f'<rect x="8" y="8" width="{w-16}" height="{h-16}" rx="6" fill="none" stroke="#0F172A" stroke-width="4"/>' if uni else '')
    body += f'<circle cx="{cl}" cy="{cy}" r="{rr}" fill="none" stroke="#0F172A" stroke-width="4"/><circle cx="{cr}" cy="{cy}" r="{rr}" fill="none" stroke="#0F172A" stroke-width="4"/>'
    body += f'<text x="{cl - rr*0.75:.0f}" y="{cy - rr*0.86:.0f}" text-anchor="middle" class="vn-n">{L}</text><text x="{cr + rr*0.75:.0f}" y="{cy - rr*0.86:.0f}" text-anchor="middle" class="vn-n">{R}</text>'
    if uni: body += f'<text x="{w - 34}" y="50" text-anchor="middle" class="vn-n">ش</text>'
    lx = cl - rr * 0.45; rx = cr + rr * 0.45; mx = (cl + cr) / 2
    body += cols(onlyL, [lx - 30, lx + 26] if len(onlyL) > 3 else [lx], cy)
    body += place(both, mx, cy)
    body += cols(onlyR, [rx - 26, rx + 30] if len(onlyR) > 3 else [rx], cy)
    o_ = list(out)
    body += place(o_[0::2], 40, cy) + place(o_[1::2], w - 40, cy + 20)
    return f'<svg class="venn" viewBox="0 0 {w} {h}" role="img" aria-label="مخطّط ڤن">{defs}{body}</svg>'

U9_CSS = FRAC_CSS + '''.nw{white-space:nowrap}

.seqd{width:min(1300px,86vw);height:auto;max-height:26vh;font-family:var(--fh)}
.seqd .sq-t{font-size:56px;font-weight:800;fill:#0F172A}.seqd .sq-o{font-size:44px;font-weight:800;fill:#DC2626}
.dots{width:auto;height:min(34vh,330px);font-family:var(--fh)}.dots .sq-o{font-size:40px;font-weight:800;fill:#0F172A}
.venn{width:auto;height:min(40vh,400px);font-family:var(--fh);background:#fff;border-radius:12px}
.venn .vn-e{font-size:38px;font-weight:800;fill:#0F172A}.venn .vn-n{font-size:44px;font-weight:800;fill:#B91C1C}
.fig.xs{max-height:24vh;width:auto;max-width:40vw}
.venn.sm{height:min(30vh,300px)}
.ntb{border-collapse:collapse;font-family:var(--fh);font-weight:800;background:#fff;font-size:clamp(28px,5vh,60px)}
.ntb th,.ntb td{border:3px solid #0B7A83;padding:.2em .55em;text-align:center}
.ntb th{background:#9ED8D0;color:#0F172A}
sub.sb{font-size:.62em;vertical-align:-.3em}
.ush{font-family:var(--fh);color:#B91C1C}.cmp{font-weight:900}
.seqs{display:flex;flex-direction:column;align-items:center;gap:1vh}
.big{font-family:var(--fh);font-weight:800;font-size:clamp(40px,8vh,92px);color:var(--ink)}
.lead2{font-weight:700;font-size:clamp(26px,4.8vh,54px);line-height:1.5;text-align:center;max-width:88vw}
'''

# بطاقات الملحق: .xa عمود مرن فيُلفّ كل جواب في عنصر واحد كي لا تتفرّق أجزاؤه على أسطر
_ex_raw = ex
def ex(num, title, rule, parts, *a, **k):
    return _ex_raw(num, title, rule, [(q, f'<span>{r}</span>') for q, r in parts], *a, **k)
