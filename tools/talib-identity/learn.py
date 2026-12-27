# يجمع مادة «ألعب وأتعلّم» و«ملخّصات للطباعة» لخُطّة الطالب من ملفات الدروس المكتوبة يدوياً (lesson-src، بلا أي نموذج مدفوع).
# التشغيل بعد رفع دروس جديدة: python3 tools/talib-identity/learn.py  ← يكتب talib/learn/{id}.json وindex.json
import json,os,re,sys,urllib.request
from concurrent.futures import ThreadPoolExecutor
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../talib');O=R+'/learn'
src=open(R+'/index.html',encoding='utf8').read()
API=re.search(r"const API='([^']+)'",src)[1];KEY=re.search(r"const ANON='([^']+)'",src)[1]
UA={'User-Agent':'Mozilla/5.0 khotta-learn'}
def api(b):
    q=urllib.request.Request(API,json.dumps(b).encode(),{**UA,'Content-Type':'application/json','apikey':KEY,'Authorization':'Bearer '+KEY,'Origin':'https://talib.khotati.com'})
    return json.load(urllib.request.urlopen(q,timeout=30))
BASES=('https://files.khotati.com/library-files','https://mkdsnnfkkdwdkywnwnjh.supabase.co/storage/v1/object/public/library-files')   # المرآة تُزامَن أسبوعياً، فالجديد يُقرأ من المصدر
def src_of(i,k):
    d=None
    for b in BASES:
        try:d=json.load(urllib.request.urlopen(urllib.request.Request(f'{b}/lesson-src/{i}/{k}.json',headers=UA),timeout=20));break
        except urllib.error.HTTPError as e:
            if e.code not in (400,404):raise   # Supabase يعيد 400 للملف غير الموجود
    if d is None:return None
    return d['data'] if d.get('model')=='claude-manual' else None   # اليدوي المدقَّق فقط
def games(d,w):
    """يُسقط ما لا يصلح للعب ويبلّغ عنه."""
    t=lambda x:str(x or '').strip()
    g={'terms':[[t(x['term']),t(x['def'])] for x in d.get('terms') or [] if t(x['term']) and t(x['def'])],
       'pairs':[[t(x['a']),t(x['b'])] for x in d.get('pairs') or []],
       'tf':[[t(x['s']),bool(x['t']),t(x.get('fix'))] for x in d.get('true_false') or []],
       'order':[[t(x.get('title')),[t(s) for s in (x.get('steps') or x.get('items') or [])]] for x in d.get('order') or [] if len(x.get('steps') or x.get('items') or [])>2],
       'cats':[[t(x['name']),[t(s) for s in x['items']]] for x in d.get('categories') or []],'mcq':[]}
    for x in d.get('mcq') or []:
        a=t(x['choices'][x['answer']]);c=[t(y) for y in x['choices'] if t(y)]
        if a and len(set(c))==len(c)>=2:g['mcq'].append([t(x['q']),c,c.index(a)])
        else:w.append('mcq: '+x['q'])
    g['order']=[o for o in g['order'] if not NOSHUF.match(o[1][0])]
    seen={}
    for n,it in g['cats']:
        for s in it:
            if s in seen and seen[s]!=n:w.append(f'تصنيف مكرّر: {s}')
            seen[s]=n
    return g
# لا تُبعثر آيات القرآن ولا كلمة التوحيد في لعبة الترتيب (الدرس ← أول خطوة)
NOSHUF=re.compile(r'^(لا$|سبّح اسم ربك|يَا بُنَيَّ أَقِمِ|وَعِبَادُ الرَّحْمَ|أخرج شطأه)')
def grade(g):
    for s,sem in api({'action':'catalog','grade':g}).get('subjects',{}).items():
        for f,us in sem.items():
            for u in us:
                for l in u['lessons']:yield {'id':l['id'],'g':g,'s':s,'f':f,'u':u['unit'],'l':l['lesson']}
with ThreadPoolExecutor(6) as p:A=[x for r in p.map(lambda g:list(grade(g)),range(1,13)) for x in r]
def one(x):
    a,b=src_of(x['id'],'games'),src_of(x['id'],'summary')
    if not a or not b:return None
    w=[];o={**x,'games':games(a,w),'sum':b}
    json.dump(o,open(f"{O}/{x['id']}.json",'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
    return x,w
os.makedirs(O,exist_ok=True)
with ThreadPoolExecutor(32) as p:res=[r for r in p.map(one,A) if r]
json.dump([x for x,_ in res],open(O+'/index.json','w',encoding='utf8'),ensure_ascii=False,indent=0)
for x,w in res:
    for m in w:print(x['id'],x['l'],'⚠',m)
print(len(A),'درساً في الفهرس،',len(res),'جاهزاً')
