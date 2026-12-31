"""stats.py [مادة]: يستخرج أسلوب الأسئلة من bank/items → stats.json (ولكل حلقة صفوف: عدد المفردات، الأنواع، الدرجات، الأهداف، أفعال السؤال، أمثلة حرفية)"""
import json,glob,re,os,collections as C,sys
H=os.path.dirname(os.path.abspath(__file__)); B=H+'/../bank/items/*/*.json'
BAND=lambda g:'٥–٨' if g<9 else '٩–١٠' if g<11 else '١١–١٢'
V='اكتب اذكر عدّد عرّف وضّح بيّن فسّر علّل اشرح صف قارن استنتج استخرج احسب أوجد حدّد سمّ رتّب صنّف أكمل ارسم حوّط ظلّل اقترح أعرب اضبط دلّل ما ماذا كيف لماذا أي متى من هل كم أثبت حلّ اختر ادرس صل توقّع لخّص ناقش انقد وجّه تنبّأ قدّر بسّط'.split()
P=lambda t:re.sub('[\u064b-\u0652]','',t)
VP={P(v):v for v in V}
def verbs(s):
    # أول كلمة في كل جملة فقط، فلا يُحسب الاسم «عدد» فعلاً
    return [VP[P(w[0])] for w in (re.sub(r'\*\*|[()«»]',' ',x).split() for x in re.split(r'[.:؟?\n]',s)) if w and P(w[0]) in VP]
def run():
    D=C.defaultdict(lambda:C.defaultdict(list))
    for f in sorted(glob.glob(B)):
        g,k,_=f.split('/')[-2].split('-'); e=json.load(open(f))
        if e.get('by')!='khotta': D[k][BAND(int(g[1:]))].append(e) # الهوية تُقاس من الامتحانات الرسمية وحدها
    O={}
    for k,bs in D.items():
        O[k]={}
        for b,E in sorted(bs.items()):
            full=[e for e in E if abs(sum(q['m'] for q in e['q'])-(e['total'] or 0))<=2]
            Q=[q for e in E for q in e['q']]; M=sum(q['m'] for q in Q) or 1
            t=C.Counter();tm=C.Counter();ao=C.Counter();vb=C.Counter();mk=C.defaultdict(C.Counter);op=C.Counter();st=C.Counter();ex=C.defaultdict(list)
            for q in Q:
                t[q['t']]+=1;tm[q['t']]+=q['m'];ao[q.get('a') or '—']+=q['m'];mk[q['t']][q['m']]+=1
                for v in dict.fromkeys(verbs(q['s'])): vb[v]+=1
                if q.get('c'): op[len(q['c'])]+=1
                w=' '.join(re.sub(r'\*\*','',q['s']).split()[:3]); st[w]+=1
                if 20<len(q['s'])<150 and len(ex[q['t']])<400 and not q.get('f'): ex[q['t']].append(q['s'])
            O[k][b]=dict(exams=len(E),full=len(full),total=C.Counter(e['total'] for e in E).most_common(2),items=round(sum(len(e['q']) for e in full)/max(1,len(full)),1),q=len(Q),
              types={a:[n,round(100*tm[a]/M)] for a,n in t.most_common()},ao={a:round(100*n/M) for a,n in ao.most_common()},marks={a:c.most_common(3) for a,c in mk.items()},
              verbs=vb.most_common(14),opts=op.most_common(3),fig=round(100*sum(1 for q in Q if q.get('f') or q.get('fb'))/len(Q)),stems=st.most_common(12),
              ex={a:[v[i*len(v)//4] for i in range(min(4,len(v)))] for a,v in ex.items()})
    return O
if __name__=="__main__":
    O=run(); json.dump(O,open(H+'/stats.json','w'),ensure_ascii=False,indent=0)
    for k in (sys.argv[1:] or O):
        for b,s in O[k].items(): print(f"## {k} {b} امتحانات {s['exams']} مفردات {s['items']} رسوم {s['fig']}% كلي {s['total']}\n T {s['types']}\n AO {s['ao']} بدائل {s['opts']}\n V {s['verbs']}\n S {s['stems'][:8]}")
