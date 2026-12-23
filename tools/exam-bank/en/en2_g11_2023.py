"""اللغة الإنجليزية · الحادي عشر (Core) · ٢٠٢٣/٢٠٢٤ · الفصل الثاني · الدور الأول (First Session).
المصدر: ملف امتحانات الحادي عشر ف٢ ٢٠٢٣/٢٠٢٤، الامتحان ص ٣–١٨ ودليل التصحيح ص ٨٥–٨٩. لا يتضمّن الملف نص الاستماع."""
from s2en1012 import meta, mcs, short, wr, sec, RUB_OP
from en2_g11_2024 import RUB_NAR10, half, psg

NOTE = 'لا يتضمّن ملف الامتحان الرسمي نص الاستماع ولا تسجيله، فحُذف قسم الاستماع (١٥ درجة) وصار الاختبار من ٤٥ درجة: المفردات والقواعد والقراءة والكتابة. وفي سؤال القواعد ٦ يعطي دليل التصحيح «still»، والإجابة القياسية «yet»، فقُبلت الكلمتان. وأسئلة الكتابة تقيّمها بنفسك بسلّم التصحيح الرسمي بعد مقارنتها بنموذجٍ إرشادي.'
FOOT = 'الأسئلة من امتحان وزارة التربية والتعليم، والإجابات وسلّم التصحيح من دليل التصحيح الرسمي. في أسئلة الكتابة تقيّم كتابتك بنفسك بسلّم التصحيح.'

VP = ['Social networks are websites and applications that allow people to (1) with friends and with users they know (2) or in real life. People use social networks for many reasons. For example, they use them to (3) their businesses. Other people like to share their ideas in public. However, some of them like to keep their blogs (4) and share them only with family and friends. In fact, people should use some ways to (5) themselves from cyberbullying such as Block and Report.']
VB = ['connect', 'inspire', 'obesity', 'online', 'private', 'promote', 'protect', 'voyage']
VQ = [('Blank (1):', VB, 0, 'allow people to <b>connect</b> with friends.'),
      ('Blank (2):', VB, 3, 'users they know <b>online</b> or in real life.'),
      ('Blank (3):', VB, 5, 'to <b>promote</b> their businesses.'),
      ('Blank (4):', VB, 4, 'keep their blogs <b>private</b> and share them only with family and friends.'),
      ('Blank (5):', VB, 6, 'to <b>protect</b> themselves from cyberbullying.')]
GA = [('We haven\'t climbed that mountain ______.', 'yet (the official key gives «still»)', ['yet', 'still']),
      ('Let\'s go to the mall, ______ we?', 'shall', ['shall']),
      ('She ______ visited Egypt many times.', 'has', ['has', 's']),
      ('I bought this nice watch three years ______.', 'ago', ['ago']),
      ('When ______ these forts built? In the 15th century.', 'were', ['were'])]
GVP = ['Brahmi is one of (11) oldest and most powerful medicine. The Brahmi plant has been known (12) many years. This (13) has been traditionally used in Indian and Chinese medicine for the treatment of several (14) such as anemia, cough and fever. It is also used (15) treat Alzheimer’s disease. It has no (16) or fragrance. A research (17) published in the Frontiers in Pharmacology in 2016 suggested that Brahmi (18) refresh mind and improve (19) and concentration. Some medical companies (20) produced Brahmi in form of capsules and powder.']
GVQ = [('Blank (11):', ['a', 'the', 'an', 'some'], 1, 'Superlative: one of <b>the</b> oldest.'),
       ('Blank (12):', ['since', 'already', 'for', 'still'], 2, 'Period of time: <b>for</b> many years.'),
       ('Blank (13):', ['reward', 'symbol', 'prodigy', 'herb'], 3, 'This <b>herb</b> (the Brahmi plant).'),
       ('Blank (14):', ['illnesses', 'connections', 'occasions', 'customs'], 0, 'several <b>illnesses</b> such as anemia, cough and fever.'),
       ('Blank (15):', ['of', 'to', 'on', 'at'], 1, 'used <b>to</b> treat.'),
       ('Blank (16):', ['title', 'feature', 'scent', 'feather'], 2, 'no <b>scent</b> or fragrance.'),
       ('Blank (17):', ['review', 'documentary', 'show', 'drama'], 0, 'A research <b>review</b> published in a journal.'),
       ('Blank (18):', ['have', 'has', 'need', 'can'], 3, 'Modal + base form: Brahmi <b>can</b> refresh mind.'),
       ('Blank (19):', ['community', 'obesity', 'memory', 'corpse'], 2, 'improve <b>memory</b> and concentration.'),
       ('Blank (20):', ['have', 'has', 'is', 'are'], 0, 'Present perfect, plural subject: companies <b>have</b> produced.')]

R1 = [('This year’s Notting Hill Carnival, Europe’s biggest street festival, was the best ever. Despite the cloudy skies, the carnival brought the streets to life in its own unique way with record numbers and little reported crime.',
       'In Europe, there is a bigger street festival than Notting Hill Carnival.', 0, 'Notting Hill Carnival is «<b>Europe’s biggest</b> street festival».'),
      ('Dear Sam,<br>We’re very happy you want to stay with us in France next month. We’d like to learn all about you before you arrive to arrange everything for you. Please write to us and tell us about what food you like and don’t like.<br>This is our photo and please send us a photo of you to recognize you at the airport.',
       'Sam is going to stay with a French family next month.', 1, '«you want to stay with us in <b>France next month</b>».'),
      ('Nowruz festival which is celebrated on 21st March is an official holiday. Most people celebrate this day by cleaning their homes, visiting their relatives and preparing different dishes. However, I enjoy going on a picnic on that day with my friends.',
       'The writer spends the Nowruz day at home cooking.', 0, '«I enjoy going on a <b>picnic</b> on that day with my friends».'),
      ('‘Global Volunteers’ is an official website that provides a lot of information about international volunteering projects. The applicants’ age should be between 21 and 50 years. Also, they should choose the volunteering projects which suit their skills and abilities.',
       'Teenagers and children can work with ‘Global Volunteers’.', 0, '«The applicants’ age should be <b>between 21 and 50</b> years».'),
      ('The Palestine Museum of Natural History (PMNH) is a scientific institution with natural history collections. These collections include present and historical records of animals, plants, and more. The museum was founded in 2013. However, it was opened to the public in 2017.',
       'The Palestine Museum started welcoming visitors in 2017.', 1, '«it was opened to the public in <b>2017</b>».')]

R2T = ['Dear Sir / Madam,',
       'I would like to apply for the job of a tour guide for your Overland Africa tours. I have had lots of useful experience for this job.',
       'I have spent five months backpacking around Africa. In 2018, I visited Ethiopia, Kenya and Tanzania. This trip taught me to be independent and to organise travel arrangements myself such as transports, accommodation, food and visas. I enjoyed meeting local people, learning about local traditions and visiting natural parks. I read and learned a lot about the culture and wildlife, and I even learned some Swahili and Afrikaans.',
       'I have also worked as a leader at a children’s summer camp in the south of England. I worked there in 2017. I led activities for children aged 9-12, including football, climbing and campfire songs and games. For this work, I received training in climbing instructions and First aids. During this time, I developed many useful skills. For example, I had to ensure the children were always safe and happy. I learned how to be helpful and positive, and I learned ways to entertain people and help them to be more social, make friends when they are with strangers.',
       'In addition, I have completed the Active Youth Challenge. I did this while I was at high school in 2016. To complete this challenge, I firstly had to volunteer with a local organisation. I helped at a social club for the elderly, where I chatted and played games with the members. This experience taught me to be patient and friendly. Secondly, I had to learn something by myself. I learned car mechanics, which taught me some useful, practical skills. Thirdly, I organised a four-day camping and hiking trip in the Scottish mountains with other students from my school. I learned about using camping equipment and dealing with problems like bad weather and getting lost.',
       'I believe I have lots of useful experience to work as an Overland Tour Guide. I would love the opportunity to tell you more about my skills at an interview.',
       'Yours faithfully,<br>Nicholas Rigby']
R2Q = [('6. In 2018, Nicholas visited ______ countries.', ['two', 'three', 'four'], 1, '«In 2018, I visited Ethiopia, Kenya and Tanzania» = <b>three</b> countries.'),
       ('7. He organized his accommodation, food and visa by ______.', ['his own', 'local people', 'tour companies'], 0, '«to organise travel arrangements <b>myself</b>».'),
       ('8. He received training in climbing and first aid in a ______.', ['high school', 'summer club', 'social club'], 1, 'At «a children’s <b>summer camp</b>»: «For this work, I received training in climbing instructions and First aids». (The marking guide writes this option as «summer camp».)'),
       ('9. He completed the Active Youth Challenge in ______.', ['2016', '2017', '2018'], 0, '«I did this while I was at high school in <b>2016</b>».'),
       ('10. He learned how to be ______ when he was working with the elderly.', ['organized', 'independent', 'patient'], 2, '«This experience taught me to be <b>patient</b> and friendly».'),
       ('11. His second task to complete the Active Youth Challenge was ______.', ['dealing with old people', 'fixing vehicles', 'learning a language'], 1, '«Secondly, … I learned <b>car mechanics</b>».'),
       ('12. He organized a camping and hiking trip in the mountains of ______.', ['Tanzania', 'England', 'Scotland'], 2, '«in the <b>Scottish</b> mountains».')]
R3T = ['Ashrita Furman is a record-breaker. He has set more records than anyone else has in the world. In the last 40 years, he has established more than 600 records.',
       'When he was a child, Ashrita loved reading the Guinness Book of World Records. He wanted to be in it too, so he thought people had to be good at sports to be in the book. He was not a good athlete. He felt his dream would never come true. However, later in life, Ashrita learned thinking carefully about his dream. Thus, he believed that nothing is impossible. He tested this idea in 1978 by entering a 24-hour bike race in New York. Without any training, Ashrita came third! After that, he started thinking about breaking records again.',
       'First, he tried to break the record for the most jumping jacks. He failed at first, but, remembering that ‘anything is possible’, he trained, thought well and tried again. This time, he did 27,000 jumping jacks in 6 hours 45 minutes and became the new record holder. His achievement appeared in the 1980 Guinness Book of Records.',
       'Today, Ashrita has a long list of records, including walking the furthest distance with a bike on his chin, cycling the longest distance with a bottle on his head and lighting the most candles on a birthday cake. He says: “I choose ideas which are challenging and childish! I enjoy practising and seeing my progress.” He says his favourite record was “the longest distance on a pogo stick”. While he was on holiday in Japan, he saw Mount Fuji and thought it was beautiful, so he decided to try to break a record there. He climbed it in 11.5 miles. The most difficult record was “the most forward rolls”. In 10 hours and 30 minutes, he rolled his body in 8,341 forward circles for 12 miles.',
       'If you want to break a world record too, Ashrita gives this advice. “Choose something you enjoy because you will need to practise and don’t give up. Your mind will tell you that something is impossible, but it is not. If you see someone doing something difficult, try it and don’t ignore it!"']
R3A = [('How many records has Ashrita made?', '600 records / more than 600', ['600', 'six hundred']),
       ('Why did he decide to be a famous record breaker?', 'to be in the Guinness Book', ['guinness', 'book']),
       ('Which competition did he first participate in?', '(a 24-hour) bike race', ['bike', 'bicycle', 'cycling']),
       ('When was his first record included in the Guinness Book?', '1980', ['1980'])]
R3Q = [('17. Ashrita’s first broken-record was for ______.', ['cycling', 'jumping jacks', 'lighting candles'], 1, '«First, he tried to break the record for the most <b>jumping jacks</b> … and became the new record holder».'),
       ('18. His most favourite record is the longest distance with a ______.', ['bike on his chin', 'bottle on his head', 'pogo stick'], 2, '«his favourite record was “the longest distance on a <b>pogo stick</b>”».'),
       ('19. He broke his most difficult record in ______.', ['6 and half an hour', '10 and half an hour', '11 and half an hour'], 1, '«The most difficult record … In <b>10 hours and 30 minutes</b>».'),
       ('20. Ashrita advises us to choose ______ things to be record breakers.', ['enjoyable', 'impossible', 'difficult'], 0, '«Choose something you <b>enjoy</b>».')]


def exam():
    Q = []
    Q += half(mcs('Vocabulary · Items 1–5 (½ mark each)', 'Choose the correct word for each blank. (There are three extra words in the box.)', VQ, psg=VP))
    g = short('Grammar · Items 6–10 (½ mark each)', 'Complete each sentence with ONE word only.', GA, n0=6)
    g['m'] = 2.5
    for p in g['p']:
        p['m'] = 0.5
    g['s'] = ['Official key: 6. still (standard: yet — both accepted) · 7. shall · 8. has · 9. ago · 10. were']
    Q.append(g)
    Q += half(mcs('Grammar/Vocabulary · Items 11–20 (½ mark each)', 'Choose the correct option.', GVQ, psg=GVP, start=11))
    for i, (t, st, a, w) in enumerate(R1):
        Q.append({'m': 1, 'k': 'mc', 't': sec(f'Reading 1 · Item {i+1}', 'Read the text. Is the statement True or False?') + f'<div class="psg"><p>{t}</p></div><b>Statement:</b> {st}', 'o': ['True', 'False'], 'a': 0 if a else 1, 's': [('True' if a else 'False') + ': ' + w]})
    Q += mcs('Reading 2 · Items 6–12', 'Read the text about applying for a job. Then choose the correct option.', R2Q, extra=psg(R2T))
    Q.append(short('Reading 3 · Task 1 · Items 13–16', 'Read the text about A World Record Breaker. Write a short answer (not more than FOUR WORDS).', R3A, extra=psg(R3T), n0=13))
    Q += mcs('Reading 3 · Task 2 · Items 17–20', 'Choose the correct option.', R3Q, extra=psg(R3T))
    Q.append(wr('Writing 1', 5, 'Write at least <b>85 words</b> on the following topic:',
                '<p><b>“Women shouldn\'t be allowed to play sport.”</b></p><p>Do you agree or not? Give your reasons.</p><p><i>Your writing should be clear and organised.</i></p>',
                ['Say clearly if you agree or disagree.', 'Give two or three reasons with examples (health, confidence, equal rights, role models …).', 'Linking words: First, … Moreover, … However, … In conclusion, …', 'At least 85 words.'],
                'I completely disagree with the idea that women shouldn\'t be allowed to play sport. First, sport is important for everyone\'s health. It helps women stay fit, avoid diseases like obesity and diabetes, and feel less stressed. Second, playing sport builds confidence and teamwork, which are useful skills at school and at work. Moreover, many Arab and Omani women athletes have represented their countries in international competitions and made us proud. Of course, women can choose sports and places that suit their culture and values. In conclusion, women should have the same right as men to play sport.',
                RUB_OP, 85))
    Q.append(wr('Writing 2', 10, 'Complete the following task. Write at least <b>100 words</b>.',
                '<p>Write a story about <b>“A day you helped someone.”</b></p><ul><li>Who was it? What happened?</li><li>How was the problem solved?</li><li>How did you feel?</li></ul><p><i>Your writing should be clear and organized.</i></p>',
                ['Tell a story in the past simple (I saw, I helped, she thanked …).', 'Cover all points: who, what happened, how it was solved, how you felt.', 'Add details to engage the reader: the place, the time, feelings.', 'At least 100 words.'],
                'Last winter, I was walking home from school when I saw an old man standing next to his car on the side of the road. He looked worried, so I asked him if he needed help. He told me that his car had a flat tyre and he could not change it because of his bad back.<br><br>I called my older brother, who lives nearby. Ten minutes later, he arrived with his tools. Together, we took off the flat tyre and put on the spare one. The old man watched us and thanked us many times.<br><br>When he drove away safely, I felt very happy and proud. That day I learned that a small act of kindness can make a big difference.',
                RUB_NAR10, 100, rows=12))
    ex = meta(11, 2023, Q, mins=120, note=NOTE, total=45)
    ex['foot'] = FOOT
    ex['tts'] = False
    return ex
