import sys,subprocess,glob,os
from PIL import Image,ImageDraw
pdf,a,b,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; cols=int(sys.argv[5]) if len(sys.argv)>5 else 2; w=int(sys.argv[6]) if len(sys.argv)>6 else 900
import tempfile
with tempfile.TemporaryDirectory() as t:
    subprocess.run(['pdftoppm','-r','130','-f',str(a),'-l',str(b),'-jpeg',pdf,t+'/p'],check=True)
    P=[Image.open(x).convert('RGB') for x in sorted(glob.glob(t+'/*.jpg'))]
    P=[p.resize((w,int(p.height*w/p.width))) for p in P]; H=max(p.height for p in P)
    im=Image.new('RGB',(w*cols,H*((len(P)+cols-1)//cols)),'white')
    for i,p in enumerate(P):
        im.paste(p,(i%cols*w,i//cols*H)); ImageDraw.Draw(im).text((i%cols*w+6,i//cols*H+4),f'P{a+i}',fill='red')
    im.save(out,quality=80)
