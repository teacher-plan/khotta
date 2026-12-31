# مولّد امتحانات الفصل الأول بالصيغة نفسها (٢٣ ديسمبر، منقول من s2/mk_s2.py ومُحدَّث معه ٢٤ ديسمبر): لكل امتحان ملف بيانات {file}.js فيه const Q=[…]
# وسطر بيانات في رأسه: // META {"id":..,"subj":..,"g":..,"year":..,"mins":..,"note":..,"img":..}
# التشغيل: python3 mk_s1.py g6-ar-2025-s1-am …  ← يكتب talib/exams/{file}.html ويحدّث القائمة.
import json,re,sys,os
H=os.path.dirname(os.path.abspath(__file__)); EX=os.path.join(H,'../../../talib/exams')
AR='٠١٢٣٤٥٦٧٨٩'; ar=lambda s:re.sub(r'\d',lambda m:AR[int(m.group())],str(s))
SUBJ={'isl':'التربية الإسلامية','soc':'الدراسات الاجتماعية','math':'الرياضيات','sci':'العلوم','ar':'اللغة العربية','en':'اللغة الإنجليزية','bio':'الأحياء','chem':'الكيمياء','phy':'الفيزياء','matha':'الرياضيات المتقدمة','mathb':'الرياضيات الأساسية','civ':'الحضارة الإسلامية','env':'العلوم البيئية','geoe':'الجغرافيا الاقتصادية','wat':'هذا وطني','geo':'الجغرافيا','hist':'التاريخ'}
GR={5:'الخامس',6:'السادس',7:'السابع',8:'الثامن',9:'التاسع',10:'العاشر',11:'الحادي عشر',12:'الثاني عشر'}
NOTE={'isl':' والآيات الكريمة مكتوبة كما في ورقة الامتحان.','math':'','sci':' أسئلة الرسم في الورقة الأصلية حُوِّلت إلى اختيار يناسب الشاشة.'}
for _k in ('bio','chem','phy','env'): NOTE[_k]=NOTE['sci']
NOTE['matha']=NOTE['mathb']=''
def build(f):
    src=open(os.path.join(H,f+'.js'),encoding='utf8').read()
    M=json.loads(re.search(r'//\s*META\s*(\{.*\})',src).group(1))
    s,g,y=M['subj'],M['g'],M['year']; yy=f"{ar(y)}/{ar(y+1)}"; nm=SUBJ[s]
    per={'am':'الفترة الصباحية','pm':'الفترة المسائية','one':'الدور الأول','r2':'الدور الثاني'}[M.get('per','am')]
    body=re.sub(r'^//\s*META.*\n','',src)
    ex={'id':M['id'],'h1':f"امتحان <em>{nm}</em><br>للصف {GR[g]}",'sub':(f"الفصل الدراسي الأول · الدور الأول ({per})<br>" if not per.startswith('الدور') else f"الفصل الدراسي الأول · {per}<br>")+f"العام الدراسي {ar(y)} / {ar(y+1)}",'mins':M.get('mins',120)}
    if M.get('note'): ex['note']=M['note']
    exs=json.dumps(ex,ensure_ascii=False)[:-1]+',Q}'
    pv=("الأسئلة والصور منقولة" if M.get('img') else "الأسئلة منقولة")+" من امتحان وزارة التربية والتعليم، والدرجات وفق نموذج الإجابة الرسمي."
    if not s.startswith('math'): pv+=" في الأسئلة المقالية تظهر الإجابة النموذجية فتقارن إجابتك بها وتقيّمها بنفسك."
    pv+=NOTE.get(s,'')
    html=f'''<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>اختبار {nm} · {GR[g]} · {yy} · الفصل الأول</title>
<meta name="description" content="امتحان {nm} للصف {GR[g]}، الفصل الدراسي الأول {yy} {'' if per=='الدور الأول' else '('+per+')' if per=='الدور الثاني' else '('+per.replace('الفترة ','')+')'} بصيغة تفاعلية تُصحَّح فوراً.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@500;600;700;800&family=Harmattan:wght@500;600;700&display=swap">
<script src="../kh.js?v=11"></script>
<link rel="stylesheet" href="exam.css?v=9">
</head>
<body>
<div class="wrap">
  <header>
    <a class="brand" href="./" aria-label="رجوع إلى الاختبارات"></a>
    <span class="pill" id="meta"></span>
  </header>
  <div class="bar" aria-hidden="true"><i id="prog"></i></div>
  <main id="app"></main>
  <p class="note">{pv}</p>
  <p class="by">إعداد: أ. عيسى الحارثي</p>
</div>
<div class="dock"><div class="in2" id="dock"></div></div>
<script>
const P='img/{M['id']}/';
const IMG=(n,alt,w)=>`<img class="fig" src="${{P}}${{n}}.webp" alt="${{alt}}"${{w?` style="width:${{w}}px"`:''}} loading="lazy">`;
const MDL='(تقبل الإجابة بما تفيد المعنى)';
{body.strip()}
window.EXAM={exs};
</script>
<script src="pv.js"></script>
<script src="exam.js?v=10"></script>
</body>
</html>
'''
    open(os.path.join(EX,f+'.html'),'w',encoding='utf8').write(html)
    # القائمة
    n=len(re.findall(r'^(\{m:|TF\()',body,flags=re.M)); tot=M.get('total') or round(sum(float(x) for x in re.findall(r'^\{m:([\d.]+)',body,flags=re.M)),2)
    tot=int(tot) if float(tot).is_integer() else tot
    extra=' · '.join(x for x in [M.get('tag','')] if x)
    a=f'    <a class="ex" href="{f}"><span class="g">{ar(g)}</span><div><b>{nm} · الصف {GR[g]}</b><span>{yy} · {per}{" · "+extra if extra else ""} · {ar(n)} مفردة · {ar(tot)} درجة</span></div><span class="go" aria-hidden="true">←</span></a>\n'
    ip=os.path.join(EX,'index.html'); I=open(ip,encoding='utf8').read()
    pat=rf'    <a class="ex" href="{re.escape(f)}">.*\n'
    I=re.sub(pat,lambda _:a,I,count=1) if re.search(pat,I) else I.replace('  </nav>',a+'  </nav>',1)
    open(ip,'w',encoding='utf8').write(I)
    print(f,n,'items')
for f in sys.argv[1:]: build(f)
