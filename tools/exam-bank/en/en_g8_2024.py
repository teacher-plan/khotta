"""اللغة الإنجليزية · الصف الثامن · ٢٠٢٤/٢٠٢٥ · الفصل الأول · الدور الأول · الفترة الصباحية.
المصدر: زاويتي 321/show/436 (الأسئلة ونموذج الإجابة ونص الاستماع، ص ١–١٤).
لا يوجد تسجيل منشور لهذا العام (437 نص الاستماع فقط)، فيقرأ المتصفح نص الاستماع الرسمي آلياً (EX.tts)."""
from mk_en import tr_html
from g9common import build9

# سلّم تصحيح الكتابة ١ للصف الثامن ٢٠٢٤/٢٠٢٥ (دليل التصحيح، ص ٣)
RUB8_W1 = [
    (5, 'Presents all the information, fully and clearly. Writing is well-organized and coherent. Only minor language errors.'),
    (4, 'Presents most of the information, clearly enough. Language is mostly correct, despite a few noticeable errors.'),
    (3, 'Presents some of the information, but with gaps or lack of clarity. Language is reasonably correct, but writing sometimes lacks coherence.'),
    (2, 'Manages to present only a limited amount of information; important points are missing or unclear. Language contains frequent errors, some of which obscure meaning.'),
    (1, 'A very feeble attempt at the task, presenting very little relevant information. Language used is extremely limited and/or seriously distorted.'),
    (0, 'No attempt at the task: irrelevant, copied from the question paper, hardly any writing, not in English, or nonsense.'),
]

L1S = ['I am in the kitchen. I love mixing ingredients and trying out new recipes. The best part is sharing what I make.',
       'I love exploring new places. I often visit parks and museums, discovering interesting things along the way.',
       'I am listening to my favorite songs. I like to sing along and sometimes even make up my own tunes.',
       'During weekends, I like to get together with friends in the pool near our house. We often swim, and then have some snacks.',
       'I am planting my favorite plants in our small farm. I love watching them grow and making my space feel bright and lively.']
L2S = ['Two years ago, our school decided to have a traditional celebration at the end of the academic year. I invited two of my friends from Britain, Sara and her mother, to experience this special event. They arrived at the end of April.',
       'The next morning, we went to the school fair. The atmosphere was exciting with colorful decorations and cheerful music.',
       'During the break time, we enjoyed a presentation about the history of Oman done by grade eight students, including traditional dances and a play about Omani history.',
       'Later, we visited the game section where we tried our luck at different traditional games. Sara’s mother won a gift of a camel toy, which she liked very much. We also participated in making pottery, Sara made a very beautiful pot with Islamic designs.',
       'At the end of the day, we took photographs in traditional clothes. Sara and her mother loved the shuwa and halwa. It was an unforgettable experience.']
SPK = ['Speaker 1', 'Speaker 2', 'Speaker 3', 'Speaker 4', 'Speaker 5']


def listen(q, part, i):
    if part == 1:
        q['say'] = [[SPK[i], L1S[i]]]; q['tr'] = tr_html([f'{i+1}. ' + L1S[i]])
    else:
        q['say'] = [['Narrator', p] for p in L2S]; q['tr'] = tr_html(L2S)


GP = ['Last weekend, I went (1) a tour to Paris, and it was (2). I loved it very much. Our first stop (3) the Eiffel Tower, (4) we took many pictures. After that, we (5) the famous Louvre Museum and (6) iconic paintings like the Mona Lisa. Next, we walked (7) the Seine River, enjoying the lovely (8). We stopped at a small café to try (9) French food specially, the croissants and pastries. The tour guide shared the history of each place, making the experience even (10) interesting.']
GQ = [
    (['at', 'on', 'to'], 1, 'The fixed phrase is go <b>on</b> a tour.'),
    (['amazing', 'boring', 'disappointing'], 0, '«I loved it very much» → it was <b>amazing</b>.'),
    (['were', 'is', 'was'], 2, 'Past simple, singular subject (Our first stop) → <b>was</b>.'),
    (['where', 'which', 'who'], 0, 'A relative word for a place: the Eiffel Tower, <b>where</b> we took many pictures.'),
    (['came', 'lived', 'visited'], 2, 'we <b>visited</b> the famous Louvre Museum.'),
    (['see', 'seen', 'saw'], 2, 'Past simple like «visited» → <b>saw</b>.'),
    (['under', 'along', 'in'], 1, 'walked <b>along</b> the river = beside it.'),
    (['festival', 'scenery', 'paintings'], 1, 'Walking by the river, enjoying the lovely <b>scenery</b>.'),
    (['delicious', 'horrible', 'quite'], 0, 'Adjective before a noun: <b>delicious</b> French food.'),
    (['much', 'most', 'more'], 2, 'Comparative: even <b>more</b> interesting.'),
]
R1T = ['It is a thick and green area with tall trees and many animals. It’s hot and humid, filled with the sounds of birds and insects.',
       'This is a dry place with lots of sand and very few plants. It can be very hot during the day and cool at night.',
       'It is a huge place covered with water with many fish and sea animals. Colorful coral reefs live underwater.',
       'It is a cold and icy area with snow and ice. Animals like polar bears live here.']
R1A = ['A', 'F', 'E', 'B']
R1W = ['1 → A (the rainforest: tall trees, birds)', '2 → F (the desert: sand, a camel and a cactus)', '3 → E (the sea: fish and coral reefs)',
       '4 → B (the polar area: a polar bear on the ice)', 'The extra pictures are C (mountains) and D (a cabin on the hills).']
R2T = ['Keeping pets can be a wonderful experience for many families. Pets like dogs, cats, and even small animals such as hamsters bring joy and friendship. They can help reduce feelings of loneliness and provide comfort during tough times. Studies show that having a pet can improve mental health by lowering stress and worry. For example, owning a dog or cat can make you feel happier.',
       'However, keeping a pet also comes with important responsibilities. Pets need regular care, including feeding, grooming, and exercise. This can take a lot of time and may not fit everyone’s lifestyle. Additionally, pets can be expensive, with costs for food, veterinary care, and foods adding up quickly.',
       'Another factor to consider is the long-term commitment. Many pets can live for several years, so owners need to plan for their care over time. It’s important to think carefully about whether a pet is a good fit for your home and lifestyle.',
       'In conclusion, while keeping pets can bring joy and company, it also requires time, loyalty, and money. Likely pet owners should consider these factors before deciding to get a pet.']
R2Q = [
    ('One benefit of having pets is they can reduce ……………………', ['happiness', 'loneliness', 'madness'], 1, '«They can help reduce feelings of <b>loneliness</b>».'),
    ('Petting a dog or a cat can make you feel………………..', ['happy', 'stressed', 'worried'], 0, '«owning a dog or cat can make you feel <b>happier</b>».'),
    ('Pet owners are responsible for feeding and …………………………… the pet', ['grooming', 'ignoring', 'hitting'], 0, '«Pets need regular care, including feeding, <b>grooming</b>, and exercise».'),
    ('Some people might have trouble owning a pet because they can be ………….', ['friendly', 'costly', 'inexpensive'], 1, '«pets can be <b>expensive</b>» = costly.'),
    ('People should think about whether the pet is a good fit for their ……………. before getting it.', ['study', 'lifestyle', 'work'], 1, '«a good fit for your home and <b>lifestyle</b>».'),
    ('Many pets can live for …..…..', ['some days', 'few weeks', 'many years'], 2, '«Many pets can live for <b>several years</b>».'),
]
W1 = ('an island called <b>Bali</b>',
      ['<b>Bali Island</b>', 'Southeast Asia', '4.3 million / people', 'Capital / Denpasar', 'dry / rainy', 'many festivals',
       'traditional arts / dance / painting / music', 'Popular dish / fried rice'],
      ['All the information in the box (place, people, capital, seasons, festivals, arts, popular dish).',
       'Present simple: Bali is, it has, people enjoy …', 'Linking words: Also, In addition, Finally …',
       'Full sentences with capital letters and full stops.'],
      'Bali is a beautiful island in Southeast Asia. About 4.3 million people live there. The capital of Bali is Denpasar. The island has two seasons: a dry season and a rainy season. There are many festivals in Bali every year. The people of Bali love traditional arts, such as dance, painting and music. Finally, the most popular dish on the island is fried rice. Bali is a wonderful place to visit.',
      RUB8_W1, [])
W2 = ('<p><b>Situation:</b> Imagine that you are Fahad/Farah. You’ve just returned home from a fantastic weekend hiking trip, and you’re excited to tell your friend about it.</p><p><b>Task:</b> Write an e-mail to your friend Bader/Badriya telling him/her about this trip. Where did you go? Who you went with? What did you do? How did you feel?</p><p><i>Your writing should be lively and interesting.</i></p>',
      60,
      ['A greeting at the start (Dear Bader, / Hi Badriya,) and a closing at the end (Best wishes, Fahad).',
       'Where you went and who you went with.', 'What you did (past simple: walked, climbed, saw …).', 'How you felt.', 'At least 60 words.'],
      'Dear Bader,\nI have just returned from a fantastic hiking trip and I want to tell you about it. Last weekend, I went to Jebel Shams with my father and my two brothers. We started walking early in the morning. We climbed the mountain, saw beautiful views of the canyon and took a lot of photos. At lunchtime, we had sandwiches under a big tree. I felt tired but very happy and excited. I hope you can come with us next time!\nBest wishes,\nFahad')


def exam():
    Q = build9('img/g8e-24am/',
               'You are going to hear five people speaking. <b>What are they doing?</b> Listen and for each item, choose the correct option.',
               ['Visiting places', 'Gardening', 'Cooking', 'Listening to music', 'Swimming', 'Hiking'], [2, 0, 3, 4, 1],
               ['Cooking: «I am in the <b>kitchen</b> … trying out new <b>recipes</b>».', 'Visiting places: «I love exploring new places. I often <b>visit</b> parks and museums».',
                'Listening to music: «I am <b>listening to my favorite songs</b>».', 'Swimming: «in the <b>pool</b> … We often <b>swim</b>».',
                'Gardening: «I am <b>planting</b> my favorite plants».'],
               'You are going to hear <b>Sara</b> talking about <b>a school celebration</b>. Listen and for each item, write a short answer (not more than FOUR WORDS).',
               [('When did Sara and her mother arrive?', 'End of April / April', ['april']),
                ('Who gave a presentation about Oman’s history?', 'Students / Grade 8 students', [['student'], ['grade']]),
                ('What did Sara’s mother win at the game section?', 'gift / camel toy / toy', [['gift'], ['toy'], ['camel']]),
                ('What did Sara make?', 'Pot / beautiful pot', [['pot']]),
                ('Which Omani dish did Sara and her mother loved? (List one)', 'Shuwa / Halwa / Shuwa and Halwa', [['shuwa'], ['halwa'], ['shuw'], ['halw']])],
               ['6. «They arrived at the <b>end of April</b>».', '7. «a presentation about the history of Oman done by <b>grade eight students</b>».',
                '8. «Sara’s mother won <b>a gift of a camel toy</b>».', '9. «Sara made a very beautiful <b>pot</b> with Islamic designs».',
                '10. «Sara and her mother loved the <b>shuwa and halwa</b>».'],
               GP, GQ, R1T, R1A, R1W, R2T, R2Q, W1, W2, listen)
    return {
        'id': 'g8e-24am', 'file': 'g8-en-2024-s1-am', 'lang': 'en', 'mins': 120, 'tts': True,
        'title': 'اختبار اللغة الإنجليزية · الثامن · ٢٠٢٤/٢٠٢٥',
        'desc': 'امتحان اللغة الإنجليزية الرسمي للصف الثامن، الفصل الأول ٢٠٢٤/٢٠٢٥ (الفترة الصباحية) تفاعلياً بالاستماع والتصحيح ونموذج الإجابة.',
        'h1': 'امتحان <em>اللغة الإنجليزية</em><br>للصف الثامن',
        'sub': 'الفصل الدراسي الأول · الدور الأول (الفترة الصباحية)<br>العام الدراسي ٢٠٢٤ / ٢٠٢٥',
        'note': 'لا يوجد تسجيل منشور لهذا الامتحان، فيقرأ المتصفح نص الاستماع الرسمي بصوتٍ آلي عند الضغط على «استمع إلى المقطع»، ويظهر النص بعد التحقّق. وأسئلة الكتابة تقيّمها بنفسك بسلّم التصحيح الرسمي بعد مقارنتها بنموذجٍ إرشادي.',
        'foot': 'الأسئلة والصور ونص الاستماع من امتحان وزارة التربية والتعليم، والإجابات وسلّم التصحيح من دليل التصحيح الرسمي، والاستماع بصوت المتصفح الآلي. في أسئلة الكتابة تقيّم كتابتك بنفسك بسلّم التصحيح.',
        'Q': Q}
