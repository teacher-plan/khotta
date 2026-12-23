"""صيغة امتحانات السابع–التاسع للفصل الثاني ٢٠٢٤/٢٠٢٥: استماع ١ (مطابقة خمسة نصوص بستّ صور)، استماع ٢ (اختيار ×٥)،
قواعد ومفردات (فقرة ×١٠)، قراءة ١ (مطابقة ٤ بنصّين زائدين)، قراءة ٢ (إجابات قصيرة ×٦)، كتابة ١ وكتابة ٢."""
from s2en import sec, passage, say, img, wr


def build789(D, L1ins, L1T, L1A, L2ins, L2Q, L2T, GP, GQ, R1L, R1B, R1A, R2T, R2Q, W1, W2, r2ins='Read the text. For each question, write a short answer (not more than FOUR WORDS or a NUMBER).'):
    Q = []
    q = {'m': 5, 't': sec('Listening 1 · Items 1–5', L1ins) + f'<div class="vpic">{img(D, "pics", "six pictures A to F")}</div>',
         'k': 'sels', 'each': 1, 'opts': list('ABCDEF'), 'p': [{'l': f'Text {k+1}', 'a': a} for k, a in enumerate(L1A)],
         's': [f'Text {k+1} → {a}' for k, a in enumerate(L1A)] + ['One picture is extra: ' + [x for x in 'ABCDEF' if x not in L1A][0] + '.'], 'per': 'درجة لكل نص'}
    q.update(say([f'Text {k+1}. {t}' for k, t in enumerate(L1T)])); Q.append(q)
    for i, (stem, o, a, why) in enumerate(L2Q):
        q = {'m': 1, 't': sec('Listening 2 · Items 6–10', L2ins) + f'{i+6}. {stem}', 'k': 'mc', 'o': o, 'a': a, 's': [why]}
        q.update(say(L2T)); Q.append(q)
    for i, (o, a, why) in enumerate(GQ):
        Q.append({'m': 1, 't': sec('Grammar / Vocabulary · Items 1–10', 'For each item, choose the correct option.') + passage(GP, i + 1) + f'Blank ({i+1}):',
                  'k': 'mc', 'o': o, 'a': a, 's': [why]})
    box = '<div class="mbox">' + ''.join(f'<div><b>{l}</b>{t}</div>' for l, t in R1B) + '</div>'
    ex = [l for l, _ in R1B if l not in [a for a, _ in R1A]]
    Q.append({'m': 4, 't': sec('Reading 1 · Items 1–4', 'Match the four texts with the texts in the box. (There are TWO extra texts in the box.)') + box,
              'k': 'sels', 'each': 1, 'opts': [l for l, _ in R1B],
              'p': [{'l': f'{k+1}. {x}', 'a': R1A[k][0]} for k, x in enumerate(R1L)],
              's': [f'{k+1} → {a} ({w})' for k, (a, w) in enumerate(R1A)] + [f'The extra texts are {ex[0]} and {ex[1]}.'], 'per': 'درجة لكل مطابقة صحيحة'})
    psg = '<div class="psg">' + ''.join(f'<p>{p}</p>' for p in R2T) + '</div>'
    Q.append({'m': len(R2Q), 't': sec(f'Reading 2 · Items 5–10', r2ins) + psg,
              'k': 'txt', 'p': [{'l': f'{k+5}. {q}', 'a': a, 'acc': acc, 'm': 1, 'rows': 1} for k, (q, a, acc) in enumerate(R2Q)],
              's': ['لا تُشترط دقّة الإملاء والقواعد، لكن يجب أن تكون الإجابة صحيحة بوضوح.']})
    for t, w in (('Writing 1', W1), ('Writing 2', W2)):
        ins, body, tips, model, rub, mn = w
        Q.append(wr(t, ins, body, tips, model, rub, mn))
    return Q
