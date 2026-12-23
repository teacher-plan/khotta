"""صيغة امتحان السادس للفصل الثاني ٢٠٢٤/٢٠٢٥: استماع ١ (صواب/خطأ ×٥ من حوار واحد)، استماع ٢ (اختيار ×٥)، قواعد ومفردات (فقرة ×١٠)،
قراءة ١ (خمسة نصوص قصيرة، اختيار A/B/C لكلٍّ)، قراءة ٢ (إجابات قصيرة ×٥)، كتابة ١ (بريد إلكتروني) وكتابة ٢ (موضوع)، ٥٠ كلمة."""
from s2en import sec, passage, say, wr
from mk_en import RUB_W1, RUB_W2, EMAIL_NOTE


def build6s2(L1ins, L1S, L1A, L1W, L1T, L2ins, L2Q, L2T, GP, GQ, R1, R2T, R2Q, W1, W2, wmin=50):
    Q = []
    q = {'m': 5, 't': sec('Listening 1 · Items 1–5', L1ins) + 'Items 1–5', 'k': 'yn', 'cols': ['True', 'False'], 'each': 1,
         'p': [{'l': f'{k+1}. {x}', 'a': v} for k, (x, v) in enumerate(zip(L1S, L1A))], 's': L1W, 'per': 'درجة لكل عبارة'}
    q.update(say(L1T)); Q.append(q)
    for i, (stem, o, a, why) in enumerate(L2Q):
        q = {'m': 1, 't': sec('Listening 2 · Items 6–10', L2ins) + f'{i+6}. {stem}', 'k': 'mc', 'o': o, 'a': a, 's': [why]}
        q.update(say(L2T)); Q.append(q)
    for i, (o, a, why) in enumerate(GQ):
        Q.append({'m': 1, 't': sec('Grammar / Vocabulary · Items 1–10', 'For each item, choose the correct option.') + passage(GP, i + 1) + f'Blank ({i+1}):',
                  'k': 'mc', 'o': o, 'a': a, 's': [why]})
    for i, (txt, o, a, why) in enumerate(R1):
        Q.append({'m': 1, 't': sec('Reading 1 · Items 1–5', 'Read the text. Choose the correct option A, B or C.') + f'<div class="psg"><p>{txt}</p></div>{i+1}. Which sentence is correct?',
                  'k': 'mc', 'o': [f'{"ABC"[j]}. {x}' for j, x in enumerate(o)], 'a': a, 's': [why]})
    psg = '<div class="psg">' + ''.join(f'<p>{p}</p>' for p in R2T) + '</div>'
    Q.append({'m': 5, 't': sec('Reading 2 · Items 6–10', 'Read the text. For each question, write a short answer (not more than FOUR WORDS).') + psg,
              'k': 'txt', 'p': [{'l': f'{k+6}. {q}', 'a': a, 'acc': acc, 'm': 1, 'rows': 1} for k, (q, a, acc) in enumerate(R2Q)],
              's': ['لا تُشترط دقّة الإملاء والقواعد، لكن يجب أن تكون الإجابة صحيحة بوضوح.']})
    body, tips, model = W1
    Q.append(wr('Writing 1', f'Complete the following task. Write at least <b>{wmin} words</b>.', body + '<p><i>Your writing should be clear and well-organised.</i></p>',
                tips, model, RUB_W2, wmin, [EMAIL_NOTE]))
    topic, tips2, model2 = W2
    Q.append(wr('Writing 2', f'Write at least <b>{wmin} words</b> on the following topic: <b>“{topic}”</b>', '<p><i>Your writing should be clear and well-organised.</i></p>',
                tips2, model2, RUB_W1, wmin))
    return Q
