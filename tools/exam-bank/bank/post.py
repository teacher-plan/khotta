"""امتحان منشور صوراً في مدوّنة oman-edu: post.py مجلد /2023/05/2023_22.html …  ← tmp/ext/{مجلد}/{n}.jpg بأصل الحجم، ومنها {مجلد}.pdf (صفحة A4 لكل صورة) ليعمل عليه sheet.py وcrop"""
import sys,re,json,html,os,urllib.request
from concurrent.futures import ThreadPoolExecutor as T
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__)); d,p=sys.argv[1],sys.argv[2].split('.com')[-1]; out=f'{H}/tmp/ext/{d}'; os.makedirs(out,exist_ok=True)
def get(u): return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=40).read()
e=json.loads(get('https://www.oman-edu.com/feeds/posts/default?alt=json&path='+p))['feed']['entry'][0]; b=e['content']['$t']
S=[]
for x in re.findall(r'(?:src|href)=["\']([^"\']+)["\']',b):
    x=html.unescape(x)
    if 'drive.google' in x or 'docs.google' in x or x.endswith('.pdf'): print('ملف:',x)
    if 'googleusercontent' in x or 'bp.blogspot' in x:
        k=re.sub(r'/(?:s|w)\d+[^/]*/','/s1600/',x)
        if k not in S: S.append(k)
K={}
def one(t):
    i,u=t; f=f'{out}/{i}.jpg'
    try: open(f,'wb').write(get(u)); return f
    except Exception as x: print(i,x)
F=[f for f in T(6).map(one,enumerate(S,1)) if f]
P=[Image.open(f).convert('RGB') for f in F]; print(e['title']['$t'],len(P),'صورة',[p.size for p in P][:20])
W,A=1240,1754; Q=[]
for p in P:
    c=Image.new('RGB',(W,A),'white'); r=min(W/p.width,A/p.height); q=p.resize((int(p.width*r),int(p.height*r))); c.paste(q,((W-q.width)//2,0)); Q.append(c)
if Q: Q[0].save(f'{H}/tmp/ext/{d}.pdf',save_all=True,append_images=Q[1:],resolution=150)
