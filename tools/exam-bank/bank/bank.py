#!/usr/bin/env python3
"""مخزن أسئلة الامتحانات النهائية — فحص وقصّ وتقرير.
  bank.py lessons 5                    يجلب دروس الصف (كل المواد والفصول) إلى lessons/g5.json
  bank.py crop  items/g5-math-s2/X.json ملف.pdf     يقصّ الرسوم (fb) إلى fig/
  bank.py px    items/…/X.json          يحوّل px=[صفحة الملف، س١، ص١، س٢، ص٢] المقروءة من صورة sheet.py كما تُعرض إلى fb. اللوحة «2 900» افتراضاً، و«4 700» (ثماني صفحات) بإضافة 574 812
  bank.py check [g5-math-s2]           يفحص كل الامتحانات (يخرج برمز ١ عند خطأ)
  bank.py report g5-math-s2            عدد الأسئلة لكل درس
صيغة ملف الامتحان: انظر README.md
"""
import json,sys,os,glob,re,subprocess,tempfile,collections,urllib.request
H=os.path.dirname(os.path.abspath(__file__)); R=lambda *a:os.path.join(H,*a)
T={'mcq','short','fill','tf','match','order','table','explain','creative','long'}
SUBJ={'math':'الرياضيات','sci':'العلوم','ar':'اللغة العربية','en':'اللغة الإنجليزية','isl':'التربية الإسلامية','soc':'الدراسات الاجتماعية',
 'phy':'الفيزياء','chem':'الكيمياء','bio':'الأحياء'}
SEM={'s1':'الفصل الأول','s2':'الفصل الثاني'}
load=lambda p:json.load(open(p,encoding='utf-8'))
norm=lambda s:re.sub(r'[\W_ـ\u064b-\u0652]+','',re.sub('[إأآ]','ا',str(s)).translate(str.maketrans('٠١٢٣٤٥٦٧٨٩','0123456789')))

def lessons(g):
    c=open(R('../../../cycle1.html'),encoding='utf-8').read()
    k=re.search(r"SUPABASE_ANON_KEY *= *'([^']+)'",c)[1]; u=re.search(r"SUPABASE_URL *= *'([^']+)'",c)[1]
    q=urllib.request.Request(u+'/functions/v1/talib',json.dumps({'action':'catalog','grade':int(g)}).encode(),
      {'Content-Type':'application/json','apikey':k,'Authorization':'Bearer '+k,'User-Agent':'khotta-bank'})
    d=json.load(urllib.request.urlopen(q,timeout=50)); json.dump(d,open(R('lessons',f'g{g}.json'),'w'),ensure_ascii=False,indent=0)
    for s,v in d['subjects'].items(): print(s,{a:sum(len(x['lessons']) for x in b) for a,b in v.items()})
def lmap(key):
    U=load(R('units.json'))                          # مادة بلا دروس في المنهج: موضوعات من units.json بدل الدروس
    if key in U: return {i:('موضوع',t) for i,t in U[key]['units']}
    g,s,sem=key.split('-'); d=load(R('lessons',g+'.json'))['subjects']; name=load(R('subjects.json')).get(s) or SUBJ[s]
    return {l['id']:(u['unit'],l['lesson']) for u in d[name][SEM[sem]] for l in u['lessons']}

def dump(e):
    h={k:v for k,v in e.items() if k!='q'}
    return json.dumps(h,ensure_ascii=False,separators=(',',':'))[:-1]+',"q":[\n'+',\n'.join(json.dumps(q,ensure_ascii=False) for q in e['q'])+'\n]}\n'
def px(f,W=811.5,H=1148):
    W,H=float(W),float(H)
    e=load(f)
    for q in e['q']:
        if 'px' not in q: continue
        if 'pw' in q: W,H=q.pop('pw')          # pw: [عرض، ارتفاع] صفحة هذه اللوحة، ولما بعدها
        p,a,b,c,d=q.pop('px'); ox=W*int((a+c)/2//W); oy=H*int((b+d)/2//H)
        q['fb']=[p]+[max(0,min(1000,round(v))) for v in ((a-ox)/W*1000,(b-oy)/H*1000,(c-ox)/W*1000,(d-oy)/H*1000)]
    open(f,'w',encoding='utf-8').write(dump(e))

def crop(f,pdf):
    from PIL import Image,ImageChops
    e=load(f); k=os.path.basename(os.path.dirname(f)); out=R('fig',k); os.makedirs(out,exist_ok=True); eid=e['id']
    pg=sorted({q['fb'][0] for q in e['q'] if q.get('fb')}|{b[0] for q in e['q'] for b in q.get('ab',[])})
    with tempfile.TemporaryDirectory() as t:
        for p in pg: subprocess.run(['pdftoppm','-r','170','-f',str(p),'-l',str(p),'-singlefile','-png',pdf,f'{t}/{p}'],check=True)
        for q in e['q']:                                   # ab: مواضع رسم الإجابة في النموذج [[صفحة،…]،…] → {id}-{n}a.webp
            if not q.get('ab'): continue
            A=[]
            for p,a,b,c,d in q['ab']:
                im=Image.open(f'{t}/{p}.png').convert('RGB'); w,h=im.size; A.append(im.crop((int(a*w/1000),int(b*h/1000),int(c*w/1000),int(d*h/1000))))
            im=Image.new('RGB',(max(x.width for x in A),sum(x.height+8 for x in A)),'white'); y=0
            for x in A: im.paste(x,(0,y)); y+=x.height+8
            if im.width>720: im=im.resize((720,int(im.height*720/im.width)))
            im.save(f"{out}/{eid}-{q['n']}a.webp",quality=62)
        for q in e['q']:
            if not q.get('fb'): continue
            p,a,b,c,d=q['fb']; im=Image.open(f'{t}/{p}.png').convert('RGB'); w,h=im.size
            im=im.crop((int(a*w/1000),int(b*h/1000),int(c*w/1000),int(d*h/1000)))
            if e.get('wm'): im=im.point(lambda v:255 if v>195 else v)   # wm: ورقة عليها علامة مائية باهتة
            if e.get('ph'):                                 # ph: صورة هاتف — تُقسم على الإضاءة فتبيضّ الخلفية ويسودّ الحبر
                from PIL import ImageFilter,ImageMath
                L=im.convert('L'); k=max(1,min(L.size)//40); bg=L.resize((max(1,L.width//k),max(1,L.height//k)),Image.BOX).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(4)).resize(L.size)
                n=ImageMath.lambda_eval(lambda a:a['convert'](a['min'](a['a']*255/(a['b']+1),255),'L'),a=L,b=bg)
                im=n.point(lambda v:255 if v>222 else max(0,int((v-60)*1.35))).convert('RGB')
            for m in q.get('mk',[]):                       # mk: مستطيلات تُبيَّض (نصّ مجاور) بألف القصاصة
                im.paste('white',(int(m[0]*im.width/1000),int(m[1]*im.height/1000),int(m[2]*im.width/1000),int(m[3]*im.height/1000)))
            g=im.convert('L').point(lambda v:1 if v<150 else 0); W0,H0=im.size
            edge=[s for s,x in (('يسار',(0,0,3,H0)),('يمين',(W0-3,0,W0,H0)),('أعلى',(0,0,W0,3)),('أسفل',(0,H0-3,W0,H0))) if sum(g.crop(x).tobytes())>4]
            if edge: print(f"  ⚠ س{q['n']}: حبرٌ على الحافة ({'، '.join(edge)}) — وسّع fb أو ضيّقه")
            bb=ImageChops.difference(im,Image.new('RGB',im.size,'white')).convert('L').point(lambda v:255 if v>24 else 0).getbbox()
            if bb: im=im.crop((max(0,bb[0]-6),max(0,bb[1]-6),min(im.width,bb[2]+6),min(im.height,bb[3]+6)))
            if im.width>720: im=im.resize((720,int(im.height*720/im.width)))
            im.save(f"{out}/{eid}-{q['n']}.webp",quality=62)
    P=[f"{out}/{eid}-{q['n']}{x}.webp" for q in e['q'] for x,k in (('','fb'),('a','ab')) if q.get(k)]          # ورقة مراجعة بالعين
    if P:
        W,Hh,c=300,230,5; sh=Image.new('RGB',(W*c,Hh*((len(P)+c-1)//c)),'#dde')
        from PIL import ImageDraw
        for i,x in enumerate(P):
            im=Image.open(x); im.thumbnail((W-8,Hh-24)); sh.paste(im,(i%c*W+4,i//c*Hh+20)); ImageDraw.Draw(sh).text((i%c*W+4,i//c*Hh+4),x.split('-')[-1],fill='red')
        r=os.environ.get('OUT','/tmp')+f'/crop-{eid}.jpg'; sh.save(r); print(len(P),'رسم؛ ورقة المراجعة',r)

def check(only=None):
    bad=0; tot=0; seen={}
    for d in sorted(glob.glob(R('items','*'))):
        k=os.path.basename(d)
        if only and k!=only: continue
        L=lmap(k)
        for f in sorted(glob.glob(d+'/*.json')):
            e=load(f); E=[]; ids=set()
            for a in ('id','year','session','src','total','q'):
                if a not in e: E.append(f'حقل ناقص {a}')
            s=sum(q.get('m',0) for q in e['q'])
            if abs(s-e['total'])>.01 and not e.get('sum_note'): E.append(f'مجموع الدرجات {s} لا {e["total"]}')
            for q in e['q']:
                n=str(q.get('n')); w=lambda x:E.append(f'س{n}: {x}')
                if n in ids: w('رقم مكرّر')
                ids.add(n); tot+=1
                if q.get('t') not in T: w('نوع غير معروف '+str(q.get('t')))
                if q.get('l') not in L and not q.get('nl'): w(f"درس غير موجود {q.get('l')} (أو nl: سبب عدم النسبة)")
                if not str(q.get('s','')).strip() or not str(q.get('an','')).strip(): w('نص أو إجابة ناقصة')
                if q.get('a') not in ('AO1','AO2','AO3',''): w('هدف التقويم a')
                if q.get('v') not in ('L','M','H',''): w('الصعوبة v')
                if q.get('t')=='mcq' and not q.get('pt'):
                    if len(q.get('c',[]))<3: w('بدائل ناقصة')
                    elif norm(q['an']) not in [norm(x) for x in q['c']] and not q.get('ci'): w('الإجابة ليست من البدائل')
                if (q.get('fb') or q.get('fi')) and not os.path.exists(R('fig',k,f"{e['id']}-{n}.webp")): w('الرسم لم يُقصّ')
                if q.get('ab') and not os.path.exists(R('fig',k,f"{e['id']}-{n}a.webp")): w('رسم الإجابة لم يُقصّ')
                if re.search('الشكل|الرسم|الجدول|المجاور|الصورة|المخطط|picture|graph',str(q.get('s',''))) and not (q.get('fb') or q.get('f') or q.get('tb') or q.get('nf')): w('يذكر شكلاً بلا fb/f/tb')
                z=norm(q.get('s','')+''.join(map(str,q.get('pt',[])))+''.join(map(str,q.get('c',[]))))
                if len(z)>25 and not q.get('fb') and z in seen and seen[z]!=e['id'] : print(f"  مكرّر: {e['id']} س{n} = {seen[z]}")
                seen.setdefault(z,e['id'])
            print(('✗' if E else '✓'),k,e['id'],len(e['q']),'سؤالاً',s,'درجة'); [print('   ',x) for x in E]; bad+=bool(E)
    print('المجموع',tot,'سؤالاً'); sys.exit(bool(bad))

def report(k):
    L=lmap(k); C=collections.Counter(); X=0; F=glob.glob(R('items',k,'*.json'))
    for f in F:
        for q in load(f)['q']:
            if q.get('nl'): X+=1
            else: C[q['l']]+=1
    print(k,len(F),'امتحاناً',sum(C.values()),'سؤالاً منسوباً، و',X,'بلا درس')
    for i,(u,l) in L.items(): print(f"{'⚠' if C[i]<5 else ' '} {C[i]:3d}  {i}  {u} | {l}")

if __name__=='__main__': globals()[sys.argv[1]](*sys.argv[2:])
