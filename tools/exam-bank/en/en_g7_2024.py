"""اللغة الإنجليزية · الصف السابع · ٢٠٢٤/٢٠٢٥ · الفصل الأول · الدور الأول · الفترة الصباحية.
المصدر: زاويتي 292/show/287 (الأسئلة ونموذج الإجابة، ص ١–١٤؛ نص الاستماع ص ٩) ونص الاستماع 292/show/288.
لا يوجد تسجيل منشور لهذا العام، فيقرأ المتصفح نص الاستماع الرسمي آلياً (EX.tts)."""
from mk_en import tr_html
from g6common import RUB6_W1
from g9common import build9

L1S = ['I need some painkillers and cold medicine. Do you have something for a headache and a sore throat?',
       'I\'m looking for a book about science. Do you have something simple and easy to understand for school?',
       'I want to buy a necklace for my sister’s birthday. Can you show me some nice options?',
       'I’m looking for a small table and two chairs for my kitchen. Can you show me something affordable?',
       'I need new running shoes. Can you show me something comfortable for long-distance running and another for playing football?']
L2S = ['In 2022, my family went to Turkey for the summer holiday. When we arrived at the hotel, we were very tired so we went straight to bed. The next morning we woke up excited to have our first tour in Istanbul. We had our breakfast in the hotel restaurant. The food was delicious and we enjoyed the Turkish coffee.',
       'The first place we visited was Sultan Ahmed Mosque. The tour guide, Mohammed, told us that it was also called the Blue Mosque. It is very beautiful. The second place we visited in Istanbul was the Grand Bazaar. It is the biggest and oldest covered market in the world. My mother bought some silver jewelry and my father bought an amazing silk carpet.',
       'We had lunch in a restaurant called "Kebab". We had rice and grilled fish. For dessert, we had the yummy Turkish ice cream. In the evening, the tour guide took us to the Bosporus Bridge. We was really amazed by the view of the bridge connecting Asia and Europe. I think we will never forget this holiday.']
SPK = ['Speaker 1', 'Speaker 2', 'Speaker 3', 'Speaker 4', 'Speaker 5']


def listen(q, part, i):
    if part == 1:
        q['say'] = [[SPK[i], L1S[i]]]; q['tr'] = tr_html([f'{i+1}. ' + L1S[i]])
    else:
        q['say'] = [['Majid', p] for p in L2S]; q['tr'] = tr_html(L2S)


GP = ['Ahmed bin Majid was one of the most (1) Omani explorers (2) navigators. He was born in the 15th (3) in Oman. Ahmed (4) a deep interest in the sea and he liked (5). He (6) many guides on sea routes and helped other sailors to find their way. In (7) lifetime, he became a well-known figure in the field of navigation and geography. He is remembered for his (8) of the Indian Ocean. He died (9) 1500, leaving one of (10) greatest legacies.']
GQ = [
    (['famous', 'lost', 'discovered'], 0, 'one of the most <b>famous</b> Omani explorers.'),
    (['but', 'because', 'and'], 2, 'explorers <b>and</b> navigators: two similar words joined by <b>and</b>.'),
    (['country', 'century', 'centre'], 1, 'the 15th <b>century</b> = the 1400s.'),
    (['showed', 'showing', 'show'], 0, 'Past simple (he was born, he died) → <b>showed</b> a deep interest.'),
    (['navigate', 'navigation', 'navigated'], 1, 'liked + noun → he liked <b>navigation</b>.'),
    (['wrote', 'borrowed', 'fought'], 0, 'He <b>wrote</b> many guides on sea routes.'),
    (['their', 'her', 'his'], 2, 'Ahmed is a man → <b>his</b> lifetime.'),
    (['medicine', 'knowledge', 'guiding'], 1, 'his <b>knowledge</b> of the Indian Ocean.'),
    (['of', 'on', 'in'], 2, 'With a year → <b>in</b> 1500.'),
    (['more', 'the', 'than'], 1, 'one of <b>the</b> greatest legacies (superlative).'),
]
R1T = ['There is golden sand everywhere. The sun is hot all day, and at it is very dry. Few plants grow here.',
       'Water surrounds everything. Different types and species live here. Different kinds of birds and fishes can be found in this environment.',
       'The ground is rough and hard to climb. The air is cool, and it gets harder to breathe as you go higher up.',
       'It is very dark. You can see stars and planets. It is very far and you float because there’s no gravity here.']
R1A = ['B', 'F', 'C', 'E']
R1W = ['1 → B (the desert: sand, cactus plants)', '2 → F (the sea: water, birds and fishes)', '3 → C (the mountains: hard to climb, higher up)',
       '4 → E (space: stars and planets, no gravity)', 'The extra pictures are A (penguins on the ice) and D (animals in the forest).']
R2T = ['Social media has become a part of daily life for many people around the world. It allows people to stay in touch with friends, share photos, and learn new things. There are both advantages and disadvantages of using social media.',
       'One advantage of social media is that it helps people stay connected, even if they live far apart. People can share news, updates, and photos with friends and family. Social media also allows people to join communities where they can discuss shared interests or find support. Additionally, social media can be a source of news and information, helping people stay informed about the world.',
       'However, social media has its downsides. Spending too much time on social media can lead to addiction or feelings of loneliness. Some people feel pressured to post only positive things, which can create a false image. Furthermore, social media can sometimes expose users to inappropriate content.',
       'In my opinion, social media can be positive if used wisely. Setting time limits and being careful about what you post and view can make social media a healthier experience.']
R2Q = [
    ('Social media allows people to ____________.', ['ignore their friends', 'stay in touch with friends', 'avoid news'], 1, '«It allows people to <b>stay in touch with friends</b>».'),
    ('One advantage of social media is that it helps people stay ____________.', ['disconnected', 'confused', 'informed'], 2, '«helping people stay <b>informed</b> about the world».'),
    ('A good use of social media is to share ____________.', ['personal problems', 'photos and updates', 'negative comments'], 1, '«People can share news, <b>updates, and photos</b> with friends and family».'),
    ('Spending too much time on social media can lead to ____________.', ['addiction or loneliness', 'happiness and joy', 'learning new things'], 0, '«can lead to <b>addiction or feelings of loneliness</b>».'),
    ('Some people feel pressured to post ____________.', ['negative comments', 'only positive things', 'their failures'], 1, '«Some people feel pressured to post <b>only positive things</b>».'),
    ('People need to be ______________ when using social media.', ['reckless', 'lazy', 'wise'], 2, '«social media can be positive if used <b>wisely</b>».'),
]
W1 = ('an Omani poet called <b>Abu Muslim al-Bahlani</b>',
      ['<b>Abu Muslim al-Bahlani</b>', 'poet / journalist', 'born / 1860 / Wadi ALMaawil', 'study / Islamic teachings / early age', 'move / Zanzibar',
       'establish / first Arabic newspaper / Zanzibar', 'write / many poems / Telk ALBawariq', 'die / 1920'],
      ['All the information in the box (poet and journalist, birth, study, Zanzibar, the newspaper, his poems, his death).',
       'Past simple: was born, studied, moved, established, wrote, died.', 'Linking words: When he was young, Later, Then, Finally …',
       'Full sentences with capital letters and full stops.'],
      'Abu Muslim al-Bahlani was a famous Omani poet and journalist. He was born in 1860 in Wadi Al Maawil. He studied Islamic teachings at an early age. Later, he moved to Zanzibar. There, he established the first Arabic newspaper in Zanzibar. He also wrote many poems, such as Telk Al Bawariq. Abu Muslim al-Bahlani died in 1920, but people still remember him and read his poems today.',
      RUB6_W1, [])
W2 = ('<p><b>Situation:</b> Your friend Nasser/ Nasra sent you an email asking for your help on how to make his parents happy.</p><p><b>Task:</b> Write an email telling him/her about how to make them happy and proud.</p><p><i>Your writing should be clear and organized.</i></p>',
      60,
      ['A greeting at the start (Dear Nasser, / Hi Nasra,) and a closing at the end (Your friend, …).',
       'Advice with should / you can / try to …', 'Ways to make parents happy and proud, with reasons.', 'At least 60 words.'],
      'Dear Nasser,\nThank you for your email. It is great that you want to make your parents happy. First, you should study hard and get good marks at school, because this makes them proud. Second, try to help them at home, for example clean your room and help your mother in the kitchen. You can also spend time with them and talk to them about your day. Finally, always be polite and respect them.\nYour friend,\nSaif')


def exam():
    Q = build9('img/g7e-24am/',
               'You are going to hear five people speaking. <b>Where are they shopping?</b> Listen and for each item, choose the correct option.',
               ['sports shop', 'baker’s', 'pharmacy', 'bookshop', 'jeweller’s', 'furniture shop'], [2, 3, 4, 5, 0],
               ['Pharmacy: «I need some <b>painkillers and cold medicine</b>».', 'Bookshop: «I’m looking for a <b>book</b> about science».',
                'Jeweller’s: «I want to buy a <b>necklace</b>».', 'Furniture shop: «a small <b>table and two chairs</b> for my kitchen».',
                'Sports shop: «I need new <b>running shoes</b> … for playing football».'],
               'You are going to hear <b>Majid</b> talking about <b>his visit to Turkey</b>. Listen and for each item, write a short answer (not more than FOUR WORDS).',
               [('Where did Majid and his family stay?', 'In a hotel', ['hotel']),
                ('What was the first place they visited?', 'Sultan Ahmed Mosque / Blue Mosque', [['sultan'], ['ahmed'], ['blue'], ['mosque']]),
                ('Where is the Grand Bazaar?', 'In Istanbul', ['istanbul']),
                ('Who bought some silver jewelry?', 'his mother', ['mother']),
                ('What did they have for dessert?', 'Ice cream', ['ice'])],
               ['6. «When we arrived at the <b>hotel</b> …».', '7. «The first place we visited was <b>Sultan Ahmed Mosque</b> … also called the <b>Blue Mosque</b>».',
                '8. «The second place we visited in <b>Istanbul</b> was the Grand Bazaar».', '9. «My <b>mother</b> bought some silver jewelry».',
                '10. «For dessert, we had the yummy Turkish <b>ice cream</b>».'],
               GP, GQ, R1T, R1A, R1W, R2T, R2Q, W1, W2, listen)
    return {
        'id': 'g7e-24am', 'file': 'g7-en-2024-s1-am', 'lang': 'en', 'mins': 120, 'tts': True,
        'title': 'اختبار اللغة الإنجليزية · السابع · ٢٠٢٤/٢٠٢٥',
        'desc': 'امتحان اللغة الإنجليزية الرسمي للصف السابع، الفصل الأول ٢٠٢٤/٢٠٢٥ (الفترة الصباحية) تفاعلياً بالاستماع والتصحيح ونموذج الإجابة.',
        'h1': 'امتحان <em>اللغة الإنجليزية</em><br>للصف السابع',
        'sub': 'الفصل الدراسي الأول · الدور الأول (الفترة الصباحية)<br>العام الدراسي ٢٠٢٤ / ٢٠٢٥',
        'note': 'لا يوجد تسجيل منشور لهذا الامتحان، فيقرأ المتصفح نص الاستماع الرسمي بصوتٍ آلي عند الضغط على «استمع إلى المقطع»، ويظهر النص بعد التحقّق. وأسئلة الكتابة تقيّمها بنفسك بسلّم التصحيح الرسمي بعد مقارنتها بنموذجٍ إرشادي.',
        'foot': 'الأسئلة والصور ونص الاستماع من امتحان وزارة التربية والتعليم، والإجابات وسلّم التصحيح من دليل التصحيح الرسمي، والاستماع بصوت المتصفح الآلي. في أسئلة الكتابة تقيّم كتابتك بنفسك بسلّم التصحيح.',
        'Q': Q}
