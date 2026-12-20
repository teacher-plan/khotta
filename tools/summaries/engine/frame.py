"""إطار الصفحات وخلفيتها المنقّطة: python3 frame.py <in.pdf> <out.pdf>
يضع خلفية منقّطة تحت كل صفحة (تظهر في الهوامش)، وإطاراً مزدوجاً مستدير الزوايا فوقها (عدا الواجهة)."""
import sys, io
from pypdf import PdfReader, PdfWriter
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
W, H = A4
def under():
    """خلفية منقّطة صورةً واحدة خفيفة (تُعاد في كل الصفحات بكائن واحد بعد الضغط)."""
    from PIL import Image, ImageDraw
    from reportlab.lib.utils import ImageReader
    dpi = 110; pw, ph = int(210/25.4*dpi), int(297/25.4*dpi)
    im = Image.new('RGB', (pw, ph), '#eef7f3'); d = ImageDraw.Draw(im)
    st = 16*0.75/72*dpi; r = 0.75/72*dpi
    y = st/2
    while y < ph:
        x = st/2
        while x < pw: d.ellipse([x-r, y-r, x+r, y+r], fill='#c2ded5'); x += st
        y += st
    bi = io.BytesIO(); im.save(bi, 'PNG', optimize=True); bi.seek(0)
    b = io.BytesIO(); c = canvas.Canvas(b, pagesize=A4)
    c.drawImage(ImageReader(bi), 0, 0, W, H); c.save(); return PdfReader(b).pages[0]
def over():
    b = io.BytesIO(); c = canvas.Canvas(b, pagesize=A4)
    c.setStrokeColor(HexColor('#13232f')); c.setLineWidth(1.8)
    c.roundRect(7*mm, 7*mm, W-14*mm, H-14*mm, 6*mm, stroke=1, fill=0)
    c.setStrokeColor(HexColor('#0d8f80')); c.setLineWidth(0.9)
    c.roundRect(9*mm, 9*mm, W-18*mm, H-18*mm, 4.5*mm, stroke=1, fill=0)
    c.save(); return PdfReader(b).pages[0]
r = PdfReader(sys.argv[1]); w = PdfWriter(); U = under(); O = over()
for i, p in enumerate(r.pages):
    p.merge_page(U, over=False)
    if i > 0: p.merge_page(O)
    w.add_page(p)
for pg in w.pages: pg.compress_content_streams(level=9)
w.compress_identical_objects(remove_duplicates=True, remove_unreferenced=True)
w.write(sys.argv[2]); print('framed', len(r.pages))
