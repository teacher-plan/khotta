"""تنزيل ملفات زاويتي: dl.py 5 [رقم show ...]  ← من zawity-s2.json إلى tmp/g5/{show}.pdf"""
import json,os,re,sys,urllib.parse,urllib.request,concurrent.futures as cf
from importlib.machinery import SourceFileLoader
H=os.path.dirname(os.path.abspath(__file__)); S=SourceFileLoader('survey',H+'/survey.py').load_module()
G={'5':'الصف الخامس','6':'الصف السادس','7':'الصف السابع','8':'الصف الثامن','9':'الصف التاسع','10':'الصف العاشر','11':'الصف الحادي عشر','12':'الصف الثاني عشر'}
g=sys.argv[1]; want=set(map(int,sys.argv[2:])); out=f'{H}/tmp/g{g}'; os.makedirs(out,exist_ok=True)
def go(j):
    f=f"{out}/{j['show']}.pdf"
    if os.path.exists(f): return j,'موجود'
    u=re.findall(r'href="([^"]+\.pdf)"',S.get(f"ar/zawity/{j['cat']}/show/{j['show']}"))
    if not u: return j,'لا رابط'
    u=u[0] if u[0].startswith('http') else S.B+u[0].lstrip('/')
    b=urllib.request.urlopen(urllib.request.Request(urllib.parse.quote(u,safe=':/%'),headers={'User-Agent':'Mozilla/5.0'}),timeout=90).read()
    open(f,'wb').write(b); return j,len(b)
J=[j for j in json.load(open(H+'/zawity-s2.json')) if j['grade']==G[g] and (not want or j['show'] in want)]
for j,n in cf.ThreadPoolExecutor(6).map(go,J): print(j['show'],j['year'],j['subject'],n)
