"""اللغة الإنجليزية · الصف الخامس · ٢٠٢٤/٢٠٢٥ · الفصل الأول · الدور الأول · الفترة الصباحية.
المصدر: زاويتي 233/show/14 (الأسئلة ونموذج الإجابة ونص الاستماع، ص ١–١٥).
لا يوجد تسجيل منشور لهذا العام، فيقرأ المتصفح نص الاستماع الرسمي آلياً (EX.tts)."""
from mk_en import tr_html
from g5common import build5

L1S = [
    [('Salwa', 'I need to change my shoes. They are very old!'), ('Muna', 'Ooh, I saw a great shoe shop there.'), ('Salwa', 'Really? What’s special about it?'),
     ('Muna', 'They have a huge number of shoes with different styles and colours!'), ('Salwa', 'Let’s check it out together!')],
    [('Mom', 'Can you please go to the pharmacy?'), ('Dad', 'The pharmacy? Why? What’s up?'), ('Mom', 'Jake has a fever and I want you to get some medicine for him.'),
     ('Dad', 'Oh, of course! What should I get?'), ('Mom', 'Just some fever medicine.'), ('Dad', 'Ok. I’ll go now.'), ('Mom', 'Thanks!')],
    [('Salim', 'Let’s go to the corner shop! I want some sweet drinks and snacks.'), ('Ali', 'OK! How much do you have?'), ('Salim', 'I’ve got two rials.'),
     ('Ali', 'Same! We can get lots of yummy things!'), ('Salim', 'Let’s hurry before it closes!')],
    [('Saleh', 'Do you have the latest Samsung phone?'), ('Majed', 'Yes, I do. It’s available in black, white, and blue.'), ('Saleh', 'How much is it?'),
     ('Majed', 'It’s 350 rials.'), ('Saleh', 'Alright, I’ll take the blue one.'), ('Majed', 'Ok. I’ll pack it for you.')],
    [('Raya', 'I need a toy for Malik’s birthday. Any ideas?'), ('Nada', 'How about a building set? He loves building things!'),
     ('Raya', 'That’s a great idea! What about something that can move?'), ('Nada', 'A robot toy, which works using a remote control. It is fun too!')],
]
L2S = [('Alyaa', 'Hi, sister Zahra. Do you remember our cheese sandwich?'), ('Zahra', 'Yes. When we were young, we could make a yummy sandwich with cheese.'),
       ('Alyaa', 'Our mum loved it!'), ('Zahra', 'But we couldn’t take a picture of the sandwich.'), ('Alyaa', 'Yeah, we didn’t have a mobile phone.'),
       ('Zahra', 'Now, we can use our phones to send emails and take pictures.'), ('Alyaa', 'We also have computers for schoolwork and games.'),
       ('Zahra', 'Do you remember when we were five? We used CD players to listen to music.'), ('Alyaa', 'Yes, now we can use our phones.'),
       ('Zahra', 'Technology has changed a lot. It makes things easier.'), ('Alyaa', 'I agree. We can even video call our friends now!'),
       ('Zahra', 'It’s great what we can do with technology today.')]


def listen(q, part, i):
    lines = L1S[i] if part == 1 else L2S
    q['say'] = [list(x) for x in lines]
    q['tr'] = tr_html([f'{a}: {b}' for a, b in lines])


L2Q = [('Alyaa and Zahra could make ______ when they were young.', ['cake', 'sandwiches', 'pizza'], 1, '«we could make a yummy <b>sandwich</b> with cheese».'),
       ('They didn’t have a ______ when they were young.', ['robot', 'swing', 'mobile phone'], 2, '«we didn’t have a <b>mobile phone</b>».'),
       ('Now they use ______ for schoolwork and games.', ['computers', 'keyboards', 'books'], 0, '«We also have <b>computers</b> for schoolwork and games».'),
       ('They used a ______ to listen to music when they were five.', ['telephone', 'CD player', 'mouse'], 1, '«We used <b>CD players</b> to listen to music».'),
       ('Alyaa and Zahra today think technology is ______.', ['great', 'bad', 'terrible'], 0, '«It’s <b>great</b> what we can do with technology today».')]
VW = ['star', 'fishmonger’s', 'tablet', 'spacesuits', 'juggling', 'wallet']
VA = [3, 4, 2, 0, 1]
GRM = [('Arwa has ______ see the doctor because she is sick.', ['in', 'to'], 1, 'has <b>to</b> + verb = must.'),
       ('Two days ago, Waleed ______ swimming in the sea.', ['went', 'go'], 0, '«Two days ago» is the past → <b>went</b>.'),
       ('They ______ do shopping tomorrow.', ['will', 'are'], 0, 'Future with «tomorrow» → <b>will</b> do.'),
       ('That is the boy ______ took the ball.', ['where', 'who'], 1, 'For people (the boy) → <b>who</b>.'),
       ('My house is the ______ house here.', ['big', 'biggest'], 1, '«the … house here» compares with all → <b>biggest</b>.')]
R1T = ['Asma has got a new telescope. At night, she can see different planets and moons through it.',
       'We live in our planet, Earth. It has seas, mountains and lands. We should save it.',
       'Astronauts should wear special clothes when they travel into space. They also wear a helmet.',
       'Our solar system has eight different plants and a sun. All planets move around the sun.',
       'Rockets are used to travel into space. They are very big and move fast to other planets.']
R1A = ['D', 'B', 'E', 'C', 'A']
R1W = ['1 → D (a telescope)', '2 → B (the Earth)', '3 → E (an astronaut in a spacesuit)', '4 → C (the solar system)', '5 → A (a rocket)']
R2T = ['Last week, Fahad and his friends went on a trip to visit The Science Museum. They went there by the school bus. They were very excited.',
       'At nine o’clock, they arrived there. They saw many things such as the wonder lab where they did many amazing experiments. They also learnt about robot design. There was a science workshop about how to make the electricity. It was very interesting. They also saw a science show. Some of the students took part in the show. They had a great time.',
       'After that, they went to buy some gifts at the gift shop. Then, they ate some sandwiches at a café. After having snacks, they went back to the school.']
R2S = ['Last week, Fahad went to the Science Museum.', 'They arrived to the museum at five o’clock.', 'They did many amazing experiments in the wonder lab.',
       'Students didn’t like the science show.', 'They had some pasta at the café.']
R2A = [1, 0, 1, 0, 0]
R2W = ['6. True: «Last week, Fahad and his friends went … to visit The Science Museum».', '7. False: they arrived at <b>nine</b> o’clock.',
       '8. True: «the wonder lab where they did many amazing experiments».', '9. False: «They had a <b>great time</b>».', '10. False: they ate <b>sandwiches</b> at the café.']
W1 = ('Your favourite relative', ['Who are you writing about?', 'What does he/she look like?', 'What is he/she like?', 'What does he/she like doing?'],
      ['Answer all four questions.', 'Looks: tall, short, curly hair, glasses …', 'Character (What is he/she like?): kind, funny, clever, friendly …',
       'Capital letters and full stops.', 'At least 40 words.'],
      'My favourite relative is my uncle Khalid. He is my father’s brother. He is tall and he has got short black hair and a long beard. He wears glasses. He is kind, funny and very clever. He likes reading books and fishing in the sea. Every weekend, he takes me with him to the beach. I love my uncle very much.')
W2 = ('<p><b>Situation:</b> Your friend Nasser / Nada wants some information about interesting places in Oman.</p><p><b>Task:</b> Write an email to him/her telling about the interesting places which you visited in Oman.</p>',
      ['When and where did you go?', 'What did you see there?', 'What did you do there?'],
      ['A greeting at the start (Dear Nasser, / Hi Nada,) and a closing at the end (Best wishes, …).', 'Past simple: I went, I saw, I visited, we ate …',
       'Answer the three questions.', 'At least 40 words.'],
      'Dear Nasser,\nHow are you? Last winter, I went to Nizwa with my family. We saw the old fort and the big souq. We climbed to the top of the fort and took many photos. Then, we visited Jebel Shams. It was cold and beautiful. We ate dates and drank Omani coffee. It was a wonderful trip!\nBest wishes,\nAhmed')


def exam():
    Q = build5('img/g5e-24am/',
               'You are going to hear five short dialogues about <b>different shops</b>. Match the pictures with the dialogues. (There is one extra picture.)',
               ['jeweller’s', 'pharmacy', 'shoe shop', 'toy shop', 'phone shop', 'corner shop'], [2, 1, 5, 4, 3],
               ['C: «I saw a great <b>shoe shop</b> there» → the picture of the shoe shop.', 'B: «go to the <b>pharmacy</b> … get some medicine» → the picture of the pharmacist.',
                'F: «Let’s go to the <b>corner shop</b>! … sweet drinks and snacks» → the picture of the small shop with a basket.',
                'E: «Do you have the latest Samsung <b>phone</b>?» → the picture of the phone shop.',
                'D: «I need a <b>toy</b> for Malik’s birthday … a building set … a robot toy» → the picture of the toy shop. (A is the extra picture.)'],
               'You are going to hear a dialogue between <b>Alyaa</b> and <b>Zahra</b> about then and now. Listen, and choose the correct option.', L2Q,
               VW, VA, GRM, R1T, R1A, R1W, R2T, R2S, R2A, R2W, W1, W2, listen)
    return {
        'id': 'g5e-24am', 'file': 'g5-en-2024-s1-am', 'lang': 'en', 'mins': 90, 'tts': True,
        'title': 'اختبار اللغة الإنجليزية · الخامس · ٢٠٢٤/٢٠٢٥',
        'desc': 'امتحان اللغة الإنجليزية الرسمي للصف الخامس، الفصل الأول ٢٠٢٤/٢٠٢٥ (الفترة الصباحية) تفاعلياً بالاستماع والتصحيح ونموذج الإجابة.',
        'h1': 'امتحان <em>اللغة الإنجليزية</em><br>للصف الخامس',
        'sub': 'الفصل الدراسي الأول · الدور الأول (الفترة الصباحية)<br>العام الدراسي ٢٠٢٤ / ٢٠٢٥',
        'note': 'لا يوجد تسجيل منشور لهذا الامتحان، فيقرأ المتصفح نص الاستماع الرسمي بصوتٍ آلي عند الضغط على «استمع إلى المقطع»، ويظهر النص بعد التحقّق. وأسئلة الكتابة تقيّمها بنفسك بسلّم التصحيح الرسمي بعد مقارنتها بنموذجٍ إرشادي.',
        'foot': 'الأسئلة والصور ونص الاستماع من امتحان وزارة التربية والتعليم، والإجابات وسلّم التصحيح من دليل التصحيح الرسمي، والاستماع بصوت المتصفح الآلي. في أسئلة الكتابة تقيّم كتابتك بنفسك بسلّم التصحيح.',
        'Q': Q}
