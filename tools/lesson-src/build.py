#!/usr/bin/env python3
"""يحوّل دروساً مكتوبة يدوياً بصيغة نصّية إلى lesson-src/{id}/{games,summary}.json (v4) مع تدقيقٍ صارم.
python3 tools/lesson-src/build.py [g4]
الصيغة: «# id» ثم أسطر تبدأ بحرف: t كلمة :: معنى | p يمين :: يسار | v جملة صحيحة | x جملة خاطئة :: الصواب
 q سؤال | *الصحيح | خطأ | … | s سؤال :: جواب | o عنوان :: أ ; ب ; ج | c تصنيف :: أ ; ب
 C فكرة :: شرح | R قاعدة | E مسألة :: خطوة ; خطوة :: جواب | T تنبيه | n إنجليزي للمفردات (كلمة :: word)"""
import json,os,re,sys,glob
H=os.path.dirname(os.path.abspath(__file__));O=H+'/../../supabase/_uploads/talib-g4/lesson-src' # مجلد مستقل: رفع manual-extracts كاملاً يستبدل ملفات عامة أحدث
ST='2026-12-26T00:00:00Z'
def parse(f):
    L={};cur=None
    for n,l in enumerate(open(f,encoding='utf8'),1):
        l=l.strip()
        if not l or l.startswith('//'):continue
        if l[0]=='#':cur=L.setdefault(int(l[1:].strip()),[]);continue
        k,_,r=l.partition(' ');assert k in 'tpvxqsocCRETn' and len(k)==1,(f,n,l);cur.append((k,[x.strip() for x in r.split(' :: ')],n))
    return L
def build(i,rows,meta,er):
    g=dict(terms=[],pairs=[],true_false=[],mcq=[],short=[],order=[],categories=[]);s=dict(title='',concepts=[],rules=[],vocabulary=[],example={},tips=[]);en={}
    bad=lambda m:er.append(f'{i}: {m}')
    sp=lambda x:[y.strip() for y in x.split(' ; ')]
    for k,a,n in rows:
        need={'t':2,'p':2,'v':1,'x':2,'q':1,'s':2,'o':2,'c':2,'C':2,'R':1,'E':3,'T':1,'n':2}[k]
        if len(a)!=need or not all(a):bad(f'سطر {n}: {k} يحتاج {need}');continue
        if k=='t':g['terms'].append(dict(term=a[0],**{'def':a[1]}))
        elif k=='p':g['pairs'].append(dict(a=a[0],b=a[1]))
        elif k=='v':g['true_false'].append(dict(s=a[0],t=True,fix=''))
        elif k=='x':g['true_false'].append(dict(s=a[0],t=False,fix=a[1]))
        elif k=='q':
            q,*c=[y.strip() for y in a[0].split(' | ')];r=[j for j,y in enumerate(c) if y[0]=='*']
            if len(r)!=1 or len(c)<3:bad(f'سطر {n}: خيارات');continue
            c=[y.lstrip('*') for y in c]
            if len(set(c))!=len(c):bad(f'سطر {n}: خيار مكرّر')
            # توزيع موضع الصحيح ثابت حسب رقم السطر
            x=c.pop(r[0]);j=n%(len(c)+1);c.insert(j,x);g['mcq'].append(dict(q=q,choices=c,answer=j))
        elif k=='s':g['short'].append(dict(q=a[0],a=a[1]))
        elif k=='o':g['order'].append(dict(title=a[0],steps=sp(a[1])))
        elif k=='c':g['categories'].append(dict(name=a[0],items=sp(a[1])))
        elif k=='C':s['concepts'].append(dict(head=a[0],body=a[1]))
        elif k=='R':s['rules'].append(a[0])
        elif k=='E':s['example']=dict(problem=a[0],steps=sp(a[1]),answer=a[2])
        elif k=='T':s['tips'].append(a[0])
        elif k=='n':en[a[0]]=a[1]
    s['title']=re.sub(r'^[\d\-. ]+','',meta['lesson']).strip()
    s['vocabulary']=[dict(ar=t['term'],en=en.get(t['term'],''),**{'def':t['def']}) for t in g['terms'][:6]]
    lim=dict(terms=4,pairs=4,true_false=5,mcq=4,short=2,order=0,categories=2)
    for k,m in lim.items():
        if len(g[k])<m:bad(f'{k} أقلّ من {m}')
    if not 3<=len(s['concepts'])<=5:bad('concepts')
    if not s['example'] or not s['tips'] or not s['rules']:bad('example/tips/rules')
    for nm,v in (('كلمة',[t['term'] for t in g['terms']]),('معنى',[t['def'] for t in g['terms']]),('زوج أ',[p['a'] for p in g['pairs']]),('جملة',[t['s'] for t in g['true_false']]),('عنصر',[x for c in g['categories'] for x in c['items']])):
        for x in {x for x in v if v.count(x)>1}:bad(f'{nm} مكرّر: {x}')
    T=[t['t'] for t in g['true_false']]
    if len(set(T))<2:bad('كل جمل صح/خطأ من نوع واحد')
    for o in g['order']:
        if len(o['steps'])<3 or len(set(o['steps']))!=len(o['steps']):bad('ترتيب: '+o['title'])
    for c in g['categories']:
        if len(c['items'])<2:bad('تصنيف قصير '+c['name'])
    txt=json.dumps([g,s],ensure_ascii=False)
    if re.search(r'[—]|ـ{2,}',txt):bad('شَرطة طويلة')
    if meta['subject']!='اللغة الإنجليزية' and re.search(r'"[^"]*[٠-٩][^"]*[0-9]',txt):bad('أرقام مختلطة')
    return g,s
def main():
    cat=json.load(open(H+'/lessons.json',encoding='utf8'));er=[];n=0
    for f in sorted(glob.glob(f"{H}/{sys.argv[1] if len(sys.argv)>1 else '*'}/*.txt")):
        for i,rows in parse(f).items():
            m=cat[str(i)];g,s=build(i,rows,m,er)
            for k,d in (('games',g),('summary',s)):
                p=f'{O}/{i}';os.makedirs(p,exist_ok=True)
                json.dump(dict(v=4,kind=k,lesson=m['lesson'],unit=m['unit'],master_at=ST,model='claude-manual',at=ST,data=d),open(f'{p}/{k}.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
            n+=1
    print(n,'درساً');print('\n'.join(er) or 'لا أخطاء');sys.exit(bool(er))
main()
