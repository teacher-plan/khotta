"""اللغة الإنجليزية · الصف الثامن · ٢٠٢٥/٢٠٢٦ · الفصل الأول · الدور الأول · الفترة الصباحية.
المصدر: زاويتي 333/show/427 (الامتحان ودليل التصحيح، ص ١–١٣) والتسجيل 333/show/428."""
import re
from mk_en import sec, passage, tr_html, RUB_W1, RUB_W2, EMAIL_NOTE

D = 'img/g8e-25am/'
IM = lambda n, alt: f'<img src="{D}{n}.webp" alt="{alt}" loading="lazy">'

L1 = 'You are going to hear five people speaking. Listen, and for each question, choose the correct answer.'
L1TR = [
    'Ali and his little sister Sarah were playing outside in the early morning. The sun was shining and the sky was blue. They laughed and ran happily. In the evening, dark clouds came and rain started to fall. Ali and Sarah quickly ran home to stay safe and warm.',
    'Dana went shopping in the market. She saw many colourful clothes, shoes and bags. She bought a nice dress. She felt very happy. Carrying her shopping bag, she thought about showing it to her family. It was a great day.',
    'Last summer holiday, I went to the beach with my family. The sun was bright and the waves were gentle. We built sandcastles, swam in the sea and collected shells. It was a fun and relaxing day with friends and family.',
    'Hi, my name is Tom. I care a lot about the environment. I always plant trees in my city and recycle bottles. I also turn off lights when not needed and save water at home. I always ride my bicycle to reduce pollution.',
    'Hi, I’m Sami. In my free time, I enjoy many sports. I often play football with my friends and I also like swimming at the beach. Sometimes I try extreme sports like diving. I feel excited under the water. Sports always make my free time amazing.',
]
L1Q = [
    ('What was the weather like in the morning?', ['A: sunny', 'B: rainy', 'C: cloudy'], 0, [76, 106], 'In the morning «the sun was shining and the sky was blue» → <b>A</b> (sunny). The rain came in the evening.'),
    ('How did Dana feel when she was shopping?', ['A: sad face', 'B: happy face', 'C: sick face'], 1, [108, 131], '«She felt very <b>happy</b>» → B.'),
    ('Where did the family go last summer?', ['A: a sale at the shops', 'B: the zoo', 'C: the beach'], 2, [133, 155], '«I went to the <b>beach</b> with my family» → C.'),
    ('What does Tom ride to reduce pollution?', ['A: a train', 'B: a bicycle', 'C: a car'], 1, [156, 177], '«I always ride my <b>bicycle</b> to reduce pollution» → B.'),
    ('Which extreme sport does Sami try in his free time?', ['A: diving', 'B: football', 'C: horse riding'], 0, [178, 202], '«Sometimes I try extreme sports like <b>diving</b>» → A. Football is not an extreme sport.'),
]

L2TR = [
    'Fahad: Hi Sara. Do you like shopping?',
    'Sara: Yes, I really enjoy shopping, especially at weekends. What about you?',
    'Fahad: I like it too. I think shopping is a fun way to relax. Where do you usually shop?',
    'Sara: I usually shop at the mall because it has many different stores. I can find clothes, shoes, books and even food there.',
    'Fahad: That’s true. Do you often buy clothes?',
    'Sara: Yes, I usually buy clothes and shoes. Sometimes I buy gifts for my family or friends. What do you like to buy?',
    'Fahad: I like to buy books and mobile phones. I also enjoy trying different snacks when I go shopping.',
    'Sara: Oh, me too. I love visiting the food court. The restaurants there are cheap and have many choices.',
    'Fahad: Do you go shopping alone?',
    'Sara: No, I usually go with my sister. We like to shop together and sometimes we watch films after shopping. Do you go with friends?',
    'Fahad: Yes, sometimes with friends, sometimes with my cousin. It’s always more fun to shop with others.',
    'Sara: Yes, I agree. Shopping is better when you go with someone.',
]

GP = ['Extreme sports (1) _______ exciting activities. People do sports like diving and mountain (2) ______. These activities give joy and (3)_________. My first horse-riding was a great (4) _______ for me and my friends. I was excited because I (5) _______ never tried it before. The trainer told us we must wear (6)__________ for protection. That activity was really (7) _______. Later, I could ride by (8) _______. I hope to (9) _______ the next horse-riding cup. If I had my own horse, I (10) _______ practice every day.']
GP = [re.sub(r'\s*_{3,}\s*', ' ', p).replace(' .', '.') for p in GP]
GQ = [
    (['is', 'are', 'was'], 1, 'Extreme sports (plural) → <b>are</b>.'),
    (['biking', 'racing', 'skateboarding'], 0, 'The sport is called mountain <b>biking</b>.'),
    (['stress', 'fun', 'sadness'], 1, 'joy and <b>fun</b>: two positive words.'),
    (['sunrise', 'climate', 'adventure'], 2, 'My first horse-riding was a great <b>adventure</b>.'),
    (['had', 'have', 'did'], 0, 'Past perfect: I <b>had</b> never tried it before.'),
    (['jeans', 'scarves', 'helmets'], 2, 'We wear <b>helmets</b> for protection.'),
    (['busy', 'dangerous', 'small'], 1, 'Extreme sports are exciting but <b>dangerous</b>.'),
    (['myself', 'yourself', 'themselves'], 0, 'I could ride by <b>myself</b> (I → myself).'),
    (['wins', 'win', 'winning'], 1, 'hope to + base verb → to <b>win</b>.'),
    (['can', 'would', 'will'], 1, 'Second conditional: If I had …, I <b>would</b> practise.'),
]

R1L = [
    'Fatima is making a shopping list for her birthday. She is going to shop in the new mall in Muscat next weekend.',
    'Recycling helps reduce waste and saves natural resources. People can recycle paper, plastic, glass, and metal instead of throwing them away.',
    'Mohammed was very worried about the cyclone. He listened to the news carefully and prepared his house.',
    'Rose doesn’t like extreme sports because they make her feel unsafe. She is afraid of high places and scary activities like diving and rock climbing.',
    'If I could travel back in time, I would go to Ancient Egypt. I would like to enjoy the beautiful Red Sea with world-class diving.',
]
R1B = [
    ('A', 'He closed the windows, shut doors, stored food and water, and stayed with his family. He hoped everyone would be safe during the storm.'),
    ('B', 'I would visit the pyramids and learn about the daily life of the people there. I think I would have a wonderful time.'),
    ('C', 'She says the bus will leave at 10:00 in the morning and reaches the mall before 02:00 in the afternoon.'),
    ('D', 'I like the decoration of the party and the white candles. We really enjoyed being together.'),
    ('E', 'She prefers calm hobbies such as reading and painting, where she could relax without taking risks.'),
    ('F', 'If everyone does that regularly, we can keep our environment cleaner, save energy, and protect our planet for the future.'),
]
R1A = ['C', 'F', 'A', 'E', 'B']

R2 = [
    'One bright Saturday morning, Ahmed and his sister Mariam decided to go for a walk in the woods near their village. The air was fresh, and the sun was shining through the tall trees. They carried a small backpack filled with fruits and sandwiches.',
    'As they walked along the narrow path, they saw tall trees and colourful butterflies. Birds were singing on the branches. They also noticed a deer stepped carefully between the trees, stopping to drink water from a small lake. Mariam quickly took a photo, while Ahmed collected a few colourful leaves for his school project.',
    'After some time, they reached a wide river. The water was clear, and tiny fish moved between the rocks. They sat on a large stone to enjoy their lunch, and shared stories about school, hobbies, and dreams for the future.',
    'Few minutes later, they heard a sudden strange sound behind the trees. They were very afraid. They stopped talking and looked at the bushes thinking of the danger that might come from there, but then a rabbit jumped out. They both laughed loudly. Just as they were about to leave, they were very surprised to see something shining. Ahmed walked closer and found a golden key under the water. They wondered what secret the key would unlock.',
    'As the sun began to set, Ahmed and Mariam walked home. Their hearts were full of joy. It had been a wonderful day.',
]


def exam():
    Q = []
    for i, (t, alts, a, au, why) in enumerate(L1Q):
        Q.append({'m': 1, 't': sec('Listening 1 · Items 1–5', L1) + f'{i+1}. {t}', 'k': 'mc', 'au': au,
                  'o': [IM(f'l{i+1}{"abc"[j]}', alts[j]) for j in range(3)], 'a': a, 's': [why],
                  'tr': tr_html([f'{i+1}. ' + L1TR[i]])})
    st = ['Sara likes to go shopping at weekends.', 'Fahad thinks that shopping is boring.',
          'Sara says that restaurants at the food court are expensive.', 'Sara and her sister sometimes watch films after shopping.',
          'Both Fahad and Sara think that shopping with others is more fun.']
    ans = [1, 0, 0, 1, 1]
    Q.append({'m': 5, 't': sec('Listening 2 · Items 6–10', 'You are going to hear a dialogue between <b>Sara</b> and <b>Fahad</b>. Listen, and for each item, choose True or False.') + 'Items 6–10',
              'k': 'yn', 'cols': ['True', 'False'], 'each': 1, 'au': [355, 466],
              'p': [{'l': f'{k+6}. {x}', 'a': v} for k, (x, v) in enumerate(zip(st, ans))],
              's': ['6. True: «I really enjoy shopping, especially at weekends.»', '7. False: Fahad says «shopping is a <b>fun</b> way to relax.»',
                    '8. False: Sara says «The restaurants there are <b>cheap</b> and have many choices.» (ملاحظة: دليل التصحيح الرسمي يظلّل True، والتسجيل يقول cheap فاعتمدنا False.)',
                    '9. True: «sometimes we watch films after shopping.»', '10. True: «It’s always more fun to shop with others.» / «Yes, I agree.»'],
              'per': 'درجة لكل عبارة', 'tr': tr_html(L2TR)})
    for i, (o, a, why) in enumerate(GQ):
        Q.append({'m': 1, 't': sec('Grammar / Vocabulary · Items 1–10', 'Choose the correct option for each blank.') + passage(GP, i + 1) + f'Blank ({i+1}):',
                  'k': 'mc', 'o': o, 'a': a, 's': [why]})
    box = '<div class="mbox">' + ''.join(f'<div><b>{l}</b>{t}</div>' for l, t in R1B) + '</div>'
    Q.append({'m': 5, 't': sec('Reading 1 · Items 1–5', 'Match the five texts with the texts in the box. (There is one extra text in the box.)') + box,
              'k': 'sels', 'each': 1, 'opts': ['A', 'B', 'C', 'D', 'E', 'F'],
              'p': [{'l': f'{k+1}. {x}', 'a': R1A[k]} for k, x in enumerate(R1L)],
              's': ['1 → C (shopping at the new mall: the bus to the mall)', '2 → F (recycling: keep our environment cleaner)',
                    '3 → A (preparing the house for the cyclone / storm)', '4 → E (she doesn’t like risks: calm hobbies)',
                    '5 → B (Ancient Egypt: the pyramids)', 'The extra text is D.'],
              'per': 'درجة لكل مطابقة صحيحة'})
    psg = '<div class="psg">' + ''.join(f'<p>{p}</p>' for p in R2) + '</div>'
    Q.append({'m': 5, 't': sec('Reading 2 · Items 6–10', 'Read the text. For each question, write a short answer (not more than FOUR WORDS or a NUMBER).') + psg,
              'k': 'txt', 'p': [
                  {'l': '6. When did Ahmed and Mariam go to the woods?', 'a': 'Saturday morning', 'acc': ['saturday'], 'm': 1, 'rows': 1},
                  {'l': '7. What did they carry in their backpack?', 'a': 'Fruits and sandwiches', 'acc': [['fruit', 'sandwich']], 'm': 1, 'rows': 1},
                  {'l': '8. Why did Ahmed collect some leaves?', 'a': 'For his school project', 'acc': ['project'], 'm': 1, 'rows': 1},
                  {'l': '9. Where did they sit to eat their lunch?', 'a': 'On a large stone', 'acc': ['stone'], 'm': 1, 'rows': 1},
                  {'l': '10. How did they feel when they walked home?', 'a': 'Full of joy', 'acc': ['joy', 'happy'], 'm': 1, 'rows': 1}],
              's': ['لا تُشترط دقّة الإملاء والقواعد، لكن يجب أن تكون الإجابة صحيحة بوضوح.']})
    Q.append({'m': 5, 'k': 'wr', 'min': 80,
              't': sec('Writing 1', 'Write a text including all the information in the diagrams below. Write at least 80 words. Your writing should be clear and organised.')
              + f'<img class="fig" src="{D}w1a.webp" alt="Bar chart: Is it important to save money? Yes 90%, No 6%, Don\'t know 3%." loading="lazy"><img class="fig" src="{D}w1b.webp" alt="Doughnut chart: What is the best way to save money? Cancel memberships 35%, Cook your meals 30%, Wait before you buy 20%, Search for new activities 15%." loading="lazy">',
              'tips': ['A title and an opening sentence about the survey.', 'Chart 1: Yes 90%, No 6%, Don’t know 3%.',
                       'Chart 2: cancel memberships 35%, cook your meals 30%, wait before you buy 20%, search for new activities 15%.',
                       'Words for comparing: most, the most popular, more than, only, the least.', 'A closing sentence. At least 80 words.'],
              'model': 'Saving Money\nPeople were asked two questions about saving money. Most of them (90%) think that it is important to save money. Only 6% said no, and 3% did not know.\nThe second chart shows the best ways to save money. The most popular way is to cancel memberships (35%). Cooking your own meals comes second with 30%. Twenty percent of the people prefer to wait before they buy something. The least popular way is to search for new activities (15%).\nIn conclusion, most people believe that saving money is important, and they save money in different ways.',
              'rub': RUB_W1, 's': []})
    Q.append({'m': 5, 'k': 'wr', 'min': 80,
              't': sec('Writing 2', 'Complete the following task. Write at least 80 words.')
              + '<p><b>Situation:</b> Imagine that you are Samia/Sami. Write an email to your friend Farah/Fahad telling her/him about your last shopping experience.</p><p><b>Describe</b></p><ul><li>where you went shopping.</li><li>what you bought.</li><li>how you felt.</li></ul><p><i>Your writing should be clear and well-organized.</i></p>',
              'tips': ['A greeting at the start (Dear Fahad, / Hi Farah,) and a closing at the end (Best wishes, Sami).',
                       'Where you went shopping.', 'What you bought.', 'How you felt.', 'At least 80 words, in the past simple.'],
              'model': 'Dear Fahad,\nHow are you? Last Thursday, I went shopping with my family at the new mall in Muscat. It was very big and there were many shops and restaurants. First, I bought a new pair of shoes and a blue T-shirt. Then, I went to the bookshop and bought two story books. After that, we had dinner at the food court. I felt very happy because I found everything I wanted at good prices. I hope we can go shopping together next time.\nBest wishes,\nSami',
              'rub': RUB_W2, 's': [EMAIL_NOTE]})
    return {
        'id': 'g8e-25am', 'file': 'g8-en-2025-s1-am', 'lang': 'en', 'mins': 120, 'audio': 'audio/g8e-25am.mp3',
        'title': 'اختبار اللغة الإنجليزية · الثامن · ٢٠٢٥/٢٠٢٦',
        'desc': 'امتحان اللغة الإنجليزية الرسمي للصف الثامن، الفصل الأول ٢٠٢٥/٢٠٢٦ (الفترة الصباحية) تفاعلياً بالاستماع والتصحيح ونموذج الإجابة.',
        'h1': 'امتحان <em>اللغة الإنجليزية</em><br>للصف الثامن',
        'sub': 'الفصل الدراسي الأول · الدور الأول (الفترة الصباحية)<br>العام الدراسي ٢٠٢٥ / ٢٠٢٦',
        'note': 'أسئلة الاستماع بالتسجيل الرسمي: اضغط «استمع إلى المقطع» في كل سؤال، ويظهر نص الاستماع بعد التحقّق. وأسئلة الكتابة تقيّمها بنفسك بسلّم التصحيح الرسمي بعد مقارنتها بنموذجٍ إرشادي.',
        'Q': Q}
