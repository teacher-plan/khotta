"""أدوات الإنجليزية: نصّ القراءة من طبقة النصّ في الملف، وبناء مجموعات الأسئلة."""
import os,re,subprocess
from w import q
def psg(show,page,n=1):
    t=subprocess.run(['pdftotext','-layout','-f',str(page),'-l',str(page+n-1),f"{os.environ['PDF']}/{show}.pdf",'-'],capture_output=True,text=True).stdout.replace('\f','\n').split('\n')
    i=next(k for k,x in enumerate(t) if x.strip().startswith('Read the text'))
    while not re.search(r'(option|tasks?|questions?|below|follow)\.?\s*$',t[i]) and i<len(t)-1: i+=1
    L=[]
    for x in t[i+1:]:
        if re.match(r'\s*(Task (One|Two)|READING \d)',x): break
        if x.strip() and not re.fullmatch(r'\s*\d+\s*',x): L.append(x.rstrip())
    b=min(len(x)-len(x.lstrip()) for x in L); mx=max(len(re.sub(r'\s+',' ',x)) for x in L); P=[]; pv=''
    for x in L:
        z=re.sub(r'\s+',' ',x).strip()
        new=not P or len(x)-len(x.lstrip())>b+1 and re.search(r'[.!?:’”"…]$',pv) or re.search(r'[.!?]["’”)]?$',pv) and len(pv)<mx-14 or pv.endswith(',') and len(pv)<20
        if new: P.append(z)
        elif P[-1].endswith('-') and z[0].islower(): P[-1]=P[-1]+z
        else: P[-1]+=' '+z
        pv=z
    return '\n'.join(P)
def G(items,m,t,gr,intro):
    out=[]
    for i,it in enumerate(items):
        s,an,c=(tuple(it)+(None,))[:3]; k=dict(gr=gr)
        if c: k['c']=c.split(' | ')
        if len(it)>3: k['fl']=it[3]
        out.append(q(m,'mcq' if c else t,(intro+'\n' if i==0 else '')+s,an,**k))
    return out
