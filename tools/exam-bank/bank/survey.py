import re,sys,json,html,time,concurrent.futures as cf,urllib.request
B="https://home.moe.gov.om/"
def get(u):
    for i in range(3):
        try: return urllib.request.urlopen(urllib.request.Request(B+u,headers={"User-Agent":"Mozilla/5.0"}),timeout=50).read().decode('utf-8','ignore')
        except Exception as e: err=e; time.sleep(2*(i+1))
    return ""
def links(s):
    s=re.sub(r"<script.*?</script>|<style.*?</style>","",s,flags=re.S)
    return [(h.replace(B,"").lstrip("/"),re.sub(r"<[^>]+>|\s+"," ",html.unescape(x)).strip()) for h,x in re.findall(r'<a\s[^>]*?href="([^"]*)"[^>]*>(.*?)</a>',s,flags=re.S)]
def cat(c):
    L=links(get(f"ar/zawity/{c}")); crumbs=[];on=False;subs={};items={}
    for h,x in L:
        if x=="مكتبة زاويتي": on=True;continue
        if on and re.fullmatch(r"ar/zawity/\d+",h) and "ملف" not in x and len(crumbs)<6 and (not crumbs or crumbs[-1][0]!=str(c)):
            crumbs.append((h.split('/')[-1],x)); 
            if h.endswith(f"/{c}"): on=False
            continue
        m=re.fullmatch(rf"ar/zawity/{c}/show/(\d+)",h)
        if m: items[m[1]]=re.sub(r"\s+(تحميل|استماع).*","",x)
    return c,[x for _,x in crumbs],items
if __name__=="__main__":
    a,b=int(sys.argv[1]),int(sys.argv[2]); out={}
    with cf.ThreadPoolExecutor(6) as ex:
        for c,cr,it in ex.map(cat,range(a,b)):
            if cr or it: out[c]={"path":cr,"items":it}
    json.dump(out,open(sys.argv[3],"w"),ensure_ascii=False,indent=0); print(a,b,len(out),sum(len(v['items']) for v in out.values()))
