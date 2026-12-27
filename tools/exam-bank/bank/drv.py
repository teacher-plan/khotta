"""drv.py مجلد معرّف|رابط …: ينزّل ملفات Drive العامة أو روابط PDF إلى tmp/ext/{مجلد}/{معرّف}.pdf، وينشئ لوحة بأول صفحة من كل ملف للتعرّف على الترويسة"""
import sys,re,os,hashlib,subprocess,tempfile
from concurrent.futures import ThreadPoolExecutor as T
from PIL import Image,ImageDraw
H=os.path.dirname(os.path.abspath(__file__)); d=sys.argv[1]; out=f'{H}/tmp/ext/{d}'; os.makedirs(out,exist_ok=True)
def go(x):
    m=re.search(r'/d/([\w-]{20,})',x) or re.search(r'id=([\w-]{20,})',x) or re.fullmatch(r'([\w-]{25,})',x)
    i=m[1] if m else hashlib.md5(x.encode()).hexdigest()[:12]; u=f'https://drive.usercontent.google.com/download?id={i}&export=download&confirm=t' if m else x
    f=f'{out}/{i}.pdf'
    if not os.path.exists(f): subprocess.run(['curl','-sL','-m','55','-A','Mozilla/5.0','-o',f,u])
    b=open(f,'rb').read() if os.path.exists(f) else b''
    if b[:4]!=b'%PDF': return i,0,len(b),b[:4],''
    n=re.search(r'Pages:\s+(\d+)',subprocess.run(['pdfinfo',f],capture_output=True,text=True).stdout)
    return i,int(n[1]) if n else 0,len(b),b'',hashlib.md5(b).hexdigest()[:6]
R=list(T(6).map(go,sys.argv[2:])); G=[r for r in R if r[1]]
for k,r in enumerate(R): print(*r)
if G:
    w,h,c=430,600,5; S=Image.new('RGB',(w*c,h*((len(G)+c-1)//c)),'white')
    def th(r):
        with tempfile.TemporaryDirectory() as t:
            subprocess.run(['pdftoppm','-r','70','-f','1','-l','1','-singlefile','-jpeg',f'{out}/{r[0]}.pdf',t+'/a'],capture_output=True); q=Image.open(t+'/a.jpg').convert('RGB'); q.thumbnail((w-6,h-20)); return q
    for k,q in enumerate(T(6).map(th,G)): S.paste(q,(k%c*w,k//c*h+16)); ImageDraw.Draw(S).text((k%c*w+4,k//c*h+2),f'{G[k][0][:12]} p{G[k][1]}',fill='red')
    S.save(f'{H}/tmp/ext/{d}.jpg',quality=80)
