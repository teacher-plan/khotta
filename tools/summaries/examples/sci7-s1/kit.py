from base import *
import json, os
TIGHT = json.load(open(os.path.join(os.path.dirname(__file__),'tight.json'))) if os.path.exists(os.path.join(os.path.dirname(__file__),'tight.json')) else {}
def lesson(U, code, title, pages, goals, cards, tips, ex, terms_, qs):
    b = ''.join(card(t, body, num=str(i+1).translate(str.maketrans('0123456789','٠١٢٣٤٥٦٧٨٩'))) for i, (t, body) in enumerate(cards))
    b += tip(ul(tips))
    b += example(ex[0], ex[1], ex[2])
    lv = TIGHT.get(code, 0)
    if lv >= 3: qs = qs[:5]
    U['lessons'].append(dict(code=code, title=title, pages=pages, goals=goals, body=b, terms=terms_, qs=qs, cls=f't{min(lv,2)}' if lv else ''))
def D(term, text): return f'<div class="def"><b>{term}</b> {text}</div>'
def CH(*xs): return '<div class="chain">' + ''.join(f'<span>{x}</span>' for x in xs) + '</div>'
def P(x): return f'<p>{x}</p>'
