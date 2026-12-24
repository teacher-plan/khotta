"""صيغة امتحان الخامس للفصل الثاني ٢٠٢٤/٢٠٢٥: استماع ١ (صواب/خطأ ×٥)، استماع ٢ (اختيار ×٥)، قواعد ومفردات (فقرة ×١٠)،
قراءة ١ (مطابقة ×٥ بنص زائد)، قراءة ٢ (إجابات قصيرة ×٥)، كتابة ١ (قصة بالصور) وكتابة ٢ (نص وصفي)، ٤٠ كلمة."""
from s2en import sec, passage, say, img, wr, RUBA, RUBB


def build5s2(D, L1ins, L1S, L1A, L1T, L1W, L2ins, L2Q, L2T, GP, GQ, R1L, R1B, R1A, R1W, R2T, R2Q, W1, W2):
    Q = []
    for i, (st, a) in enumerate(zip(L1S, L1A)):
        q = {'m': 1, 't': sec('Listening 1 · Items 1–5', L1ins) + f'Text {i+1}', 'k': 'yn', 'cols': ['True', 'False'],
             'p': [{'l': f'{i+1}. {st}', 'a': a}], 's': [L1W[i]]}
        q.update(say(L1T[i])); Q.append(q)
    for i, (stem, o, a, why) in enumerate(L2Q):
        q = {'m': 1, 't': sec('Listening 2 · Items 6–10', L2ins) + f'{i+6}. {stem}', 'k': 'mc', 'o': o, 'a': a, 's': [why]}
        q.update(say(L2T)); Q.append(q)
    for i, (o, a, why) in enumerate(GQ):
        Q.append({'m': 1, 't': sec('Grammar / Vocabulary · Items 1–10', 'For each item, choose the correct option.') + passage(GP, i + 1) + f'Blank ({i+1}):',
                  'k': 'mc', 'o': o, 'a': a, 's': [why]})
    box = '<div class="mbox">' + ''.join(f'<div><b>{l}</b>{t}</div>' for l, t in R1B) + '</div>'
    Q.append({'m': 5, 't': sec('Reading 1 · Items 1–5', 'Match the five texts with the texts in the box. (There is ONE extra text in the box.)') + box,
              'k': 'sels', 'each': 1, 'opts': [l for l, _ in R1B],
              'p': [{'l': f'{k+1}. {x}', 'a': R1A[k]} for k, x in enumerate(R1L)], 's': R1W, 'per': 'درجة لكل مطابقة صحيحة'})
    psg = '<div class="psg">' + ''.join(f'<p>{p}</p>' for p in R2T) + '</div>'
    Q.append({'m': 5, 't': sec('Reading 2 · Items 6–10', 'Read the email. For each question, write a short answer (not more than FOUR WORDS or a NUMBER).') + psg,
              'k': 'txt', 'p': [{'l': f'{k+6}. {q}', 'a': a, 'acc': acc, 'm': 1, 'rows': 1} for k, (q, a, acc) in enumerate(R2Q)],
              's': ['لا تُشترط دقّة الإملاء والقواعد، لكن يجب أن تكون الإجابة صحيحة بوضوح.']})
    words, model = W1
    Q.append(wr('Writing 1', 'Write a story of at least <b>40 words</b> based on the following pictures. You can use the words in the box to help you. You can also put in more details to make your story lively and interesting.',
                f'<div class="ibox">{" &nbsp;·&nbsp; ".join(words)}</div>' + f'<div class="vpic">{img(D, "w1", "three pictures for the story")}</div>',
                ['Tell what happens in all three pictures, in order.', 'Use the words in the box.', 'Past simple: went, saw, played, ate …',
                 'Capital letters and full stops.', 'At least 40 words.'], model, RUBA, 40))
    topic, qs, tips, model2 = W2
    Q.append(wr('Writing 2', f'Write a descriptive text of at least <b>40 words</b> on the following topic: <b>“{topic}”</b>',
                '<ul>' + ''.join(f'<li>{x}</li>' for x in qs) + '</ul><p><i>Your writing should be clear and well-organised.</i></p>',
                tips, model2, RUBB, 40))
    return Q
