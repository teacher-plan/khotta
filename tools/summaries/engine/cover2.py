import base64,os,json
W=os.environ.get('WORK','.')
C=json.load(open(os.path.join(W,'config.json')))
P=os.path.join(W,'teacher_fade.png')
T=base64.b64encode(open(P,'rb').read()).decode() if os.path.exists(P) else ''
DP=os.path.join(W,'deco.html')
DECO=open(DP).read() if os.path.exists(DP) else '''<div class="f" style="left:40px;top:80px;font-size:20pt">H:Ö:H</div>
<div class="f" style="left:230px;top:96px;font-size:14pt">C₆H₁₂O₆</div>
<div class="f" style="right:60px;top:430px;font-size:13pt">2H₂O₂ → 2H₂O + O₂</div>
<div class="f" style="right:300px;top:690px;font-size:14pt">NaCl</div>
<svg class="f" style="left:400px;top:70px" width="70" viewBox="0 0 100 100"><polygon points="50,8 88,30 88,72 50,94 12,72 12,30" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="5"/><circle cx="50" cy="51" r="20" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="4"/></svg>
<svg class="f" style="right:240px;top:560px" width="90" viewBox="0 0 120 120"><g fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="4"><ellipse cx="60" cy="60" rx="50" ry="18"/><ellipse cx="60" cy="60" rx="50" ry="18" transform="rotate(60 60 60)"/><ellipse cx="60" cy="60" rx="50" ry="18" transform="rotate(-60 60 60)"/></g><circle cx="60" cy="60" r="9" fill="#f2a73b"/></svg>'''
BP=os.path.join(W,'cover_band.png')
BAND=('<img class="band" src="data:image/png;base64,'+base64.b64encode(open(BP,'rb').read()).decode()+'">') if os.path.exists(BP) else ''
IMGT=('<img class="t" src="data:image/png;base64,'+T+'">') if T else ''
HEXPAT="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='56' height='97' viewBox='0 0 56 97'><path d='M28 0l28 16v32L28 64 0 48V16zM28 64v33' fill='none' stroke='%23ffffff' stroke-opacity='.06' stroke-width='1.5'/></svg>"
COVER=f'''<div class="cov3">
<style>
.cov3{{position:relative;height:269mm;overflow:hidden;border-radius:22px;background:radial-gradient(120% 80% at 20% 35%,#13756b 0%,#0d3b44 45%,#0b1f29 100%);color:#fff}}
.cov3::before{{content:'';position:absolute;inset:0;background-image:url("{HEXPAT}");background-size:56px 97px}}
.cov3 .glow{{position:absolute;left:-60px;top:320px;width:520px;height:520px;border-radius:50%;background:radial-gradient(circle,rgba(242,167,59,.55) 0%,rgba(242,167,59,.12) 45%,transparent 70%)}}
.cov3 .arc{{position:absolute;left:10px;top:350px;width:440px;height:440px;border-radius:50%;border:2px solid rgba(255,255,255,.18)}}
.cov3 .arc2{{position:absolute;left:55px;top:395px;width:350px;height:350px;border-radius:50%;border:10px solid rgba(13,143,128,.55)}}
.cov3 img.band{{position:absolute;left:0;bottom:0;width:100%}}
.cov3 img.t{{position:absolute;left:-30px;top:340px;width:417px;opacity:.38;filter:grayscale(.35)}}
.cov3 .top{{position:absolute;top:26px;right:30px;left:30px;display:flex;justify-content:space-between;align-items:center;z-index:2}}
.cov3 .top span{{border:1.5px solid rgba(255,255,255,.35);border-radius:30px;padding:3px 16px;font-size:9.5pt;letter-spacing:.3px;background:rgba(255,255,255,.06)}}
.cov3 .ttl{{position:absolute;right:34px;top:120px;width:330px;text-align:right;z-index:2}}
.cov3 .ttl .kick{{color:var(--amber);font-weight:700;font-size:12pt;letter-spacing:.5px}}
.cov3 .ttl h1{{font-family:Cairo;font-weight:900;font-size:58pt;line-height:1.05;margin:6px 0 0}}
.cov3 .ttl h1 em{{font-style:normal;color:#7fe3d3}}
.cov3 .ttl .bar{{height:6px;width:120px;background:var(--amber);border-radius:6px;margin:14px 0 16px auto}}
.cov3 .ttl p{{margin:0;font-size:11.5pt;line-height:1.9;color:#cfe6e2}}
.cov3 .feat{{position:absolute;right:34px;top:470px;width:250px;display:flex;flex-direction:column;gap:10px;z-index:2}}
.cov3 .feat div{{display:flex;align-items:center;gap:12px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.18);border-radius:14px;padding:8px 14px;backdrop-filter:blur(4px)}}
.cov3 .feat b{{font-family:Cairo;font-size:22pt;color:var(--amber);min-width:44px;text-align:center;line-height:1}}
.cov3 .feat span{{font-size:10.5pt;color:#e6f3f1}}
.cov3 .f{{position:absolute;font-family:'Readex Pro';font-weight:600;color:rgba(255,255,255,.28);z-index:1}}
.cov3 .name{{position:absolute;right:34px;left:34px;bottom:30px;z-index:3;display:flex;justify-content:space-between;align-items:flex-end;border-top:1px solid rgba(255,255,255,.25);padding-top:16px}}
.cov3 .name small{{display:block;color:var(--amber);font-size:10pt;letter-spacing:.5px}}
.cov3 .name b{{font-family:Cairo;font-weight:900;font-size:26pt;line-height:1.2}}
.cov3 .name i{{font-style:normal;color:#cfe6e2;font-size:10.5pt;display:block}}
.cov3 .badge{{background:var(--amber);color:#0b1f29;border-radius:16px;padding:8px 16px;text-align:center;font-weight:800;font-size:10pt;line-height:1.4}}
.cov3 .badge em{{font-style:normal;display:block;font-family:Cairo;font-size:24pt;font-weight:900;line-height:1}}
</style>
<div class="glow"></div><div class="arc"></div><div class="arc2"></div>
{BAND}
{DECO}
{IMGT}
<div class="top"><span>{C['subject']} · {C['grade']}</span><span>{C['semester']}</span></div>
<div class="ttl"><div class="kick">ملخّص الطالب الشامل</div><h1>ملخّص<br><em>{C['subject']}</em></h1><div class="bar"></div><p>أفكار كل درس بنقاط مركّزة، وأمثلة محلولة خطوةً بخطوة، وأسئلة بنمط الاختبارات النهائية مع مفتاح الإجابات.</p></div>
<div class="feat"><div><b>{C['n_units']}</b><span>وحدات دراسية</span></div><div><b>{C['n_lessons']}</b><span>درساً ملخّصاً</span></div><div><b>{C['n_questions']}</b><span>سؤالاً بنمط الاختبار</span></div></div>
<div class="name"><div style="text-align:right"><small>إعداد</small><b>{C['teacher_full']}</b><i>{C['role']}</i></div><div class="badge"><em>{C['grade_num']}</em>{C['grade']}</div></div>
</div>'''
