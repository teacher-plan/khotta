"""تحويل امتحان مكتوب في ../s2/*.js (قراءة فقط) إلى مخزن الأسئلة. من ملف المولّد:
  from talib import conv;  conv('g5-ar-2024-s2-am','g5-ar-s2',meta,[(درس،هدف)…])
لكل سؤال في الملف عنصر: (l,a) أو [(l,a),…] لفصل أجزائه، وl رقم الدرس أو نصّ سبب عدم النسبة. النص المشترك يوضع في أول أسئلته ويربطها gr."""
import json,re,subprocess,html
import mk
H=mk.H
def md(t):
    t=re.sub(r'<small>(.*?)</small>',r'\1',t); t=re.sub(r'<(b|u|i)>(.*?)</\1>',r'**\2**',t,flags=re.S)
    t=re.sub(r'<span[^>]*>(.*?)</span>\s*<span[^>]*>(.*?)</span>',r'\1 … \2',t,flags=re.S)
    t=re.sub(r'<(br|/p|/div|/li)[^>]*>','\n',t); t=re.sub(r'<[^>]+>','',t); t=html.unescape(t).replace('\xa0',' ')
    t=re.sub(r'\*\*\s*\*\*','',t); return re.sub(r'\n\s*\n+','\n',re.sub(r'[ \t]+',' ',t)).strip()
def load(f):
    js=open(f'{H}/../s2/{f}.js',encoding='utf-8').read()
    r=subprocess.run(['node','-e',js+'\nprocess.stdout.write(JSON.stringify(Q))'],capture_output=True,text=True); 
    if r.returncode: raise SystemExit(r.stderr[:600])
    return json.loads(r.stdout)
def conv(f,key,meta,L,fix=lambda q:None):
    S=load(f); out=[]; P={}
    if len(S)!=len(L): raise SystemExit(f'{f}: {len(S)} سؤالاً و{len(L)} نسبة')
    for i,(x,ls) in enumerate(zip(S,L)):
        t=x['t']; m=re.search(r'<div class="psg">.*</div>',t,re.S); gr=None; psg=''
        t=re.sub(r'^<b>[^<]*(السؤال|أولاً|ثانياً|ثالثاً|رابعاً)[^<]*</b>(<br>)?','',t)
        if m:
            b=m[0]; t=t.replace(b,'\n'); 
            if b not in P: P[b]=len(P)+1; psg=md(b)
            gr=P[b]
        t=md(t); t=re.sub(r'(^|\n)\s*[٠-٩]+\)\s*',r'\1',t); t=re.sub(r'^اختر الإجابة الصحيحة:\n','',t); t=re.sub(r'^[أ-د]\) ','',t)
        q=dict(o='',v='',t='short',m=x['m'],s=t)
        if x['k']=='mc': q.update(t='mcq',c=[md(o) for o in x['o']],an=md(x['o'][x['a']]))
        elif x['k'] in('txt','sels','num'):
            p=[(md(z.get('l','')),md(str(z['a']))) for z in x['p']]
            if len(p)==1: q['an']=p[0][1]
            else: q['pt']=[re.sub(r'^[أ-د]\) |:$','',a) for a,_ in p]; q['an']='\n'.join(f"({'أبجدهوز'[j]}) {b}" for j,(_,b) in enumerate(p))
        else: raise SystemExit(f'{f} س{i+1}: نوع {x["k"]}')
        if gr: q['gr']=gr
        ls=ls if isinstance(ls,list) else [ls]
        if len(ls)>1:
            for j,(l,a) in enumerate(ls):
                y=dict(q); y.pop('pt'); y['m']=x['p'][j].get('m',x['m']/len(ls)); y['s']=q['s'].rstrip(':.')+': '+q['pt'][j]; y['an']=md(str(x['p'][j]['a'])); out.append((y,l,a,psg if j==0 else ''))
        else: out.append((q,*ls[0],psg))
    Q=[]
    for q,l,a,psg in out:
        if psg: q['s']=psg+'\n'+q['s']
        d=dict(l=l if isinstance(l,int) else None,p=None,o='',a=f'AO{a}' if a else '',v='',t=q['t'],m=q['m'],s=q['s'],an=q['an'])
        if not isinstance(l,int): d['nl']=l
        d.update({k:v for k,v in q.items() if k not in d}); fix(d); Q.append(d)
    mk.save(key,[],meta,Q)
