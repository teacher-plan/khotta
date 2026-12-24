"""اللغة الإنجليزية · الصف التاسع · ٢٠٢٥/٢٠٢٦ · الفصل الأول · الدور الأول · الفترة المسائية.
المصدر: زاويتي 373/show/585 (الامتحان ودليل التصحيح، ص ١٤–٢٦) والتسجيل 373/show/587.
تسجيل الفترة الصباحية (586) لا يطابق ورقتها (هو تسجيل ورقة الدور الثاني)، فاعتُمدت الفترة المسائية بتسجيلها المطابق."""
from mk_en import tr_html, RUB_W1
from g9common import build9

L1TR = [
    'The school boys were playing outside in the park. They ran after the ball, laughing and shouting with excitement. One boy passed it to his friend, who kicked it hard into the goal. Everyone cheered happily.',
    'Sama went with her father to choose her birthday gift. She wants the one that can take very clear selfies. She asked the salesman if this device supports WhatsApp and Instagram.',
    'Meera opened her notebook at her desk, pencil in hand, ready to create. She first imagined the characters and their personalities. Then she planned what would happen at the beginning, middle and end, just like the famous authors she admired.',
    'Yousef and his friends chose their seats next to each other in the cinema, eyes fixed on the screen. They laughed at funny scenes and held their breath during exciting parts, eating popcorn as they watched. The room was full of excitement and happiness.',
    'Su’ad rode along the path, pedalling steadily. It was her father’s gift, pink as she wanted. She wore a helmet for safety. She put a colourful ribbon on the two big wheels and passed houses in her village.',
]
L1AU = [[59, 87], [87, 112], [112, 146], [146, 179], [179, 208]]
L2TR = [
    'For centuries, people had dreamt of exploring the skies and visiting space. Before human space flights, rockets were tested without people. For example, the German V-2 rocket was tested in space in 1944 as a test flight.',
    'Can you imagine that the first living beings sent to space were flies? They were fruit flies launched by the United States in 1947 to study the effects of space travel on living creatures. This was an important step before sending humans into space.',
    'In 1969, people around the world watched with excitement as three brave astronauts were getting ready to walk on the Moon for the first time. The landing was very difficult. People everywhere heard one of the astronauts, Armstrong, say, “The Eagle has landed.” The three astronauts stayed on the Moon for 11 hours.',
    'Later, Armstrong admitted that he kept a small notebook with him and wrote in it day after day during his trip. He wanted to share his memories and feelings with his father when he returned home. It was a moment no one could forget.',
    'The astronauts collected rocks and brought them back to Earth. When they returned, they were welcomed as heroes. Their journey showed that with courage, intelligence and teamwork, people can go beyond the limits of our world.',
]


def listen(q, part, i):
    if part == 1:
        q['au'] = L1AU[i]; q['tr'] = tr_html([f'{i+1}. ' + L1TR[i]])
    else:
        q['au'] = [384, 549]; q['tr'] = tr_html(L2TR)


GP = ['Many teenagers today like to (1) their free time in front of (2). They enjoy watching movies, playing games (3) chatting on social media with friends (4) makes them feel happy. Some prefer playing sports, listening to (5), or go shopping. Teenagers also like (6) because they enjoy showing their talents and good skills to (7) awards. These activities (8) them manage stress, build confidence and develop (9) personalities. Teenagers are (10) to stay positive and volunteer in charity work.']
GQ = [
    (['spend', 'spent', 'spending'], 0, 'like to + base form → like to <b>spend</b>.'),
    (['magazine', 'screen', 'keyboard'], 1, 'Watching movies and playing games happen in front of a <b>screen</b>.'),
    (['and', 'but', 'so'], 0, 'A list of activities: watching movies, playing games <b>and</b> chatting.'),
    (['why', 'who', 'when'], 1, 'Relative pronoun for people (friends) → <b>who</b>.'),
    (['music', 'clock', 'myth'], 0, 'You listen to <b>music</b>.'),
    (['interests', 'importance', 'competitions'], 2, 'They show their talents to win awards → <b>competitions</b>.'),
    (['buy', 'win', 'drive'], 1, 'You <b>win</b> awards.'),
    (['travel', 'help', 'kill'], 1, 'These activities <b>help</b> them manage stress.'),
    (['she', 'he', 'their'], 2, 'Possessive before a noun (teenagers’ personalities) → <b>their</b>.'),
    (['advises', 'advise', 'advised'], 2, 'Passive: are + past participle → are <b>advised</b> to stay positive.'),
]
R1T = ['Valentina became the first woman to fly into space. She was only 26 years old when she rode a spacecraft.',
       'Small stars live for a long time, more than 10 billion years. They are expected to die out quietly.',
       'Laika was a dog sent to space by the Soviet Union in 1957. She was the first living creature to orbit Earth.',
       'The Sun is our nearest star. It gives us light and heat. Without it, Earth would be dark and without life.']
R1A = ['D', 'B', 'E', 'A']
R1W = ['1 → D (the woman astronaut)', '2 → B (stars in the sky)', '3 → E (the dog in a space helmet)', '4 → A (the Sun)',
       'The extra pictures are C (space equipment) and F (a monkey astronaut).']
R2T = ['In recent years, online meetings have become a normal part of work and study. Some people think they help a lot at work because they make communication faster and easier. Others believe they are tiring and reduce face-to-face contact.',
       'Because of these advantages, many countries have widely use online meetings. For example, Finland has the highest number of companies that use online meetings — about 5 million people use them for business purposes. Sweden uses them a lot in schools, while around 3 million people in Denmark use them mostly in healthcare. However, the United States holds the largest number of video meetings, with more than 11 million taking place every day.',
       'Another advantage is that there are many platforms to choose from. Many of these platforms, like Zoom, Microsoft Teams, or Google Meet, are free or have free versions. As a result, the largest group of internet users is people aged 25 to 34, often using them to play games. People aged 35 to 44 use Microsoft Teams a lot for professional communication. Those aged 45 to 54 also use video meetings for fitness classes, especially through Google Meet.',
       'On the other hand, many doctors warn from “Zoom Fatigue”. Zoom Fatigue is the feeling of being very unhappy after spending a long time on video calls. It is more common in older people than in children or teenagers. This is because older people may find it harder to focus on screens for a long time.',
       'In my opinion, online meetings are useful. I believe they should not be held every day or on weekends. I think there should be a clear timetable for using them, for example, once a week.']
R2Q = [
    ('Denmark uses online meetings for ______.', ['business', 'healthcare', 'school'], 1, '«around 3 million people in Denmark use them mostly in <b>healthcare</b>».'),
    ('There is around ______ million people use online meetings in the US.', ['three', 'five', 'eleven'], 2, '«more than <b>11 million</b> taking place every day» in the United States.'),
    ('Most ______ age group use online meetings to play games.', ['25-34', '35-44', '45-54'], 0, '«people aged <b>25 to 34</b>, often using them to play games».'),
    ('People use Google Meet for ______.', ['gaming', 'professional communication', 'fitness classes'], 2, '«video meetings for <b>fitness classes</b>, especially through Google Meet».'),
    ('Zoom Fatigue is very common among ______.', ['older people', 'teenagers', 'children'], 0, '«It is more common in <b>older people</b> than in children or teenagers».'),
    ('The writer thinks that online meetings should be held ______.', ['every day', 'at weekends', 'once a week'], 2, '«a clear timetable … for example, <b>once a week</b>».'),
]
W1 = ('a writer called <b>Arthur Doyle</b>',
      ['<b>Arthur Doyle</b>', 'British / writer', 'born / 22 May 1859 / Scotland', 'study / medicine / 1876', 'publish / the first story / 1978',
       '1881 / work / doctor', 'write / detective stories / 1887', 'died / 71 years / in London'],
      ['All the information in the box, in order (nationality, job, birth, study, first story, work, detective stories, death).',
       'Past simple for his life: was born, studied, published, worked, wrote, died.', 'Linking words: In …, After that, Later, Finally.',
       'Full sentences with capital letters and full stops.'],
      'Arthur Doyle was a famous British writer. He was born on 22 May 1859 in Scotland. In 1876, he started to study medicine at university. A few years later, he published his first story. In 1881, he worked as a doctor. However, he loved writing, and in 1887 he wrote his first detective stories, which made him very famous around the world. Arthur Doyle died in London when he was 71 years old.',
      RUB_W1,
      ['في الصندوق «1978» تاريخاً لأول قصة، وهو خطأ مطبعي واضح: وُلد سنة 1859 وتوفي عن ٧١ عاماً (أي سنة 1930)، فلا يمكن أن ينشر سنة 1978. كتب النموذج «A few years later» ليتجنّب التاريخ، ولا يُحاسَب الطالب على ذكره كما في الصندوق.'])
W2 = ('<p><b>Situation:</b> Imagine that you are Salim / Salmah. One of your online friends, who lives in South Africa, has decided to visit your country with his family during the Eid holiday.</p><p><b>Task:</b> Write an email giving them some advice about their visit. You can include some of these points:</p><ul><li>What beautiful places to visit in your country.</li><li>What local food they should try.</li><li>Where they can buy gifts.</li></ul><p><i>Your writing should be clear and interesting.</i></p>',
      80,
      ['A greeting at the start (Dear …, / Hi …,) and a closing at the end (Best wishes, Salim).',
       'Advice with should / you can / I suggest / don’t forget to …', 'Places to visit, local food to try, where to buy gifts.', 'At least 80 words.'],
      'Dear Thabo,\nI am very happy that you and your family are coming to Oman for the Eid holiday! Here is some advice for your visit. First, you should visit Muscat and see the Sultan Qaboos Grand Mosque and the Royal Opera House. After that, I suggest going to Nizwa to see the old fort and the famous souq. If you like nature, don’t miss Wadi Shab. You should also try our local food, like shuwa, harees and Omani halwa with a cup of Omani coffee. For gifts, you can buy frankincense, silver and dates from Muttrah Souq. Don’t forget to bring light clothes because the weather is hot.\nSee you soon!\nBest wishes,\nSalim')


def exam():
    Q = build9('img/g9e-25pm/',
               'You are going to hear five texts about <b>different activities</b>. What were they doing? Listen, and for each item, choose the correct option.',
               ['Cooking dinner', 'Riding a bicycle', 'Writing a story', 'Watching a film', 'Playing football', 'Buying a phone'], [4, 5, 2, 3, 1],
               ['Playing football: «They ran after the <b>ball</b> … kicked it hard into the <b>goal</b>».', 'Buying a phone: «take very clear <b>selfies</b> … supports WhatsApp and Instagram».',
                'Writing a story: «imagined the <b>characters</b> … the beginning, middle and end».', 'Watching a film: «in the <b>cinema</b>, eyes fixed on the screen … eating popcorn».',
                'Riding a bicycle: «pedalling … a <b>helmet</b> … the two big wheels».'],
               'You are going to hear a radio programme talking about <b>The First Trip to the Moon</b>. Listen, and for each item, write a short answer (not more than FOUR WORDS or a NUMBER).',
               [('When was the German V-2 rocket tested in space? (year)', '1944', ['1944']),
                ('What were the first living beings sent to space?', 'Flies / fruit flies', ['flies']),
                ('How many hours did astronauts stay on the Moon?', '11 hours', [['11'], ['eleven']]),
                ('Who did Armstrong want to share his memories with?', 'His father', ['father']),
                ('What did the astronauts bring back with them to Earth?', 'Rocks', ['rock'])],
               ['6. «the German V-2 rocket was tested in space in <b>1944</b>».', '7. «the first living beings sent to space were <b>flies</b>» (fruit flies).',
                '8. «The three astronauts stayed on the Moon for <b>11 hours</b>».', '9. «share his memories and feelings with his <b>father</b>».',
                '10. «The astronauts collected <b>rocks</b> and brought them back to Earth».'],
               GP, GQ, R1T, R1A, R1W, R2T, R2Q, W1, W2, listen)
    return {
        'id': 'g9e-25pm', 'file': 'g9-en-2025-s1-pm', 'lang': 'en', 'mins': 120, 'audio': 'audio/g9e-25pm.mp3',
        'title': 'اختبار اللغة الإنجليزية · التاسع · ٢٠٢٥/٢٠٢٦',
        'desc': 'امتحان اللغة الإنجليزية الرسمي للصف التاسع، الفصل الأول ٢٠٢٥/٢٠٢٦ (الفترة المسائية) تفاعلياً بالاستماع والتصحيح ونموذج الإجابة.',
        'h1': 'امتحان <em>اللغة الإنجليزية</em><br>للصف التاسع',
        'sub': 'الفصل الدراسي الأول · الدور الأول (الفترة المسائية)<br>العام الدراسي ٢٠٢٥ / ٢٠٢٦',
        'note': 'أسئلة الاستماع بالتسجيل الرسمي: اضغط «استمع إلى المقطع» في كل سؤال، ويظهر نص الاستماع بعد التحقّق. وأسئلة الكتابة تقيّمها بنفسك بسلّم التصحيح الرسمي بعد مقارنتها بنموذجٍ إرشادي.',
        'Q': Q}
