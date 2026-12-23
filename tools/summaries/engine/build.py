import sys, html, os, re, json, glob, importlib
W=os.environ.get('WORK','.')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, W)
C=json.load(open(os.path.join(W,'config.json')))
from base import *
UNITS=[]
for f in sorted(glob.glob(os.path.join(W,'u[0-9]*.py'))):
    m=importlib.import_module(os.path.basename(f)[:-3]); UNITS+=[v for k,v in vars(m).items() if re.match(r'^U[0-9]+$',k)]
AR = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')
LET = 'أبجد'

CSS = r'''
@page{size:A4;margin:16mm 15mm 20mm}
:root{--ink:#13232f;--teal:#0d8f80;--teal2:#0a6f64;--mint:#cfeee8;--amber:#f2a73b;--amber2:#fff1d6;--bg:#eef7f3;--coral:#e8664f;--violet:#6b5bd2}
*{box-sizing:border-box}
html,body{margin:0;background:var(--bg);color:var(--ink);font-family:'Readex Pro','Cairo',sans-serif;font-size:11pt;line-height:1.95;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{background-image:radial-gradient(#c2ded5 1px,transparent 1.2px);background-size:16px 16px}
b{font-weight:700} u{text-decoration-color:var(--amber);text-decoration-thickness:3px;text-underline-offset:3px}
.f{font-family:'Readex Pro',sans-serif;font-weight:600;white-space:nowrap;unicode-bidi:isolate}
.lt{unicode-bidi:isolate;white-space:nowrap}
.page{page-break-before:always}
.foot{display:none}
.foot span{background:#fff;border:1.6px solid var(--ink);border-radius:20px;padding:1px 12px}
/* cover */
.cover{height:265mm;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;position:relative;padding-top:0}
.crumb{display:inline-block;background:#fff;border:2.4px solid var(--ink);border-radius:30px;padding:4px 18px;font-weight:700;font-size:10pt;box-shadow:3px 3px 0 var(--ink)}
.logo{width:150px;height:150px;border-radius:50%;background:var(--ink);border:5px solid #fff;box-shadow:0 0 0 3px var(--ink),6px 6px 0 3px var(--teal);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;margin:14mm 0 8mm}
.logo b{font-size:28pt;line-height:1;font-family:Cairo;font-weight:900}
.logo span{font-size:13pt;color:var(--amber);border-top:2px solid var(--amber);padding-top:2px;margin-top:6px}
.cover h1{font-family:Cairo;font-weight:900;font-size:40pt;margin:0;line-height:1.2}
.cover h1 em{font-style:normal;color:var(--teal)}
.uline{height:8px;width:190px;background:var(--amber);border-radius:6px;margin:6px auto 10px}
.tpill{display:inline-block;background:#fff;border:2.6px solid var(--ink);border-radius:18px;padding:6px 26px;font-size:17pt;font-weight:800;font-family:Cairo;box-shadow:4px 4px 0 var(--ink);margin:6px 0}
.redpill{display:inline-block;background:var(--teal);color:#fff;border:2.6px solid var(--ink);border-radius:30px;padding:6px 26px;font-size:13pt;font-weight:700;box-shadow:4px 4px 0 var(--ink);margin-top:10px}
.unitgrid{display:grid;grid-template-columns:repeat(5,1fr);gap:7px;margin-top:22mm;width:97%}
.unitgrid div{background:#fff;border:2.2px solid var(--ink);border-radius:14px;padding:8px 4px;box-shadow:3px 3px 0 var(--ink);font-size:9pt}
.unitgrid div b{display:block;color:var(--teal);font-size:9pt}
.stats{display:flex;gap:10px;margin-top:8mm}.stats span{background:var(--ink);color:#fff;border-radius:14px;padding:4px 14px;font-size:10pt}.stats b{color:var(--amber);font-size:14pt;margin-left:4px}
.def{display:flex;align-items:center;gap:12px;background:var(--mint);border:2.2px solid var(--ink);border-radius:14px;padding:8px 14px;margin:6px 0 10px;font-size:11.4pt}
.def b{background:var(--ink);color:#fff;border-radius:10px;padding:2px 12px;white-space:nowrap}
.chain{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}
.chain span{background:#fff;border:2px solid var(--ink);border-radius:12px;padding:2px 12px;font-weight:600;position:relative}
.chain span+span::before{content:'←';position:absolute;right:-12px;top:50%;transform:translateY(-50%);font-weight:900;color:var(--teal);font-size:10pt}
.doodle{position:absolute;opacity:.95}
/* toc */
h2.sec{font-family:Cairo;font-weight:900;font-size:22pt;margin:0 0 6px}
.toc .u{background:#fff;border:2.2px solid var(--ink);border-radius:16px;box-shadow:4px 4px 0 var(--ink);padding:8px 14px;margin:10px 0}
.toc .u h4{margin:0 0 4px;font-family:Cairo;font-size:13pt;color:var(--teal2)}
.toc .u p{margin:2px 0;display:flex;gap:8px}
.toc .u p span.c{min-width:34px;font-weight:700;color:var(--teal)}
.how{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
.how div{background:#fff;border:2px solid var(--ink);border-radius:14px;padding:8px 12px;font-size:9.6pt}
/* unit opener */
.opener{background:var(--ink);color:#fff;border-radius:22px;padding:14px 22px;margin:0 0 10px;border:2.6px solid var(--ink);box-shadow:6px 6px 0 var(--teal);position:relative;overflow:hidden}
.opener small{color:var(--amber);font-weight:700;font-size:11pt}
.opener h2{font-family:Cairo;font-weight:900;font-size:24pt;margin:0;line-height:1.3}
.opener i{font-style:normal;opacity:.8;font-size:10pt}
.opener ul{display:flex;flex-wrap:wrap;gap:6px;list-style:none;padding:0;margin:8px 0 0}
.opener li{background:rgba(255,255,255,.1);border:1.5px solid rgba(255,255,255,.35);border-radius:20px;padding:0 10px;font-size:9.4pt}
/* lesson head */
.lhead{display:flex;align-items:stretch;gap:10px;margin:0 0 18px}
.lhead .code{background:var(--amber);border:2.6px solid var(--ink);border-radius:16px;box-shadow:4px 4px 0 var(--ink);font-family:Cairo;font-weight:900;font-size:22pt;padding:0 14px;display:flex;align-items:center}
.lhead .t{flex:1;background:var(--teal);color:#fff;border:2.6px solid var(--ink);border-radius:16px;box-shadow:4px 4px 0 var(--ink);padding:6px 16px;display:flex;justify-content:space-between;align-items:center}
.lhead .t h2{margin:0;font-family:Cairo;font-weight:900;font-size:17pt;line-height:1.3}
.lhead .t span{background:#fff;color:var(--ink);border:2px solid var(--ink);border-radius:20px;padding:0 10px;font-size:8.8pt;font-weight:700;white-space:nowrap}
.goals{background:#fff;border:2.2px dashed var(--teal);border-radius:16px;padding:10px 18px;margin-bottom:20px}
.goals b{color:var(--teal2)}
.goals ul{margin:2px 0;padding-right:20px}
/* cards */
.card{background:#fff;border:2.4px solid var(--ink);border-radius:18px;box-shadow:4px 4px 0 var(--ink);padding:12px 18px 12px;margin:0 0 20px;break-inside:avoid}
.card h3{margin:0 0 8px;font-family:Cairo;font-weight:800;font-size:12.6pt;display:flex;align-items:center;gap:8px}
.num{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;background:var(--ink);color:#fff;font-size:10.5pt;flex:none}
.card p{margin:3px 0}
ul{margin:4px 0;padding-right:20px} li{margin:5px 0}
li::marker{color:var(--teal)}
ol.olist{padding-right:20px;margin:3px 0}
table{width:100%;border-collapse:separate;border-spacing:0;margin:10px 0;border:2px solid var(--ink);border-radius:12px;overflow:hidden;font-size:9.4pt;break-inside:avoid}
th{background:var(--ink);color:#fff;padding:5px 8px;font-weight:700}
td{padding:5px 8px;border-top:1.2px solid #b9d3cb;vertical-align:top}
td+td,th+th{border-right:1.2px solid #b9d3cb}
tr:nth-child(even) td{background:#f2faf7}
table.tight{font-size:9.2pt} table.tight td{padding:4px 6px}
table.ltrnum td{text-align:center}
.box{border:2.2px solid var(--ink);border-radius:16px;padding:12px 18px;margin:0 0 20px;break-inside:avoid;position:relative}
.box .tag{display:inline-block;border:2px solid var(--ink);border-radius:20px;padding:0 12px;margin-bottom:4px;background:#fff;font-size:10pt}
.warn{background:var(--amber2)}
.terms{background:#e7f6f2}
.terms dl{margin:2px 0;display:grid;grid-template-columns:auto 1fr;gap:3px 10px}
.terms dt{font-weight:800;color:var(--teal2)} .terms dd{margin:0}
.ex{background:#f1effd}
.ex .q{font-weight:700;margin:2px 0}
ol.steps{list-style:none;padding:0;margin:4px 0}
ol.steps li{background:#fff;border:1.6px solid var(--ink);border-radius:12px;padding:2px 10px;margin:4px 0;display:flex;gap:10px;align-items:baseline}
.st{background:var(--violet);color:#fff;border-radius:14px;padding:0 9px;font-size:8.6pt;white-space:nowrap;font-weight:700}
.ans{margin:4px 0 0;font-weight:700;color:#2a7a3d}
.formula{background:var(--ink);color:#fff;border-radius:12px;padding:7px 14px;margin:10px 0;text-align:center;font-weight:600}
.eq{background:#fff7e6;border:2px dashed var(--amber);border-radius:12px;padding:6px 12px;margin:10px 0;text-align:center;font-weight:600;font-family:'Readex Pro'}
.small{font-size:9pt;color:#36525c}
.center{text-align:center}
.chip{display:inline-block;border:2px solid var(--ink);border-radius:20px;padding:0 12px;font-weight:700;margin:0 2px}
.chip.s{background:#cfe4ff}.chip.l{background:#c9f0e6}.chip.g{background:#ffe2b8}
.flow{display:flex;align-items:center;justify-content:center;gap:6px;margin:6px 0;flex-wrap:wrap}
.node{border:2.2px solid var(--ink);border-radius:12px;padding:2px 16px;font-weight:800;box-shadow:2px 2px 0 var(--ink)}
.node.s{background:#cfe4ff}.node.l{background:#c9f0e6}.node.g{background:#ffe2b8}
.arr{font-size:8.8pt;color:#36525c;text-align:center}
.mini{text-align:center}
svg.graph{width:62%;height:auto} .graph line{stroke:var(--ink);stroke-width:2} .graph .cur{fill:none;stroke:var(--coral);stroke-width:3.5} .graph .cur2{fill:none;stroke:var(--teal);stroke-width:3.5} .graph text{font-size:10px;fill:var(--ink);font-family:Readex Pro}
.tree{text-align:center;margin:6px 0}
.tree .t0{display:inline-block;background:var(--ink);color:#fff;border-radius:12px;padding:2px 18px;font-weight:800}
.tree .t1{display:grid;grid-template-columns:2fr 1fr;gap:8px;margin-top:8px}
.tree .t1.three{grid-template-columns:1fr 1fr 1fr}
.tree .t1>div{border:2px solid var(--ink);border-radius:12px;padding:4px;background:#e7f6f2}
.tree small{display:block;font-size:8.6pt;color:#36525c}
.tree .t2{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:4px}
.tree .t2 span{background:#fff;border:1.6px solid var(--ink);border-radius:10px;padding:2px}
.nuclide{display:flex;align-items:center;justify-content:center;gap:14px;margin:6px 0}
.nuclide .sym{direction:ltr;font-size:30pt;font-weight:800;font-family:Readex Pro;display:inline-flex;align-items:center}
.nuclide .sym sup,.nuclide .sym sub{font-size:13pt;display:inline-block;width:0;position:relative;left:-2px}
.nuclide .sym sup{top:-14px}.nuclide .sym sub{top:14px}
.nuclide .sym{padding-left:20px}
.nuclide .lbl{display:flex;flex-direction:column;font-size:9pt;color:#36525c}
.atoms{display:flex;justify-content:center;gap:30px}
.atoms svg{width:120px;height:120px}
.atoms .nuc{fill:var(--coral);stroke:var(--ink);stroke-width:1.5}.atoms .sh{fill:none;stroke:var(--ink);stroke-width:1.2;stroke-dasharray:3 3}.atoms .e,.atoms .e circle{fill:var(--teal);stroke:var(--ink);stroke-width:1}.atoms text{font-size:11px;text-anchor:middle;font-family:Readex Pro;font-weight:700;fill:var(--ink)}
.pt{direction:ltr;margin:8px auto 2px;width:96%}
.pt .r,.pt .hd{display:grid;grid-template-columns:repeat(10,1fr);gap:3px;margin-bottom:3px}
.pt i{font-style:normal;text-align:center;border:1.6px solid var(--ink);border-radius:6px;font-weight:800;font-size:9pt;padding:2px 0}
.pt i.x{border:none}
.pt .m{background:#cfe4ff}.pt .md{background:#ffd9a8}.pt .n{background:#fff3a6}.pt .ng{background:#f3c8e6}.pt .t{background:#e2e2e2;font-size:7pt;font-weight:600}
.pt .hd span{text-align:center;font-weight:800;font-size:8.6pt;color:var(--teal2)}
.pt .key{display:flex;gap:8px;justify-content:center;direction:rtl;font-size:8.6pt}
.pt .key span{border:1.4px solid var(--ink);border-radius:10px;padding:0 8px}
.period3{direction:ltr;display:flex;gap:4px;justify-content:center;margin:6px 0 2px}
.period3 span{border:2px solid var(--ink);border-radius:8px;width:44px;text-align:center;font-weight:800}
.period3 .m{background:#cfe4ff}.period3 .md{background:#ffd9a8}.period3 .n{background:#fff3a6}.period3 .ng{background:#f3c8e6}
.arrowline{text-align:center;font-size:9pt;color:var(--teal2);font-weight:700}
.react{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:6px}
.rbox{border:2.2px solid var(--ink);border-radius:14px;padding:6px 10px;display:flex;flex-direction:column}
.rbox.m{background:#cfe4ff}.rbox.n{background:#fff3a6}
.rbox em{font-style:normal;font-size:9pt;font-weight:700;color:var(--teal2)}
.rule2{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:4px 0}
.rule2 div{background:var(--ink);color:#fff;border-radius:12px;padding:5px 10px;text-align:center}
.rule2 b{color:var(--amber);display:block}
.ion{display:flex;direction:ltr;justify-content:center;align-items:center;gap:6px;margin:6px 0}
.ion .step{border:2px solid var(--ink);border-radius:12px;padding:2px 10px;text-align:center;background:#fff}
.ion .step.res{background:#e7f6f2}
.ion .step small{display:block;font-size:8.4pt}
.ion .op{font-weight:900;font-size:14pt;transform:scaleX(-1)}
.ion .op:first-of-type{transform:none}
.cross{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:6px 0}
.cross div{border:2px solid var(--ink);border-radius:12px;padding:4px 8px;text-align:center;background:#f7fbfa;display:flex;flex-direction:column}
.cross span{direction:ltr;font-weight:700}
.cross em{font-style:normal;font-weight:800;color:var(--teal2);font-size:12pt}
.four{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:4px 0}
.four div{border:2.2px solid var(--ink);border-radius:14px;text-align:center;padding:6px 4px;background:var(--mint);box-shadow:3px 3px 0 var(--ink)}
.four small{display:block;font-size:8.6pt}
/* exam */
.exam{border:2.6px solid var(--ink);border-radius:18px;background:#fff;box-shadow:5px 5px 0 var(--coral);padding:8px 14px;margin:6px 0 4px;break-inside:auto}
.exam h3{margin:0 0 6px;font-family:Cairo;font-weight:900;font-size:13.5pt;display:flex;align-items:center;gap:8px}
.exam h3 .badge{background:var(--coral);color:#fff;border:2px solid var(--ink);border-radius:20px;padding:0 12px;font-size:10pt}
.qq{border-top:1.6px dashed #b9d3cb;padding:9px 0;break-inside:avoid}
.qq:first-of-type{border-top:none}
.qn{display:inline-flex;width:24px;height:24px;border-radius:50%;background:var(--amber);border:2px solid var(--ink);align-items:center;justify-content:center;font-weight:800;font-size:9.6pt;margin-left:6px}
.opts{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:4px 28px 0 0}
.opts span{border:1.6px solid var(--ink);border-radius:10px;padding:1px 8px;font-size:9.4pt}
.lines{height:34px;margin:2px 28px 0 0;background:repeating-linear-gradient(transparent 0 16px,#cfe0da 16px 17px)}
/* answers */
.akey .u{background:#fff;border:2.2px solid var(--ink);border-radius:16px;box-shadow:4px 4px 0 var(--ink);padding:6px 14px;margin:0 0 10px;break-inside:avoid-page}
.akey h4{margin:2px 0 4px;font-family:Cairo;color:var(--teal2)}
.akey p{margin:1px 0;font-size:9.2pt}
.akey p b.c{color:var(--coral)}
'''

FLASK = '''<svg class="doodle" style="{pos}" width="{w}" viewBox="0 0 100 120"><path d="M38 8h24M42 8v34L14 98c-4 8 2 14 10 14h52c8 0 14-6 10-14L58 42V8" fill="#fff" stroke="#13232f" stroke-width="5" stroke-linejoin="round"/><path d="M24 84h52l8 16c2 4-1 7-5 7H21c-4 0-7-3-5-7z" fill="#0d8f80"/><circle cx="44" cy="70" r="5" fill="#f2a73b" stroke="#13232f" stroke-width="2"/><circle cx="58" cy="58" r="3.5" fill="#f2a73b" stroke="#13232f" stroke-width="2"/></svg>'''
ATOM = '''<svg class="doodle" style="{pos}" width="{w}" viewBox="0 0 120 120"><g fill="none" stroke="#13232f" stroke-width="4"><ellipse cx="60" cy="60" rx="50" ry="18"/><ellipse cx="60" cy="60" rx="50" ry="18" transform="rotate(60 60 60)"/><ellipse cx="60" cy="60" rx="50" ry="18" transform="rotate(-60 60 60)"/></g><circle cx="60" cy="60" r="10" fill="#e8664f" stroke="#13232f" stroke-width="3"/><circle cx="110" cy="60" r="6" fill="#0d8f80" stroke="#13232f" stroke-width="2"/></svg>'''
HEX = '''<svg class="doodle" style="{pos}" width="{w}" viewBox="0 0 100 100"><polygon points="50,6 90,28 90,72 50,94 10,72 10,28" fill="#cfeee8" stroke="#13232f" stroke-width="5"/><circle cx="50" cy="6" r="7" fill="#f2a73b" stroke="#13232f" stroke-width="3"/><circle cx="90" cy="72" r="7" fill="#f2a73b" stroke="#13232f" stroke-width="3"/><circle cx="10" cy="72" r="7" fill="#f2a73b" stroke="#13232f" stroke-width="3"/></svg>'''

LEAF = '''<svg class="doodle" style="{pos}" width="{w}" viewBox="0 0 120 120"><path d="M20 100C20 50 55 18 108 14c-2 52-36 88-88 86z" fill="#cfeee8" stroke="#13232f" stroke-width="5"/><path d="M20 100L88 34M46 74l-2-22M62 58l20 2" fill="none" stroke="#13232f" stroke-width="4" stroke-linecap="round"/></svg>'''
DOODLE = LEAF if C.get('doodle') == 'leaf' else ATOM

def qhtml(qs):
    out = []
    for i, (kind, text, opts, ok, ans) in enumerate(qs, 1):
        h = f'<div class="qq"><span class="qn">{str(i).translate(AR)}</span>{text}'
        if kind == 'mcq':
            h += '<div class="opts">' + ''.join(f'<span>{LET[j]}) {o}</span>' for j, o in enumerate(opts)) + '</div>'
        else:
            h += '<div class="lines"></div>'
        out.append(h + '</div>')
    return '<section class="exam"><h3><span class="badge">🎯</span>أسئلة بنمط الاختبارات النهائية</h3>' + ''.join(out) + '</section>'

def lesson(U, L_):
    goals = ''.join(f'<li>{g}</li>' for g in L_['goals'])
    return f'''<div class="page {L_.get("cls","")}">
<div class="lhead"><div class="code"><bdi dir="ltr">{L_["code"]}</bdi></div><div class="t"><h2>{L_["title"]}</h2><span>الوحدة {U["no"]} · كتاب الطالب ص {L_["pages"]}</span></div></div>
<div class="goals"><b>🎯 في نهاية الدرس أستطيع أن:</b><ul>{goals}</ul></div>
{L_["body"]}
{terms(L_["terms"])}
{qhtml(L_["qs"])}
</div>'''

def unit_opener(U):
    lis = ''.join(f'<li><bdi dir="ltr">{l["code"]}</bdi> {l["title"]}</li>' for l in U['lessons'])
    return f'<div class="opener">{DOODLE.format(pos="left:14px;top:12px;opacity:.25;filter:invert(1)", w=90)}<small>الوحدة {U["no"]}</small><h2>{U["title"]}</h2><i>{U["en"]}</i><ul>{lis}</ul></div>'

parts = []
# cover
units_html = ''.join(f'<div><b>الوحدة {U["no"]}</b>{U["title"]}</div>' for U in UNITS)
import base64,os
if os.environ.get('FLAT'):
    parts.append('<div class="cov3f" style="border-radius:22px;overflow:hidden;text-align:center"><img src="data:image/jpeg;base64,'+base64.b64encode(open(os.path.join(W,'cover_flat.jpg'),'rb').read()).decode()+'" style="height:257mm;width:auto;display:block;margin:0 auto"></div>')
else:
    from cover2 import COVER
    parts.append(COVER)
# toc + how
toc = ''.join(f'<div class="u"><h4>الوحدة {U["no"]}: {U["title"]}</h4>' + ''.join(f'<p><span class="c"><bdi dir="ltr">{l["code"]}</bdi></span>{l["title"]}<span class="small" style="margin-right:auto">كتاب الطالب ص {l["pages"]}</span></p>' for l in U['lessons']) + '</div>' for U in UNITS)
parts.append(f'''<div class="page toc"><h2 class="sec">المحتويات</h2><div class="uline" style="margin:0 0 8px"></div>{toc}
<h2 class="sec" style="margin-top:12px;font-size:16pt">كيف تستخدم هذا الملخّص؟</h2>
<div class="how"><div><b>🎯 الأهداف</b><br>ابدأ بقراءة ما يجب أن تستطيعه في نهاية الدرس.</div><div><b>① ② ③ أفكار الدرس</b><br>بطاقات مرتّبة بتسلسل الكتاب، كل بطاقة فكرة واحدة.</div><div><b>⚠️ انتبه</b><br>أخطاء شائعة يقع فيها الطلاب في الاختبارات.</div><div><b>✏️ مثال محلول</b><br>خطوات مشروحة خطوةً خطوة.</div><div><b>📘 مصطلحات</b><br>التعريفات كما يطلبها الاختبار.</div><div><b>🎯 أسئلة بنمط الاختبارات النهائية</b><br>حلّها أولاً، ثم راجع <b>مفتاح الإجابات</b> في آخر الملخّص.</div></div></div>''')
for U in UNITS:
    first = True
    for L_ in U['lessons']:
        h = lesson(U, L_)
        if first:
            h = h.replace('<div class="page">', '<div class="page">' + unit_opener(U), 1)
            first = False
        parts.append(h)
# answers
ak = []
for U in UNITS:
    for L_ in U['lessons']:
        rows = ''.join(f'<p><b class="c">{str(i).translate(AR)})</b> ' + (f'({LET[ok]}) ' if k == 'mcq' else '') + f'{a}</p>' for i, (k, t, o, ok, a) in enumerate(L_['qs'], 1))
        ak.append(f'<div class="u"><h4>الدرس <bdi dir="ltr">{L_["code"]}</bdi> — {L_["title"]}</h4>{rows}</div>')
parts.append('<div class="page akey"><h2 class="sec">مفتاح الإجابات</h2><div class="uline" style="margin:0 0 8px"></div>' + ''.join(ak) + '</div>')

FOOT = '<div class="foot"><span>إعداد: '+C['teacher']+' — '+C['role']+'</span><span>'+C['subject']+' · '+C['grade']+' · '+C['semester_short']+'</span></div>'
doc = f'''<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>ملخّص {C['subject']} — {C['grade']}</title>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@700;800;900&family=Readex+Pro:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>{CSS}{C.get('extra_css','')}</style></head><body>{FOOT}{''.join(parts)}</body></html>'''
open(sys.argv[1], 'w').write(doc)
print('ok', len(doc))
