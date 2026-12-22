"""مشترك بين امتحانَي الصف التاسع: بناء الأسئلة بصيغة امتحانات التاسع (٢٥ مفردة، ٤٠ درجة)."""
from mk_en import sec, passage, tr_html, RUB_W2, EMAIL_NOTE


def build9(D, L1ins, L1opts, L1A, L1W, L2ins, L2P, L2W, GP, GQ, R1T, R1A, R1W, R2T, R2Q, W1, W2, listen):
    """listen(q, part, i): يضيف إلى السؤال au أو say ونصّ الاستماع tr (part 1 لكل نص، و2 للاستماع ٢)."""
    IM = lambda n, alt: f'<img src="{D}{n}.webp" alt="{alt}" loading="lazy">'
    Q = []
    for i in range(5):
        q = {'m': 1, 't': sec('Listening 1 · Items 1–5', L1ins) + f'Text {i+1}:', 'k': 'mc', 'o': L1opts, 'a': L1A[i], 's': [L1W[i]]}
        listen(q, 1, i); Q.append(q)
    q = {'m': 5, 't': sec('Listening 2 · Items 6–10', L2ins) + 'Items 6–10', 'k': 'txt',
         'p': [{'l': f'{k+6}. {l}', 'a': a, 'acc': acc, 'm': 1, 'rows': 1} for k, (l, a, acc) in enumerate(L2P)],
         's': L2W + ['لا تُشترط دقّة الإملاء والقواعد، لكن يجب أن تكون الإجابة صحيحة بوضوح.']}
    listen(q, 2, 0); Q.append(q)
    for i, (o, a, why) in enumerate(GQ):
        Q.append({'m': 1, 't': sec('Grammar / Vocabulary · Items 1–10', 'For each item, choose the correct option.') + passage(GP, i + 1) + f'Blank ({i+1}):',
                  'k': 'mc', 'o': o, 'a': a, 's': [why]})
    pics = '<div class="pics3">' + ''.join(f'<figure>{IM("r" + c, "picture " + c.upper())}<figcaption>{c.upper()}</figcaption></figure>' for c in 'abcdef') + '</div>'
    Q.append({'m': 4, 't': sec('Reading 1 · Items 1–4', 'Match the texts with the pictures. (There are two extra pictures.)') + pics,
              'k': 'sels', 'each': 1, 'opts': ['A', 'B', 'C', 'D', 'E', 'F'],
              'p': [{'l': f'{k+1}. {x}', 'a': R1A[k]} for k, x in enumerate(R1T)], 's': R1W, 'per': 'درجة لكل مطابقة صحيحة'})
    psg = '<div class="psg">' + ''.join(f'<p>{p}</p>' for p in R2T) + '</div>'
    for i, (stem, o, a, why) in enumerate(R2Q):
        Q.append({'m': 1, 't': sec('Reading 2 · Items 5–10', 'Read the text. Then choose the correct option.') + psg + f'{i+5}. {stem}',
                  'k': 'mc', 'o': o, 'a': a, 's': [why]})
    title, box, tips, model, rub, notes = W1
    Q.append({'m': 5, 'k': 'wr', 'min': 0, 'rows': 9,
              't': sec('Writing 1', f'Write a paragraph about {title}. Use ALL the information in the box. Your writing should be correct and well-organized.')
              + '<div class="ibox">' + '<br>'.join(box) + '</div>',
              'tips': tips, 'model': model, 'rub': rub, 's': notes})
    task, mn, tips2, model2 = W2
    Q.append({'m': 5, 'k': 'wr', 'min': mn,
              't': sec('Writing 2', f'Complete the following task. Write at least <b>{mn} words</b>.') + task,
              'tips': tips2, 'model': model2, 'rub': RUB_W2, 's': [EMAIL_NOTE]})
    return Q
