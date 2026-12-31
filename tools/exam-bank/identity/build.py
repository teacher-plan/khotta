"""build.py: يحدّث كتلة «القياس» في subjects/*.md من measure.json وstats.json (ما فوقها مكتوب يدوياً ولا يُمسّ)"""
import json,os,re,collections as C
H=os.path.dirname(os.path.abspath(__file__)); J=lambda n:json.load(open(f'{H}/{n}.json',encoding='utf-8'))
AR=str.maketrans('0123456789.','٠١٢٣٤٥٦٧٨٩٫'); a=lambda x:str(x).translate(AR)
T=dict(mcq='اختيار من متعدد',short='إجابة قصيرة',explain='شرح وتعليل',fill='إكمال',tf='صواب وخطأ',table='جدول',match='مزاوجة',long='مطوّل',creative='رسم أو كتابة',order='ترتيب')
SUB={'العلوم':'science','الأحياء':'biology','الكيمياء':'chemistry','الفيزياء':'physics','العلوم البيئية':'environmental','الرياضيات':'math','الرياضيات الأساسية':'math-basic','الرياضيات المتقدمة':'math-advanced','التربية الإسلامية':'islamic','اللغة العربية':'arabic','الدراسات الاجتماعية':'social','هذا وطني':'watani','الجغرافيا والتقنيات الحديثة':'geography','التاريخ (العالم من حولي)':'history','الجغرافيا الاقتصادية':'econ-geography','الحضارة الإسلامية':'civilisation','الرياضة المدرسية':'sport','الفنون التشكيلية':'art','اللغة الإنجليزية':'english','مهارات اللغة الإنجليزية':'english-skills','اللغة الألمانية':'german'}
M=C.defaultdict(list)
for r in J('measure'):
    k=SUB[r['sub']]; k='watani' if k=='social' and r['g']==11 else k
    if r['q'][1]: M[k].append(r)
TK=J('tokens')['subjects']; ST=J('stats')
fn=lambda s:re.sub(r'(PS)?-?(MT|BoldMT|Regular|KSCms-UHC-H)$','',s).replace('TimesNewRoman','Times New Roman').replace('AdobeArabic','Adobe Arabic').replace('BookmanOldStyle','Bookman Old Style')
for k,t in TK.items():
    b=['## القياس (آليّ: `measure.py` و`stats.py` ثم `build.py`)','']
    if M[k]:
        b+=['**الخط الغالب في ملفات الوزارة الأصلية (الفصل الثاني):**','','| الصف | العام | الخط والحجم الأول | الثاني |','|---|---|---|---|']
        for r in sorted(M[k],key=lambda r:(r['g'],r['year'])):
            tot=sum(n for _,n in r['q'][1]); z=[f"{fn(x.split('|')[0])} {a(x.split('|')[1]).removesuffix('٫٠')} ({a(round(100*n/tot))}٪)" for x,n in r['q'][1][:2]]+['—']
            if 'WRD_EMBED' in z[0] or 'CIDFont' in z[0]: z[0]='خط مضمّن بلا اسم '+z[0].split(' ',1)[1]
            if 'WRD_EMBED' in z[1] or 'CIDFont' in z[1]: z[1]='خط مضمّن بلا اسم '+z[1].split(' ',1)[1]
            b.append(f"| {a(r['g'])} | {a(r['year'])} | {z[0]} | {z[1]} |")
        b.append('')
    else: b+=['لا ملف لهذه المادة في مكتبة زاويتي؛ الشكل من أوراق الدبلوم المجمّعة ومن القالب المشترك.','']
    for c in t['codes']:
        for band,s in ST.get(c,{}).items():
            b+=[f"**الصفوف {band}** — من {a(s['exams'])} امتحاناً و{a(s['q'])} سؤالاً · متوسط {a(s['items'])} مفردة بأجزائها · {a(s['fig'])}٪ على رسم",'','| النوع | نسبة الدرجات | الدرجة المعتادة |','|---|---|---|']
            for x,(n,p) in s['types'].items(): b.append(f"| {T[x]} | {a(p)}٪ | {'، '.join(a(m) for m,_ in s['marks'][x][:2])} |")
            ao={x:p for x,p in s['ao'].items() if x!='—'}
            b+=['']+([f"الأهداف: "+' · '.join(f'{x} {a(p)}٪' for x,p in sorted(ao.items()))+(f" (بلا تصنيف {a(s['ao']['—'])}٪)" if s['ao'].get('—') else '')] if ao else [])
            if s['verbs']: b.append('أكثر أوائل الأسئلة: '+'، '.join(f'{v} ({a(n)})' for v,n in s['verbs'][:10]))
            b+=['','أمثلة حرفية من المخزن:']
            for x in s['types']:
                for e in s['ex'].get(x,[])[1:3 if s['types'][x][1]>14 else 2]: b.append(f"- *{T[x]}:* "+re.sub(r'\s+',' ',e))
            b.append('')
    f=f'{H}/subjects/{k}.md'; o=open(f,encoding='utf-8').read()
    o=re.sub(r'<!--stats-->.*<!--/stats-->',lambda m:'<!--stats-->\n'+'\n'.join(b)+'\n<!--/stats-->',o,flags=re.S); open(f,'w',encoding='utf-8').write(o)
