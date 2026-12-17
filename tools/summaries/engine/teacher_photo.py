# صورة المعلّم للواجهة: إزالة الخلفية + تلاشٍ مدمج من الأسفل (لا CSS mask، حتى تظهر في عارض الآيفون)
# python3 teacher_photo.py <صورة.jpg> <WORK>/teacher_fade.png     (pip install "rembg[cpu]" pillow)
import sys
from rembg import remove, new_session
from PIL import Image
im = Image.open(sys.argv[1])
o = remove(im, session=new_session('isnet-general-use'))
a = o.split()[3].point(lambda v: 255 if v > 40 else 0)
o.putalpha(Image.composite(o.split()[3], Image.new('L', o.size, 0), a)); o = o.crop(o.getbbox())
H = 2120; W = round(o.width * H / o.height); o = o.resize((W, H), Image.LANCZOS)
al = o.split()[3]; px = al.load()
for y in range(H):
    t = y / H; f = 1 if t < .40 else max(0, 1 - (t - .40) / .22)
    if f < 1:
        for x in range(W): px[x, y] = int(px[x, y] * f)
o.putalpha(al); o.crop((0, 0, W, round(H * .64))).save(sys.argv[2], optimize=True)
