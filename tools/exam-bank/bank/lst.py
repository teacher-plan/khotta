"""lst.py 5math2 … [all] [قسم]: قائمة ملفات المادة في fileae.com (5=الصف، 2=الفصل)، والمرشّحات للامتحان النهائي فقط ما لم يُضف «all». ثم:
   lst.py url 11332 11333 …      روابط PDF المباشرة لأرقام الملفات (تُعطى لـ drv.py)"""
import sys,re,html,subprocess
from concurrent.futures import ThreadPoolExecutor as T
g=lambda u:subprocess.run(['curl','-sL','-m','30','-A','Mozilla/5.0',u],capture_output=True).stdout.decode('utf8','ignore')
if sys.argv[1]=='url':
    def f(i):
        s=g(f'https://fileae.com/om/id={i}'); t=re.search(r'<title>(.*?)</title>',s,re.S)
        return i,(re.findall(r'https?://[^"\' >]+\.pdf',s) or ['-'])[0],html.unescape(t[1]).strip()[:100] if t else ''
    for r in T(4).map(f,sys.argv[2:]): print(*r)
else:
    al='all' in sys.argv
    for k in [a for a in sys.argv[1:] if a!='all']:
        s=g(f'https://fileae.com/om/{k}/misc'); n=0
        for i,x,y in re.findall(r"<a style='display: contents;' href=\S*?id=(\d+)>(.*?)</td>\s*<td><a[^>]*>([^<]*)<",s,flags=re.S):
            x=re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>',' ',x))).split('التاريخ')[0].strip()
            if al or re.search('نهائ|الدور|رسمي|تجميع|نهاية|سابقة|امتحانات|Final|final|xam',x): print(k,i,y.strip(),x[:110]); n+=1
        print('--',k,n)
