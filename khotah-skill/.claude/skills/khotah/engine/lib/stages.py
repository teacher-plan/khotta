# تسلسل العرض وألوانه لكل مادّة (subjects/<المادّة>.md). يُستدعى في ملف الشرائح:
#   use('stages'); theme('science')
# ثم: journey() خريطة التسلسل، وsl(مرحلة، عنوان، محتوى) شريحة موسومة بمرحلتها.
# لا تستعمل <b> داخل remember(): يظهر دائرةَ رقم.
# كل مرحلة: (المفتاح، الاسم، ما يحدث فيها، الأيقونة، اللون)
THEMES = {
 'math':    {'paper':'#FBFCFE','line':'#DCE6F2','ink':'#16325C','base':'#0E7C86','bg':'grid','stages':[
    ('see','أُلاحظ','موقف أو شكل','👀','#7C3AED'),('find','أكتشف','ما الذي يتكرّر؟','🔍','#0891B2'),('rule','القاعدة','نصوغها معاً','📌','#B45309'),
    ('ex','مثال محلول','خطوة بخطوة','✍️','#2563EB'),('try','أجرّب','سؤال وتحقّق','🎯','#EA580C')]},
 'science': {'paper':'#F6FCF8','line':'#D3EBDD','ink':'#123C2E','base':'#0F766E','bg':'dots','stages':[
    ('ask','أتساءل','سؤال الدرس','❓','#7C3AED'),('guess','أتوقّع','ما رأيك؟','💭','#0369A1'),('look','أُلاحظ','صورة أو تجربة','🔬','#B45309'),
    ('why','أفسّر','المفهوم العلمي','💡','#0F766E'),('use','أطبّق','مثال جديد','🧪','#C2410C')]},
 'social':  {'paper':'#FDFAF3','line':'#EADFC4','ink':'#3D2C12','base':'#92580C','bg':'contour','stages':[
    ('case','الموقف','سؤال من الحياة','🧭','#1D4ED8'),('read','أقرأ المصدر','نصّ أو خريطة أو صورة','🗺️','#92580C'),('infer','أستنتج','ماذا يعني؟','🔎','#7C3AED'),
    ('oman','في عُمان','ربط بوطني','🇴🇲','#B91C1C'),('judge','أقيّم','رأي ودليل','⚖️','#0F766E')]},
 'islamic': {'paper':'#FCFBF6','line':'#E3E0CC','ink':'#14372B','base':'#1F6F54','bg':'plain','stages':[
    ('listen','أُنصت وأتلو','أمثلة من القرآن','🎧','#1F6F54'),('notice','أُلاحظ','ما المشترك؟','👀','#92580C'),('rule','أتعلّم الحكم','القاعدة','📖','#1D4ED8'),
    ('apply','أطبّق تلاوةً','على آيات','🗣️','#9D174D'),('check','أقوّم','نفسي وزميلي','✅','#6D28D9')]},
 'arabic':  {'paper':'#FFFCF7','line':'#EFE2CC','ink':'#33230F','base':'#9A3412','bg':'ruled','stages':[
    ('before','قبل القراءة','أتوقّع','🌤️','#0369A1'),('read','أقرأ','قراءة معبّرة','📖','#9A3412'),('words','أُثري لغتي','معاني وتراكيب','🔤','#6D28D9'),
    ('get','أفهم وأحلّل','أفكار وشخصيات','🔎','#0F766E'),('say','أُبدي رأيي','القيمة والموقف','💬','#BE185D')]},
 'english': {'paper':'#F8FAFF','line':'#DDE6FA','ink':'#17255A','base':'#3730A3','bg':'plain','stages':[
    ('warm','Warm up','Talk about it','👋','#C2410C'),('words','New words','Look and say','🔤','#7C3AED'),('read','Listen & read','Find the answers','🎧','#1D4ED8'),
    ('lang','Language focus','How it works','🧩','#0F766E'),('talk','Your turn','Speak and write','💬','#BE185D')]},
 'it':      {'paper':'#F5F9FC','line':'#D8E5F0','ink':'#10233F','base':'#1D4ED8','bg':'grid','stages':[
    ('goal','ماذا سنصنع؟','الناتج النهائي','🎯','#BE185D'),('tour','أتعرّف','الواجهة والأدوات','🖥️','#1D4ED8'),('step','خطوة بخطوة','نُنفّذ معاً','🪜','#B45309'),
    ('lab','على الحاسوب','أنفّذ بنفسي','⌨️','#0F766E'),('test','أتحقّق','هل يعمل؟','✅','#6D28D9')]},
 'life':    {'paper':'#FEF9FB','line':'#F1DCE6','ink':'#3F1D38','base':'#A21C5B','bg':'dots','stages':[
    ('sit','موقف','من يومي','🎬','#1D4ED8'),('think','أفكّر','ما الصواب؟','🤔','#B45309'),('know','أعرف','المعلومة','📌','#A21C5B'),
    ('do','أمارس','أطبّق الآن','🙌','#0F766E'),('pledge','ألتزم','عادة هذا الأسبوع','🌱','#3F7D20')]},
}
_BG = {
 'grid':    'linear-gradient(var(--grid) 1px,transparent 1px) 0 0/34px 34px,linear-gradient(90deg,var(--grid) 1px,transparent 1px) 0 0/34px 34px',
 'dots':    'radial-gradient(var(--grid) 2px,transparent 2.5px) 0 0/30px 30px',
 'contour': 'repeating-radial-gradient(circle at 110% -10%,transparent 0 58px,var(--grid) 59px 61px)',
 'ruled':   'linear-gradient(transparent 0 40px,var(--grid) 40px 42px) 0 0/100% 42px',
 'plain':   'linear-gradient(180deg,var(--grid),transparent 22%)',
}
STG = []
EN = False
def theme(name):
    global STG, EXTRA_CSS_OWN, EN
    t = THEMES[name]; STG = t['stages']; EN = name == 'english'
    EXTRA_CSS_OWN = f''':root{{--paper:{t['paper']};--grid:{t['line']};--ink:{t['ink']};--base:{t['base']}}}
body{{background:{_BG[t['bg']]};background-color:var(--paper)}}
body::before{{background:{t['base']}33}}
.jr{{display:flex;flex-wrap:wrap;gap:1.4vh 1vw;justify-content:center;max-width:94vw}}
.jr>div{{background:#fff;border:3px solid var(--c);border-radius:20px;padding:1.4vh 1.2vw;display:flex;flex-direction:column;align-items:center;gap:.3em;min-width:15vw;font-weight:800;font-size:clamp(20px,3.4vh,36px)}}
.jr i{{font-style:normal;font-size:2em}}.jr b{{font-family:var(--fh);color:var(--c);font-size:1.25em}}.jr small{{color:var(--ink2);font-size:1.15em}}
.cards .flip span,.cards .cd span{{font-size:clamp(22px,4.4vh,46px);line-height:1.5}}
.cards .flip .tap{{font-size:clamp(18px,3vh,30px)}}
.pts{{display:flex;flex-direction:column;gap:1.4vh;width:min(1100px,90vw)}}
.pts .st>div,.pt{{background:#fff;border:3px solid var(--line);border-inline-start:12px solid var(--base);border-radius:18px;padding:1.4vh 1.6vw;font-weight:800;font-size:clamp(28px,5.2vh,56px);line-height:1.65}}
.hat{{position:relative;display:inline-block}}.hat::before{{content:'^';position:absolute;top:-.62em;left:0;right:0;text-align:center;font-size:.75em;line-height:1}}
.cards{{display:grid;grid-template-columns:repeat(var(--n,3),minmax(0,1fr));gap:1.8vh 1.4vw;width:min(1150px,92vw)}}
.cards .flip,.cards .cd{{min-width:0;background:#fff;border:3px solid var(--line);border-radius:20px;padding:1.6vh 1vw;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.8vh;text-align:center;font-weight:800;font-size:clamp(18px,3vh,33px);line-height:1.6;font-family:inherit}}
.cards .hd{{font-family:var(--fh);font-weight:900;color:var(--base);font-size:1.15em}}
.cards .ic{{font-size:2.2em;line-height:1.2}}
.quote{{background:#fff;border:3px solid var(--base);border-radius:24px;padding:2.4vh 2.4vw;width:min(1100px,90vw);font-weight:700;font-size:clamp(21px,3.6vh,40px);line-height:2;text-align:center}}
.aya,.cards .flip span.aya,.cards .cd span.aya{{font-family:'Amiri Quran','Scheherazade New','Traditional Arabic','Amiri',serif;font-weight:400;font-size:clamp(40px,7.6vh,86px);line-height:2.2}}
.aya em{{font-style:normal;color:#B91C1C}}
.src{{font-family:var(--fb);font-size:clamp(20px,3.6vh,36px);color:var(--ink2);font-weight:700}}
.figw{{max-height:46vh;max-width:84vw;object-fit:contain;border:3px solid var(--line);border-radius:18px;background:#fff}}
.figs{{max-height:32vh;max-width:40vw;object-fit:contain;border-radius:14px;background:#fff}}
.en{{direction:ltr;text-align:center;font-family:'Readex Pro',sans-serif;display:flex;flex-direction:column;align-items:center;gap:2.2vh;width:min(1150px,90vw)}}
.en .pts .st>div,.en .pt{{text-align:left}}
'''
    #if name != 'math': EXTRA_CSS_OWN += '.dz{visibility:hidden}'   # رموز الزوايا رياضية
    if EN: EXTRA_CSS_OWN += ":root{--fh:'Readex Pro';--fb:'Readex Pro'}.slide{direction:ltr}.en{font-size:clamp(22px,3.6vh,38px)}.en h2,.en h1,.en .jr,.slide .mode{font-family:'Readex Pro',sans-serif}"
def stage(k):
    key, lab, what, ic, col = next(x for x in STG if x[0] == k)
    d = ' dir="ltr"' if EN else ''
    return f'<div class="mode"{d} style="border-color:{col};color:{col}"><span class="ic">{ic}</span><b>{lab}</b><small>{what}</small></div>'
def journey(title='طريقنا في هذا الدرس'):
    d = ' dir="ltr"' if EN else ''
    return slide(f'<h2{d}>{title}</h2><div class="jr"{d}>' + ''.join(st(f'<i>{ic}</i><b>{lab}</b><small>{what}</small>', cls='') .replace('<div class="st ">', f'<div class="st" style="--c:{col}">') for _, lab, what, ic, col in STG) + '</div>')
def sl(k, title, *body, note='', cls=''):
    inner = f'<h2>{title}</h2>' + ''.join(body)
    if EN: inner = f'<div class="en">{inner}</div>'
    return slide(stage(k) + inner + (tn(note) if note else ''), cls)
def pts(*items): return '<div class="pts">' + ''.join(st(f'<div>{x}</div>') for x in items) + '</div>'
def cards(items, n=3):
    # items: (أيقونة، عنوان، نص) تظهر مباشرة
    return f'<div class="cards" style="--n:{n}">' + ''.join(f'<div class="cd"><span class="ic">{i}</span><span class="hd">{h}</span><span>{t}</span></div>' for i, h, t in items) + '</div>'
def flips(items, n=3, tap='👆 اكشف'):
    # items: (السؤال، الإجابة)
    return f'<div class="cards" style="--n:{n}">' + ''.join(f'<button class="flip"><span>{q}</span><span class="tap">{tap}</span><span class="hid col"><span>{an}</span></span></button>' for q, an in items) + '</div>'
def qz(k, q, choices, ok, why, note=''):
    inner = quiz(q, choices, ok, why)
    if EN: inner = f'<div class="en">{inner}</div>'
    return slide(stage(k) + inner + (tn(note) if note else ''))
def hats():
    # قبعة الزاوية «ق(أ ب̂ ج)»: الخط لا يحملها، فتُرسم فوق الحرف
    import re as _r
    S[:] = [_r.sub('(.)\u0302', '<span class="hat">\\1</span>', x) for x in S]
