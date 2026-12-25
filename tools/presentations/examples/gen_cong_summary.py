# ملخّص الدرس ٩-١ «التعرّف على الأشكال المتطابقة» (الصف السابع، الفصل الثاني) بنسخة المخزن.
import os, math
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'summary2.py'), encoding='utf-8').read())
CSS += '''.fg.v{flex-direction:column;align-items:center;gap:3mm}.side{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:5mm;align-items:center}.warn>.tag{align-self:flex-start}.tb.u9 td,.tb.u9 th{padding-block:1.6mm!important}.tb.u9 td:first-child{font-size:12pt;width:58mm;text-align:right}.ov{text-decoration:overline;text-underline-offset:2px;white-space:nowrap}
.fg{display:flex;justify-content:center;align-items:flex-end;gap:12mm}.fg figure{margin:0;text-align:center;font-size:10.5pt;font-weight:600}.fg svg{display:block;margin:0 auto}
.fg text{font-family:'KDigits','Readex Pro',sans-serif;font-weight:700}.cr{white-space:normal!important}'''
R, O, B = '#A83030', '#487848', '#301800'
def ov(t): return f'<span class="ov">{t}</span>'
def rot(p, d, c=(0, 0), flip=False):
    x, y = p; x = -x if flip else x; r = math.radians(d); return (x*math.cos(r)-y*math.sin(r)+c[0], x*math.sin(r)+y*math.cos(r)+c[1])
def svg(P, names, mm=52, sides={}, angs={}, right=None, ticks={}, fill='#FBF4EA'):
    """P بوحدة الرسم (١ = ١ سم حقيقي)، تُكبَّر إلى ٢٦ نقطة."""
    k = 26; P = [(x*k, y*k) for x, y in P]; cx = sum(x for x, _ in P)/len(P); cy = sum(y for _, y in P)/len(P); pad = 34
    x0 = min(x for x, _ in P)-pad; y0 = min(y for _, y in P)-pad; w = max(x for x, _ in P)+pad-x0; h = max(y for _, y in P)+pad-y0
    o = [f'<polygon points="{" ".join(f"{x:.1f},{y:.1f}" for x, y in P)}" fill="{fill}" stroke="{B}" stroke-width="2.4" stroke-linejoin="round"/>']
    n = len(P)
    un = lambda a, b: ((b[0]-a[0])/math.dist(a, b), (b[1]-a[1])/math.dist(a, b))
    for i in range(n):
        a_, b_ = P[i], P[(i+1) % n]; mx, my = (a_[0]+b_[0])/2, (a_[1]+b_[1])/2; u = un(a_, b_); nx, ny = -u[1], u[0]
        if (mx-cx)*nx+(my-cy)*ny < 0: nx, ny = -nx, -ny
        if i in sides:
            t, c = sides[i]; o.append(f'<line x1="{a_[0]:.1f}" y1="{a_[1]:.1f}" x2="{b_[0]:.1f}" y2="{b_[1]:.1f}" stroke="{c}" stroke-width="4" stroke-linecap="round"/>')
            if t: o.append(f'<text x="{mx+nx*25:.1f}" y="{my+ny*20+5:.1f}" text-anchor="middle" font-size="15" fill="{c}">{t}</text>')
        for j in range(ticks.get(i, 0)):
            s = (j-(ticks[i]-1)/2)*6; q = (mx+u[0]*s, my+u[1]*s); o.append(f'<line x1="{q[0]-nx*7:.1f}" y1="{q[1]-ny*7:.1f}" x2="{q[0]+nx*7:.1f}" y2="{q[1]+ny*7:.1f}" stroke="{B}" stroke-width="2"/>')
    for i in range(n):
        v = P[i]; u1, u2 = un(v, P[i-1]), un(v, P[(i+1) % n]); d = (v[0]-cx, v[1]-cy); l = math.hypot(*d)
        if names: o.append(f'<text x="{v[0]+d[0]/l*18:.1f}" y="{v[1]+d[1]/l*18+6:.1f}" text-anchor="middle" font-size="18" fill="{B}">{names[i]}</text>')
        if i == right:
            q = 13; o.append(f'<path d="M{v[0]+u1[0]*q:.1f} {v[1]+u1[1]*q:.1f}L{v[0]+(u1[0]+u2[0])*q:.1f} {v[1]+(u1[1]+u2[1])*q:.1f}L{v[0]+u2[0]*q:.1f} {v[1]+u2[1]*q:.1f}" fill="none" stroke="{B}" stroke-width="2"/>')
        if i in angs:
            t, c = angs[i]; q = 22; sw = 1 if u1[0]*u2[1]-u1[1]*u2[0] > 0 else 0; bi = (u1[0]+u2[0], u1[1]+u2[1]); bl = math.hypot(*bi)
            o.append(f'<path d="M{v[0]+u1[0]*q:.1f} {v[1]+u1[1]*q:.1f}A{q} {q} 0 0 {sw} {v[0]+u2[0]*q:.1f} {v[1]+u2[1]*q:.1f}" fill="none" stroke="{c}" stroke-width="2.4"/>')
            if t: o.append(f'<text x="{v[0]+bi[0]/bl*41:.1f}" y="{v[1]+bi[1]/bl*41+5:.1f}" text-anchor="middle" font-size="14" fill="{c}">{t}</text>')
    return f'<svg style="width:{mm}mm;height:{mm*h/w:.1f}mm" viewBox="{x0:.1f} {y0:.1f} {w:.1f} {h:.1f}">{"".join(o)}</svg>'
def fg(*x): return '<div class="fg">' + ''.join(f'<figure>{s}{c}</figure>' for s, c in x) + '</div>'

def fgv(*x): return fg(*x).replace('"fg"', '"fg v"')

# مثلث المثال: د ر = ٨، د ط = ٦، والزاوية بينهما ٦٠° ← ر ط = √٥٢ ≈ ٧٫٢، والزاويتان ٤٦° و ٧٤°
D, Rr, T = (0, 0), (8, 0), (6*math.cos(math.radians(60)), -6*math.sin(math.radians(60)))
rt = math.dist(Rr, T); ang = lambda v, a1, b1: math.degrees(math.acos(((a1[0]-v[0])*(b1[0]-v[0])+(a1[1]-v[1])*(b1[1]-v[1]))/(math.dist(v, a1)*math.dist(v, b1))))
assert round(rt, 1) == 7.2 and round(ang(Rr, D, T)) == 46 and round(ang(T, D, Rr)) == 74
T1 = [(x*.72, y*.72) for x, y in (D, Rr, T)]; T2 = [rot(p_, 200, flip=True) for p_ in T1]
r1 = [(0, 0), (0, 3), (5, 3)]; c1 = [(0, 0), (0, 2.6), (3.4, 2.6)]; c2 = [rot(p_, 90) for p_ in c1]

HD = header('٩-١', 'التعرّف على الأشكال المتطابقة', 'الوحدة التاسعة: التماثل', 'أحدّد وتر المثلث القائم، وأتعرّف الأشكال المتطابقة، وأستعمل الأضلاع والزوايا المتناظرة لإيجاد الأطوال والقياسات')
p1 = ''.join([
 sec(1, 'المفردات', table(['المفردة', 'معناها'], [
  ['وتر المثلث القائم<br>(hypotenuse)', 'أطول ضلع في المثلث القائم الزاوية، وهو الضلع المقابل للزاوية القائمة'],
  ['الأشكال المتطابقة<br>(congruent shapes)', 'أشكال متساوية في الشكل والمساحة، إذا وُضع أحدها فوق الآخر غطّاه تماماً'],
  ['الأضلاع والزوايا المتناظرة', 'الأضلاع والزوايا التي يقع بعضها فوق بعض عند انطباق الشكلين']], 'u9')),
 sec(2, 'وتر المثلث القائم',
  rule('لتحديد الوتر: ابحث عن الزاوية القائمة، ثم اختر الضلع الذي لا يمرّ برأسها.'),
  '<div class="side">' + example('المثلث ر س ت قائم الزاوية في س. ما وتره؟', [
   ('الزاوية القائمة عند س', 'نحدّد رأسها'),
   (f'{ov("ر س")} و {ov("س ت")} يمرّان بالرأس س', 'فليسا الوتر'),
   (f'{ov("ر ت")} لا يمرّ بالرأس س', 'فهو الوتر')], ov('ر ت')) + fg((svg(r1, ['ر', 'س', 'ت'], 46, sides={2: ('الوتر', R)}, right=1), '')) + '</div>'),
 sec(3, 'الأشكال المتطابقة',
  fg((svg(c1, ['أ', 'ب', 'ج'], 40, right=1, ticks={0: 1, 1: 2, 2: 3}), ''), (svg(c2, ['ك', 'ل', 'م'], 32, right=1, ticks={0: 1, 1: 2, 2: 3}), '')),
  rule('في الأشكال المتطابقة: الأضلاع المتناظرة متساوية، والزوايا المتناظرة متساوية.<br>الشرطات المتشابهة على الرسم تدلّ على أضلاع متساوية.')),
])
p2 = ''.join([
 sec(4, 'مثال محلول: إيجاد أطوال وقياسات',
  '<div class="side">' + example(f'نقش حِرفيّ في نزوى بلاطتين مثلثتين، والمثلثان د ر ط ، س ص ع متطابقان. أوجد طولَي {ov("س ص")} و {ov("ر ط")}، وقياسَي الزاويتين ص و ط.', [
   ('د ↔ س ، ر ↔ ص ، ط ↔ ع', 'ترتيب الحروف يحدّد التناظر'),
   (M(ov('س ص'), EQ, ov('د ر'), EQ, '٨ سم'), 'ضلعان متناظران'),
   (M(ov('ر ط'), EQ, ov('ص ع'), EQ, '٧٫٢ سم'), 'ضلعان متناظران'),
   ('الزاوية ص = الزاوية ر = ٤٦°', 'زاويتان متناظرتان'),
   ('الزاوية ط = الزاوية ع = ٧٤°', 'زاويتان متناظرتان')],
   f'{ov("س ص")} = ٨ سم، {ov("ر ط")} = ٧٫٢ سم، ص = ٤٦°، ط = ٧٤°') + fgv((svg(T1, ['د', 'ر', 'ط'], 46, sides={0: ('٨ سم', R)}, angs={1: ('٤٦°', O)}), ''), (svg(T2, ['س', 'ص', 'ع'], 46, sides={1: ('٧٫٢ سم', R)}, angs={2: ('٧٤°', O)}), '')) + '</div>'),
 sec(5, 'أخطاء شائعة', warn([
  ('الشكل المقلوب لا يطابق الأصل', 'الشكل المقلوب يطابق الأصل', 'الدوران والانعكاس لا يغيّران الشكل ولا المساحة'),
  ('كل شكلين متشابهين متطابقان', 'يجب أن تتساوى المساحة أيضاً', 'مربّع ضلعه ٢ سم لا يطابق مربّعاً ضلعه ٥ سم'),
  (f'{ov("د ر")} يناظر {ov("ص ع")}', f'{ov("د ر")} يناظر {ov("س ص")}', 'في المثال السابق: الحرف الأول يناظر الأول، والثاني يناظر الثاني')])),
 practice(['المثلث ي ل ك قائم الزاوية في ل. ما وتره؟',
  f'المثلثان أ ب ج ، ف غ هـ متطابقان، وطول {ov("أ ب")} يساوي ٩ سم. أيّ ضلع في المثلث الثاني طوله ٩ سم؟',
  'في المثلثين السابقين، قياس الزاوية ب يساوي ٥٠°. ما قياس الزاوية غ؟',
  'دائرة نصف قطرها ٣ سم، ودائرة قطرها ٦ سم. هل هما متطابقتان؟'],
  [ov('ي ك'), ov('ف غ'), '٥٠°', 'نعم، لأن نصف قطر كلٍّ منهما ٣ سم']),
])
FOOT = FOOT.replace('<span class="url">khotati.com</span>', '<a class="url" style="color:inherit;text-decoration:none" href="https://khotati.com/landing.html?ref=f1">khotati.com</a>')
build(os.path.join(HERE, 'رياضيات_٧_ف٢_٩-١_ملخص.html'), 'ملخص الأشكال المتطابقة', [(HD, p1), (HD, p2)])
