import re
K='#12315C'
# رسوم المواد (100×100): حبر كحلي سميك مع أبيض وأصفر
W='fill="#fff" stroke="#12315C" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"'
Y=W.replace('#fff','#FFC53D');O=W.replace('#fff','#FF7A2F');N='fill="none" stroke="#12315C" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"'
A={
'math':f'<path d="M14 84V20l64 64z" {W}/><path d="M30 68V54l14 14z" {N}/><circle cx="70" cy="32" r="18" {Y}/><path d="M70 32V14a18 18 0 0 1 18 18z" {O}/>',
'sci':f'<path d="M38 12h24M42 12v26L20 78a8 8 0 0 0 7 12h46a8 8 0 0 0 7-12L58 38V12" {W}/><path d="M31 60h38l11 18a8 8 0 0 1-7 12H27a8 8 0 0 1-7-12z" {Y}/><circle cx="46" cy="74" r="4" {W}/><circle cx="60" cy="68" r="2.500" {W}/><circle cx="80" cy="26" r="6" {O}/>',
'ar':f'<path d="M50 30C38 20 24 20 10 22v56c14-2 28-2 40 8 12-10 26-10 40-8V22c-14-2-28-2-40 8z" {W}/><path d="M50 30v56" {N}/><path d="M20 38c8-1 14 0 20 3M20 52c8-1 14 0 20 3" {N}/><path d="M62 74l4-14 18-26 8 6-18 26z" {O}/>',
'en':f'<path d="M12 18h76v48H48L30 84V66H12z" {W}/><path d="M28 56l10-26 10 26M31 48h14" {N}/><circle cx="64" cy="48" r="8" {Y}/><path d="M73 38v18" {N}/>',
'soc':f'<circle cx="50" cy="46" r="32" {W}/><path d="M32 24c12-4 18 4 12 12s-18 4-22 14M58 78c-6-14 2-22 14-20 6 0 8-4 10-8" {Y}/><path d="M50 78v12M32 90h36M84 20a42 42 0 0 1 4 40" {N}/>',
'isl':f'<path d="M18 90V56c0-18 22-22 32-38 10 16 32 20 32 38v34z" {W}/><path d="M40 90V70a10 10 0 0 1 20 0v20z" {Y}/><path d="M50 18v-8M10 90h80" {N}/><path d="M80 12a9 9 0 1 0 8 12 8 8 0 0 1-8-12z" {O}/>',
'ict':f'<rect x="10" y="18" width="80" height="50" rx="6" {W}/><path d="M50 68v18M32 88h36" {N}/><path d="M28 34l10 9-10 9" {N}/><path d="M46 53h16" {N}/><circle cx="76" cy="30" r="4" {O}/>',
'life':f'<path d="M50 10l12 25 27 4-20 19 5 27-24-13-24 13 5-27-20-19 27-4z" {Y}/>',
'phy':f'<ellipse cx="50" cy="50" rx="40" ry="15" {N}/><ellipse cx="50" cy="50" rx="40" ry="15" transform="rotate(60 50 50)" {N}/><ellipse cx="50" cy="50" rx="40" ry="15" transform="rotate(120 50 50)" {N}/><circle cx="50" cy="50" r="8" {O}/>',
'bio':f'<path d="M16 84C14 40 42 16 86 14c0 44-26 68-60 60z" {W}/><path d="M16 88L62 38M38 64V44M50 52h18" {N}/>',
'chem':f'<path d="M50 14l30 17v36L50 84 20 67V31z" {W}/><path d="M50 26l20 11M70 60L50 72M30 60V38" {N}/><circle cx="50" cy="14" r="7" {O}/><circle cx="20" cy="67" r="7" {Y}/>'}
art=lambda k,c='art':f'<svg class="{c}" viewBox="0 0 100 100">{A[k]}</svg>'
I={'home':'M4 11l8-7 8 7v9H4z','exam':'M6 3h9l4 4v14H6zM9 12l2 2 4-4M9 18h6','ask':'M4 5h16v11h-8l-4 4v-4H4zM8 10.500h8','cam':'M4 8h3l2-3h6l2 3h3v11H4zM12 10a3.500 3.500 0 1 1 0 7a3.500 3.500 0 1 1 0-7','go':'M15 6l-6 6 6 6','back':'M9 6l6 6-6 6','ok':'M5 12l5 5 9-10','moon':'M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z','clk':'M12 4a8.500 8.500 0 1 1 0 17a8.500 8.500 0 1 1 0-17M12 8v5l3 2','play':'M8 5l11 7-11 7z','redo':'M5 12a7 7 0 1 0 2-5M5 4v5h5'}
ic=lambda k:f'<svg class="i" viewBox="0 0 24 24"><path d="{I[k]}"/></svg>'
logo='<svg class="lg" viewBox="0 0 64 64"><rect x="2" y="2" width="60" height="60" rx="18" fill="#12315C"/><path d="M12 48c8-4 13 4 21 0s11 1 19-3" stroke="#FFC53D" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M41 11l11 10-18 20-13 4 3-14z" fill="#fff"/><path d="M41 11l11 10-6 6.500-11-10z" fill="#FF7A2F"/></svg>'
tab=lambda n:'<div class="tab">'+''.join(f'<span class="{"on" if i==n else ""}">{ic(k)}{t}</span>' for i,(k,t) in enumerate([('home','الرئيسية'),('exam','الاختبارات'),('ask','اسأل')]))+'</div>'
def head(g,h,extra=''):return f'<div class="top"><div class="br">{logo}<b>خُطّة الطالب</b><span class="g">{g}</span></div><h1>{h}</h1>{extra}</div>'
ask=f'<div class="ask"><span>اكتب سؤالك أو صوّره</span><i class="cm">{ic("cam")}</i></div>'
S=[('math','الرياضيات','٨٣ درساً'),('sci','العلوم','٣٤ درساً'),('ar','اللغة العربية','٧٥ درساً'),('en','اللغة الإنجليزية','٣٣ درساً'),('isl','التربية الإسلامية','٥٣ درساً'),('soc','الدراسات الاجتماعية','٩ دروس')]
R=[('phy','الفيزياء','٢٤ درساً'),('chem','الكيمياء','١٦ درساً'),('bio','الأحياء','١٨ درساً'),('math','الرياضيات المتقدمة','٢٢ درساً')]
P={}
P['a']=head('الصف ٧','ماذا نتعلّم اليوم؟',ask)+f'''<div class="bd"><div class="cont m">{art('math')}<div><small>أكمل من حيث توقّفت</small><b>مقارنة الكسور</b></div><i class="pl">{ic('play')}</i></div>
<h3>موادّك</h3><div class="sh">'''+''.join(f'<div class="t {k}"><b>{t}</b><small>{n}</small>{art(k)}</div>' for k,t,n in S)+'</div></div>'+tab(0)
P['b']=f'''<div class="sub math"><div class="br"><i class="bk">{ic('back')}</i><span class="g">الصف ٧</span></div><h1>الرياضيات</h1><p>٨٣ درساً، ٤ اختبارات</p>{art('math')}</div>
<div class="bd"><div class="sg"><b class="on">الدروس</b><b>الاختبارات</b></div><h3>التماثل</h3><div class="ls">
'''+''.join(f'<div class="{c}"><i class="n">{n}</i><b>{t}</b>{ic("ok" if c=="dn" else "go")}</div>' for n,t,c in [('١','التعرّف على الأشكال المتطابقة','dn'),('٢','التعرّف على التماثل الخطي','cu'),('٣','التعرّف على التماثل الدوراني',''),('٤','خصائص التماثل في المثلثات','')])+'''</div><h3>التخطيط وجمع البيانات</h3><div class="ls"><div class="un"><b>٥ دروس</b>'''+ic('go')+'</div></div></div>'+tab(0)
def q(sel):
  o=['٢','٣','٤','٨'];r=''
  for i,x in enumerate(o):r+=f'<div class="op {"ok" if i==2 else ("bad" if sel==3 and i==3 else "")}">{x}</div>'
  return f'''<div class="qt math"><div class="br"><i class="bk">{ic('back')}</i><b>السؤال ١ من ٢٨</b><span class="g">{ic('clk')}٨٨:٤٠</span></div><div class="pg"><i style="width:4%"></i></div></div>
<div class="bd q"><small>درجة واحدة</small><h2>حوّط على قيمة <span class="rt">١٦<svg viewBox="0 0 22 40"><path d="M22 23l-6-3-7 18L0 1.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></svg></span></h2><div class="ops">{r}</div>
<div class="fb">{logo if 0 else ''}<b>إجابة صحيحة</b><p>٤ × ٤ = ١٦، إذن الجذر التربيعي للعدد ١٦ هو ٤.</p></div></div><div class="dk"><span class="nx">السؤال التالي</span></div>'''
P['c']=q(2)
dots=''.join(f'<i class="{"x" if n in(7,15,22) else ("h" if n in(11,26) else "")}">{"".join("٠١٢٣٤٥٦٧٨٩"[int(c)] for c in str(n))}</i>' for n in range(1,29))
P['d']=f'''<div class="res"><div class="br"><b>انتهى الاختبار</b><span class="g">الرياضيات</span></div><div class="sc"><svg viewBox="0 0 220 150"><path d="M30 84C22 34 78 10 128 16s78 38 66 78-64 48-110 40S28 104 40 62" fill="none" stroke="#FF7A2F" stroke-width="7" stroke-linecap="round"/></svg><b>٣٥</b><small>من ٤٠</small></div><h1>أحسنت، بقيت خمس درجات</h1></div>
<div class="bd"><h3>أسئلتك</h3><div class="dt">{dots}</div><div class="lg2"><span class="o">صحيح</span><span class="h">بعض الدرجة</span><span class="x">يحتاج مراجعة</span></div></div><div class="dk"><span class="nx">راجع أخطاءك</span><span class="s2">{ic('redo')}</span></div>'''
big=lambda:'<h3>موادّك</h3><div class="rw">'+''.join(f'<div class="{k}"><i class="sq">{art(k)}</i><b>{t}<small>{n}</small></b>{ic("go")}</div>' for k,t,n in R)+'</div>'
P['e']=head('الصف ١٢','ماذا نراجع اليوم؟',ask)+f'''<div class="bd"><div class="cont ex">{ic('exam')}<div><b>اختبارات الوزارة</b><small>٢١ اختباراً لصفّك في الفصل الأول</small></div>{ic('go')}</div>{big()}</div>'''+tab(0)
P['f']=P['e']
T={'a':'الرئيسية','b':'صفحة المادة','c':'سؤال الاختبار','d':'النتيجة','e':'الصفوف ١٠ إلى ١٢','f':'الوضع الليلي'}
css=''':root{--bg:#fff;--ink:#12315C;--mu:#55688A;--cd:#fff;--ln:#DCE5F0;--so:#F3F6FA;--y:#FFC53D;--yt:#12315C}
.f{--bg:#0E1B2E;--ink:#F1F5FA;--mu:#A5B6CC;--cd:#1A2B43;--ln:#2C405C;--so:#1A2B43;--y:#1A2B43;--yt:#FFC53D}
*{box-sizing:border-box;margin:0}body{width:390px;height:844px;overflow:hidden;font-family:"Baloo Bhaijaan 2";line-height:1.45;color:var(--ink);background:var(--bg);position:relative}
i{font-style:normal}.i{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2.300;stroke-linecap:round;stroke-linejoin:round;flex:none}small{display:block;font-size:14px;color:var(--mu);font-weight:500}
.math{--c:#8CCBFF}.sci{--c:#86E0A6}.ar{--c:#FFA58F}.en{--c:#D3C0FF}.isl{--c:#C5DE78}.soc{--c:#7CDCD0}.phy{--c:#D3C0FF}.chem{--c:#FFB678}.bio{--c:#86E0A6}
.top{background:var(--y);padding:20px 18px 22px;border-radius:0 0 32px 32px}.br{display:flex;align-items:center;gap:10px;font-size:19px}.lg{width:42px;height:42px;flex:none}.g{margin-inline-start:auto;background:#fff;color:#12315C;border-radius:20px;padding:4px 14px;font-size:15px;font-weight:700;display:flex;gap:6px;align-items:center}.g .i{width:18px;height:18px}
h1{font-size:31px;font-weight:800;line-height:1.3;margin:14px 0 12px}.top h1{color:var(--yt)}.ask{background:#fff;color:#55688A;border-radius:20px;padding:7px 18px 7px 7px;display:flex;align-items:center;font-size:17px}.f .ask{background:#0E1B2E;color:#A5B6CC}.cm{margin-inline-start:auto;background:#FF7A2F;color:#2B1200;border-radius:15px;padding:10px 12px;display:flex}
.bd{padding:14px 18px}h3{font-size:18px;margin:14px 0 8px}.cont{display:flex;align-items:center;gap:12px;border-radius:22px;padding:10px 14px;background:var(--so)}.cont .art{width:46px;height:46px}.cont b{font-size:18px}.pl{margin-inline-start:auto;background:#12315C;color:#fff;border-radius:50%;width:44px;height:44px;display:grid;place-items:center}.pl .i{fill:currentColor;transform:scaleX(-1);width:20px}
.sh{display:grid;grid-template-columns:1fr 1fr;gap:10px}.t{background:var(--c);color:#12315C;border-radius:24px;height:112px;padding:12px 14px;position:relative;overflow:hidden;font-size:17px;line-height:1.25}.t small{color:#12315C;margin-top:2px}.t .art{position:absolute;width:74px;height:74px;left:-6px;bottom:-12px;transform:rotate(-8deg)}.t b{display:block;max-width:110px}
.tab{position:absolute;bottom:0;inset-inline:0;height:74px;background:var(--bg);border-top:1.500px solid var(--ln);display:flex;justify-content:space-around;align-items:center;font-size:13.500px;color:var(--mu);font-weight:600}.tab span{display:grid;justify-items:center}.tab .on{color:var(--ink);font-weight:800}.tab .on .i{background:#FFC53D;color:#12315C;border-radius:14px;width:52px;height:30px;padding:3px 0}
.sub{background:var(--c);color:#12315C;height:206px;padding:20px 18px;border-radius:0 0 32px 32px;position:relative;overflow:hidden}.sub .art{position:absolute;left:-10px;bottom:-20px;width:170px;height:170px;transform:rotate(-8deg)}.sub h1{font-size:38px;margin:18px 0 0}.sub p{font-size:17px;font-weight:600}.bk{background:#fff;border-radius:50%;width:42px;height:42px;display:grid;place-items:center}
.sg{display:flex;background:var(--so);border-radius:18px;padding:5px}.sg b{flex:1;text-align:center;padding:8px;border-radius:14px;color:var(--mu);font-size:17px}.sg .on{background:#12315C;color:#fff}
.ls{display:grid;gap:9px}.ls div{display:flex;align-items:center;gap:12px;border:1.500px solid var(--ln);border-radius:20px;padding:10px 12px;font-size:17px}.ls .i{margin-inline-start:auto}.n{width:38px;height:38px;border-radius:13px;background:#D9EDFF;display:grid;place-items:center;font-weight:800;flex:none}.ls .cu{background:#D9EDFF;border-color:#D9EDFF}.ls .cu .n{background:#12315C;color:#fff}.ls .dn .i{color:#14804F}
.qt{background:var(--c);color:#12315C;padding:20px 18px 18px;border-radius:0 0 26px 26px}.pg{height:10px;border-radius:9px;background:#fff9;margin-top:16px}.pg i{display:block;height:10px;border-radius:9px;background:#12315C}.q{padding-top:24px}h2{font-size:30px;margin:4px 0 22px}.rt{position:relative;border-top:3px solid;padding:0 6px 0 4px;margin-right:26px;display:inline-block;line-height:1.300}.rt svg{position:absolute;right:-21px;top:-3px;width:22px;height:40px;overflow:visible}
.ops{display:grid;grid-template-columns:1fr 1fr;gap:12px}.op{height:96px;border-radius:24px;background:var(--so);display:grid;place-items:center;font-size:34px;font-weight:800}.op.ok{background:#BFF0D3;box-shadow:inset 0 0 0 3px #14804F}
.fb{margin-top:18px;background:#E1F6EA;border-radius:24px;padding:16px 18px;font-size:18px}.fb b{color:#14804F;font-size:20px}
.dk{position:absolute;bottom:22px;inset-inline:18px;display:flex;gap:10px}.nx{flex:1;background:#FF7A2F;color:#2B1200;border-radius:22px;text-align:center;font-weight:800;font-size:20px;padding:14px}.s2{border:2px solid var(--ln);border-radius:22px;padding:0 18px;display:grid;place-items:center}
.res{background:var(--y);padding:20px 18px 20px;border-radius:0 0 32px 32px;text-align:center}.res h1{font-size:25px;margin:4px 0 0}.sc{position:relative;width:240px;height:176px;margin:10px auto 0;display:grid;place-content:center}.sc svg{position:absolute;inset:4px 0}.sc b{font-size:76px;line-height:1;font-weight:800}.sc small{font-size:19px;color:#12315C;font-weight:700}
.dt{display:grid;grid-template-columns:repeat(7,1fr);gap:8px}.dt i{height:46px;border-radius:14px;background:#CFF3DE;display:grid;place-items:center;font-weight:700;font-size:17px}.dt .x{background:#FFC7BA}.dt .h{background:#FFE39B}.lg2{display:flex;gap:18px;margin-top:14px;font-size:14px}.lg2 span:before{content:"";display:inline-block;width:14px;height:14px;border-radius:5px;margin-left:6px;vertical-align:-2px;background:#CFF3DE}.lg2 .h:before{background:#FFE39B}.lg2 .x:before{background:#FFC7BA}
.ex{background:#12315C;color:#fff;padding:14px 16px}.f .ex{background:#FFC53D;color:#12315C}.ex small{color:#C9D8EC}.f .ex small{color:#12315C}.ex>:last-child{margin-inline-start:auto}
.rw{display:grid;gap:10px}.rw>div{display:flex;align-items:center;gap:14px;background:var(--so);border-radius:22px;padding:9px 12px;font-size:19px}.rw b{line-height:1.3}.rw>div>.i{margin-inline-start:auto;color:var(--mu)}.sq{background:var(--c);border-radius:16px;width:56px;height:56px;display:grid;place-items:center}.sq .art{width:42px;height:42px}'''
css=re.sub(r'(\.\d)00',r'\1',css)
F='<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@500;600;700;800&display=block">'
H='<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8">'+F
for k,v in P.items():open(f'v{k}.html','w').write(f'{H}<style>{css}</style><body class="{k}">{v}</body></html>')
for n,g in enumerate(['ab','cd','ef'],1):
  open(f'vs{n}.html','w').write(H+'<style>body{margin:0;width:900px;background:#E6E9ED;font-family:"Baloo Bhaijaan 2";color:#12315C;padding:24px 0 30px}main{display:flex;justify-content:center;gap:34px}figure{margin:0;text-align:center;font-size:26px;font-weight:800}iframe{display:block;margin-top:10px;width:390px;height:844px;border:8px solid #12233a;border-radius:44px}</style><main>'+''.join(f'<figure>{T[k]}<iframe src="v{k}.html"></iframe></figure>' for k in g)+'</main></html>')
