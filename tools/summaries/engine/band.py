# صورة جماعية باهتة متدرّجة أسفل الواجهة (تلاشٍ مدمج في الصورة، لا CSS mask)
# python3 band.py <صورة> <WORK>/cover_band.png [أعلى القصّ 0..1] [أسفل القصّ 0..1] [أقصى شفافية 0..1]
import sys
from PIL import Image, ImageEnhance
im = Image.open(sys.argv[1]).convert('RGB')
t = float(sys.argv[3]) if len(sys.argv) > 3 else 0.0; b = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
op = float(sys.argv[5]) if len(sys.argv) > 5 else .42
im = im.crop((0, round(im.height * t), im.width, round(im.height * b)))
W = 1400; im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)
im = ImageEnhance.Brightness(ImageEnhance.Color(im).enhance(.75)).enhance(.85)
H = im.height; a = Image.new('L', (W, H))
for y in range(H):
    f = min(1, max(0, (y - H * .03) / (H * .30))); f = f * f * (3 - 2 * f)
    a.paste(round(255 * op * f), (0, y, W, y + 1))
im.putalpha(a); im.save(sys.argv[2], optimize=True)
