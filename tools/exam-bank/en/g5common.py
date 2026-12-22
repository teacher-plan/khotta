"""مشترك بين امتحانَي الصف الخامس: بناء الأسئلة بصيغة امتحانات الخامس (٢٤ مفردة، ٤٠ درجة).
سلّما التصحيح هما نفسهما في دليل الخامس والسادس (RUB6_W1 وRUB6_W2)."""
from mk_en import sec, EMAIL_NOTE
from g6common import RUB6_W1, RUB6_W2


def build5(D, L1ins, L1alts, L1A, L1W, L2ins, L2Q, VW, VA, GRM, R1T, R1A, R1W, R2T, R2S, R2A, R2W, W1, W2, listen):
    IM = lambda n, alt: f'<img src="{D}{n}.webp" alt="{alt}" loading="lazy">'
    Q = []
    for i in range(5):
        q = {'m': 1, 't': sec('Listening 1 · Items 1–5', L1ins) + f'Text {i+1}: which picture?', 'k': 'mc',
             'o': [IM('l' + 'abcdef'[j], f'{"ABCDEF"[j]}. {L1alts[j]}') for j in range(6)], 'a': L1A[i], 's': [L1W[i]]}
        listen(q, 1, i); Q.append(q)
    for i, (stem, o, a, why) in enumerate(L2Q):
        q = {'m': 1, 't': sec('Listening 2 · Items 6–10', L2ins) + f'{i+6}. {stem}', 'k': 'mc', 'o': o, 'a': a, 's': [why]}
        listen(q, 2, i); Q.append(q)
    for i in range(5):
        Q.append({'m': 1, 't': sec('Vocabulary · Items 1–5', 'Match the pictures with the words. (There is one extra word.)')
                  + f'<div class="vpic">{IM(f"v{i+1}", "picture " + str(i+1))}</div>Picture {i+1}:',
                  'k': 'mc', 'o': VW, 'a': VA[i], 's': [f'Picture {i+1} → <b>{VW[VA[i]]}</b>.']})
    for i, (s1, o, a, why) in enumerate(GRM):
        Q.append({'m': 1, 't': sec('Grammar · Items 6–10', 'For each item, choose the correct option.') + f'{i+6}. {s1}',
                  'k': 'mc', 'o': o, 'a': a, 's': [why]})
    pics = '<div class="pics3">' + ''.join(f'<figure>{IM("r" + c, "picture " + c.upper())}<figcaption>{c.upper()}</figcaption></figure>' for c in 'abcde') + '</div>'
    Q.append({'m': 5, 't': sec('Reading 1 · Items 1–5', 'Match the texts with the pictures.') + pics,
              'k': 'sels', 'each': 1, 'opts': ['A', 'B', 'C', 'D', 'E'],
              'p': [{'l': f'{k+1}. {x}', 'a': R1A[k]} for k, x in enumerate(R1T)], 's': R1W, 'per': 'درجة لكل مطابقة صحيحة'})
    psg = '<div class="psg">' + ''.join(f'<p>{p}</p>' for p in R2T) + '</div>'
    Q.append({'m': 5, 't': sec('Reading 2 · Items 6–10', 'Read the text. Are the statements True or False?') + psg,
              'k': 'yn', 'cols': ['True', 'False'], 'each': 1,
              'p': [{'l': f'{k+6}. {x}', 'a': v} for k, (x, v) in enumerate(zip(R2S, R2A))], 's': R2W, 'per': 'درجة لكل عبارة'})
    topic, qs, tips, model = W1
    Q.append({'m': 5, 'k': 'wr', 'min': 40, 'rows': 7,
              't': sec('Writing 1', f'Write a descriptive text of at least <b>40 words</b> on the following topic: <b>“{topic}”</b>')
              + '<p>Use these questions to plan your writing:</p><ul>' + ''.join(f'<li>{x}</li>' for x in qs) + '</ul><p><i>Your writing should be clear and organised.</i></p>',
              'tips': tips, 'model': model, 'rub': RUB6_W1, 's': []})
    task, qs2, tips2, model2 = W2
    Q.append({'m': 5, 'k': 'wr', 'min': 40, 'rows': 7,
              't': sec('Writing 2', 'Complete the following task. Write at least <b>40 words</b>.') + task
              + '<p>Use these questions to plan your writing:</p><ul>' + ''.join(f'<li>{x}</li>' for x in qs2) + '</ul><p><i>Your writing should be clear and organised.</i></p>',
              'tips': tips2, 'model': model2, 'rub': RUB6_W2, 's': [EMAIL_NOTE]})
    return Q
