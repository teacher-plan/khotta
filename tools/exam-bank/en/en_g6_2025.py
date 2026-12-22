"""اللغة الإنجليزية · الصف السادس · ٢٠٢٥/٢٠٢٦ · الفصل الأول · الدور الأول · الفترة الصباحية.
المصدر: زاويتي 275/show/147 (الامتحان ص ١–١٠ ودليل التصحيح ص ١١–١٤) والتسجيل 275/show/148."""
from mk_en import tr_html
from g6common import build6

L1TR = [
    ['1. A: Where are you going tomorrow, Salim?', 'B: I’m planning to go skiing with my dad.', 'A: Really? That’s great. Can I come with you?', 'B: Sure. You need only to bring a helmet, long sticks and gloves.'],
    ['2. A: I write a diary every day before I sleep.', 'B: Wow! That sounds nice. But why do you do this?', 'A: Because one day I want to write a book about my life.'],
    ['3. A: I don’t really like sports.', 'B: Why don’t you come with me to the cinema?', 'A: That’s a good idea. I love watching films. Let’s go.'],
    ['4. A: I enjoy gardening. It’s my favourite hobby.', 'B: Really? Why do you like it?', 'A: Because I like planting trees and flowers.', 'B: Do you have a garden?', 'A: No, but I help my granddad planting in his garden.'],
    ['5. Teacher: Mira, do you come to school by bus?', 'Mira: No, teacher. My house is near the school. My dad bought me a scooter.', 'Teacher: Great! So you enjoy scooting while coming to the school.', 'Mira: Of course, it’s interesting.'],
]
L1AU = [[56, 76], [76, 92], [92, 106], [106, 127], [127, 147]]
ALTS = ['watching a film at the cinema', 'taking photos with a camera', 'riding a scooter', 'writing a diary', 'skiing', 'planting a tree']
L1Q = [(ALTS, 4, 'Skiing with a helmet, long sticks and gloves → the picture of skiing.'),
       (ALTS, 3, 'I write a <b>diary</b> every day → the picture of writing a diary.'),
       (ALTS, 0, 'Come with me to the <b>cinema</b> … I love watching films → the picture of watching a film at the cinema.'),
       (ALTS, 5, 'Gardening: planting trees and flowers → the picture of planting a tree.'),
       (ALTS, 2, 'My dad bought me a <b>scooter</b> → the picture of riding a scooter.')]
L2TR = ['Reem: Hi Nada. Did you enjoy our visit to the Sky Tower last week?',
        'Nada: Yes, it was amazing. I’ve never been in such a tall building before.',
        'Reem: I know. The Sky Tower is the tallest building in our city. Do you remember how many floors it has?',
        'Nada: Of course. It has 80 floors. We went all the way up to the observation deck on the 75th floor. The view from up there was incredible. I could see the whole city.',
        'Reem: Me too. And I loved the glass lift. It was so fast.',
        'Nada: Right. It took us only 30 seconds to reach the top. I also liked the café on the 17th floor. The hot chocolate was delicious.',
        'Reem: Yes. And the gift shop had some nice souvenirs. I bought a keychain.',
        'Nada: I got a postcard and I’ll send it to my cousin in Dubai.',
        'Reem: That’s a great idea.']
L2Q = [('Reem and Nada visited the Sky Tower ________.', ['yesterday', 'last week', 'last month'], 1, '«Did you enjoy our visit to the Sky Tower <b>last week</b>?»'),
       ('The Sky Tower is the ________ building in their city.', ['tallest', 'oldest', 'newest'], 0, '«The Sky Tower is the <b>tallest</b> building in our city.»'),
       ('The Sky Tower has ________ floors.', ['80', '75', '30'], 0, '«It has <b>80</b> floors.» (75 is the observation deck; 30 is the seconds in the lift.)'),
       ('The Sky Tower has a glass ________.', ['ceiling', 'lift', 'corridor'], 1, '«I loved the glass <b>lift</b>.»'),
       ('Nada enjoyed drinking ________ at the café.', ['tea', 'juice', 'hot chocolate'], 2, '«The <b>hot chocolate</b> was delicious.»')]
VOC = [('camera', 'a camera'), ('roof', 'a house roof'), ('factory', 'a factory'), ('laptop', 'a laptop'), ('tennis', 'a girl playing tennis')]
GRM = [('In my free time I enjoy ________ volleyball.', ['play', 'playing'], 1, 'enjoy + verb-ing → enjoy <b>playing</b>.'),
       ('My sister was sick. She ________ go to the hospital.', ['have to', 'had to'], 1, 'The past (was sick) → <b>had to</b>.'),
       ('I ________ cycling every Monday.', ['go', 'goes'], 0, 'I + present simple (no s) → I <b>go</b>.'),
       ('Sami can finish his homework more ________ than Ahmed.', ['quick', 'quickly'], 1, 'It describes how he finishes (a verb) → adverb <b>quickly</b>.'),
       ('This is my teacher ________ teaches me Arabic.', ['who', 'where'], 0, 'For a person we use <b>who</b>; where is for places.')]
R1T = ['A website is a group of pages on the internet that share information, pictures, or videos. People use websites to learn, shop and play games. Some websites are for schools and others are for fun and news. Websites help us find information quickly and easily, but it’s important to visit safe ones.',
       'A speaker is a device that plays sound. It can be connected to a phone, computer, or music player. Some speakers are small and portable, while others are big and powerful. People use speakers to listen to music, watch movies, or enjoy parties.',
       'A printer is a machine that makes copies of digital files on paper. It can print homework, pictures, or important documents. Some printers work with wires, while others use Wi-Fi. Many printers can also scan and copy, making them useful at school or at home.']
R1S = ['My teacher uses this device in the listening tasks to make the sound clear.', 'It helps us to buy things without leaving our houses.',
       'People use it to learn and find information online.', 'Today we have a party. We need to make the music sound loud.', 'You need to buy ink and paper to use it.']
R1A = ['B', 'A', 'A', 'B', 'C']
R1W = ['1 → B (a speaker plays sound)', '2 → A (people use websites to shop)', '3 → A (websites help us find information)',
       '4 → B (people use speakers to enjoy parties)', '5 → C (a printer makes copies on paper)']
R2T = ['Dear Osama,', 'How are you doing? I hope everything is good. I am writing to tell you about the sports center in my town.',
       'It is a big building where people can play sports and have fun. The sports center is located next to the park. It has many rooms. There is a swimming pool where I go swimming every Thursday. Also, there are different outdoor fields for playing football, basketball and badminton. On the second floor there are two rooms for karate.',
       'Also, the sports centre has a skating area where you can skate and enjoy. After doing sport you can drink a cup of coffee at the café near the skating area. Many children and families visit this place at the weekends. It is a good place to stay healthy and have fun.',
       'What about you? Tell me about a building in your town.', 'See you soon,<br>Saleh']
R2S = ['The sports center is a small building.', 'Saleh goes swimming every Thursday.', 'The sports center has one room for karate.',
       'The café is next to the skating area.', 'Sports center helps people stay healthy.']
R2A = [0, 1, 0, 1, 1]
R2W = ['6. False: «It is a <b>big</b> building».', '7. True: «I go swimming every Thursday».', '8. False: there are <b>two</b> rooms for karate.',
       '9. True: «the café near the skating area».', '10. True: «It is a good place to stay healthy».']
W1 = (['visited', 'Paris', 'train', 'Eiffel Tower', 'pizza'],
      'Last summer, my father and I visited Paris. We travelled there by train. I sat next to the window and looked at the green fields. When we arrived, it was raining, so my father opened a big umbrella. We walked to the Eiffel Tower. It was very tall and beautiful! In the evening, we went to a small restaurant and ate pizza. It was delicious. I was very happy, and I will never forget that trip.')
W2 = ('Write a review about a game you like.',
      'My favourite game is chess. It is a board game for two players. Each player has sixteen pieces, and you must catch the other player’s king to win. I play it with my brother every Friday evening. I like chess because it makes me think carefully and it is never boring. The only problem is that one game can be very long. I think everyone should try it, especially students. I give it five stars out of five!')


def listen(q, i, part):
    if part == 1:
        q['au'] = L1AU[i]; q['tr'] = tr_html(L1TR[i])
    else:
        q['au'] = [278, 347]; q['tr'] = tr_html(L2TR)


def exam():
    Q = build6('img/g6e-25am/', 'You are going to hear five short dialogues about <b>hobbies</b>. Match the pictures with the dialogues. (There is one extra picture.)',
               L1Q, 'You are going to hear an interview between <b>Reem</b> and <b>Nada</b>. Listen, and choose the correct option.', L2Q,
               VOC, GRM, R1T, R1S, R1A, R1W, R2T, R2S, R2A, R2W, W1, W2, listen)
    return {
        'id': 'g6e-25am', 'file': 'g6-en-2025-s1-am', 'lang': 'en', 'mins': 120, 'audio': 'audio/g6e-25am.mp3',
        'title': 'اختبار اللغة الإنجليزية · السادس · ٢٠٢٥/٢٠٢٦',
        'desc': 'امتحان اللغة الإنجليزية الرسمي للصف السادس، الفصل الأول ٢٠٢٥/٢٠٢٦ (الفترة الصباحية) تفاعلياً بالاستماع والتصحيح ونموذج الإجابة.',
        'h1': 'امتحان <em>اللغة الإنجليزية</em><br>للصف السادس',
        'sub': 'الفصل الدراسي الأول · الدور الأول (الفترة الصباحية)<br>العام الدراسي ٢٠٢٥ / ٢٠٢٦',
        'note': 'أسئلة الاستماع بالتسجيل الرسمي: اضغط «استمع إلى المقطع» في كل سؤال، ويظهر نص الاستماع بعد التحقّق. وأسئلة الكتابة تقيّمها بنفسك بسلّم التصحيح الرسمي بعد مقارنتها بنموذجٍ إرشادي.',
        'Q': Q}
