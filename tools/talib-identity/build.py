# يولّد talib/kh.js وtalib/chars/ من art.py وkh.src.js وkh.css وchars/
import json,os,re,shutil
from art import ART
H=os.path.dirname(os.path.abspath(__file__));O=os.path.join(H,'../../talib')
s=open(f'{H}/kh.src.js').read()
s=s.replace('/*ART*/{}',json.dumps({k:[v[1],v[2],v[0]] for k,v in ART.items()},ensure_ascii=False,separators=(',',':')))
s=s.replace('/*CSS*/',open(f'{H}/kh.css').read().strip())
open(f'{O}/kh.js','w').write(s)
os.makedirs(f'{O}/chars',exist_ok=True)
for f in os.listdir(f'{H}/chars'):shutil.copy(f'{H}/chars/{f}',f'{O}/chars/{f}')
print(len(s),len(os.listdir(f'{O}/chars')))
