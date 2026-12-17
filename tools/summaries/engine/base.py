import re
SUB=str.maketrans('0123456789','₀₁₂₃₄₅₆₇₈₉')
def F(s):
    """chemical formula: digits after letters/brackets -> subscripts; ^ for charge"""
    out=re.sub(r'(?<=[A-Za-z\)])(\d+)',lambda m:m.group(1).translate(SUB),s)
    out=re.sub(r'\^([0-9]*[+\-−])',lambda m:'<sup>'+m.group(1).replace('-','−')+'</sup>',out)
    return f'<bdi class="f" dir="ltr">{out}</bdi>'
def L(s): return f'<bdi dir="ltr" class="lt">{s}</bdi>'
def card(title,body,cls='',num=None):
    n=f'<span class="num">{num}</span>' if num else ''
    return f'<section class="card {cls}"><h3>{n}{title}</h3>{body}</section>'
def tip(body,title='انتبه'): return f'<div class="box warn"><b class="tag">⚠️ {title}</b>{body}</div>'
def terms(items): return '<div class="box terms"><b class="tag">📘 مصطلحات علمية</b><dl>'+''.join(f'<dt>{a}</dt><dd>{b}</dd>' for a,b in items)+'</dl></div>'
def ul(items): return '<ul>'+''.join(f'<li>{i}</li>' for i in items if i.strip())+'</ul>'
def table(head,rows,cls=''):
    h=''.join(f'<th>{x}</th>' for x in head)
    r=''.join('<tr>'+''.join(f'<td>{c}</td>' for c in row)+'</tr>' for row in rows)
    return f'<table class="{cls}"><thead><tr>{h}</tr></thead><tbody>{r}</tbody></table>'
def example(q,steps,ans):
    s=''.join(f'<li><span class="st">الخطوة {i}</span>{x}</li>' for i,x in enumerate(steps,1))
    return f'<div class="box ex"><b class="tag">✏️ مثال محلول</b><p class="q">{q}</p><ol class="steps">{s}</ol><p class="ans">✅ {ans}</p></div>'
def eq(s): return f'<div class="eq" dir="ltr">{s}</div>'
