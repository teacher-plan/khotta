"""مشترك بين امتحانَي الصف السادس: سلّما التصحيح (القصة والمراجعة) وبناء الأسئلة بصيغة امتحانات السادس."""
from mk_en import sec, tr_html

# سلّما تصحيح الصف السادس الرسميان (دليل التصحيح، ص ٤)
RUB6_W1 = [
    (5, 'Presents all the information, fully and clearly. Writing is well-organised and coherent, with only minor language errors.'),
    (4, 'Presents most of the information, clearly enough. Some noticeable language errors; sometimes lacks coherence.'),
    (3, 'Presents only some of the information; important points are missing or unclear. Frequent errors, some of which obscure meaning.'),
    (2, 'Attempts to present information, but the results are obviously inadequate. Poorly structured, often unclear, frequent errors.'),
    (1, 'A very feeble attempt at the task, presenting very little information. Language is extremely limited or seriously distorted.'),
    (0, 'No attempt at the task: irrelevant, copied from the question paper, hardly any writing, not in English, or nonsense.'),
]
RUB6_W2 = [
    (5, 'Task achievement is very good. Meaning is very clear. Grammar and vocabulary are correct and appropriate. Spelling and punctuation are very good.'),
    (4, 'Task achievement is good. Meaning is almost always clear. Grammar and vocabulary are mostly correct. Spelling and punctuation are good.'),
    (3, 'Task achievement is adequate. Meaning is clear enough. Grammar and vocabulary are reasonably correct. Spelling and punctuation are reasonably good.'),
    (2, 'Task achievement is inadequate. Meaning is sometimes unclear. Grammar and vocabulary are quite often incorrect. Spelling and punctuation are often inaccurate.'),
    (1, 'Task achievement is poor. Meaning is often unclear. Grammar and vocabulary are very often incorrect. Spelling and punctuation are very poor.'),
    (0, 'No attempt at the task: irrelevant, copied from the question paper, hardly any writing, not in English, or nonsense.'),
]


def build6(D, L1ins, L1Q, L2ins, L2Q, VOC, GRM, R1T, R1S, R1A, R1W, R2T, R2S, R2A, R2W, W1, W2, listen):
    """listen(q, i, part): يضيف إلى السؤال au أو say ونصّ الاستماع tr."""
    IM = lambda n, alt: f'<img src="{D}{n}.webp" alt="{alt}" loading="lazy">'
    Q = []
    for i, (alts, a, why) in enumerate(L1Q):
        q = {'m': 1, 't': sec('Listening 1 · Items 1–5', L1ins) + f'Text {i+1}: which picture?', 'k': 'mc',
             'o': [IM('l' + 'abcdef'[j], f'{"ABCDEF"[j]}. {alts[j]}') for j in range(6)], 'a': a, 's': [why]}
        listen(q, i, 1); Q.append(q)
    for i, (stem, o, a, why) in enumerate(L2Q):
        q = {'m': 1, 't': sec('Listening 2 · Items 6–10', L2ins) + f'{i+6}. {stem}', 'k': 'mc', 'o': o, 'a': a, 's': [why]}
        listen(q, i, 2); Q.append(q)
    for i, (w, alt) in enumerate(VOC):
        Q.append({'m': 1, 't': sec('Vocabulary · Items 1–5', 'Under each picture, write the correct word.')
                  + f'<div class="vpic">{IM(f"v{i+1}", alt)}</div>{i+1}. ' + ' '.join('_' * len(w)),
                  'k': 'txt', 'p': [{'l': '', 'a': w, 'acc': [w], 'm': 1, 'rows': 1}],
                  's': [f'The word is <b>{w}</b> ({len(w)} letters). Spelling must be correct.']})
    for i, (s1, o, a, why) in enumerate(GRM):
        Q.append({'m': 1, 't': sec('Grammar · Items 6–10', 'For each item, choose the correct option.') + f'{i+6}. {s1}',
                  'k': 'mc', 'o': o, 'a': a, 's': [why]})
    box = '<div class="mbox">' + ''.join(f'<div><b>{l}</b>{t}</div>' for l, t in zip('ABC', R1T)) + '</div>'
    Q.append({'m': 5, 't': sec('Reading 1 · Items 1–5', 'Match the statements with the texts.') + box,
              'k': 'sels', 'each': 1, 'opts': ['A', 'B', 'C'],
              'p': [{'l': f'{k+1}. {x}', 'a': R1A[k]} for k, x in enumerate(R1S)], 's': R1W, 'per': 'درجة لكل مطابقة صحيحة'})
    psg = '<div class="psg">' + ''.join(f'<p>{p}</p>' for p in R2T) + '</div>'
    Q.append({'m': 5, 't': sec('Reading 2 · Items 6–10', 'Read the text. Are the statements True or False?') + psg,
              'k': 'yn', 'cols': ['True', 'False'], 'each': 1,
              'p': [{'l': f'{k+6}. {x}', 'a': v} for k, (x, v) in enumerate(zip(R2S, R2A))], 's': R2W, 'per': 'درجة لكل عبارة'})
    words, model = W1
    Q.append({'m': 5, 'k': 'wr', 'min': 50, 'rows': 8,
              't': sec('Writing 1', 'Write a story of at least <b>50 words</b> based on the following pictures. You can use the words in the box to help you. You can also put in more details to make your story lively and interesting.')
              + '<div class="ibox">' + ' &nbsp;·&nbsp; '.join(words) + '</div>'
              + '<div class="pics3">' + ''.join(IM(f'w{k}', f'picture {k}') for k in (1, 2, 3)) + '</div>',
              'tips': ['Tell what happens in all three pictures, in order (first, then, finally).', 'Use the past simple: visited, went, played, ate …',
                       'Use the words in the box.', 'Add a feeling or a detail to make it interesting.', 'At least 50 words.'],
              'model': model, 'rub': RUB6_W1, 's': []})
    task, model2 = W2
    Q.append({'m': 5, 'k': 'wr', 'min': 50,
              't': sec('Writing 2', f'{task} Write at least <b>50 words</b>.') + '<p><i>Your writing should be clear and interesting.</i></p>',
              'tips': ['The name of the game or app.', 'What you do in it, and how you play or use it.', 'What you like (and what you don’t like) about it.',
                       'Who should try it, and your rating (for example 4 out of 5 stars).', 'At least 50 words.'],
              'model': model2, 'rub': RUB6_W2, 's': []})
    return Q
