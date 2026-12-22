"""اللغة الإنجليزية · الصف السادس · ٢٠٢٤/٢٠٢٥ · الفصل الأول · الدور الأول · الفترة الصباحية.
المصدر: زاويتي 263/show/156 (الامتحان ص ١–١٠، نص الاستماع ص ١١–١٢، دليل التصحيح ص ١٣–١٦).
لا يوجد تسجيل منشور لهذا العام، فيقرأ المتصفح نص الاستماع الرسمي آلياً (EX.tts)."""
from mk_en import tr_html
from g6common import build6

L1S = [
    [('Sara', 'Can I borrow your laptop? I need to finish my homework.'), ('Roger', 'Sure, go ahead. Just don’t forget to return it before dinner. I want to use it to watch a movie later.'), ('Sara', 'Thanks. I’ll be sure to return it on time.')],
    [('Adam', 'Look at this amazing photo. I took it with my new digital camera!'), ('Khalid', 'Wow, it’s really clear. Can I see more? I’m thinking of buying a new camera.'), ('Adam', 'Sure. I’m really happy with this one. It’s easy to use. The pictures are very clear.')],
    [('Maria', 'I can’t hear the music because my headphones stopped working.'), ('Muna', 'Try to turn them off and on again. I think they will start working.'), ('Maria', 'Thanks. I’ll try that. I really like these headphones.'), ('Muna', 'If they don’t work, I will give you my headphones.')],
    [('Sara', 'I need to print out this paper. Can I use your printer?'), ('Nihal', 'Yes, you can. Can you wait for me for 5 minutes?'), ('Sara', 'Sure.'), ('Nihal', 'Sorry to keep you waiting because I’m using it to print some photos now.'), ('Sara', 'No problem. I will wait.')],
    [('Sultan', 'I want to buy a new smartphone. Can you tell me the best shop to buy a new one?'), ('Hamed', 'Wow. It is a good idea. Your smartphone is very old.'), ('Sultan', 'Yes, it is.'), ('Hamed', 'I think you can go online and buy what you want.'), ('Sultan', 'It sounds great. Thanks.')],
]
ALTS = ['a digital camera', 'a printer', 'headphones', 'a laptop', 'a desktop computer', 'a smartphone']
L1Q = [(ALTS, 3, 'Can I borrow your <b>laptop</b>? → the picture of a laptop.'), (ALTS, 0, 'My new digital <b>camera</b> → the picture of a digital camera.'),
       (ALTS, 2, 'My <b>headphones</b> stopped working → the picture of headphones.'), (ALTS, 1, 'Can I use your <b>printer</b>? → the picture of a printer.'),
       (ALTS, 5, 'I want to buy a new <b>smartphone</b> → the picture of a smartphone.')]
L2S = [('Ali', 'Hi Sara, how do you spend your free time?'), ('Sara', 'Hi Ali! I love reading books. I also enjoy painting sometimes. What about you?'),
       ('Ali', 'It sounds fun! I usually play football with my friends after school. Sometimes, I make models or play video games.'),
       ('Sara', 'Great! Do you play football every day?'), ('Ali', 'Not every day, but maybe three times a week. What kind of books do you read?'),
       ('Sara', 'I like reading mystery books, but I don’t like reading adventure books. Do you read books in your free time?'),
       ('Ali', 'Sometimes. But I prefer to watch movies or to go for a bike ride. I like cycling.'),
       ('Sara', 'That sounds nice! Maybe we can play football together one day.'), ('Ali', 'That would be great! Let’s plan for it next weekend.')]
L2Q = [('Sara likes to ________ in her free time.', ['play football', 'read books', 'watch cartoons'], 1, '«I love <b>reading books</b>.»'),
       ('Ali usually ________ with his friends after school.', ['plays hockey', 'reads comics', 'plays football'], 2, '«I usually <b>play football</b> with my friends after school.»'),
       ('Ali plays football ________ a week.', ['once', 'twice', 'three times'], 2, '«Maybe <b>three times</b> a week.»'),
       ('Sara likes reading ________ books.', ['mystery', 'cartoon', 'adventure'], 0, '«I like reading <b>mystery</b> books, but I don’t like reading adventure books.»'),
       ('Ali and Sara plan to ________ together.', ['go swimming', 'play football', 'read books'], 1, '«Maybe we can <b>play football</b> together one day.»')]
VOC = [('puzzle', 'puzzle pieces'), ('tower', 'a tall tower'), ('website', 'a website icon'), ('wall', 'a brick wall'), ('karate', 'a boy doing karate')]
GRM = [('________ they play hockey every day?', ['Do', 'Does'], 0, 'They + Do (Does is for he / she / it).'),
       ('He ________ sleep well yesterday.', ['can’t', 'couldn’t'], 1, 'yesterday → past → <b>couldn’t</b>.'),
       ('Ali speaks more ________ than Saif.', ['clearly', 'clear'], 0, 'It describes how he speaks → adverb <b>clearly</b>.'),
       ('This is the pen ________ I am looking for.', ['that', 'who'], 0, 'For a thing (the pen) we use <b>that</b>; who is for people.'),
       ('I am ________ an English story now.', ['read', 'reading'], 1, 'Present continuous: am + verb-ing → am <b>reading</b>.')]
R1T = ['Oman Mall is a popular shopping centre in Muscat. It has three floors and many lifts, so people can go up and down easily. It has many shops, office buildings and cafés. Parents bring their children to have fun activities like ice skating and playing computer games.',
       'I can’t forget the time when I spent two weeks at the hospital last year. The doctors were very nice, but I was bored because I couldn’t go out to play with my friends. I spent most of the time watching cartoons and writing diaries on my tablet.',
       'The sports centre is a fun place to play in. You can play many sports there like football, basketball, volleyball, hockey and golf. You can also do gymnastics. The centre has a swimming pool too! It’s a great place to stay healthy and have fun.']
R1S = ['I was very sick for a long time.', 'It is the right place to play many outdoor sports.', 'You can buy a present for your mother from one of the shops.',
       'I missed my friends when I was there.', 'It is the best place to practise swimming skills.']
R1A = ['B', 'C', 'A', 'B', 'C']
R1W = ['1 → B (two weeks at the hospital)', '2 → C (football, hockey, golf …)', '3 → A (Oman Mall has many shops)',
       '4 → B (I couldn’t go out to play with my friends)', '5 → C (the centre has a swimming pool)']
R2T = ['Dear Noor,', 'How are you doing? I hope everything is going well.',
       'I’m writing to tell you about my new smartphone. I finally changed my old one and I’m so happy with it! The camera is amazing and I can take a selfie clearly. How about your smartphone’s camera? Is it the same? The screen of my new smartphone is big, so I can watch movies and play video games easily now.',
       'When I bought the new smartphone, I got a new pair of headphones. I can hear the music clearly. I’m thinking of buying a new laptop as I need a better one for my schoolwork and to edit my photos. Do you have any ideas?',
       'Let me know if you have. I hope to see you soon!', 'Best wishes,<br>Ali']
R2S = ['Ali is sad with his new smartphone.', 'Noor likes the camera of the new smartphone.', 'Ali plays games on the new smartphone easily because of its big screen.',
       'Ali got new headphones with his new smartphone.', 'Ali is thinking of getting a new digital camera.']
R2A = [0, 0, 1, 1, 0]
R2W = ['6. False: «I’m so <b>happy</b> with it».', '7. False: it is Ali who likes the camera; he only asks Noor about her camera.',
       '8. True: «The screen … is big, so I can … play video games easily».', '9. True: «I got a new pair of headphones».',
       '10. False: he is thinking of buying a new <b>laptop</b>.']
W1 = (['book', 'table tennis', 'cartoons', 'afternoon', 'friends'],
      'Last Saturday was a fun day. In the morning, my friends and I read an interesting book together. It was about a brave boy and his dog. Then, at twelve o’clock, we went to the sports club and played table tennis. My friend Saif won the game, but we laughed a lot. In the afternoon, I went home and watched cartoons on TV. I was tired but very happy. It was a great day with my friends.')
W2 = ('Write a review about a game you use.',
      'My favourite game is a football video game. I play it on my tablet with my cousin at the weekend. You choose a team and play matches against other teams. The players look real and the music is exciting. I like it because it is easy to learn and I can play with friends online. However, I don’t like the long adverts in the game. I think children who love football should try it. I give it four stars out of five.')


def listen(q, i, part):
    lines = L1S[i] if part == 1 else L2S
    q['say'] = [list(x) for x in lines]
    q['tr'] = tr_html([f'{a}: {b}' for a, b in lines])


def exam():
    Q = build6('img/g6e-24am/', 'You are going to hear five short dialogues about <b>technology</b>. Match the pictures with the dialogues. (There is one extra picture.)',
               L1Q, 'You are going to hear an interview between <b>Ali</b> and <b>Sara</b>. Listen, and choose the correct option.', L2Q,
               VOC, GRM, R1T, R1S, R1A, R1W, R2T, R2S, R2A, R2W, W1, W2, listen)
    return {
        'id': 'g6e-24am', 'file': 'g6-en-2024-s1-am', 'lang': 'en', 'mins': 120, 'tts': True,
        'title': 'اختبار اللغة الإنجليزية · السادس · ٢٠٢٤/٢٠٢٥',
        'desc': 'امتحان اللغة الإنجليزية الرسمي للصف السادس، الفصل الأول ٢٠٢٤/٢٠٢٥ (الفترة الصباحية) تفاعلياً بالاستماع والتصحيح ونموذج الإجابة.',
        'h1': 'امتحان <em>اللغة الإنجليزية</em><br>للصف السادس',
        'sub': 'الفصل الدراسي الأول · الدور الأول (الفترة الصباحية)<br>العام الدراسي ٢٠٢٤ / ٢٠٢٥',
        'note': 'لا يوجد تسجيل منشور لهذا الامتحان، فيقرأ المتصفح نص الاستماع الرسمي بصوتٍ آلي عند الضغط على «استمع إلى المقطع»، ويظهر النص بعد التحقّق. وأسئلة الكتابة تقيّمها بنفسك بسلّم التصحيح الرسمي بعد مقارنتها بنموذجٍ إرشادي.',
        'foot': 'الأسئلة والصور ونص الاستماع من امتحان وزارة التربية والتعليم، والإجابات وسلّم التصحيح من دليل التصحيح الرسمي، والاستماع بصوت المتصفح الآلي. في أسئلة الكتابة تقيّم كتابتك بنفسك بسلّم التصحيح.',
        'Q': Q}
