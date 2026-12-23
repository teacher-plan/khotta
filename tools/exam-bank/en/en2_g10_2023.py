"""اللغة الإنجليزية · العاشر · ٢٠٢٣/٢٠٢٤ · الفصل الثاني · الدور الأول (First Session, Morning Schools).
المصدر: ملف امتحانات العاشر ف٢ ٢٠٢٣/٢٠٢٤، ص ٣–١٥ (الامتحان) وص ٧٥–٨٠ (دليل التصحيح).
لا يتضمّن الملف نص الاستماع ولا تسجيله، فحُذف قسم الاستماع (١٥ درجة) والاختبار من ٤٥ درجة."""
from s2en1012 import meta, mcs, yn, short, wr, sec, RUB_W1, RUB10

VP = ['In the future, we may see amazing changes in how we get from one place to another. New means of (1) could help us travel faster than before. People will be able to travel long (2) in a short amount of time. (3) vehicles, that can drive themselves easily without a driver, can replace traditional cars. We might not even need a (4) for driving such cars. Also, there could even be innovative travel systems like the Hyperloop, which allows for high-speed travel in vacuum tubes that make the journey from one (5) to another quicker and convenient.']
VQ = [('Blank (1):', ['leadership', 'transportation', 'business', 'education'], 1, 'New means of <b>transportation</b>.'),
      ('Blank (2):', ['distances', 'passengers', 'vehicles', 'events'], 0, 'travel long <b>distances</b>.'),
      ('Blank (3):', ['Automated', 'Manual', 'Old', 'Traffic'], 0, '<b>Automated</b> vehicles drive themselves without a driver.'),
      ('Blank (4):', ['plot', 'parking', 'license', 'comet'], 2, 'a (driving) <b>license</b>.'),
      ('Blank (5):', ['equipment', 'ambition', 'setting', 'destination'], 3, 'from one <b>destination</b> to another.')]
G1P = ['<b>Ahmed:</b> Hi Ali, where did you go last weekend?',
       '<b>Ali:</b> I visited the book exhibition. It (1) great! Many of our friends were there.',
       '<b>Ahmed:</b> That sounds nice! Did you buy (2)?',
       '<b>Ali:</b> Yeah, I (3)! I found an amazing fantasy book, and I couldn\'t resist buying it.',
       '<b>Ahmed:</b> Cool! Have you started reading it?',
       '<b>Ali:</b> Not yet. It is a big book, so I (4) start reading it in the holiday.',
       '<b>Ahmed:</b> Great! Personally, I am thinking of losing weight this summer, so I may join a health club (5) make my own plan of exercising.',
       '<b>Ali:</b> Why don\'t we do it together?', '<b>Ahmed:</b> I would love to.']
G1O = ['nothing', 'was', 'but', 'anything', 'did', 'were', 'have', 'will', 'do', 'or']
G1A = [('was', 'Past simple, singular subject «It» → It <b>was</b> great.'), ('anything', 'Questions use <b>anything</b>: Did you buy anything?'),
       ('did', 'Short answer to «Did you …?» → Yeah, I <b>did</b>!'), ('will', 'Future decision → I <b>will</b> start reading it.'),
       ('or', 'Two choices → join a health club <b>or</b> make my own plan.')]
G2 = [('6. Mohammed said ______ he would finish the report in a week.', ['which', 'that', 'where', 'there'], 1, 'Reported speech: said <b>that</b> …'),
      ('7. My friend fell off the ladder while he ______ painting the roof of his room.', ['are', 'were', 'is', 'was'], 3, 'Past continuous, singular «he» → he <b>was</b> painting.'),
      ('8. Next week, doctors are going to ______ a conference in Bahrain.', ['have', 'has', 'had', 'having'], 0, '«going to» + base form → going to <b>have</b>.'),
      ('9. She had lived in Yemen before she ______ to Saudi Arabia.', ['move', 'moved', 'moves', 'moving'], 1, 'Past perfect … before + past simple → she <b>moved</b>.'),
      ('10. Nasser is only 12 years old, but he is as tall ______ his mother.', ['of', 'like', 'as', 'for'], 2, 'as + adjective + <b>as</b>.')]
R1T = ['Energy drinks have become extremely a popular trend, especially among teenagers and young adults -18 to 34 years old. Some individuals believe that energy drinks can help them stay awake and focused. On the other hand, many experts and parents are concerned about the negative effects and health risks associated with their consumption.',
       'Those in favor of energy drinks argue that they not only enhance performance during physical activities but also improve concentration. They claim that the caffeine and other stimulating ingredients in these drinks can help students stay attentive and perform better at school. According to a study conducted by the National Institute of Health, sixty-five percent of students feel more awake after consuming energy drinks.',
       'On the other hand, there are also good reasons to be careful about energy drinks. Research has shown that consuming lots of these drinks can lead to negative health consequences. For instance, the caffeinated energy drinks can cause heart problems and sleeping difficulties as well as possible addiction. Besides, sweetened energy drinks can contribute to weight gain and dental problems over time.',
       'Furthermore, age is a factor to consider when consuming such drinks. According to a recent study, 60% of teenagers reported consuming energy drinks at least twice a week. They show strong preferences for energy drinks compared to other drinks due to their interesting flavours. This age can tolerate the effects of energy drinks. However, children may be more sensitive to their side effects due to their smaller body size and developing systems. In fact, a study conducted by the American Academy of Pediatrics found that emergency room visits because of energy drinks doubled between 2007 and 2011.',
       'Another concerning aspect of energy drinks is their impact on hydration. Many people mistakenly believe that these drinks can substitute water, but this is not the case. Energy drinks contain diuretic ingredients that can cause dryness. Thus, it is vital for students to understand that water is the best source of hydration for their bodies.',
       'In conclusion, while energy drinks may offer a temporary energy boost, the possible risks of their consumption cannot be ignored. To reduce the possible negative effects that these drinks may cause, it is advisable to consume them in moderation. It is also essential to educate students about alternative ways to promote their overall health and stay energized, such as getting enough rest and eating a balanced diet. Governments and organizations can set health campaigns for parents and students to raise their awareness of the dangers of these drinks.']
R1Q = [('1. Energy drinks have become a popular trend, especially among ______.', ['sports players', 'young adults and teenagers', 'explorers'], 1, '«especially among <b>teenagers and young adults</b>».'),
       ('2. Supporters of energy drinks say that caffeine can keep students ______.', ['sleepy', 'fit', 'attentive'], 2, '«help students stay <b>attentive</b>».'),
       ('3. According to the National Institute of Health, ______ of students feel more awake after consuming energy drinks.', ['56%', '60%', '65%'], 2, '«<b>sixty-five percent</b> of students feel more awake».'),
       ('4. ______ energy drinks can cause sleeping and heart problems.', ['Sweetened', 'Caffeinated', 'Fizzy'], 1, '«the <b>caffeinated</b> energy drinks can cause heart problems and sleeping difficulties».'),
       ('5. ______ are more sensitive to the side effects of energy drinks.', ['Children', 'Teenagers', 'Old people'], 0, '«<b>children</b> may be more sensitive to their side effects».'),
       ('6. Emergency room visits related to energy drinks ______ between 2007 and 2011.', ['increased', 'decreased', 'remained the same'], 0, '«emergency room visits … <b>doubled</b>» = increased.')]
R1B = [('60% of teens strongly prefer energy drinks because of their ______.', '(interesting) flavours', ['flavo']),
       ('Energy drinks can never replace ______ for body hydration.', 'water', ['water']),
       ('Consuming energy drinks in ______ can help in reducing their negative effects.', 'moderation', ['moderat']),
       ('Campaigns can be set to raise parents\' and students\' ______ towards the impacts of energy drinks.', 'awareness', ['aware'])]
R2T = ['Ansel Adams was an American photographer, best known for his black-and-white photographs of the wilderness, especially the National Park.',
       'He was born in San Francisco in 1902. When he was four years old, his nose was broken during the San Francisco earthquake. It was never repaired and was crooked for his entire life. As well, his relationship with his mother was always cold and distant. These two factors affected his growth and made him a shy kid with low confidence. To cover for that, his father, a successful businessman, tried to provide him with warmth and support. Despite that, Adams preferred being alone during his childhood and used to take long walks to explore nature instead of sitting with people. His lonely nature did not enable him to fit-in well with children at school. As a result, he stopped going to school after completing only eight years of formal schooling, and he was taught at home by his father and his aunt, Mary.',
       'Adams showed an interest in the piano, at the age of twelve, and began to take lessons for a couple of years. He wanted to become a professional pianist. However, he changed his direction in life in 1916, after his father gave him his first camera for their trip to Yosemite National Park. There, he took his first photos. He decided to go there every summer and take more photographs, even though his mother was against these activities. His love for the wild nature grew and he developed his skills greatly.',
       'Adam\'s first photographs were published in 1921, when he was only nineteen. After successfully selling some of his prints, he finally gave up any ideas of being a professional pianist. Instead, he devoted all of his time to taking and printing high-quality black-and-white photos. By 1935, Adam\'s was recognized as one of the best photographers in the USA. He was contracted with the United States Department of Interior to make photographs of the national park. His work contributed to expanding the National Park system and for that he received the Presidential Medal of Freedom Award in 1980. Important people began to hire him to take photos of their families and homes, and this soon made him a wealthy man.',
       'Throughout his adult life, Adams held many workshops and published numerous books about photography to share his knowledge worldwide until he died in Washington in 1984. Although he had a lonely childhood, Adams\' efforts to share his knowledge made him recognized worldwide as one of the best photographers of the 20th century.']
R2A = [('When was Ansel Adams born?', '(In) 1902', ['1902']),
       ('What happened to him in the San Francisco earthquake?', '(His) nose was broken / crooked', [['nose', 'broke'], ['nose', 'crook']]),
       ('How was Adam\'s relationship with his mother?', 'Cold and distant', ['cold', 'distant']),
       ('Why did Adams stop going to school? Because ______', 'of his lonely nature / shy personality / couldn\'t fit in with children', ['lonel', 'shy', 'fit', 'alone']),
       ('What was he interested in before photography?', '(The) piano / (becoming) a pianist', ['piano', 'pianist']),
       ('How did the world learn about Adam\'s photography skills?', '(from his) workshops and books', [['workshop', 'book']])]
R2B = [('Adams bought his first camera from a famous store.', 0, '«his father gave him his first camera».'),
       ('Adams took his first photos in Yosemite National Park.', 1, '«Yosemite National Park. There, he took his first photos».'),
       ('Adams published his first photos when he was nineteen years old.', 1, '«first photographs were published in 1921, when he was only nineteen».'),
       ('Adams was awarded the Presidential Medal of Freedom in 1935.', 0, 'He received the medal in <b>1980</b> (1935 is when he was recognised as one of the best photographers).')]

NOTE = 'لا يتضمّن ملف الامتحان الرسمي نص الاستماع ولا تسجيله، فحُذف قسم الاستماع (١٥ درجة) وصار الاختبار من ٤٥ درجة: المفردات والقواعد والقراءة والكتابة. وأسئلة الكتابة تقيّمها بنفسك بسلّم التصحيح الرسمي بعد مقارنتها بنموذجٍ إرشادي.'
FOOT = 'الأسئلة والصور من امتحان وزارة التربية والتعليم، والإجابات وسلّم التصحيح من دليل التصحيح الرسمي. في أسئلة الكتابة تقيّم كتابتك بنفسك بسلّم التصحيح.'


def psg(T):
    return '<div class="psg">' + ''.join(f'<p>{p}</p>' for p in T) + '</div>'


def exam():
    Q = []
    Q += mcs('Vocabulary · Items 1–5', 'For each item, choose the correct option.', VQ, psg=VP)
    for i, (a, why) in enumerate(G1A):
        Q += [{'m': 0.5, 'k': 'mc', 'o': G1O, 'a': G1O.index(a), 's': [why],
               't': sec('Grammar 1 · Items 1–5', 'For each item, choose the correct option.') + __import__('s2en1012').passage(G1P, i + 1) + f'Blank ({i+1}):'}]
    for q in mcs('Grammar 2 · Items 6–10', 'For each item, choose the correct option.', G2):
        q['m'] = 0.5
        Q.append(q)
    Q += mcs('Reading 1 · Task One · Items 1–6', 'Read the text. Then, choose the correct option.', R1Q, extra=psg(R1T))
    Q.append(short('Reading 1 · Task Two · Items 7–10', 'Complete the missing words (not more than TWO WORDS).', R1B, extra=psg(R1T), n0=7))
    Q.append(short('Reading 2 · Task One · Items 11–16', 'Read the text. Write a short answer (not more than FOUR WORDS).', R2A, extra=psg(R2T), n0=11))
    Q.append(yn('Reading 2 · Task Two · Items 17–20', 'Decide whether each statement is True or False.', R2B, extra=psg(R2T), n0=17))
    Q.append(wr('Writing 1', 5, 'Write a text including all the information in the graph below. Write at least <b>80 words</b>.',
                '<div class="vpic"><img src="img/g10e-23s2/graph.webp" alt="Bar chart: percentage of males and females using bicycles, motorcycles, private cars, cable cars and buses" loading="lazy"></div><p><i>Your writing should be clear and well-organised.</i></p>',
                ['Start with an introduction: what the graph shows.', 'Compare males and females for each type of transport, with approximate percentages.', 'Use comparison language: more than, the most popular, while, whereas, the least …', 'End with a short conclusion. At least 80 words.'],
                'The bar chart shows how males and females use different types of transportation in Asian countries. Overall, males use all types of transport more than females. Motorcycles are the most popular with males at about 40%, but only around 9% of females use them. Private cars come next for males at about 36%, and they are the most popular choice for females at around 30%. Bicycles are used by about 32% of males and 22% of females. Cable cars and buses are the least used: about 12% of males and 7% of females use cable cars, while only 8% of males and 4% of females travel by bus. In conclusion, private vehicles are much more popular than public transport.',
                RUB_W1, 80))
    Q.append(wr('Writing 2', 10, 'Complete the following task. Write at least <b>100 words</b>.',
                '<p><b>Situation:</b> You have a good plan for starting your new business. Your business requires funding.</p><p><b>Task:</b> Write a request email to the manager of Al-Raffd Fund.</p><ul><li>Describe the type of business you are planning to start.</li><li>Ask him/her to give you a loan of 4,000 OMR to start your business.</li><li>You need to persuade the manager of the importance of your business and how it will help the community around you.</li></ul><p><i>Your writing should be clear and organised.</i></p>',
                ['Formal email: Dear Sir/Madam, … Yours faithfully, …', 'Cover all three points: the business, the loan request (4,000 OMR), and why it is important for the community.', 'Polite language: I am writing to request …, I would be grateful if …, This project will …', 'At least 100 words.'],
                'Dear Sir/Madam,<br><br>I am writing to request a loan from Al-Raffd Fund to start my new business. I am planning to open a small workshop that repairs and recycles old mobile phones and computers in my town.<br><br>I would be grateful if you could give me a loan of 4,000 OMR. I will use the money to rent a small shop, buy tools and spare parts, and advertise my services.<br><br>This business is important because many people throw away their old devices, which harms the environment. My workshop will help families save money, reduce electronic waste and create jobs for young people in our community.<br><br>I look forward to hearing from you.<br>Yours faithfully,<br>Salim Al Hinai',
                RUB10, 100, rows=12))
    ex = meta(10, 2023, Q, mins=120, note=NOTE, total=45)
    ex['foot'] = FOOT
    ex['tts'] = False
    return ex
