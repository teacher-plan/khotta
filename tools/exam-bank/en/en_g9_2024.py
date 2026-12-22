"""اللغة الإنجليزية · الصف التاسع · ٢٠٢٤/٢٠٢٥ · الفصل الأول · الدور الأول · الفترة الصباحية.
المصدر: زاويتي 357/show/595 (الأسئلة ونموذج الإجابة، ص ١–١٤) ونص الاستماع 357/show/596.
لا يوجد تسجيل منشور لهذا العام، فيقرأ المتصفح نص الاستماع الرسمي آلياً (EX.tts)."""
from mk_en import tr_html
from g6common import RUB6_W1
from g9common import build9

L1S = ['I watch it to relax, but too much is not good. My favourite shows are cartoons. Sometimes I feel bored, so I need to go outside more.',
       'I love using it to go online and chat with my friends. Sometimes, we use it for online learning and online shopping.',
       'I like playing these games with my brothers because they are fun. But I need sometimes to stop playing because it affects my eyes.',
       'This habit is bad for your health. It hurts your lungs and can cause cancer. It’s hard to stop once you start.',
       'These exams are difficult, but we need them to improve our learning and check our understanding. Studying hard can help us pass them easily.']
L2S = ['Ali was a 14-year-old boy who loved adventures. On Friday, his family decided to visit the mountains. Ali was very happy. He loved going to the mountains.',
       'Ali, his father, his mother and his two younger brothers all went together. When they arrived, they found a spot near the water. The wadi was clear and flowing smoothly.',
       'The family sat under a big tree, talking and laughing. Ali’s mother started to cook lunch, and Ali helped her. After they finished cooking, they ate their lunch. Ali suggested going for a hike.',
       'Ali led the way on the hike. He was excited and talked about the plants he knew. They saw two foxes running. It was their first time seeing foxes and they were excited to see such beautiful animals so close.',
       'The weather changed, and the sun went behind the clouds. Ali’s father told them to go back. It started raining, and they had to leave. Ali’s father carried the younger brothers. When they reached the car, he told them to get in quickly. They drove away just before the wadi started to flood. It was very dangerous, and they were lucky to be able to leave rapidly. On their way home, they were happy to be safe.']
SPK = ['Teen 1', 'Teen 2', 'Teen 3', 'Teen 4', 'Teen 5']


def listen(q, part, i):
    if part == 1:
        q['say'] = [[SPK[i], L1S[i]]]; q['tr'] = tr_html([f'{i+1}. ' + L1S[i]])
    else:
        q['say'] = [['Narrator', p] for p in L2S]; q['tr'] = tr_html(L2S)


GP = ['Teenagers (1) to do fun things in (2) free time. Many of them (3) playing games on their phones. Also, there are some teens (4) spend much time on social media. However, other teens prefer outdoor (5). For example, some teens (6) with their friends and go to the (7) to watch a film. Also, some of them play football and ride bikes with friends. (8) my opinion, playing sports is better (9) using mobile phones. They should engage (10) in something useful.']
GQ = [
    (['has liked', 'like', 'likes'], 1, 'Teenagers (they) in the present simple → <b>like</b>.'),
    (['their', 'his', 'her'], 0, 'Teenagers → <b>their</b> free time.'),
    (['enjoy', 'read', 'meet'], 0, '<b>enjoy</b> + verb-ing: enjoy playing games.'),
    (['whose', 'which', 'who'], 2, 'Relative pronoun for people (teens) → <b>who</b>.'),
    (['activities', 'dreams', 'medicines'], 0, 'outdoor <b>activities</b>: football, riding bikes.'),
    (['get up', 'hang out', 'look at'], 1, '<b>hang out</b> with friends = spend time with them.'),
    (['shop', 'restaurant', 'cinema'], 2, 'You go to the <b>cinema</b> to watch a film.'),
    (['On', 'In', 'Off'], 1, 'The fixed phrase is <b>In</b> my opinion.'),
    (['than', 'then', 'that'], 0, 'Comparative: better <b>than</b>.'),
    (['yourselves', 'ourselves', 'themselves'], 2, 'They → <b>themselves</b>.'),
]
R1T = ['Planets are big and round objects that go around a star. There are some planets in our solar system like Jupiter, Earth and Mercury.',
       'Around 700 BC, people created the first precious metal coins from a mixture of silver and gold which made trade easier in that time.',
       'Playing sports like football with friends is very beneficial for teenagers’ health. It makes their body strong and active.',
       'Muna has read ten books since the beginning of the reading competition. She prepares well to get the first place.']
R1A = ['C', 'A', 'D', 'F']
R1W = ['1 → C (the planets)', '2 → A (a bag of coins)', '3 → D (two boys playing football)', '4 → F (a girl reading in a library)',
       'The extra pictures are B (a telescope) and E (a happy woman).']
R2T = ['Satellites have become important in our modern world, offering many benefits, but we must also consider the problems they bring. One key argument in favour of satellites is their role in communication. With over five thousand active satellites, they allow global communication, even in remote areas without phones or internet.',
       'Another strong argument is how satellites help with weather forecasting. Around 90% of weather data comes from satellites, helping predict storms and natural disasters. Without this data, millions of lives would be at risk. For example, accurate satellite data can give early warnings about cyclones, saving both lives and property.',
       'Oman has recognized the importance of space technology and, in 2018, signed an agreement to launch its first satellite, "OmanSat-1." This satellite aims to improve communication services in Oman, showing the country’s investment in modern technology. Oman is also building a center in Muscat to process and interpret satellite images. This center is part of the Vision 2040 plan.',
       'However, opponents argue that satellites create space rubbish, which is a growing problem. More than 36,000 pieces of rubbish larger than 10 cm orbit the Earth. If we don’t manage this issue, space missions and active satellites could be at risk.',
       'In conclusion, while there are challenges, the benefits of satellites in communication, weather forecasting, and scientific research far outweigh the negatives.']
R2Q = [
    ('There are over ______ thousand active satellites currently orbiting the Earth.', ['3', '5', '10'], 1, '«With over <b>five thousand</b> active satellites».'),
    ('Satellites help with ______ prediction.', ['weather', 'traffic', 'fashion'], 0, '«satellites help with <b>weather</b> forecasting».'),
    ('Satellite data can give ______ about natural disasters.', ['colours', 'warnings', 'flavours'], 1, '«can give early <b>warnings</b> about cyclones».'),
    ('Oman’s first planned satellite is called ______.', ['OmanTech', 'GulfSat', 'OmanSat-1'], 2, '«its first satellite, “<b>OmanSat-1</b>”».'),
    ('The center being built in Muscat is for ______ and interpreting satellite images.', ['launching', 'processing', 'manufacturing'], 1, '«a center in Muscat to <b>process</b> and interpret satellite images».'),
    ('Satellites can create a problem which is the increase in space ______.', ['rubbish', 'noise', 'electricity use'], 0, '«satellites create space <b>rubbish</b>, which is a growing problem».'),
]
W1 = ('a female writer called <b>Ann Quin</b>',
      ['<b>Ann Quin</b>', 'born / March 17, 1936 / England', 'known for / psychological fiction', 'famous novels / Berg, Passages',
       'lived / the USA / 1960s', 'worked / a secretary', 'had / depression', 'died / 1973'],
      ['All the information in the box (birth, what she is known for, novels, the USA, her job, depression, death).',
       'Past simple: was born, was known, wrote, lived, worked, had, died.', 'Linking words: In …, Later, However, Sadly …',
       'Full sentences with capital letters and full stops.'],
      'Ann Quin was a female writer from England. She was born on March 17, 1936, in England. She was known for her psychological fiction. Her most famous novels are Berg and Passages. In the 1960s, she lived in the USA for some time. Before she became famous, she worked as a secretary. Sadly, she had depression for many years. Ann Quin died in 1973, but people still read her novels today.',
      RUB6_W1, [])
W2 = ('<p><b>Situation:</b> Imagine that your friend Ali / Alia decided to break his / her money jar.</p><p><b>Task:</b> Write a letter / an email giving him / her some advice on how to spend his / her money in the right way.</p><p><i>Your writing should be clear and interesting.</i></p>',
      80,
      ['A greeting at the start (Dear Ali, / Hi Alia,) and a closing at the end (Your friend, …).',
       'Advice with should / shouldn’t / I suggest / it’s a good idea to …', 'Reasons for each piece of advice.', 'At least 80 words.'],
      'Dear Ali,\nI heard that you decided to break your money jar. Well done for saving for so long! I want to give you some advice. First, you should not spend all the money at once. Make a list of the things you really need, like books or a new school bag. Then, I suggest keeping some money in a bank account for the future. It is also a good idea to give a little money to charity, because helping others makes us happy. Finally, you can buy one small gift for yourself, but don’t buy expensive things you don’t need.\nYour friend,\nSaif')


def exam():
    Q = build9('img/g9e-24am/',
               'You are going to hear five teens speaking. <b>What are they talking about?</b> Listen, and for each item, choose the correct option.',
               ['Video gaming', 'Medicine', 'Exams', 'Using internet', 'Watching TV', 'Smoking'], [4, 3, 0, 5, 2],
               ['Watching TV: «My favourite <b>shows</b> are cartoons».', 'Using internet: «go <b>online</b> … online learning and online shopping».',
                'Video gaming: «playing these <b>games</b> … it affects my eyes».', 'Smoking: «It hurts your <b>lungs</b> and can cause cancer».',
                'Exams: «These <b>exams</b> are difficult …».'],
               'You are going to hear a story about <b>Ali’s trip with his family</b>. Listen, and for each item, write a short answer (not more than FOUR WORDS or a NUMBER).',
               [('When did Ali and his family go on the trip?', 'On Friday', ['friday']),
                ('Where did they go?', '(To) the mountains', ['mountain']),
                ('How many brothers does Ali have?', '2 / two', [['2'], ['two']]),
                ('Who helped the mother cook the lunch?', 'Ali', ['ali']),
                ('Why did they have to leave?', '(It started to) rain / the weather', [['rain'], ['weather'], ['wadi'], ['flood']])],
               ['6. «On <b>Friday</b>, his family decided to visit the mountains».', '7. «visit the <b>mountains</b>».', '8. «his <b>two</b> younger brothers».',
                '9. «Ali’s mother started to cook lunch, and <b>Ali</b> helped her».', '10. «It started <b>raining</b>, and they had to leave» (also accepted: the weather / the wadi).'],
               GP, GQ, R1T, R1A, R1W, R2T, R2Q, W1, W2, listen)
    return {
        'id': 'g9e-24am', 'file': 'g9-en-2024-s1-am', 'lang': 'en', 'mins': 120, 'tts': True,
        'title': 'اختبار اللغة الإنجليزية · التاسع · ٢٠٢٤/٢٠٢٥',
        'desc': 'امتحان اللغة الإنجليزية الرسمي للصف التاسع، الفصل الأول ٢٠٢٤/٢٠٢٥ (الفترة الصباحية) تفاعلياً بالاستماع والتصحيح ونموذج الإجابة.',
        'h1': 'امتحان <em>اللغة الإنجليزية</em><br>للصف التاسع',
        'sub': 'الفصل الدراسي الأول · الدور الأول (الفترة الصباحية)<br>العام الدراسي ٢٠٢٤ / ٢٠٢٥',
        'note': 'لا يوجد تسجيل منشور لهذا الامتحان، فيقرأ المتصفح نص الاستماع الرسمي بصوتٍ آلي عند الضغط على «استمع إلى المقطع»، ويظهر النص بعد التحقّق. وأسئلة الكتابة تقيّمها بنفسك بسلّم التصحيح الرسمي بعد مقارنتها بنموذجٍ إرشادي.',
        'foot': 'الأسئلة والصور ونص الاستماع من امتحان وزارة التربية والتعليم، والإجابات وسلّم التصحيح من دليل التصحيح الرسمي، والاستماع بصوت المتصفح الآلي. في أسئلة الكتابة تقيّم كتابتك بنفسك بسلّم التصحيح.',
        'Q': Q}
