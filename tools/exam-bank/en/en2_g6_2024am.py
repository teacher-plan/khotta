"""اللغة الإنجليزية · السادس · ٢٠٢٤/٢٠٢٥ · الفصل الثاني · الدور الأول · الفترة الصباحية.
المصدر: زاويتي (ملف امتحانات السادس ف٢ ٢٠٢٤/٢٠٢٥، ص ١–١٥: الامتحان ودليل التصحيح ونص الاستماع)."""
from s2en import meta
from g6s2common import build6s2

L1T = [('Bader', 'Hi Nasser! Do you often tidy your room?'), ('Nasser', 'Hi Bader. No, I don’t. My room is usually too messy. What about you Bader? Have you done any housework today?'),
       ('Bader', 'No, I haven\'t. I was busy with my exams. I should work hard because I have final exams in two weeks’ time. Do you like watering the plants, Nasser?'),
       ('Nasser', 'Yes, I do! I enjoy taking care of plants. I like the colourful flowers that I have in my garden.'), ('Bader', 'How often do you water the plants, Nasser?'),
       ('Nasser', 'About three times a week. Do you like working in the garden, Bader?'), ('Bader', 'No, I don’t. I like staying home.')]
L1S = ['Nasser often tidies his room.', 'Bader hasn’t done any housework today.', 'Nasser likes watering the plants.', 'Nasser waters the plants two times a week.', 'Bader likes working in the garden.']
L1A = [0, 1, 1, 0, 0]
L1W = ['1. False: «No, I don’t. My room is usually too messy».', '2. True: «No, I haven\'t. I was busy with my exams».', '3. True: «Yes, I do! I enjoy taking care of plants».',
       '4. False: about <b>three</b> times a week.', '5. False: «No, I don’t. I like staying home».']
L2T = ['Camping is a fun outdoor activity, but you need to prepare for that. First, bring a tent to sleep in, so you can stay safe and comfortable at night. To find your way, always take a map and a compass with you. These equipment will help you not to get lost. When it gets dark at night, sometimes it is difficult to find your way, so you need to make a fire. You will also need matches to start a campfire to cook or to keep you warm. Finally, wearing shoes is important for hiking. The right shoes will protect your feet and make walking easier. With these items, you’ll have a great camping trip!']
L2Q = [('Camping is a ______ activity.', ['fun', 'boring', 'sad'], 0, '«Camping is a <b>fun</b> outdoor activity».'),
       ('A map and a ______ help you find your way.', ['book', 'compass', 'bag'], 1, '«always take a map and a <b>compass</b> with you».'),
       ('When it gets ______, sometimes it is difficult to find your way.', ['light', 'water', 'dark'], 2, '«When it gets <b>dark</b> at night …».'),
       ('______ are used to start a campfire.', ['gloves', 'blankets', 'matches'], 2, '«You will also need <b>matches</b> to start a campfire».'),
       ('Shoes can protect your feet when you go ______.', ['fishing', 'hiking', 'swimming'], 1, '«wearing shoes is important for <b>hiking</b>».')]
GP = ['Noor wants to make a cake for her family. She wears her kitchen (1) in her hands. The ingredients (2) kept on the table. “I (3) follow the recipe instructions,” she says. She has already (4) water. She has (5) added the flour. She takes a spoon and a (6). She (7) the flour with water. She (8) the cake for 10 minutes in an oven. She hasn’t eaten it (9). She waits for (10) to eat with her.']
GQ = [(['gloves', 'blanket', 'bracelet'], 0, 'Kitchen <b>gloves</b> in her hands.'),
      (['is', 'are', 'was'], 1, 'The ingredients (plural) <b>are</b> kept.'),
      (['have', 'need', 'should'], 2, 'Modal + base verb: I <b>should</b> follow.'),
      (['eaten', 'cut', 'boiled'], 2, 'She has already <b>boiled</b> water.'),
      (['must', 'yet', 'just'], 2, 'She has <b>just</b> added the flour.'),
      (['fork', 'tomato', 'bread'], 0, 'A spoon and a <b>fork</b>.'),
      (['mixes', 'chops', 'drinks'], 0, 'She <b>mixes</b> the flour with water.'),
      (['cuts', 'bakes', 'smells'], 1, 'She <b>bakes</b> the cake in an oven.'),
      (['yet', 'already', 'never'], 0, 'Negative present perfect: hasn’t eaten it <b>yet</b>.'),
      (['everything', 'everywhere', 'everyone'], 2, 'She waits for <b>everyone</b> (people) to eat with her.')]
R1 = [('Buy your favourite jeans today! We have blue, black and gray jeans of all sizes. They are soft and comfortable. Visit our shop for a special offer!',
       ['The shop only sells blue jeans.', 'The shop sells different colours of jeans.', 'The jeans are very hard and uncomfortable.'], 1, 'B: «blue, black and gray jeans».'),
      ('A lost jacket! I lost my red and spotted jacket in the park. It is still a new one. If anyone finds it, please call 555-6789. Thank you!',
       ['The jacket is new.', 'A blue jacket was found.', 'A yellow jacket was lost.'], 0, 'A: «It is still a <b>new</b> one».'),
      ('Hello! I bought a new T-shirt from the clothes shop. It has a lot of colours. It was my favourite one! I will wear it tomorrow.',
       ['The T-shirt was only black.', 'The T-shirt was colourful.', 'I did not like the T-shirt.'], 1, 'B: «It has a lot of colours».'),
      ('Wear your favourite clothes next Friday! You can wear jeans, skirts, shirts or dishdashas. No formal school uniforms on this day! Have fun and be comfortable!',
       ['Students can not wear colourful clothes.', 'Students must wear their formal uniforms on Friday.', 'Students can wear their favourite clothes on Friday.'], 2, 'C: «Wear your favourite clothes next Friday».'),
      ('In winter, men wear warm clothes like jackets, sweaters and boots. Women wear some accessories like bracelets, earrings and belts. They also wear scarves and gloves.',
       ['Jackets and sweaters are worn by men.', 'Men wear bracelets, earrings and belts.', 'Women do not wear scarves and gloves.'], 0, 'A: «men wear warm clothes like jackets, sweaters and boots».')]
R2T = ['Last weekend, Salim and his friend Ahmed went on an adventure to Bedya Sands in the North of Sharqiyah. They took water, dates and a map. They also took some medicine with them. The sun was hot and the sand got everywhere. They rode their camels and started their adventure. The sand started to move and the camels stopped because of the wind. They could not see the way.',
       'Ahmed took out the map, but the wind took the map away! Ahmed and Salim walked for two hours. Then, they started shouting. They were tired. An old man heard them and took them to his village. He gave them some food and water and helped them to the way back. They thanked him for his help. Salim and Ahmed learned that they had to be careful.']
_two = [[a, b] for i, a in enumerate(['water', 'date', 'map', 'medicine']) for b in ['water', 'date', 'map', 'medicine'][i+1:]]
R2Q = [('When did Salim and Ahmed start the adventure?', 'Last weekend', ['weekend']),
       ('Where did Salim and Ahmed go?', 'Bedya Sands / North of Sharqiyah', ['bedya', 'bidiya', 'bidiyah', 'sharqiyah', 'sands']),
       ('What did they take with them?', 'water, dates, map, medicine (any two)', _two),
       ('Why did the camels stop?', 'because of the wind', ['wind']),
       ('Who helped Salim and Ahmed to the way back?', 'An old man', ['old man'])]
W1 = ('<p><b>Situation:</b> Imagine that you are Ali/Alia. You and your family went on a camping trip last weekend. Your friend wants to know about this adventure trip.</p><p><b>Task:</b> Write an email to your friend Ahmed/Sara telling him/her about the amazing time you had.</p>',
      ['A greeting at the start (Dear Ahmed, / Hi Sara,) and a closing at the end (Best wishes, …).', 'Where and when you went, what you took, what you did and how you felt.',
       'Past simple: we went, we took, we cooked …', 'At least 50 words.'],
      'Dear Ahmed,\nHow are you? Last weekend, my family and I went on a camping trip to Wadi Bani Khalid. We took a tent, a map, some food and lots of water. In the afternoon, we swam in the wadi and walked between the mountains. At night, my father made a campfire and we cooked fish. We looked at the stars and told stories. It was an amazing trip and I felt very happy.\nBest wishes,\nAli')
W2 = ('Jobs to make your homes happy places.',
      ['Name some housework jobs: tidy my room, wash the dishes, water the plants, set the table …', 'Say who does them and how often (every day, twice a week …).',
       'Say why these jobs make the home a happy place.', 'At least 50 words.'],
      'There are many jobs that make our home a happy place. Every morning, I tidy my room and make my bed. My sister washes the dishes after lunch and my brother waters the plants twice a week. My mother cooks delicious food and my father helps us clean the car. When everyone helps, the house is clean and tidy, and nobody is tired. Helping each other makes our home a happy place.')


def exam():
    Q = build6s2('You’re going to hear an interview between <b>Bader</b> and <b>Nasser</b>. There are five statements. Is each statement True or False?',
                 L1S, L1A, L1W, L1T, 'You are going to hear a text about <b>preparing for camping</b>. Listen, and choose the correct option.', L2Q, L2T,
                 GP, GQ, R1, R2T, R2Q, W1, W2)
    return meta(6, 2024, 'am', Q)
