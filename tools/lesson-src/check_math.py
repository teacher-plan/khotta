#!/usr/bin/env python3
"""يدقّق كل مساواة عددية مكتوبة في ملفات الدروس (كسور، أعداد عشرية، × ÷ + −)."""
import re,sys,glob,os
from fractions import Fraction as F
D=str.maketrans('٠١٢٣٤٥٦٧٨٩٫×÷−','0123456789.*/-')
N=r'\d+(?:\.\d+)?(?:/\d+)?'
def ev(e):
    e=re.sub(N,lambda m:"F('%s')"%m[0] if '/' in m[0] else "F('%s')"%m[0],e);return eval(e,{'F':F})
ok=bad=0
for f in sys.argv[1:] or glob.glob(os.path.dirname(os.path.abspath(__file__))+'/*/*.txt'):
    for n,l in enumerate(open(f,encoding='utf8'),1):
        t=l.translate(D)
        for m in re.finditer(rf'({N}(?: [-+*/] {N})*)((?: = {N}(?: [-+*/] {N})*)+)',t):
            v=[ev(x) for x in m[0].split(' = ')]
            nxt=t[m.end():m.end()+8]; pre=t[:m.start()][-6:]
            if len(set(v))>1: bad+=1;print(f.split('/')[-1],n,m[0],'|',nxt)
            else: ok+=1
        for a,op,b,c in re.findall(rf'({N}) من ({N})()(?: يساوي | :: )({N})',t) and [(x[0],0,x[1],x[3]) for x in re.findall(rf'({N}) من ({N})()(?: يساوي | :: )({N})',t)]:
            if F(a)*F(b)!=F(c):print('كسر من',n,l.strip())
            else:ok+=1
print('صحيحة',ok,'مخالفة',bad)
