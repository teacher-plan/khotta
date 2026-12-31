"""من مخزن الأسئلة (bank/items قراءة فقط، وbank1/items للفصل الأول) إلى اختبار تفاعلي في خُطّة الطالب (٢٨ ديسمبر).
  python3 from_bank.py g9-math-s2 g10-phy-s2 …   ← كل امتحان في المجموعة ليس في talib/exams بعد
  python3 from_bank.py g9-math-2023-s2-am …      ← امتحان بعينه (ويُعاد بناؤه إن كان من هذا المحوّل)
لا يُدخل: امتحاناً بلا نموذج إجابة رسمي (an_by)، ولا أسئلة الحفظ (كتابة الآيات والحديث).
التصحيح الآلي حيث الإجابة محدّدة (اختيار، صح/خطأ، قوائم، ترتيب، ناتج عددي)، والباقي يقارنه الطالب بالإجابة النموذجية."""
import json,os,re,sys,glob,html,shutil
H=os.path.dirname(os.path.abspath(__file__)); B=H+'/bank'; EX=H+'/../../talib/exams'
ar=lambda s:re.sub(r'\d',lambda m:'٠١٢٣٤٥٦٧٨٩'[int(m[0])],str(s)); EN=str.maketrans('٠١٢٣٤٥٦٧٨٩٫−','0123456789.-')
SUBJ={'isl':'التربية الإسلامية','soc':'الدراسات الاجتماعية','math':'الرياضيات','ar':'اللغة العربية','en':'اللغة الإنجليزية','bio':'الأحياء','chem':'الكيمياء','phy':'الفيزياء','matha':'الرياضيات المتقدمة','mathb':'الرياضيات الأساسية','civ':'الحضارة الإسلامية','env':'العلوم البيئية','geoe':'الجغرافيا الاقتصادية','wat':'هذا وطني','geo':'الجغرافيا','hist':'التاريخ','ens':'اللغة الإنجليزية (اختياري)','fr':'اللغة الفرنسية','de':'اللغة الألمانية','art':'الفنون التشكيلية','sport':'الرياضة المدرسية','mus':'المهارات الموسيقية'}
LET=dict(isl='i',soc='s',math='m',ar='a',en='e',bio='b',chem='k',phy='p',civ='c',geoe='g',matha='ma',mathb='mb',env='r',wat='w',geo='gg',hist='h',ens='es',fr='fr',de='de',art='t',sport='sp',mus='u')
GR={9:'التاسع',10:'العاشر',11:'الحادي عشر',12:'الثاني عشر'}
MIN={9:dict(ar=120,isl=120),10:dict(ar=180,math=150,en=150),11:dict(ar=180,en=150,matha=150,mathb=150,phy=150,chem=150,bio=150,env=150),12:dict(isl=180,ar=180,mathb=180,matha=180,phy=180,chem=180,bio=180,en=180,ens=180,env=180,geo=180,hist=180,wat=180)}
GOV={'dhh':'الظاهرة','jbt':'جنوب الباطنة','sbt':'شمال الباطنة','dhf':'ظفار','mct':'مسقط','jsh':'جنوب الشرقية','bur':'البريمي','nbt':'شمال الباطنة','gov':''}
A='ء-يٱ'; BAR=re.compile(f'[{A}]')
# ══ النصّ: رموز المخزن ← HTML ══
def grp(s,i):          # نهاية القوس المعقوف
    d=0
    for j in range(i,len(s)):
        d+=(s[j]=='{')-(s[j]=='}')
        if d==0:return j
    return -1
def tok(s):
    o='';i=0
    while i<len(s):
        c=s[i]
        if c in '^_√' and s[i+1:i+2]=='{' and (j:=grp(s,i+1))>0:
            x=tok(s[i+2:j]); o+={'^':f'<sup>{x}</sup>','_':f'<sub>{x}</sub>','√':f'<span class="mrt"><span class="mrs">√</span><span class="mrv">{x}</span></span>'}[c]; i=j+1; continue
        if c=='{' and (j:=grp(s,i))>0:
            x=s[i+1:j]; d=0;k=-1
            for n,z in enumerate(x):
                d+=(z in '{(')-(z in '})')
                if z=='/' and d==0:k=n;break
            o+=f'<span class="fr"><i>{tok(x[:k])}</i><i>{tok(x[k+1:])}</i></span>' if k>0 else '{'+tok(x)+'}'; i=j+1; continue
        if c=='⟨' and (j:=s.find('⟩',i))>0:
            P=s[i+1:j].split('؛')
            o+='<span style="display:inline-flex;align-items:center;vertical-align:middle;direction:rtl"><span style="font-size:2em;font-weight:300">(</span><span style="display:inline-grid;text-align:center;line-height:1.2">'+''.join(f'<span>{tok(p.strip())}</span>' for p in P)+'</span><span style="font-size:2em;font-weight:300">)</span></span>' if len(P)>1 else '('+tok(P[0])+')'; i=j+1; continue
        if c=='⟦' and (j:=s.find('⟧',i))>0:     # مصفوفة: الصفوف بـ«؛» والأعمدة بـ«،» من اليمين
            R=[r.split('،') for r in s[i+1:j].split('؛')]; bd='border:solid;border-width:1.5px 1.5px 1.5px 0;width:6px;align-self:stretch'
            o+=f'<span style="display:inline-flex;align-items:center;vertical-align:middle;direction:rtl;margin:3px 2px"><span style="{bd}"></span><span style="display:inline-grid;grid-template-columns:repeat({len(R[0])},auto);gap:0 .7em;text-align:center;line-height:1.4;padding:2px 5px">'+''.join(f'<span>{tok(x.strip())}</span>' for r in R for x in r)+f'</span><span style="{bd};transform:scaleX(-1)"></span></span>'; i=j+1; continue
        if c=='√' and (m:=re.match(r'√([٠-٩0-9]+|[ء-ي])',s[i:])): o+=f'<span class="mrt"><span class="mrs">√</span><span class="mrv">{m[1]}</span></span>'; i+=len(m[0]); continue
        o+=html.escape(c,quote=False); i+=1
    return o
NUC=r"\^\{[A-Z0-9]+\}_\{[A-Z0-9]+\}(?=[A-Z])"   # رمز النويدة: عدد كتلي وعدد ذري قبل الرمز
LAT=re.compile(r"(?:"+NUC+r")?[A-Za-zΑ-ωℓ0-9(+\-−\[|√][A-Za-zΑ-ωℓ0-9٠-٩+\-−=≈≠≤≥<>×÷·→⇌↑↓^_{}()\[\]/.,:'°%|√ΔµΩ∝±⊖⦵ ]*[A-Za-zΑ-ωℓ0-9)}\]°%|Ω]|"+NUC+"[A-Z][a-z]?")
def ltr(s):            # العبارات اللاتينية أو العددية الغربية داخل سطر عربي تُعزل ليثبت ترتيبها
    def f(m):
        x=m[0]
        if any(x.count(a)!=x.count(b) for a,b in('()','{}','[]')): return x
        lat=re.search('[A-Za-zΑ-ω]',x) and re.search(r'[ ^_{=+×÷→/(\-−]',x); dig=re.search('[0-9]',x) and re.search(r'[=×÷^/+]|\d\s*[−-]\s*\d',x) and not re.search('[٠-٩]',x)
        if re.fullmatch(r'\s*[−+±-]\s*[0-9][0-9.,]*%?\s*',x): dig=1     # عدد بإشارة وحده: تثبت الإشارة يساره
        return '\x01'+x+'\x02' if lat or dig else x
    return LAT.sub(f,s)
def line(s,en=False):
    if en: r=tok(s)
    elif not BAR.search(s) and re.search('[A-Za-zΑ-ω]|[0-9].*[=×÷/]|^[−+±-] ?[0-9]',s): r='<bdi dir="ltr">'+tok(s)+'</bdi>'
    else: r=tok(ltr(s)).replace('\x01','<bdi dir="ltr">').replace('\x02','</bdi>')
    return r.replace('____','<span class="blank">……</span>') if '____' in r else r
def T(s,en=False):
    s=re.sub(r'_{3,}','____',str(s)).strip()
    r='<br>'.join(line(x,en) for x in s.split('\n'))
    return re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',re.sub(r'(?<=\S) {4}(?=\S)','\u2003\u2003',r))   # فاصل الشطرين
def tbl(R,en=False):
    if len(R) in(2,3) and len({len(x) for x in R})==1 and len(R[0])>=5: R=[list(x) for x in zip(*R)]      # جدول عريض من صفّين ← عمودان، فلا يُقصّ على الهاتف
    w=max(map(len,R)); hd=len(R)>1
    return '<table class="tbl"'+(' style="font-size:.8em"' if w>4 or w>2 and re.search(r'× 10\^|\]\^\{',str(R)) else '')+'>'+''.join('<tr>'+''.join((f'<th>{T(c,en)}</th>' if i==0 and hd else f'<td>{T(c,en) or "……"}</td>') for c in r)+'</tr>' for i,r in enumerate(R))+'</table>'
plain=lambda s:re.sub(r'\*\*|[ًٌٍَُِّْـ]','',s).strip(' .:؛،')
LAB=re.compile(r'^\((?:[أ-ي]|هـ|[a-z٠-٩0-9]+)\)\s*')
# ══ ناتج عددي وحيد؟ ══
NUM=r'[−-]?[٠-٩0-9]+(?:[٫.][٠-٩0-9]+)?'
def number(q,math):
    s=q['s']; an=q['an']
    if q.get('pt') or q.get('tb') or not re.search(r'احسب|أوجد|كم |ما قيمة|ما مقدار|ما عدد|قيمة ',s) or re.search(r'فسّ?ر|وضّ?ح (?!خط)|علّ?ل|اشرح|أثبت|بيّ?ن|قارن|ارسم|اكتب|حدّ?د|معادلة|بدلالة|صيغة|إحداثي|أبسط صورة|أن:|نسبة|النسبة|حلول| و(?:أوجد|احسب|ما |كم )|ثم',s): return None
    if re.search(r'(^|\n|\s)أو(:|\s)|أي (قيمة|إجابة|عدد)|بين|تقريب',an): return None
    L=[x.strip() for x in an.split('\n') if x.strip()]; z=L[-1].rstrip('.').strip()
    m=re.search(rf'(?:^|[=≈])\s*({NUM})\s*([^=≈٠-٩0-9{{}}√^π،,()؛:]{{0,18}})$',z)
    if not m or (len(L)>1 and '=' not in z and '≈' not in z) or '±' in an: return None
    if len(L)>1 and sum(1 for x in L if '=' not in x and '≈' not in x)>0: return None
    if re.search(r'[A-Za-zء-ي]_?\{?.?\}?\s*=\s*[^=]*[،,]\s*\S+\s*=',z): return None
    v=float(m[1].translate(EN)); u=m[2].strip(); dec=len(m[1].translate(EN).split('.')[1]) if '.' in m[1].translate(EN) else 0
    if BAR.search(u) and len(u.split())>3: return None
    tol=0 if math and not dec and '≈' not in z else max(abs(v)*.01,min(.5*10**-dec,abs(v)*.04) if dec and not math else 0)
    p=dict(l='الناتج =',a=int(v) if v==int(v) else v)
    if tol:p['tol']=round(tol+1e-9,6)
    if v<0 or math:p['neg']=1
    if u and '__' not in s:p['u']=T(u)
    elif u:p['u']=T(u)
    return [p]
def opts_in(s,vals):   # الخيارات المذكورة في السؤال بين قوسين
    for m in re.findall(r'\(([^()]{5,400})\)',s):
        for sep in(r'\s+[–-]\s+',r'\s*،\s*',r'\s*/\s*',r'\s+أم\s+',r'\s+أو\s+'):
            O=[x.strip(' .') for x in re.split(sep,m) if x.strip()]
            if len(O)>1 and len(set(O))==len(O):
                r=[]
                for v in vals:
                    h=[o for o in O if plain(o)==plain(v)]
                    if len(h)!=1:break
                    r.append(h[0])
                else:return O,r
    return None
GEN={'بمقدار','يمد','تفاعل','غاز','محلول','عملية','خيال','جهاز','نوع','مقومات','رمز','دولة','مدينة','نهر','طباق','محول','ملف','الملف'}
# إجابة قصيرة محدّدة (مصطلح أو رمز): تُصحَّح آلياً بمطابقة الكلمة
def acc(a,s,g):
    if re.search('علّ?ل|فسّ?ر|لماذا|اشرح|وضّ?ح|صف |ارسم|قارن|اقترح|مثال|رأيك|عبّ?ر|برأيك|استنتج|ما أثر|دلالة|وظّ?ف|اذكر (?:اثن|سبب|أثر)|صوّ?ب|أعرب|ضبط|اضبط',s) or re.search('المعنى|يقبل|يُقبل',g) or '﴿' in a or '\n' in a or '،' in a or re.match('(يضع|يرسم|يكتب|يحدد|تحديد|رسم|يظلل) ',a): return None
    x=re.sub(r'[()]',' أو ',re.sub(r'\*\*','',a)); V=[z.strip(' .:؛،') for z in re.split(r'\s+أو:?\s+|\s*/\s*',x)]; V=[z for z in V if z]
    if not V or any(len(z.split())>3 or not re.fullmatch(f'[{A}\u064b-\u0652 ]+|[A-Z]',z) or len(z)<3 and not re.fullmatch('[A-Z]',z) for z in V): return None
    if any(re.match('(لا|نعم|غير|تتغير|يتغير|تزداد|تقل|يزداد|يقل|أكبر|أقل)( |$)',z) for z in V): return None
    r=[];q=plain(s).split()
    for z in V:
        W=[w for w in z.split() if plain(w) not in('في','من','على','إلى','عن','هو','هي')]
        W=[re.sub('^و(?=.{4})','',w) if k else w for k,w in enumerate(W)]; W=[w for w in W if plain(w) not in q and plain(w) not in GEN] or W; W=[w[:-2] if w.endswith(('اً','ًا')) else w for w in W]
        if not W or len(W)>2 or any('لا '+w in plain(s) for w in map(plain,W)): return None
        r.append(W if len(W)>1 else W[0])
        if 'الهادي' in W:r.append('الهادئ')
    return r
RUB=json.load(open(H+'/en/rub.json',encoding='utf8'))
def conv(q,sj,en):
    t=q['t'];m=q['m'];an=q['an'].strip();s=q['s'];L=[x.strip() for x in an.split('\n') if x.strip()];g=q.get('g','');o={'m':m}
    note=[T(g,False)] if g and not(sj in('fr','de') and t=='mcq') else []
    if q.get('fl'):note.append('تنبيه: '+T(q['fl']))
    math=sj.startswith('math')
    if t=='mcq':
        o.update(k='mc',o=[T(c,en) for c in q['c']],a=q['c'].index(q['an']),s=note)
        if max(len(plain(c)) for c in q['c'])>26:o['one']=1
        return o,s
    if sj in('fr','de') and t=='creative':      # سلّم الورقة نفسها من حقل g
        mn=re.search(r'(\d+)\s+(?:mots|Wörter)',s); rb=[[int(a),b.strip()] for a,b in re.findall(r'(\d) = ([^;.]+)',g)]; assert len(rb)>=m,(q['n'],g)
        if q.get('pt'): s+='\n'+'\n'.join(f'{i}. {x}' for i,x in enumerate(q['pt'],1))
        o.update(k='wr',rub=[x for x in rb if x[0]],model=T(an,True),s=[],rows=8 if m<5 else 11)
        if mn:o['min']=int(mn[1])
        return o,s
    if en and (t in('creative','long')) and m>=5:
        r='story' if re.search('story|narrat',s,re.I) else 'opinion' if re.search('Do you agree|both sides',s) else 'msg' if m==10 and not re.search('chart|graph',s) else 'info' if re.search('graph|chart|table|information|describ',s,re.I) else 'opinion'
        mn=re.search(r'(\d+) words',s); o.update(k='wr',min=int(mn[1]) if mn else 80,rub=RUB[r] if RUB[r][0][0]>=m else [[a*m//5,b] for a,b in RUB[r]],model=T(an,True),s=[]); return o,s
    if t=='tf' and not en and an in('صحيحة','خطأ') and not re.search('صوّ?ب|صحّ?ح ',s): o.update(k='mc',o=['صحيحة','خطأ'],a=0 if an=='صحيحة' else 1,s=note); return o,s
    if en and t=='tf': o.update(k='mc',o=['True','False'],a=0 if an.lower().startswith('t') else 1,s=note); return o,s
    # صواب/خطأ في جدول
    if t=='table' and q.get('tb') and len(q['tb'][0])==3 and {plain(x) for x in q['tb'][0][1:]}<={'صواب','خطأ','صح','نعم','لا'} and len(L)==len(q['tb'])-1:
        c=[plain(x) for x in q['tb'][0][1:]]; r=[plain(LAB.sub('',x).split(':')[-1]) for x in L]
        if all(x in c for x in r):
            o.update(k='yn',cols=c,p=[dict(l=T(z[0]),a=1 if x==c[0] else 0) for z,x in zip(q['tb'][1:],r)],s=note)
            if not re.search('الإجابتان|جميع|لا تُ?جزّ?أ|كاملة',g):o['each']=1
            return {**o,'_notb':1},s
    if q.get('sel'):
        o.update(k='sels',opts=[T(x) for x in q['sel']],p=[dict(l=T(a),a=T(LAB.sub('',b))) for a,b in zip(q.get('pt') or [''],L)],s=note,each=1); assert all(p['a'] in o['opts'] for p in o['p']),(q['n'],o); return o,s
    P=None
    if q.get('pt') and len(q['pt'])==len(L): P=[(a,LAB.sub('',b)) for a,b in zip(q['pt'],L)]
    # «العنوان: الإجابة» حيث العنوان مذكور في السؤال أو الجدول
    ctx=plain(s+' '+' '.join(c for r in q.get('tb',[]) for c in r))
    if not P and len(L)>1:
        R=[re.match(r'^(.{1,90}?)\s*:\s*(.+)$',x) for x in L]
        if all(R) and all(plain(r[1]) in ctx for r in R): P=[(r[1],r[2]) for r in R]
    if t=='order':
        R=[re.match(r'^\(([٠-٩])\)\s*(.+)$',x) for x in L]; it=None
        if len(L)>2 and all(R): it=[r[2] for r in sorted(R,key=lambda r:int(r[1].translate(EN)))]
        elif len(L)==1 and len(re.split(r'\s*[،←>]\s*',an))>2 and not re.search('[=٠-٩]',an): it=re.split(r'\s*[،←>]\s*',an)
        if it:
            o.update(k='order',items=[T(re.sub(r'\s*\([^()]*(?:م|م\.)\)$','',x)) for x in it],s=note)
            if re.search('لكل',g):o['each']=1
            else:o['full']=1
            return o,re.sub(r'\n\(\s*\)[^\n]*','',s)
    if P:
        n=len(P);r=opts_in(s+' '+' '.join(c for z in q.get('tb',[])[:1]+[z[:1] for z in q.get('tb',[])] for c in z),[b for _,b in P])
        if r: o.update(k='sels',opts=[T(x) for x in r[0]],p=[dict(l=T(a),a=T(b)) for (a,_),b in zip(P,r[1])],s=note,each=1); return o,s
        if t=='match' and len({b for _,b in P})==n and all(plain(b) in ctx for _,b in P):
            O=sorted((b for _,b in P),key=lambda x:sum(map(ord,x))%97); o.update(k='sels',opts=[T(x) for x in O],p=[dict(l=T(a),a=T(b)) for a,b in P],s=note,each=1); return o,s
        WM=q.get('ptm') or [round(m/n,4)]*n; o.update(k='txt',p=[dict(l=T(a,en),a=T(b,en),m=w_,**({'acc':c} if not en and (c:=acc(b,s+' '+a,g)) else {})) for (a,b),w_ in zip(P,WM)],s=note); return o,s
    if t=='match' and len(L)==1 and en and re.search(r'^[A-H]\.',an): return {**o,'_let':an[0]},s
    if q.get('nm'):    # نواتج عددية مكتوبة: [العنوان، القيمة، الوحدة، سماحية؟]، وmm توزيع الدرجة
        N=q['nm']; W=q.get('mm') or [m/len(N)]*len(N); p=[]
        for (lb,v,u,*tl),w in zip(N,W):
            z=dict(l=T(lb),a=v,m=round(w,4)); tol=tl[0] if tl else (0 if math and v==int(v) else abs(v)*.01)
            if tol:z['tol']=round(tol+1e-9,8)
            if v<0 or math:z['neg']=1
            if u:z['u']=T(u)
            p.append(z)
        o.update(k='nums',p=p,s=[T(z) for z in L]+note)
        if len(N)>1:o['steps']=m
        return o,s
    x=number(q,math)
    if x: o.update(k='nums',p=x,s=[T(z) for z in L]+note); return o,s
    # فراغات متعددة، أو نقاط متعددة لكل منها درجة
    bl=len(re.findall(r'_{3,}',s)); C=re.split(r'\s+[،,]\s+|\s*؛\s*',an)
    if t=='fill' and bl>1 and len(L)==1 and len(C)==bl: K=C
    elif len(L)>1 and t in('short','explain','fill','creative','table','long') and m/len(L) in(.5,1,2) and not re.search('يُ?كتفى',g) and not any('=' in z or '→' in z or z.startswith(('أو','ثم','لأن','و')) for z in L) and not re.search('احسب|أوجد|حل المعادلة|بسّ?ط',s): K=[LAB.sub('',z) for z in L]
    else: K=None
    if q.get('ac'): o.update(k='txt',p=[dict(l='',a=T(an,en),m=m,acc=q['ac'],rows=1)],s=note); return o,s
    draw=re.search(r'ارسم|أكمل (?:ال)?رسم|مثّ?ل بيان|ظلّ?ل|حدّ?د على|ضع على',s)
    if K: o.update(k='txt',p=[dict(l=f'({ar(i+1)})',a=T(z,en),m=round(m/len(K),4)) for i,z in enumerate(K)],s=note)
    if K and t=='fill' and bl>1 and not en:
        for z,p in zip(K,o['p']):
            if c:=acc(z,s,g):p['acc']=c
    else:
        p=dict(l='ارسم في دفترك، ثم اكتب هنا وصفاً قصيراً لرسمك:' if draw else '',a=T(an,en),m=m)
        if en and t in('fill','short'):
            c=[re.sub(r'\s+',' ',re.sub(r'\([^)]*\)','',z)).strip() for z in re.split(r'\s*/\s*|\s+or\s+',an)]
            if all(re.fullmatch(r"[A-Za-z][A-Za-z' -]{3,30}",z) and len(z.split())<4 for z in c):p['acc']=[w if len(w)>1 else w[0] for w in ([x for x in z.split() if x.lower() not in('a','an','the')] or z.split() for z in c)]
            p['rows']=1
        elif not en and t in('short','fill') and not draw and (c:=acc(an,s,g)):p['acc']=c;p['rows']=1
        elif len(an)>160:p['rows']=4
        o.update(k='txt',p=[p],s=note)
    return o,s
def js(v): return json.dumps(v,ensure_ascii=False).replace('</','<\\/')
def build(f):
    d=json.load(open(f,encoding='utf8'))
    for q in d['q']:
        if isinstance(q.get('tb'),dict): q['tb']=[q['tb']['h']]+q['tb']['r']      # صيغة {h,r}
    g0,sj,y,sem,*per=d['id'].split('-'); BB=f.split('/items/')[0]; g=int(g0[1:]); en=sj in('en','ens','fr','de'); key=f'{g0}-{sj}-{sem}'; FS='الفصل الدراسي '+('الأول' if sem=='s1' else 'الثاني'); FN=FS.replace('الدراسي ','')
    if d.get('an_by'): return print('بلا نموذج رسمي:',d['id'])
    one=g>=10 and per==['am'] and (y!='2022' or g==12) and not d.get('gov') and d['by']=='ministry'
    name=f"{g0}-{sj}-{y}-{sem}"+('' if one else '-'+'-'.join(per)); eid=f"{g0}{'c' if sj=='chem' and sem=='s1' else LET[sj]}-{y[2:]}{sem}{'' if one else ''.join(per)}"
    if any(f'"{eid}"' in open(x,encoding='utf8').read() for x in glob.glob(f'{EX}/{g0}-*.html') if not x.endswith(f'/{name}.html')): eid+='x'   # المعرّف مستعمل في اختبار آخر
    if os.path.exists(f'{EX}/{name}.html') and 'data-src="bank"' not in open(f'{EX}/{name}.html',encoding='utf8').read(): return None
    gv=next((GOV[x] for x in per if x in GOV),'') or d.get('gov','')
    pn='الدور الثاني' if 'r2' in per else 'الدور الأول' if one or not({'am','pm'}&set(per)) else 'الفترة المسائية' if 'pm' in per else 'الفترة الصباحية'
    img=f'{EX}/img/{eid}'; shutil.rmtree(img,ignore_errors=True)
    keep=[q for q in d['q'] if not(sj=='ar' and re.search(r'(?:اكتب مما تحفظ|اكتب.*الأبيات \S+ التي تلي)',q['s']) and q['m']>=2 or sj=='isl' and re.search(r'(أكمل كتابة|اكتب) (الآي|الحديث)|اكتبه?.*بسنده',q['s']) and q['m']>=2)]; mem=sum(q['m'] for q in d['q'])-sum(q['m'] for q in keep)
    grp_={}; Q=[]; lets={}
    if en:
        for q in keep:
            if q['t']=='match' and re.search(r'^[A-H]\.',q['an']): lets.setdefault(q.get('gr'),[])
    for q in keep:
        q=dict(q); G=grp_.setdefault(q['gr'],{}) if q.get('gr') else {}
        script=q.get('f','').split('Listening script:')
        if len(script)>1:
            G['say']=[]
            for z in filter(str.strip,script[1].strip().split('\n')):
                w=re.match(r"^([A-Z][A-Za-z. ]{1,18}):\s*(.+)$",z); G['say'].append([w[1],w[2]] if w else ['Narrator',re.sub(r'^(\d)\s*[-.)]\s*',lambda m:f'Text {m[1]}. ',z)])
        alt=script[0].strip() or 'شكل السؤال'
        o,s=conv(q,sj,en); n=len(Q)+1; psg=''
        many=sum(1 for z in keep if z.get('gr')==q.get('gr'))>1 if q.get('gr') else False
        if many and 'ctx' not in G:
            i=s.rfind('\n')
            if i>60 and (en or re.match(r'\*\*اقرأ|اقرأ|تأمّ?ل|\*\*تأمّ?ل',s) or i>220): G['ctx']=s[:i]; s=s[i+1:]
            else: G['ctx']=''; G['base']=s
        if G.get('ctx') and s.startswith(G['ctx']+'\n'): s=s[len(G['ctx'])+1:]
        if G.get('ctx'): psg=f'<div class="psg"{" dir=ltr" if en else ""}>{T(G["ctx"],en)}</div>'
        elif G.get('base') and G['base']!=s and re.search('السابق|نفس|أعلاه|المذكور',s) : psg=f'<div class="psg"><small>من السؤال السابق:</small><br>{T(G["base"])}</div>'
        fig=''
        src=f"{BB}/fig/{key}/{d['id']}-{q['n']}.webp"
        if (q.get('fb') or q.get('fi')) and os.path.exists(src):
            os.makedirs(img,exist_ok=True); shutil.copy(src,f'{img}/q{n}.webp'); fig=f'<img class="fig" src="img/{eid}/q{n}.webp" alt="{html.escape(re.sub(chr(10)," ",alt),quote=True)}" loading="lazy">'
        asrc=src[:-5]+'a.webp'      # رسم الإجابة في النموذج الرسمي
        if q.get('ab') and os.path.exists(asrc) and o['k'] in('txt','nums'):
            os.makedirs(img,exist_ok=True); shutil.copy(asrc,f'{img}/q{n}a.webp'); im=f'<br><img class="fig" src="img/{eid}/q{n}a.webp" alt="رسم الإجابة من النموذج الرسمي" loading="lazy">'
            if o['k']=='txt': o['p'][-1]['a']+=im
            else: o['s']=(o.get('s') or [])+[im[4:]]
        tb='' if o.pop('_notb',0) or not q.get('tb') else tbl(q['tb'],en)
        o['t']=psg+(f'{n}. ' if en else f'{ar(n)}) ')+T(s,en)+fig+tb
        if q.get('gr'):
            if fig or tb: G['up']=n
            elif G.get('up'): o['up']=G['up']
        if G.get('say'): o['say']=G['say']; o['tr']=''.join(f'<p>{html.escape(("" if a=="Narrator" else a+": ")+b,quote=False)}</p>' for a,b in G['say'])
        if en and q['t']=='match' and len(q['an'])==1: o=dict(o,k='mc',o=list('ABCDEF'),a='ABCDEF'.index(q['an'])); o.pop('p',0)
        if '_let' in o:
            c=re.findall(r'(?m)^([A-H])\. (.+)$',G['ctx']+'\n'+s) ; l=o.pop('_let'); o.update(k='mc',o=[f'{a}. {T(b,True)}' for a,b in c],a=[a for a,_ in c].index(l),one=1,s=[])
        Q.append({k:v for k,v in o.items() if v not in(None,[])})
    tot=sum(q['m'] for q in Q); tot=int(tot) if tot==int(tot) else tot
    if en and not any('say' in q for q in Q): lis=1
    else: lis=0
    nt=[]
    if mem: nt.append(f'لا يشمل هذا الاختبار أسئلة الحفظ ('+('كتابة الآيات الكريمة' if sj=='ar' and any('سورة' in q['s'] for q in d['q'] if q not in keep) else 'كتابة الأبيات الشعرية' if sj=='ar' else 'كتابة الآيات الكريمة والحديث الشريف')+f'، {"درجتان" if mem==2 else ar(int(mem))+(" درجات" if 2<mem<11 else " درجة")}).')
    if lis: nt.append('لا يشمل هذا الاختبار قسم الاستماع لأن نصّ تسجيله غير منشور.')
    elif en: nt.append('لا يوجد تسجيل منشور لهذا الامتحان، فيقرأ المتصفح نص الاستماع الرسمي بصوتٍ آلي عند الضغط على «استمع إلى المقطع»، ويظهر النص بعد التحقّق.')
    if en: nt.append('وأسئلة الكتابة تقيّمها بنفسك بسلّم التصحيح الرسمي بعد مقارنتها بنموذجٍ إرشادي.')
    if d['total']-mem-tot-(15 if lis else 0)>0.01: nt.append('استُبعد سؤال من الورقة الأصلية '+(d.get('why') or 'لخطأ علمي فيه أو في نموذج إجابته')+'، ')
    if tot!=d['total']: nt[-1]=nt[-1].rstrip('،. ')+f'، فالدرجة من {ar(tot)} بدلاً من {ar(d["total"])}.' if nt else ''
    yy=f'{ar(y)}/{ar(int(y)+1)}'; nm=SUBJ[sj]; place=f'محافظة {gv}' if gv else ''
    ex={'id':eid,'h1':f'امتحان <em>{nm}</em><br>للصف {GR[g]}','sub':FS+' · '+(pn if pn.startswith('الدور') else f'الدور الأول ({pn})')+(f' · {place}' if place else '')+f'<br>العام الدراسي {ar(y)} / {ar(int(y)+1)}','mins':MIN[g].get(sj,90 if g==9 else 120)}
    if nt: ex['note']=' '.join(nt)
    if en: ex['lang']='en'
    if sj in('fr','de'): ex['tl']=sj
    if en and not lis: ex['tts']=True
    who='امتحان وزارة التربية والتعليم' if d['by']=='ministry' else 'امتحان المديرية العامة للتربية والتعليم'+(f' بمحافظة {gv}' if gv else '')
    pv=('الأسئلة والصور منقولة' if os.path.isdir(img) else 'الأسئلة منقولة')+f' من {who}، والدرجات وفق نموذج الإجابة الرسمي. '+('في أسئلة الكتابة تقيّم كتابتك بنفسك بسلّم التصحيح.' if en else 'في الأسئلة المقالية تظهر الإجابة النموذجية فتقارن إجابتك بها وتقيّمها بنفسك.')
    tpl=open(f'{EX}/g9-phy-2024-s1-am.html',encoding='utf8').read(); head,_=tpl.split('<script>\nconst P=',1); tail=tpl[tpl.index('</script>\n<script src="pv.js">'):]
    head=re.sub(r'<title>.*?</title>',f'<title>اختبار {nm} · {GR[g]} · {yy} · {FN}</title>',head); head=re.sub(r'(<meta name="description" content=").*?"',lambda m:m[1]+f'امتحان {nm} للصف {GR[g]}، {FS} {yy} ({pn}{"، "+place if place else ""}) بصيغة تفاعلية تُصحَّح فوراً."',head)
    head=re.sub(r'<p class="note">.*?</p>',f'<p class="note" data-src="bank">{pv}</p>',head)
    qs=',\n'.join(js(q) for q in Q)
    if sj in('fr','de'): head=head.replace('kh.js?v=11','kh.js?v=11'); tail=tail.replace('exam.js?v=10','exam.js?v=11')
    if 'غليظ' in qs or re.search('تحت(ه|ها|هما) خط',qs): qs=re.sub(r'(<br>|>)?<b>((?:(?!<\\?/b>).)*?[^:])<(\\?)/b>(<br>)?',lambda m:m[0] if (m[1] and m[4]) or re.match(r'\([٠-٩]',m[2]) else f'{m[1] or ""}<u>{m[2]}<{m[3]}/u>{m[4] or ""}',qs).replace('المكتوبة بخط غليظ','التي تحتها خط').replace('المكتوبتين بخط غليظ','اللتين تحتهما خط').replace('مكتوبة بخط غليظ','تحتها خط').replace('المكتوب بخط غليظ','الذي تحته خط').replace('كُتبت بخط غليظ','تحتها خط').replace('كُتب بخط غليظ','تحته خط')   # الغليظ لا يُميَّز في خط الاختبارات
    if 'غليظ' in qs: print('⚠ بقي «غليظ»',name)
    open(f'{EX}/{name}.html','w',encoding='utf8').write(head+'<script>\nconst Q=[\n'+qs+'\n];\nwindow.EXAM='+js(ex)[:-1]+',Q};\n'+tail)
    a=f'    <a class="ex" href="{name}"><span class="g">{ar(g)}</span><div><b>{nm} · الصف {GR[g]}</b><span>{FN} · {yy} · {pn}{" · "+place if place else ""} · {ar(len(Q))} مفردة · {ar(tot)} درجة</span></div><span class="go" aria-hidden="true">←</span></a>\n'
    ip=EX+'/index.html'; I=open(ip,encoding='utf8').read(); pat=rf'    <a class="ex" href="{re.escape(name)}">.*\n'
    open(ip,'w',encoding='utf8').write(re.sub(pat,lambda _:a,I,count=1) if re.search(pat,I) else I.replace('  </nav>',a+'  </nav>',1))
    from collections import Counter
    c=Counter(q['k'] for q in Q); auto=sum(q['m'] for q in Q if q['k'] not in('txt','wr') or(q['k']=='txt' and all('acc' in p for p in q['p'])))
    return name,len(Q),tot,round(auto/tot*100),dict(c)
if __name__=='__main__':
    n=0
    for a in sys.argv[1:]:
        F=sorted(glob.glob(f'{B}*/items/{a}/*.json'),reverse=True) or glob.glob(f'{B}*/items/*/{a}.json')
        for f in F:
            r=build(f)
            if r:n+=1;print(*r)
    print('بُني',n)
