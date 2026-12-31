"""measure.py: يقيس هوية الورقة من ملفات الوزارة الأصلية (bank/tmp/g*/*.pdf بعد bank/dl.py) → measure.json
لكل ملف: مقاس الصفحة، الخطوط وأحجامها وألوانها (بعدد الأحرف)، سماكة الإطار، الهوامش. صفحات الأسئلة والنماذج مفصولة بكلمات الترويسة."""
import pymupdf,json,re,os,sys,glob,collections as C,concurrent.futures as cf
H=os.path.dirname(os.path.abspath(__file__)); B=H+'/../bank'
def norm(f): return re.sub(r'^[A-Z]{6}\+','',f).split(',')[0]
def one(j):
    f=f"{B}/tmp/g{j['g']}/{j['show']}.pdf"; r=dict(j,pages=0,scan=0,pg=C.Counter(),q=[C.Counter(),C.Counter(),C.Counter()],k=C.Counter(),fr=C.Counter(),mg=C.Counter())
    try: d=pymupdf.open(f)
    except Exception as e: return None
    step=max(1,len(d)//60)
    for i in range(0,len(d),step):
        p=d[i]; r['pages']+=1; r['pg'][f"{p.rect.width:.0f}×{p.rect.height:.0f}"]+=1
        D=p.get_text('dict',flags=0)['blocks']; n=0; key=False; S=[]
        t=''.join(p.get_text())[:600]
        key=bool(re.search('نموذج|إجابة ال|Marking|Answer Key|MARKING|answer key',t)) or 'جذومن' in t
        for b in D:
            for l in b.get('lines',[]):
                for s in l['spans']:
                    c=len(re.sub(r'[\s.…_\-]','',s['text']))
                    if c: S.append((norm(s['font']),round(s['size']*2)/2,'%06x'%s['color'],c)); n+=c
        if n<40: r['scan']+=1; continue
        for a,z,c,m in S:
            if key: r['k'][f'{a}|{z}']+=m
            else: r['q'][0][a]+=m; r['q'][1][f'{a}|{z}']+=m; r['q'][2][c]+=m
        if not key:
            for x in p.get_drawings()[:400]:
                R=x['rect']
                if R.width>p.rect.width*.7 and R.height>p.rect.height*.5: r['fr'][f"{(x['width'] or 0):.1f}"]+=1; r['mg'][f"{R.x0/2.835:.0f},{R.y0/2.835:.0f}"]+=1
    for k in('pg','k','fr','mg'): r[k]=r[k].most_common(8)
    r['q']=[c.most_common(12) for c in r['q']]; return r
if __name__=="__main__":
    G={'الخامس':5,'السادس':6,'السابع':7,'الثامن':8,'التاسع':9,'العاشر':10,'الحادي عشر':11,'الثاني عشر':12}
    J=[dict(show=j['show'],year=j['year'],sub=j['subject'],g=G[j['grade'].replace('الصف ','')]) for j in json.load(open(B+'/zawity-s2.json'))]
    J=[j for j in J if os.path.exists(f"{B}/tmp/g{j['g']}/{j['show']}.pdf")]
    with cf.ProcessPoolExecutor(6) as ex: R=[r for r in ex.map(one,J) if r]
    json.dump(R,open(H+'/measure.json','w'),ensure_ascii=False,indent=0); print(len(J),len(R))
