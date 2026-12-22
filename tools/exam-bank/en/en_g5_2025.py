"""اللغة الإنجليزية · الصف الخامس · ٢٠٢٥/٢٠٢٦ · الفصل الأول · الدور الأول · الفترة الصباحية.
المصدر: زاويتي 245/show/5 (الامتحان ودليل التصحيح، ص ١–١٣) والتسجيل 245/show/6."""
from mk_en import tr_html
from g5common import build5

L1S = [
    [('Dad', 'Adam, it’s bedtime. Do you want me to tell you a story?'), ('Adam', 'Yes, please, Dad. Tell me the one about the clever fox.'),
     ('Dad', 'Alright. The fox helped a bird find its home.'), ('Adam', 'That’s my favourite story.'), ('Dad', 'Good night, Adam. Sleep well.'), ('Adam', 'Good night, Dad.')],
    [('Girl', 'Good afternoon, Salim. Guess what I’m doing?'), ('Salim', 'Are you cooking something?'), ('Girl', 'Yes, I’m making a pizza with my mom.'),
     ('Salim', 'Wow! What do you put on it?'), ('Girl', 'Cheese and tomatoes.'), ('Salim', 'That sounds delicious. Can I help?'),
     ('Girl', 'Sure. Please cut the tomatoes.'), ('Salim', 'Okay. Let’s make it together.')],
    [('Friend', 'Good morning, Hassan. What are you doing?'), ('Hassan', 'I’m fixing my toy car. One wheel is broken.'), ('Friend', 'Oh, that looks difficult.'),
     ('Hassan', 'It’s okay. I’m good at fixing toys.'), ('Friend', 'Do you need some glue?'), ('Hassan', 'Yes, please. Thank you.'),
     ('Friend', 'You’re welcome. Is it ready now?'), ('Hassan', 'Yes. It can move again.')],
    [('Sarah', 'Hi, Omar. You look happy today.'), ('Omar', 'Yes, I am. I won the school race yesterday.'), ('Sarah', 'Wow. That’s amazing. How fast did you run?'),
     ('Omar', 'Very fast. I trained every morning before school.'), ('Sarah', 'Wow. Excellent.'), ('Omar', 'Thanks, Sarah. Next time, you should join the race, too.')],
    [('Friend', 'Hi, Maha. What are you doing?'), ('Maha', 'I’m learning to juggle with these balls.'), ('Friend', 'Wow. That looks hard. Can you do it?'),
     ('Maha', 'A little. I can juggle three balls, but not four.'), ('Friend', 'Keep trying. You’re getting better.'), ('Maha', 'Thanks. One day, I’ll juggle like a clown.')],
]
L1AU = [[44, 65], [65, 87], [87, 112], [112, 134], [134, 154]]
L2S = [('Hilal', 'Hello, Sultan. What will you do this weekend?'), ('Sultan', 'I will go to the shopping mall.'), ('Hilal', 'What do you want to buy?'),
       ('Sultan', 'I’m looking for a gift for my sister. It’s her birthday tomorrow.'), ('Hilal', 'That’s nice. What will you buy for her?'),
       ('Sultan', 'I think I’ll get her a necklace from the jeweller’s.'), ('Hilal', 'Good idea. How much does it cost?'),
       ('Sultan', 'It’s nine rials. I must save more money.'), ('Hilal', 'Maybe you can buy something else, like a toy, a dress, or a book.'),
       ('Sultan', 'Yes, maybe I’ll visit the toy shop instead.'), ('Hilal', 'Let’s go together and look for another thing.'),
       ('Sultan', 'Look. This teddy bear is amazing. Let’s buy it.'), ('Hilal', 'It’s great. I think your sister will like it. Let’s have some ice cream after shopping.'),
       ('Sultan', 'Perfect.')]


def listen(q, part, i):
    if part == 1:
        q['au'] = L1AU[i]; q['tr'] = tr_html([f'{a}: {b}' for a, b in L1S[i]])
    else:
        q['au'] = [286, 333]; q['tr'] = tr_html([f'{a}: {b}' for a, b in L2S])


L2Q = [('Sultan is looking for a ______ for his sister.', ['cake', 'dress', 'gift'], 2, '«I’m looking for a <b>gift</b> for my sister».'),
       ('He wants to buy a necklace from the ______.', ['gift shop', 'jeweller’s', 'phone shop'], 1, '«a necklace from the <b>jeweller’s</b>».'),
       ('The necklace costs ______ rials.', ['five', 'nine', 'seven'], 1, '«It’s <b>nine</b> rials».'),
       ('Sultan bought a ______ for his sister.', ['book', 'dress', 'teddy bear'], 2, '«This <b>teddy bear</b> is amazing. Let’s buy it».'),
       ('After shopping, Sultan and Hilal plan to have ______.', ['ice-cream', 'coffee', 'tea'], 0, '«Let’s have some <b>ice cream</b> after shopping».')]
VW = ['keyboard', 'experiment', 'hair', 'satellite', 'phone', 'gift']
VA = [2, 1, 0, 3, 5]
GRM = [('I am good ______ making pizza.', ['at', 'to'], 0, 'good <b>at</b> + verb-ing.'),
       ('Ten years ago, I ______ have a computer.', ['don’t', 'didn’t'], 1, '«Ten years ago» is the past → <b>didn’t</b>.'),
       ('That is the CD player ______ my brother wants.', ['who', 'which'], 1, 'For things (a CD player) → <b>which</b>.'),
       ('______ much is the ball? It’s three rials.', ['How', 'Where'], 0, 'Asking about price → <b>How</b> much …?'),
       ('My friend is ______ than me.', ['shorter', 'shortest'], 0, 'Comparing two with «than» → <b>shorter</b>.')]
R1T = ['Sami spends his time with his best friend Tariq. They are friendly, and they have got many friends.',
       'Samar is untidy. She leaves her clothes and books everywhere, and her room is never tidy.',
       'My friend is good at throwing balls. He throws the ball everyday with his brother.',
       'Sara is in the kitchen. She bakes a cake for her sister’s birthday. She is great at baking cakes.',
       'Rashid is excellent in the school. He always does his homework. He is a hard-working student.']
R1A = ['B', 'A', 'E', 'D', 'C']
R1W = ['1 → B (two friends shaking hands)', '2 → A (an untidy room)', '3 → E (a boy throwing a ball)', '4 → D (a girl baking a cake)', '5 → C (a boy working at his desk)']
R2T = ['Last summer holiday, Huda’s family decided to visit America. They took the airplane from Oman to New York. The flight was long, but Huda enjoyed looking from the window. When they arrived, they went to a small hotel. It was nice and clean. The next morning, they visited a big park with many flowers. Huda played with her little brother there. After that, they ate chicken and rice for lunch. The second day, they went to see the museum. It was very beautiful. On the last day, they went shopping and Huda bought a beautiful dress for her friend. Then they returned happily to Oman.']
R2S = ['Huda travelled to America with her family.', 'They stayed in a big hotel in New York.', 'Huda played with her sister in the park.',
       'They ate meat and rice for lunch.', 'Huda bought a dress for her friend.']
R2A = [1, 0, 0, 0, 1]
R2W = ['6. True: «Huda’s family decided to visit America».', '7. False: they went to a <b>small</b> hotel.', '8. False: she played with her little <b>brother</b>.',
       '9. False: they ate <b>chicken</b> and rice.', '10. True: «Huda bought a beautiful dress for her friend».']
W1 = ('My favourite friend', ['Who are you writing about?', 'What does he/she look like?', 'What does he/she like eating?', 'What does he/she like doing?'],
      ['Answer all four questions.', 'Present simple: He is … / She has got … / He likes …', 'Describe looks: tall, short, long hair, brown eyes …',
       'Capital letters and full stops.', 'At least 40 words.'],
      'My favourite friend is Ahmed. He is eleven years old and he is in my class. He is tall and thin. He has got short black hair and big brown eyes. He likes eating pizza and chicken with rice. Ahmed likes playing football and reading stories. He is kind and funny, and he always helps me. I like him very much.')
W2 = ('<p><b>Situation:</b> Your friend wants some information about hobbies.</p><p><b>Task:</b> Write an email to your friend Ali / Aisha telling him/her about some interesting hobbies that you did last summer holiday.</p>',
      ['What hobbies did you do?', 'Where did you do the hobbies?', 'Who did the hobbies with you?'],
      ['A greeting at the start (Dear Ali, / Hi Aisha,) and a closing at the end (Best wishes, …).', 'Past simple: I played, I went, I swam, I drew …',
       'Answer the three questions.', 'At least 40 words.'],
      'Dear Ali,\nHow are you? Last summer holiday, I did some interesting hobbies. I swam in the sea at the beach with my brother every Friday. I also played football in the park with my friends in the evening. At home, I drew pictures and read many stories with my sister. It was a great holiday!\nBest wishes,\nSaif')


def exam():
    Q = build5('img/g5e-25am/',
               'You are going to hear five short dialogues about <b>activities</b>. Match the pictures with the dialogues. (There is one extra picture.)',
               ['cooking pizza', 'fixing a toy car', 'winning a race', 'reading a bedtime story', 'using a computer', 'juggling'], [3, 0, 1, 2, 5],
               ['D: «it’s bedtime. Do you want me to tell you a <b>story</b>?» → the picture of the dad reading a story.',
                'A: «I’m making a <b>pizza</b> with my mom» → the picture of cooking pizza.',
                'B: «I’m fixing my <b>toy car</b>» → the picture of the man fixing a toy car.',
                'C: «I won the school <b>race</b>» → the picture of the runner.',
                'F: «I’m learning to <b>juggle</b> with these balls» → the picture of the juggling girl. (E is the extra picture.)'],
               'You are going to hear a dialogue between <b>Hilal</b> and <b>Sultan</b> about shopping. Listen, and choose the correct option.', L2Q,
               VW, VA, GRM, R1T, R1A, R1W, R2T, R2S, R2A, R2W, W1, W2, listen)
    return {
        'id': 'g5e-25am', 'file': 'g5-en-2025-s1-am', 'lang': 'en', 'mins': 90, 'audio': 'audio/g5e-25am.mp3',
        'title': 'اختبار اللغة الإنجليزية · الخامس · ٢٠٢٥/٢٠٢٦',
        'desc': 'امتحان اللغة الإنجليزية الرسمي للصف الخامس، الفصل الأول ٢٠٢٥/٢٠٢٦ (الفترة الصباحية) تفاعلياً بالاستماع والتصحيح ونموذج الإجابة.',
        'h1': 'امتحان <em>اللغة الإنجليزية</em><br>للصف الخامس',
        'sub': 'الفصل الدراسي الأول · الدور الأول (الفترة الصباحية)<br>العام الدراسي ٢٠٢٥ / ٢٠٢٦',
        'note': 'أسئلة الاستماع بالتسجيل الرسمي: اضغط «استمع إلى المقطع» في كل سؤال، ويظهر نص الاستماع بعد التحقّق. وأسئلة الكتابة تقيّمها بنفسك بسلّم التصحيح الرسمي بعد مقارنتها بنموذجٍ إرشادي.',
        'Q': Q}
