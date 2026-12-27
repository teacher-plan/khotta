# قائمة ما يُحفظ بلا إنترنت من اختبارات كل صف (الصفحات وصورها وصوتها). شغّله بعد إضافة اختبار أو صوره.
# دروس الألعاب والملخّصات لا تُكتب هنا: تُقرأ من learn/index.json مباشرة.
import glob,json,os,re
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../talib');os.chdir(R)
o={}
for f in sorted(glob.glob('exams/g*.html')):
    g=re.match(r'exams/g(\d+)-',f)[1];t=open(f,encoding='utf8').read();L={f}
    for d in set(re.findall(r'(?:img|audio)/[A-Za-z0-9_.-]+',t)):
        p='exams/'+d;m=glob.glob(p+'/*') if os.path.isdir(p) else glob.glob(p) or glob.glob(p+'.*')
        # مجلد غير موجود = اختبار بلا صور؛ وإن استعمل صوراً فعلاً فهو خطأ
        if not m:assert 'IMG(\'' not in t.replace('const IMG',''),(f,d)
        L|=set(m)
    o.setdefault(g,set()).update(L)
json.dump({g:{'b':sum(os.path.getsize(x) for x in v),'f':sorted(v)} for g,v in o.items()},open('offline.json','w'),separators=(',',':'))
print({g:(len(v),round(sum(os.path.getsize(x) for x in v)/1e6,1)) for g,v in o.items()})
