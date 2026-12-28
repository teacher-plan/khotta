"""كتابة امتحانات الفصل الأول ٩–١٢ بصيغة المخزن نفسها (../bank/README.md) ليحوّلها from_bank.py. ملفات الكتابة في src/.
  from w import *
  exam('g10-phy-2023-s1-am','825','826','4-13|3-10',60,[ q(1,'short','النص','الإجابة',px=[صفحة,س١,ص١,س٢,ص٢],gr=1), … ],cell=(691,893))
px بإحداثيات اللوحة المعروضة، وcell عرض صفحة اللوحة وارتفاعها؛ w=(…) لسؤال من لوحة أخرى. sel=[خيارات] قائمة لكل جزء من pt.
التشغيل: PDF=مجلد_الملفات python3 src/xxx.py"""
import os,sys,re,json
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H+'/../bank')
import bank,mk; bank.H=H
def q(m,t,s,an,**k):
    d=dict(t=t,m=m,s=s,an=an); d.update(k)
    if 'w' in d: d['pw']=list(d.pop('w'))
    return d
SES={'am':'الدور الأول','pm':'الدور الأول - الفترة المسائية','r2':'الدور الثاني'}
def exam(id,show,ans,pages,total,Q,cell=None,**k):
    g,sj,y,_,per,*_x=id.split('-'); key=f'{g}-{sj}-s1'; os.makedirs(f'{H}/items/{key}',exist_ok=True); f=f'{H}/items/{key}/{id}.json'
    Q=[dict(n=i,**{a:mk.fill(b) for a,b in x.items()}) for i,x in enumerate(Q,1)]
    e=dict(id=id,year=f'{y}-{int(y)+1}',session=k.pop('session',SES.get(per,per)),gov=k.pop('gov',''),src=f'zawity:{show}/{ans}',pages=pages,total=total,by=k.pop('by','ministry'),**k); e['q']=Q
    s=sum(x['m'] for x in Q); 
    if abs(s-total)>.01 and not e.get('sum_note'): print('⚠ المجموع',s,'لا',total)
    for x in Q:
        if x['t']=='mcq' and x['c'].count(x['an'])!=1: print('⚠ البدائل',x['n'])
        if x.get('pt') and len(x['pt'])!=len(x['an'].split('\n')): print('⚠ الأجزاء',x['n'])
    open(f,'w',encoding='utf8').write(bank.dump(e)); 
    if cell: bank.px(f,*cell)
    bank.crop(f,f"{os.environ['PDF']}/{show}.pdf"); print(id,len(Q),s)
