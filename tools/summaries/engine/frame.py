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
    b = io.BytesIO(); c = canvas.Canvas(b, pagesize=A4)
    c.setFillColor(HexColor('#eef7f3')); c.rect(0, 0, W, H, stroke=0, fill=1)
    c.setFillColor(HexColor('#c2ded5')); step = 16 * 0.75
    y = step / 2
    while y < H:
        x = step / 2
        while x < W: c.circle(x, y, 0.75, stroke=0, fill=1); x += step
        y += step
    c.save(); return PdfReader(b).pages[0]
def over():
    b = io.BytesIO(); c = canvas.Canvas(b, pagesize=A4)
    c.setStrokeColor(HexColor('#13232f')); c.setLineWidth(1.8)
    c.roundRect(7*mm, 7*mm, W-14*mm, H-14*mm, 6*mm, stroke=1, fill=0)
    c.setStrokeColor(HexColor('#0d8f80')); c.setLineWidth(0.9)
    c.roundRect(9*mm, 9*mm, W-18*mm, H-18*mm, 4.5*mm, stroke=1, fill=0)
    c.save(); return PdfReader(b).pages[0]
r = PdfReader(sys.argv[1]); w = PdfWriter(); U = under(); O = over()
for i, p in enumerate(r.pages):
    np = w.add_blank_page(width=W, height=H)
    np.merge_page(U); np.merge_page(p)
    if i > 0: np.merge_page(O)
w.write(sys.argv[2]); print('framed', len(r.pages))
