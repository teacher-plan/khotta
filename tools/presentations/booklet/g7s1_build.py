# «مذكّرة الرياضيات» للصف السابع، الفصل الدراسي الأول: يجمع الكتيّب من دروس g7s1/<key>.py
# بالترتيب المعتمد: الغلاف ← المحتويات (بأرقام الصفحات الفعلية) ← لكل وحدة فاصلها ثم دروسها ← الإجابات النموذجية.
# ترقيم الدروس والصفحات من كتاب الطالب نفسه (g7s1/meta.json)، لا من ترقيم جدول المنهج.
#   python3 g7s1_build.py [--grade 9] [--sem 2] [--units 1,6] [--out ملف.html]
#   node ../sheet.mjs <ملف.html> <مجلد>   ← PDF
import os, sys, json, re
_a = sys.argv[1:]
SEMN = _a[_a.index('--sem') + 1] if '--sem' in _a else '1'   # --sem 2 ← الفصل الثاني (الدروس في g7s2/)
SEM = {'1': 'الأول', '2': 'الثاني'}[SEMN]
GRN = _a[_a.index('--grade') + 1] if '--grade' in _a else '7'   # --grade 9 ← الدروس في g9s2/
GRADE = {'5': 'الخامس', '6': 'السادس', '7': 'السابع', '8': 'الثامن', '9': 'التاسع', '10': 'العاشر'}[GRN]
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'booklet.py'), encoding='utf-8').read())
G = os.path.join(HERE, f'g{GRN}s{SEMN}')
META_ALL = json.load(open(os.path.join(G, 'meta.json'), encoding='utf-8'))
UNITS, LESSONS = META_ALL['units'], META_ALL['lessons']
args = sys.argv[1:]
only = set(args[args.index('--units') + 1].split(',')) if '--units' in args else None
OUT = args[args.index('--out') + 1] if '--out' in args else os.path.join(HERE, f'مذكرة_الرياضيات_الصف_{GRADE}_ف{SEMN}.html')

# ── الغلاف (هوية «٤٠ من ٤٠») ──
NB = '<svg class="doodle" style="{}" viewBox="0 0 150 110"><g stroke="#1E1B18" stroke-width="4" stroke-linejoin="round"><path d="M10 30 L70 18 L75 92 L15 100 Z" fill="#fff"/><path d="M70 18 L135 30 L130 104 L75 92 Z" fill="#fff"/></g><g stroke="#EC5B4F" stroke-width="4" stroke-linecap="round"><path d="M24 40 L60 33M25 52 L61 45M26 64 L62 57M27 76 L63 69M86 34 L120 41M86 46 L120 53M87 58 L120 65M87 70 L119 77"/></g></svg>'
PEN = '<svg class="doodle" style="{}" viewBox="0 0 150 80"><g stroke="#1E1B18" stroke-width="4" stroke-linejoin="round"><path d="M8 20 L110 46 L104 66 L2 40 Z" fill="#EC5B4F"/><path d="M110 46 L140 62 L104 66 Z" fill="#F5DDB9"/><path d="M132 58 L140 62 L130 63Z" fill="#1E1B18"/></g></svg>'
DECO = (NB.format('left:-6mm;top:10mm;width:46mm;transform:rotate(-8deg)') + PEN.format('right:-4mm;top:12mm;width:44mm')
        + PEN.format('left:-4mm;bottom:58mm;width:38mm;transform:rotate(-14deg)') + NB.format('right:-6mm;bottom:52mm;width:42mm;transform:rotate(6deg)')
        + '<i class="blob" style="width:20mm;height:20mm;left:-6mm;top:120mm"></i><i class="blob" style="width:12mm;height:12mm;right:10mm;top:150mm"></i>'
        + '<i class="ring" style="width:8mm;height:8mm;left:14mm;top:170mm"></i><i class="ring" style="width:6mm;height:6mm;right:22mm;top:72mm"></i>')
COVER = ('cover', f'''<div class="cv">{DECO}
<div class="logo">أ. عيسى الحارثي</div>
<h1>مذكّرة<br><span>الرياضيات</span></h1>
<div class="pill">الصف {GRADE} · الفصل الدراسي {SEM}</div>
<div class="pill w">العام الدراسي {a("2026")} / {a("2027")} · وفق المنهج المعتمد في سلطنة عُمان</div>
<div class="card"><div class="hd">بيانات الطالب</div><div class="fields"><div>اسم الطالب: <span></span></div><div>الصف والشعبة: <span></span></div><div>المدرسة: <span></span></div></div></div>
<div class="by"><div>إعداد<b>أ. عيسى الحارثي</b></div></div>
</div>''')

TOC_CSS = '''<style>.toc2{columns:2;column-gap:8mm;font-size:9.3pt}.toc2 .tu{break-after:avoid;margin:1.6mm 0 .8mm;padding:.8mm 2.5mm;background:var(--tint);border-radius:1.5mm;font-weight:800;color:var(--nav)}
.toc2 .tl{display:flex;gap:2mm;padding:.45mm 2.5mm;border-bottom:.3mm dotted var(--line);break-inside:avoid}.toc2 .tl b{min-width:10mm;color:var(--nav);font-family:'KDigits','Readex Pro',sans-serif}
.toc2 .tl span{flex:1}.toc2 .tl em{font-style:normal;font-weight:800;font-family:'KDigits','Readex Pro',sans-serif}.toc2 .tl.soon{color:#7D889A}
.toch{display:flex;justify-content:space-between;align-items:baseline}.toch h1{margin:0;font-size:22pt;color:var(--nav)}.toch small{color:var(--ink2);font-weight:600}</style>'''

def run_lesson(L):
    """ينفّذ ملف الدرس بأدوات الكتيّب، ويعيد (صفحات، إجابات)."""
    exercises.n = 1
    ns = dict(globals()); ns['META'] = L
    u = UNITS[L['unit']]
    ns['HEAD'] = lambda: lesson_head(L['code'], L['title'], f"{u['name']}: {u['title']}", (f"{L['sb'][0]}" if L['sb'][0] == L['sb'][1] else f"{L['sb'][0]}–{L['sb'][1]}"))
    ns['HW'] = lambda ex='': hw(L['sb'], L['ab'], ex)
    ns['VQR'] = lambda: qr(f"https://youtu.be/{L['video']}", 'شاهد شرح الدرس بالفيديو') if L.get('video') else ''
    exec(open(os.path.join(G, L['key'] + '.py'), encoding='utf-8').read(), ns)
    return [_iso(x) for x in ns['PAGES']], [(n, _iso(h)) for n, h in ns.get('ANS', [])]

import re as _re2
_SP = _re2.compile(r'(?<![٠-٩٫])[٠-٩][٠-٩٫]*(?: [٠-٩]{3})+(?:٫[٠-٩]+)?(?![٠-٩])')
def _iso(h):
    """الأعداد المكتوبة يدوياً بمسافات الآلاف (٢٠ ٠٠٠) تُعزل من اليسار لليمين في النص خارج الوسوم."""
    out = []
    for part in _re2.split(r'(<[^>]+>)', h):
        if part.startswith('<'): out.append(part)
        else: out.append(_SP.sub(lambda m: f'<span dir="ltr" style="unicode-bidi:isolate">{m.group(0)}</span>', part))
    return ''.join(out)

def divider(u, ls):
    return ('unit', f'<div class="unit-div"><div class="no">{a(u)}</div><small style="font-size:13pt;font-weight:600;color:var(--ink2)">{UNITS[u]["name"]}</small><h1>{UNITS[u]["title"]}</h1><ol>'
            + ''.join(f'<li><b>{l["code"]}</b>{l["title"]}</li>' for l in ls) + '</ol></div>')

# ── تجميع الصفحات ──
built = [l for l in LESSONS if os.path.exists(os.path.join(G, l['key'] + '.py')) and (only is None or l['unit'] in only)]
pages, start, answers = [COVER, ('toc', '')], {}, []
for u in UNITS:
    ls = [l for l in built if l['unit'] == u]
    if not ls: continue
    pages.append(divider(u, [l for l in LESSONS if l['unit'] == u]))
    for l in ls:
        pg, ans = run_lesson(l)
        start[l['key']] = len(pages) + 1
        pages += [('lesson', x) for x in pg]
        if ans: answers.append((l, ans))

# ── الإجابات النموذجية: كتل الدروس تُوزَّع على صفحات بحسب طولها التقريبي ──
def weight(t): return 1 + len(re.sub(r'<[^>]+>', '', t)) // 70
BUDGET = 40
cur, w, ans_pages = '', 0, []
for l, ans in answers:
    blk = f'<div class="ak-h">الدرس {a(l["code"])}: {l["title"]}</div><div class="ak">' + ''.join(f'<div><b>{a(i)})</b> {t}</div>' for i, t in ans) + '</div>'
    bw = 3 + sum(weight(t) for _, t in ans)
    if cur and w + bw > BUDGET:
        ans_pages.append(cur); cur, w = '', 0
    cur += blk; w += bw
if cur: ans_pages.append(cur)
if ans_pages:
    start['answers'] = len(pages) + 1
    for k, x in enumerate(ans_pages):
        pages.append(('answers', ('<div class="sec"><h2><i>✓</i>الإجابات النموذجية للتمارين الإضافية</h2></div>' if k == 0 else '') + x))

# ── المحتويات بأرقام الصفحات ──
rows, cu = '', None
for l in LESSONS:
    if l['unit'] != cu:
        cu = l['unit']; rows += f'<div class="tu">{UNITS[cu]["name"]}: {UNITS[cu]["title"]}</div>'
    pg = a(start[l['key']]) if l['key'] in start else ''
    rows += f'<div class="tl{"" if pg else " soon"}"><b>{l["code"]}</b><span>{l["title"]}</span><em>{pg}</em></div>'
if 'answers' in start:
    rows += f'<div class="tu">الإجابات النموذجية</div><div class="tl"><b>✓</b><span>إجابات التمارين الإضافية</span><em>{a(start["answers"])}</em></div>'
n_built = len(start) - ('answers' in start)
note = '' if n_built == len(LESSONS) else f'<small>الدروس المكتملة: {a(n_built)} من {a(len(LESSONS))}</small>'
pages[1] = ('toc', TOC_CSS + f'<div class="toch"><h1>المحتويات</h1>{note}</div><div class="toc2">' + rows + '</div>')

book(pages).write(OUT)
print(len(pages), 'صفحة', {k: v for k, v in start.items()})
