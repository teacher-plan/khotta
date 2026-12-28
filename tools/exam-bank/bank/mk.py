"""كتابة امتحانات المواد النصّية بإيجاز. من ملف المولّد:
  from mk import *;  save('g5-isl-s2', PAGES, dict(id=…,year=…,…), [Q(صفحة,درجة,هدف,نوع,نص,إجابة,…), …])
PAGES: [(أول صفحة، معرّف الدرس)…] مرتّبة؛ وl= في Q يتقدّم عليها.
الآيات: [[31:18 ولا تمش في الأرض مرحا]] مقطع، [[75:14-18]] آيات مرقّمة، [[75:1]] آية — تُستبدل بنصّ المصحف من quranText.ts، ويتوقف المولّد إن لم يجد المقطع."""
import os,re,json,unicodedata
import bank
H=os.path.dirname(os.path.abspath(__file__))
AR=str.maketrans('0123456789','٠١٢٣٤٥٦٧٨٩')
_q={}
def quran():
    if not _q:
        for l in open(H+'/../../../supabase/functions/_shared/quranText.ts',encoding='utf-8'):
            m=re.search(r'(\d+)\|(\d+)\|(.+?)`?;?\s*$',l)
            if m: _q[int(m[1]),int(m[2])]=m[3].strip()
        b=_q[1,1]
        for s in range(2,115):
            w=_q[s,1].split()
            if s!=9 and plain(' '.join(w[:4]))==plain(b): _q[s,1]=' '.join(w[4:])
    return _q
def plain(t):
    t=''.join(c for c in unicodedata.normalize('NFKD',t) if not unicodedata.combining(c) and c not in 'ـ۞۩ۖۗۘۙۚۛۜ')
    return re.sub('[أإآٱ]','ا',t).replace('ى','ي').replace('ة','ه').strip()
def V(m):
    s,a,b,fr=int(m[1]),int(m[2]),m[3],(m[4] or '').strip(); q=quran()
    if b: return '﴿'+' '.join(f"{q[s,i]} ({i})".translate(AR) for i in range(a,int(b)+1))+'﴾'
    if not fr: return '﴿'+q[s,a]+'﴾'
    W=q[s,a].split(); P=[plain(w) for w in W]; F=[plain(x) for x in fr.split()]
    keep=[i for i,p in enumerate(P) if p]           # علامات الوقف المنفردة تُتخطّى
    for i in range(len(keep)-len(F)+1):
        if [P[k] for k in keep[i:i+len(F)]]==F: return '﴿'+' '.join(W[keep[i]:keep[i+len(F)-1]+1])+'﴾'
    raise SystemExit(f'لم يوجد المقطع في {s}:{a}: {fr}\n{q[s,a]}')
def fill(x):
    if isinstance(x,str): return re.sub(r'\[\[(\d+):(\d+)(?:-(\d+))?([^\]]*)\]\]',V,x)
    if isinstance(x,list): return [fill(y) for y in x]
    return x
def Q(p,m,a,t,s,an,**k):
    d=dict(l=k.pop('l',None),p=p,o=k.pop('o',''),a=f'AO{a}' if a else '',v=k.pop('v',''),t=t,m=m,s=s,an=an); d.update(k); return d
TF='ضع علامة (✓) أمام العبارة الصحيحة، وصوّب ما كُتب بخط غليظ إن كان خطأً: '
def save(key,pages,e,qs):
    for i,q in enumerate(qs,1):
        if not q['l'] and not q.get('nl'): q['l']=[l for p,l in pages if p<=q['p']][-1]
        if not q.get('l'): q.pop('l',None)
        if not q['p']: q.pop('p')
        if not q['o']: q.pop('o')
    e=dict(e,q=[dict(n=i,**{k:fill(v) for k,v in q.items()}) for i,q in enumerate(qs,1)])
    os.makedirs(H+f'/items/{key}',exist_ok=True)
    open(H+f"/items/{key}/{e['id']}.json",'w',encoding='utf-8').write(bank.dump(e))
