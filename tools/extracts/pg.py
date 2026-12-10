# usage: pg.py base_path offset first_page last_page outprefix  -> pairs of pages side by side (right page first? keep order: earlier page on right for RTL)
import sys,urllib.request,io,os
from PIL import Image
bp,off,a,b,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
ims=[]
for p in range(a,b+1):
    u=f'https://files.khotati.com/library-files/{bp}/p{p+off-1}.jpg'
    try: im=Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=30).read())).convert('RGB')
    except Exception as e: print('fail',p,e); continue
    im.thumbnail((900,1300)); ims.append((p,im))
for i in range(0,len(ims),2):
    grp=ims[i:i+2]; w=sum(im.width for _,im in grp); h=max(im.height for _,im in grp)
    c=Image.new('RGB',(w,h),'white'); x=w
    for p,im in grp: x-=im.width; c.paste(im,(x,0))
    fn=f'{out}_{grp[0][0]}.jpg'; c.save(fn,quality=78); print(fn)
