"""اللغة الإنجليزية · الصف السابع · ٢٠٢٥/٢٠٢٦ · الفصل الأول · الدور الأول · الفترة الصباحية.
المصدر: زاويتي 303/show/278 (الامتحان ودليل التصحيح، ص ١–١٣) والتسجيل 303/show/279."""
from mk_en import sec, passage, tr_html, RUB_W1, RUB_W2, EMAIL_NOTE

D = 'img/g7e-25am/'
IM = lambda n, alt: f'<img src="{D}{n}.webp" alt="{alt}" loading="lazy">'

L1 = 'You are going to hear five people speaking about <b>animals</b>. Listen, and for each question, choose the correct answer.'
L1TR = [
    'Bears usually live in forests where there are many trees, rivers, and plants. They eat fruits, honey, and small animals. Bears have thick fur to stay warm when they sleep for a long time in winter, and strong claws to help them catch food and climb trees.',
    'Kiwi birds live in New Zealand and are about the size of a chicken. These birds do not live in Oman. They have long beaks, small wings, and cannot fly. They go out at night to look for food like insects such as beetles.',
    'Bees are very small insects. They live in groups because they like working together. Bees have six legs, a striped body, four wings, and five eyes. They move from a plant into another to make the sweet honey that we all like.',
    'Turtles are very slow animals. They live in lakes, rivers, and sometimes in the sea. They can grow up to 45 cm long. They lay eggs on sandy beaches and dig holes to hide them. They eat fish, plants, and other small animals.',
    'Giraffes are tall animals with long necks. They live in Africa and eat leaves from tall trees. They use their long tongues to get leaves and flowers. They do not like eating fish and meat. Giraffes eat many times a day and sleep for a short time.',
]
L1Q = [
    ('Where do bears usually live?', ['desert with cactus plants', 'forest with tall trees', 'sea waves'], 1, [27, 58], 'Bears usually live in <b>forests</b> → the picture of the trees.'),
    ('Which one is the kiwi bird?', ['a small round bird', 'a flying bird with open wings', 'a bird with a long beak and small wings'], 2, [58, 77], 'Kiwi birds have <b>long beaks, small wings</b>, and cannot fly.'),
    ('How many legs does a bee have?', ['bee with the number 4', 'bee with the number 6', 'bee with the number 8'], 1, [77, 101], 'Bees have <b>six legs</b>, four wings and five eyes.'),
    ('How long can turtles grow?', ['turtle 45 cm', 'turtle 54 cm', 'turtle 55 cm'], 0, [101, 124], 'They can grow up to <b>45 cm</b> long.'),
    ('What do giraffes eat?', ['giraffe with leaves and a fish', 'giraffe with leaves, fish and meat', 'giraffe eating leaves only'], 2, [124, 153], 'They eat <b>leaves</b> from tall trees; they do not like eating fish and meat.'),
]

L2TR = [
    'Majeed: Hi, Layla. I went to a big show on Saturday with my family.',
    'Layla: Really? What did you see there?',
    'Majeed: First, a man on stage did an amazing game with colourful balls. Everyone liked it because it looked great. Then a stunt performer jumped high and made the people laugh a lot.',
    'Layla: That sounds exciting!',
    'Majeed: Yes. After that, some clowns came on stage. They had red noses and funny clothes. They sang and told jokes. The children were very happy and laughed a lot.',
    'Layla: I like clowns. What happened after that?',
    'Majeed: A man showed a story with toys. They moved while the music played happily.',
    'Layla: What part did you like best?',
    'Majeed: I liked the strong man who could stand on one hand.',
    'Layla: Wow! That\'s amazing!',
    'Majeed: At the end, the music was loud and a man said, "Thank you for coming." Everyone smiled and took photos. I want to go again next week.',
    'Layla: Thank you, Majeed. I enjoyed talking to you. See you next week.',
]

GP = ['Sara (1) _______ for Nature for Children (2) ________. She writes stories about (3) _______ such as lions, cats, dogs and (4) ______. Now, Sara is (5) _______ to the mountains with three scientists. She says, “It (6) ______ be very cold today!” Next month, she wants to go to India, a (7) _________ in Asia. “If the weather (8) ______ better, we can travel,” she says. She always packs (9) ________ bag with everything she needs before every (10) __________ .']
GP = [__import__('re').sub(r'\s*_{3,}\s*', ' ', p).replace(' .', '.') for p in GP]
GQ = [
    (['works', 'work', 'working'], 0, 'Sara is one person (she) in the present simple → <b>works</b>.'),
    (['train', 'magazine', 'shop'], 1, 'Nature for Children is something she writes for → a <b>magazine</b>.'),
    (['plants', 'animals', 'people'], 1, 'Lions, cats and dogs are <b>animals</b>.'),
    (['pencils', 'rivers', 'camels'], 2, 'The list is animals → <b>camels</b>.'),
    (['go', 'going', 'went'], 1, 'Present continuous: is + verb-ing → is <b>going</b>.'),
    (['has', 'had', 'might'], 2, 'A guess about today: It <b>might</b> be very cold.'),
    (['city', 'town', 'country'], 2, 'India is a <b>country</b> in Asia.'),
    (['is', 'were', 'are'], 0, 'First conditional: If + present simple; the weather (it) → <b>is</b>.'),
    (['his', 'her', 'your'], 1, 'Sara is a girl → <b>her</b> bag.'),
    (['trip', 'map', 'museum'], 0, 'She packs her bag before every <b>trip</b>.'),
]

R1L = [
    'Ahlam loves acting and wants to join her school’s entertainment club. She has performed in two shows already, but she would like to try something new this year.',
    'Omar and his friends enjoy watching shows. They have tickets for a performance tonight, but they aren’t sure what time it starts.',
    'Fatma is interested in technology. She has used a camera for two years and now she wants to film her school’s next talent show.',
    'Hamed enjoys making people laugh. He has told jokes since he was eight years old and now his friends think he is funny.',
    'Aysha and her cousin want to learn more about different entertainment jobs. So, they visited some websites to find information about them.',
]
R1B = [
    ('A', 'We are going to be the presenters at the next show. We like talking to the audience and introducing the actors before the show starts.'),
    ('B', 'They also read books about clowns, sound editors, and stunt performers. They hope to meet some of them one day.'),
    ('C', 'He thinks he should be a comedian. He is planning to join the talent show at school next month.'),
    ('D', 'She wants to record the whole show and put the video online so everyone in her class can watch it.'),
    ('E', 'They need to check the tickets because the show might start at 7 p.m. or 8 p.m.'),
    ('F', 'She wants to play the guitar and sing a song on stage this semester.'),
]
R1A = ['F', 'E', 'D', 'C', 'B']

R2 = [
    'Last weekend, my family and I went on a trip to the desert. We left our home in the morning because we wanted to start our trip while the sky was clear and beautiful. We drove for two hours before we found a good place to camp on the soft sand near some tall sand dunes. The weather was cool and the sky looked bright and blue. My father helped us put up the tent and my mother made breakfast for the family. After breakfast, my brother and I walked on the sand, took photos and watched the camels walking across the desert.',
    'Later in the evening, we played football with new friends and laughing together. When the sun went down, we made a small fire near the tent and cooked our dinner. We ate meat, potatoes and drank hot tea. The smell of the food was amazing. After dinner, we sat looking at the stars, told stories and watched the moon in the sky.',
    'The next morning, we packed our bags, cleaned the place and left the camp. We felt happy when we returned home. It was my first camping trip in the desert and I hope my family will camp there again soon.',
]


def exam():
    Q = []
    for i, (t, alts, a, au, why) in enumerate(L1Q):
        Q.append({'m': 1, 't': sec('Listening 1 · Items 1–5', L1) + f'{i+1}. {t}', 'k': 'mc', 'au': au,
                  'o': [IM(f'l{i+1}{"abc"[j]}', alts[j]) for j in range(3)], 'a': a, 's': [why],
                  'tr': tr_html([f'{i+1}. ' + L1TR[i]])})
    st = ['Majeed saw a performer do a game with balls.', 'A stunt performer jumped high on the stage.',
          'The clowns had blue noses and funny clothes.', 'The music was loud at the end.',
          'Layla wants to see Majeed next month.']
    Q.append({'m': 5, 't': sec('Listening 2 · Items 6–10', 'You are going to hear a dialogue between <b>Majeed</b> and <b>Layla</b>. Listen, and for each item, choose True or False.') + 'Items 6–10',
              'k': 'yn', 'cols': ['True', 'False'], 'each': 1, 'au': [300, 393],
              'p': [{'l': f'{k+6}. {x}', 'a': v} for k, (x, v) in enumerate(zip(st, [1, 1, 0, 1, 0]))],
              's': ['6. True: a man did an amazing game with colourful balls.', '7. True: a stunt performer jumped high.',
                    '8. False: the clowns had <b>red</b> noses.', '9. True: at the end, the music was loud.',
                    '10. False: «I want to go again <b>next week</b>» / «See you next week».'],
              'per': 'درجة لكل عبارة', 'tr': tr_html(L2TR)})
    for i, (o, a, why) in enumerate(GQ):
        Q.append({'m': 1, 't': sec('Grammar / Vocabulary · Items 1–10', 'Choose the correct option for each blank.') + passage(GP, i + 1) + f'Blank ({i+1}):',
                  'k': 'mc', 'o': o, 'a': a, 's': [why]})
    box = '<div class="mbox">' + ''.join(f'<div><b>{l}</b>{t}</div>' for l, t in R1B) + '</div>'
    Q.append({'m': 5, 't': sec('Reading 1 · Items 1–5', 'Match the five texts with the texts in the box. (There is one extra text in the box.)') + box,
              'k': 'sels', 'each': 1, 'opts': ['A', 'B', 'C', 'D', 'E', 'F'],
              'p': [{'l': f'{k+1}. {x}', 'a': R1A[k]} for k, x in enumerate(R1L)],
              's': ['1 → F (Ahlam wants to try something new: play the guitar and sing)', '2 → E (not sure what time the show starts)',
                    '3 → D (film the talent show and put the video online)', '4 → C (makes people laugh: a comedian)',
                    '5 → B (learn about entertainment jobs: they also read books about them)', 'The extra text is A.'],
              'per': 'درجة لكل مطابقة صحيحة'})
    psg = '<div class="psg">' + ''.join(f'<p>{p}</p>' for p in R2) + '</div>'
    Q.append({'m': 5, 't': sec('Reading 2 · Items 6–10', 'Read the text. For each question, write a short answer (not more than FOUR WORDS or a NUMBER).') + psg,
              'k': 'txt', 'p': [
                  {'l': '6. Where did the family go for their trip?', 'a': 'Desert', 'acc': ['desert'], 'm': 1, 'rows': 1},
                  {'l': '7. Which animals were walking across the desert?', 'a': 'Camels', 'acc': ['camel'], 'm': 1, 'rows': 1},
                  {'l': '8. Who did they play football with?', 'a': 'New friends', 'acc': ['friend'], 'm': 1, 'rows': 1},
                  {'l': '9. What did they drink when the sun went down?', 'a': 'Hot tea', 'acc': ['tea'], 'm': 1, 'rows': 1},
                  {'l': '10. How did the family feel when they returned home?', 'a': 'Happy', 'acc': ['happy'], 'm': 1, 'rows': 1}],
              's': ['لا تُشترط دقّة الإملاء والقواعد، لكن يجب أن تكون الإجابة صحيحة بوضوح.']})
    Q.append({'m': 5, 'k': 'wr', 'min': 0, 'rows': 9,
              't': sec('Writing 1', 'Write a paragraph about a famous park called Al Qurum Park. Use ALL the information in the box. Your writing should be correct and well organized.')
              + '<div class="ibox"><b>Al Qurum Park</b>Muscat, Oman<br>large lake / green grass / playing area<br>activities / walking / picnics<br>visit / morning / evening<br>like / beautiful / views<br>shops / near &nbsp;·&nbsp; good for / family</div>',
              'tips': ['All the information in the box (place, lake, grass, playing area, activities, visiting times, views, shops, family).',
                       'Full sentences with capital letters and full stops.', 'A title or a clear opening sentence, and a closing sentence.'],
              'model': 'Al Qurum Park is a famous park in Muscat, Oman. It has a large lake, green grass and a big playing area for children. People can do many activities there, such as walking and having picnics. You can visit the park in the morning or in the evening. I like Al Qurum Park because it is beautiful and it has wonderful views. There are some shops near the park, so it is easy to buy food and drinks. It is a good place for the whole family.',
              'rub': RUB_W1, 's': []})
    Q.append({'m': 5, 'k': 'wr', 'min': 80,
              't': sec('Writing 2', 'Complete the following task. Write at least 80 words.')
              + '<p><b>Situation:</b> You have just returned from a special day at your school. There were fun activities, shows, and entertainment for students.</p><p><b>Task:</b> Write an email to your friend telling him/her what activities you did, when the activities happened, what shows or games you watched, how you felt and why you enjoyed the day.</p><p><i>Your writing should be organized and clear.</i></p>',
              'tips': ['A greeting at the start (Dear …, / Hi …,) and a closing at the end (Best wishes, …).',
                       'What activities you did, and when.', 'What shows or games you watched.', 'How you felt and why you enjoyed the day.', 'At least 80 words.'],
              'model': 'Dear Khalid,\nHow are you? I want to tell you about the special day we had at my school yesterday. In the morning, we took part in a drawing competition and a running race. After the break, we watched a funny show. Some students were clowns and one student told jokes. In the afternoon, we played football and tug of war with our teachers. I felt very happy and excited all day. I enjoyed the day because I spent it with my friends and we laughed a lot. I hope you can come next year!\nBest wishes,\nSaif',
              'rub': RUB_W2, 's': [EMAIL_NOTE]})
    return {
        'id': 'g7e-25am', 'file': 'g7-en-2025-s1-am', 'lang': 'en', 'mins': 120, 'audio': 'audio/g7e-25am.mp3',
        'title': 'اختبار اللغة الإنجليزية · السابع · ٢٠٢٥/٢٠٢٦',
        'desc': 'امتحان اللغة الإنجليزية الرسمي للصف السابع، الفصل الأول ٢٠٢٥/٢٠٢٦ (الفترة الصباحية) تفاعلياً بالاستماع والتصحيح ونموذج الإجابة.',
        'h1': 'امتحان <em>اللغة الإنجليزية</em><br>للصف السابع',
        'sub': 'الفصل الدراسي الأول · الدور الأول (الفترة الصباحية)<br>العام الدراسي ٢٠٢٥ / ٢٠٢٦',
        'note': 'أسئلة الاستماع بالتسجيل الرسمي: اضغط «استمع إلى المقطع» في كل سؤال، ويظهر نص الاستماع بعد التحقّق. وأسئلة الكتابة تقيّمها بنفسك بسلّم التصحيح الرسمي بعد مقارنتها بنموذجٍ إرشادي.',
        'Q': Q}
