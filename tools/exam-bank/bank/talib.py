"""تحويل امتحان مكتوب في ../s2/*.js (قراءة فقط) إلى مخزن الأسئلة. من ملف المولّد:
  from talib import conv;  conv('g5-ar-2024-s2-am','g5-ar-s2',meta,[(درس،هدف)…])
لكل سؤال في الملف عنصر: (l,a) أو [(l,a),…] لفصل أجزائه، وl رقم الدرس أو نصّ سبب عدم النسبة. النص المشترك يوضع في أول أسئلته ويربطها gr."""
import json,os,re,shutil,subprocess,html
import mk
H=mk.H
def md(t):
    t=re.sub(r'<small>(.*?)</small>',r'\1',t); t=re.sub(r'<(b|u|i)>(.*?)</\1>',r'**\2**',t,flags=re.S)
    t=re.sub(r'<span[^>]*>(.*?)</span>\s*<span[^>]*>(.*?)</span>',r'\1 … \2',t,flags=re.S)
    t=re.sub(r'<(br|/p|/div|/li)[^>]*>','\n',t); t=re.sub(r'<[^>]+>','',t); t=html.unescape(t).replace('\xa0',' ').replace('²','^{٢}').replace('³','^{٣}')
    t=re.sub(r'\*\*\s*\*\*','',t); return re.sub(r'\n\s*\n+','\n',re.sub(r'[ \t]+',' ',t)).strip()
def load(f):
    js='const IMG=(n,a)=>`[[IMG:${n}|${a||""}]]`;'+open(f'{H}/../s2/{f}.js',encoding='utf-8').read()
    r=subprocess.run(['node','-e',js+'\nprocess.stdout.write(JSON.stringify(Q))'],capture_output=True,text=True); 
    if r.returncode: raise SystemExit(r.stderr[:600])
    return json.loads(r.stdout)
AR=str.maketrans('0123456789.-','٠١٢٣٤٥٦٧٨٩٫−')
def num(a,u=''):
    if isinstance(a,(int,float)): a=('%g'%a).translate(AR)
    return (md(str(a))+(' '+u if u and u!='°' else u or '')).strip()
def tbl(t):
    m=re.search(r'<table.*?</table>',t,re.S)
    if not m: return t,None
    R=[[md(c) for c in re.findall(r'<t[hd][^>]*>(.*?)</t[hd]>',r,re.S)] for r in re.findall(r'<tr>(.*?)</tr>',m[0],re.S)]
    return t.replace(m[0],'\n'),R
def fr(o):   # الكسور في الرياضيات والعلوم: ٣/٥ ← {٣/٥}
    if isinstance(o,str): return re.sub(r'(?<![{٠-٩/٫])([٠-٩]+)/([٠-٩]+)(?![}٠-٩/])',r'{\1/\2}',o)
    if isinstance(o,list): return [fr(x) for x in o]
    return o
def conv(f,key,meta,L,fix=lambda q:None,PG=[],patch={},math=False):
    """L: لكل سؤال (l,a[,v,p,o]) أو قائمة لفصل أجزائه. l=None مع p: يُستنتج الدرس من PG. patch: {رقم السؤال: حقول تُستبدل} حيث غيّرت نسخة الشاشة صيغة الورقة."""
    S=load(f); out=[]; P={}; src=open(f'{H}/../s2/{f}.js',encoding='utf-8').read(); mid=json.loads(re.search(r'META\s*(\{.*\})',src)[1])['id']; figs={}
    if len(S)!=len(L): raise SystemExit(f'{f}: {len(S)} سؤالاً و{len(L)} نسبة')
    for i,(x,ls) in enumerate(zip(S,L),1):
        t=x['t']; gr=None; psg=''; img=re.search(r'\[\[IMG:(.*?)\|(.*?)\]\]',t); t=re.sub(r'\[\[IMG:.*?\]\]','\n',t)
        t=re.sub(r'^<b>[^<]*(السؤال|أولاً|ثانياً|ثالثاً|رابعاً)[^<]*</b>(<br>)?','',t)
        m=re.search(r'<div class="psg">.*</div>',t,re.S)
        if m:
            b=m[0]; t=t.replace(b,'\n')
            if b not in P: P[b]=len(P)+1; psg=md(b)
            gr=P[b]
        t,tb=tbl(t); t=md(t); t=re.sub(r'(^|\n)\s*[٠-٩]+\)\s*',r'\1',t); t=re.sub(r'^اختر الإجابة الصحيحة:\n','',t); t=re.sub(r'^[أ-د]\) ','',t)
        q=dict(o='',v='',t='short',m=x['m'],s=t); k=x['k']
        if tb: q['tb']=tb
        if img: q['f']=img[2]; figs[i]=img[1]
        if k=='mc': q.update(t='mcq',c=[md(o) for o in x['o']],an=md(x['o'][x['a']]))
        elif k=='frac': q['an']='/'.join(num(a) for a in x['a'])
        elif k=='yn': q.update(t='tf',pt=[md(z['l']) for z in x['p']],an='\n'.join(f"({'أبجدهوز'[j]}) {(x.get('cols') or ['صواب','خطأ'])[0 if z['a'] else 1]}" for j,z in enumerate(x['p'])))
        elif k in('txt','sels','num','nums'):
            p=[(re.sub(r'\s*←\s*▢\s*=\s*$','',md(z.get('l',''))),num(z['a'],z.get('u',''))) for z in x['p']]
            if [a for a,_ in p]==['الساعة','الدقيقة']: q['an']=':'.join(('%02d'%z['a']).translate(AR) for z in x['p'])+(' '+x['p'][1]['u'] if x['p'][1].get('u') else '')
            elif len(p)==1: q['an']=p[0][1]
            else: q['pt']=[re.sub(r'^[أ-د]\) |:$','',a) for a,_ in p]; q['an']='\n'.join(f"({'أبجدهوز'[j]}) {b}" for j,(_,b) in enumerate(p))
            if k=='sels' and len(p)>1 and x.get('opts'): q['t']='match'; q['s']+=('' if q['s'].endswith('\n') else '\n')+'('+' ، '.join(md(o) for o in x['opts'])+')'
        else: raise SystemExit(f'{f} س{i}: نوع {k}')
        if gr: q['gr']=gr
        q.update(patch.get(i,{})); [q.pop(a) for a in [a for a,b in q.items() if b is None]]
        ls=ls if isinstance(ls,list) else [ls]
        if len(ls)>1:
            for j,z in enumerate(ls):
                y=dict(q); y.pop('pt'); y['m']=x['p'][j].get('m',x['m']/len(ls)); y['s']=q['s'].rstrip(':.')+': '+q['pt'][j]; y['an']=num(x['p'][j]['a']); out.append((y,z,psg if j==0 else '',i if j==0 else 0))
        else: out.append((q,ls[0],psg,i))
    Q=[]
    for q,z,psg,i in out:
        l,a,v,p,o=(tuple(z)+('',None,'')[len(z)-2:])[:5]
        if psg: q['s']=psg+'\n'+q['s']
        d=dict(l=l if isinstance(l,int) else None,p=p,o=o,a=f'AO{a}' if a else '',v=v,t=q['t'],m=q['m'],s=q['s'],an=q['an'])
        if isinstance(l,str): d['nl']=l
        d.update({k:v for k,v in q.items() if k not in d}); fix(d)
        if i not in figs and not d.get('tb') and re.search('الشكل|الرسم|الجدول|المجاور|الصورة|المخطط',d['s']): d['nf']=1
        if math:
            for k in('s','an','pt','c','tb'):
                if k in d: d[k]=fr(d[k])
        if i in figs:      # الرسم مقصوص سابقاً في talib/exams/img: يُنسخ كما هو
            d['fi']=1; os.makedirs(f'{H}/fig/{key}',exist_ok=True); D=f'{H}/../../../talib/exams/img/{mid}/{figs[i]}'; shutil.copy(D+('b' if not os.path.exists(D+'.webp') else '')+'.webp',f"{H}/fig/{key}/{meta['id']}-{len(Q)+1}.webp")
        Q.append(d)
    mk.save(key,PG,meta,Q)
