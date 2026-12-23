"""اللغة الإنجليزية · الحادي عشر (Core) · ٢٠٢٤/٢٠٢٥ · الفصل الثاني · الدور الأول (First Session).
المصدر: ملف امتحانات الحادي عشر ف٢ ٢٠٢٤/٢٠٢٥، ص ١–٢٣: الامتحان (١–١٥) ونص الاستماع (١٦–١٧) ودليل التصحيح (١٨–٢٣)."""
from s2en1012 import meta, mcs, yn, short, wr, say, sec, RUB_OP
from mk_en import passage

RUB_NAR10 = [
    (10, 'Produces narratives which are fully successful in engaging the reader. Lively, effective use of appropriate detail. Very well-structured, clear and coherent. A varied range of grammar and vocabulary with a very good level of accuracy.'),
    (8, 'Produces narratives which are reasonably successful in engaging the reader. Generally good use of appropriate detail. Generally well-structured, and mostly clear and coherent. A fair range of grammar and vocabulary with a good level of accuracy.'),
    (6, 'Produces narratives which are only partially successful in engaging the reader. Somewhat limited use of appropriate detail. Still reasonably clear and coherent. A limited range of grammar and vocabulary with a reasonable level of accuracy.'),
    (4, 'Produces narratives which have very limited success in engaging the reader. Inadequate use of appropriate detail. Poorly-structured, and often unclear. A very limited range of grammar and vocabulary with frequent errors.'),
    (2, 'Produces narratives which fail entirely to engage the reader. Little or no use of appropriate detail. Incoherent and confusing. Extremely limited range of grammar and vocabulary with frequent serious errors.'),
    (0, 'No attempt at the task: irrelevant, hardly any writing at all, not written in English, or complete nonsense.'),
]

L1S = say([('Ahmed', 'Hi Sara! I saw your name on the list for the concert. Congratulations!'),
           ('Sara', 'Thanks, Ahmed! Yeah, I still can’t believe it. There were 200 talented participants and 58 passed the final round. However, they only chose 33 students for the concert. It’s such an honor to be one of them!'),
           ('Ahmed', 'That sounds like a really tough competition. Wasn’t it?'),
           ('Sara', 'Yes, it was! And believe it or not, I actually missed the first round.'),
           ('Ahmed', 'Seriously? Why? Don’t tell me you overslept that day!'),
           ('Sara', 'Haha, no, not at all! There was a mistake in the spelling of my name.'),
           ('Ahmed', 'Oh, that must have been so stressful!'),
           ('Sara', 'It really was. But honestly, even if I had made it to the first round, I’m not sure how well I would have done. I had surgery on my hand just two days before the competition.'),
           ('Ahmed', 'Oh. What a day. So, when is the concert?'),
           ('Sara', 'The stage has been fully booked for other performances throughout March and April, so the only confirmed date for our concert is May 20.'),
           ('Ahmed', 'You must be very excited. What is your role in the concert?'),
           ('Sara', 'I’ll be playing the guitar.'),
           ('Ahmed', 'Oh, nice! You know, I always mix up the guitar and the violin. They look kind of similar to me. I’m not good at music, but I can play piano.'),
           ('Sara', 'Really! Where did you play piano?'),
           ('Ahmed', 'I took some lessons two months ago and I play piano with my friends in a mall every month. So tell me, how did you end up playing the guitar?'),
           ('Sara', 'The first time I was amazed by the guitar when I heard it at a show in a zoo. After that, I started recognizing it everywhere, in parks, and parties, and my love for it just kept growing.'),
           ('Ahmed', 'Interesting. Have you told your family about the concert?'),
           ('Sara', 'Not yet. There’s just so much happening all at once. My sister is at the hospital, my brother is in the middle of his final exams, and most of all, my dad isn’t home. I’m waiting for him to come back so I can tell him in person.'),
           ('Ahmed', 'I am sure he will be very proud of you. By the way, do you have free tickets?'),
           ('Sara', 'Unfortunately, there aren’t any free tickets, but I do have some with special discounts. Parents get a 40% discount, friends get 20%, and there’s a 30% discount for children.'),
           ('Ahmed', 'I see. All the best Sara. You totally deserve it.'),
           ('Sara', 'Thanks Ahmed.')])
L1Q = [('1. There were only ______ students selected for the concert.', ['33', '58', '200'], 0, '«they only chose <b>33</b> students for the concert» (200 participants, 58 passed the final round).'),
       ('2. Sara missed the first round of the competition because of ______.', ['oversleeping', 'name misspelling', 'hand surgery'], 1, '«There was a mistake in the <b>spelling of my name</b>».'),
       ('3. The concert will be in ______.', ['March', 'April', 'May'], 2, '«the only confirmed date for our concert is <b>May</b> 20».'),
       ('4. Sara will be playing a ______ at the concert.', ['violin', 'guitar', 'piano'], 1, '«I’ll be playing the <b>guitar</b>».'),
       ('5. Ahmed plays piano in a ______ every month.', ['mall', 'zoo', 'party'], 0, '«I play piano with my friends in a <b>mall</b> every month».'),
       ('6. Sara is waiting for her ______ to tell the family about the concert.', ['sister', 'brother', 'father'], 2, '«I’m waiting for <b>him</b> (my dad) to come back».'),
       ('7. Children can get a ______ discount on tickets.', ['20%', '30%', '40%'], 1, '«there’s a <b>30%</b> discount for children».')]
L2S = say(['Australia has many different landscapes where people sometimes get lost. One famous example is the story of Nazar Hadi which happened on December 2024. Nazar was 25 years old living in Victoria. He was in his last year in Medicine college. He decided with his three friends to make unforgettable trip to hike the highest mountain in his country. Their goal was to climb Mount Kosciuszko, in a record time; reaching the top in just four days. All four friends were experienced hikers and decided to go during the Christmas break.',
           'On the day of hiking, they met at the National Park. Before they left, Nazar made a phone call and talked to his brother to tell him about their plan and assure him everything was set for a safe trip.',
           'Nazar and his friends packed a variety of important items in their backpacks. They shared the items among themselves to reduce the weight of their backpacks. Nazar packed food, flashlights, and a camera. His friends brought navigation tools, GPS devices, a first aid kit, and a tent.',
           'The walk to the mountain was hard, but they enjoyed the beauty of nature. Before sunset, Nazar and his friends found a safe place near the rocks to camp, away from animals like foxes and tigers. Nazar couldn\'t sleep, so he decided to walk nearby. Suddenly, He saw a group of baby kangaroos and followed them to take photos. Unfortunately, he didn\'t realize how far he had gone. It became dark, and he couldn\'t find his way back to the camp.',
           'Nazar realized he was lost and knew it was unsafe to move in the dark. He searched for an open place and decided to rest next to one of the tall trees until someone could found him. Meanwhile, his friends searched the area and the nearby caves for two days but couldn’t find him. They went back and reported him missing.',
           'The police and rescue teams began searching for him on day four. Luckily, he was found on day 13 by a group of hikers and was immediately moved to the nearest hospital.'])
L2A = [('When did the story of Nazar happen? (year)', '2024', ['2024']),
       ('What was their record time to reach Mount Kosciuszko?', 'four days / 4', ['four', '4']),
       ('Where did Nazar and his friends meet before they go hiking?', 'The National Park / park', ['park']),
       ('Who did Nazar call before starting the hike?', '(his) brother', ['brother'])]
L2Q = [('12. Nazar brought a ______ in his backpack.', ['tent', 'camera', 'GPS'], 1, '«Nazar packed food, flashlights, and a <b>camera</b>» (his friends brought the GPS and the tent).'),
       ('13. Nazar followed ______ to take photos of them.', ['foxes', 'tigers', 'kangaroos'], 2, '«He saw a group of baby <b>kangaroos</b> and followed them to take photos».'),
       ('14. To stay safe, Nazar rested beside a ______.', ['tree', 'cave', 'rock'], 0, '«decided to rest next to one of the tall <b>trees</b>».'),
       ('15. The rescue team found Nazar on day ______.', ['2', '4', '13'], 2, '«he was found on day <b>13</b>» (the search began on day four).')]

VP = ['In Turkey, the wedding reception is often a (1) event, with many unique traditions and celebrations. The (2) typically wears a beautiful white dress. In small towns, the whole community would be involved in the celebration. It is very important to (3) all family members and friends. Many couples choose (4) fruit designs with its beautiful orange colour for the decor as a symbol of happiness. As part of the celebration, the family of the groom releases a flock of white birds into the air and spreads (5) like rosemary and mint on the tables.']
VB = ['pumpkin', 'herbs', 'participant', 'spectacular', 'invite', 'boring', 'navigate', 'bride']
VQ = [('Blank (1):', VB, 3, 'a <b>spectacular</b> event.'),
      ('Blank (2):', VB, 7, 'The <b>bride</b> typically wears a beautiful white dress.'),
      ('Blank (3):', VB, 4, 'to <b>invite</b> all family members and friends.'),
      ('Blank (4):', VB, 0, '<b>pumpkin</b> fruit designs with its beautiful orange colour.'),
      ('Blank (5):', VB, 1, 'spreads <b>herbs</b> like rosemary and mint.')]
GA = [('The Netherlands has ______ tallest people in the world.', 'the', ['the']),
      ('I ______ worked at this company for five years.', 'have', ['have', 've']),
      ('I feel tired, I have ______ arrived from work.', 'just', ['just']),
      ('He has not finished his school project ______.', 'yet', ['yet']),
      ('The Amazon rainforest is larger ______ other rainforests in the world.', 'than', ['than'])]
GVP = ['Fadwa is a Bahraini Student (11) has got a scholarship to study in Sweden. She is a (12) student, and successfully manages her time by herself. (13) she was in grade eleven, she has loved helping others and doing (14) work for free. Recently, she has (15) the Central Police Academy. She helps in female prisoner assistance (16) every week. Some women there (17) read or write well and suffer from learning (18). The prison environment was aggressive and uncomfortable. (19), Fadwa stayed calm and focused. She believes that education has (20) saved many lives before.']
GVQ = [('Blank (11):', ['why', 'who', 'which', 'where'], 1, 'Relative pronoun for a person: a student <b>who</b> has got …'),
       ('Blank (12):', ['hardworking', 'demanding', 'annoying', 'frustrating'], 0, 'a <b>hardworking</b> student who manages her time.'),
       ('Blank (13):', ['Since', 'For', 'Still', 'Ever'], 0, 'Present perfect + point in time: <b>Since</b> she was in grade eleven, she has loved …'),
       ('Blank (14):', ['ordinary', 'messy', 'voluntary', 'unnecessary'], 2, '<b>voluntary</b> work for free.'),
       ('Blank (15):', ['join', 'joins', 'joining', 'joined'], 3, 'Present perfect: she has <b>joined</b>.'),
       ('Blank (16):', ['list', 'house', 'program', 'book'], 2, 'female prisoner assistance <b>program</b>.'),
       ('Blank (17):', ['won’t', 'weren’t', 'aren’t', 'can\'t'], 3, 'Some women <b>can’t</b> read or write well.'),
       ('Blank (18):', ['discussions', 'disorders', 'disadvantages', 'disasters'], 1, 'learning <b>disorders</b>.'),
       ('Blank (19):', ['However', 'Moreover', 'Furthermore', 'Likewise'], 0, 'Contrast: the environment was aggressive; <b>However</b>, she stayed calm.'),
       ('Blank (20):', ['during', 'from', 'already', 'because'], 2, 'Present perfect: has <b>already</b> saved.')]

R1 = [('The 2026 Winter Olympics will be in Italy from February 6 to 22. Milan and Cortina are the main host cities. This is Italy\'s fourth time hosting the Olympics. Around 2,900 athletes from many countries will participate in different events across 16 sports. Ski mountaineering will be included for the first time.',
       'Italy will host the Olympics for the first time in 2026.', 0, '«This is Italy\'s <b>fourth time</b> hosting the Olympics».'),
      ('The Shanghai Tower is the tallest building in China and the world\'s third-tallest building. The construction work on the tower began in 2008 until August 2013. Although the building was originally scheduled to open to the public in November 2014, it was delayed and shifted to February 2015.',
       'The Shanghai Tower was open to visitors in 2015.', 1, '«it was delayed and shifted to <b>February 2015</b>».'),
      ('Pablo Neruda is one of the most famous and important writers of Chile. In 1921, he went to Brazil to attend a college with the intention of becoming a French teacher. While in Brazil, Neruda completed his book, titled "Twenty Love Poems". This work quickly marked Neruda as an important Chilean poet.',
       'Neruda wrote “Twenty Love Poems” book in Chile.', 0, '«While in <b>Brazil</b>, Neruda completed his book».'),
      ('Grenada is a small island in the Caribbean. Over the past ten years, its economy has changed by tourism. It is the world\'s second-largest producer of cotton. Lately, Grenada was hit by the most massive earthquake which destroyed its farms and tourism industry. It affected badly on cotton production until now.',
       'Now, Grenada’s cotton production is better than before.', 0, '«It affected <b>badly</b> on cotton production until now».'),
      ('I have developed the habit of listening to the Healthy Minds app each night while I brush my teeth and do my nightly bedtime routine. Most of the lessons are only five minutes, so it is easy to fit in. This app has helped me develop focus, reduce stress and enjoy my life.',
       'Healthy Minds app improves focus and decreases stress.', 1, '«This app has helped me develop focus, reduce stress».')]

R2T = ['Dear Mom and Dad,',
       'I hope you’re both doing well. I want to tell you that I won’t be able to come back home for the two-week winter break, but I promise I’ll see you during the summer holidays. My friend Tomas from Venezuela has invited me to spend the break with his family.',
       'This is a great opportunity because, during this time, Venezuela celebrates more than four amazing festivals that I’ve always wanted to experience. The biggest one happening during the break is El Carnaval.',
       'El Carnaval usually takes place 40 days after the New Year holiday. It is a lively two-day festival filled with water fights, dancing, music, colorful costumes, and parades. The celebrations are especially active in coastal towns, particularly in the city of El Callao, where people dress as popular movie or cartoon characters. People come from different places, including the mountains and river lands, to watch the lively Carnival. In fact, El Carnaval is considered an important event because it brings families together in celebration.',
       'Another tradition I’m looking forward to is the Festival of the Sun. It is a five-day international cultural festival held every February in the city of Mérida. It takes place alongside El Carnaval and includes activities like pets’ competitions, concerts, cultural exhibitions, and a horse riding. During the festival, people also bring classic cars for show, celebrating history and traditions.',
       'I’m also excited to explore the beautiful nature of Venezuela. My friend’s family is planning to go to Canaima National Park by taking a local flight from the capital city, Caracas. This park has the world\'s tallest waterfall, Angel Falls. The best time to visit the waterfall is between December and February, which is perfect, as we’ll avoid the dry season in August and September. Hopefully, I’ll also get to see another festival in the park called the Lantern Festival which takes place during the Holly week.',
       'This trip would be a great chance for me to learn more about a different part of the world, practice my Spanish, and share those experiences with you when I return. Of course, I’ll be careful and stay in touch the whole time. I’ll let you know all the details, like flight information and contact numbers, once everything is confirmed.',
       'Love you both always,<br>Your son,<br>Ibrahim']
R2Q = [('6. Tomas has invited his friend over for the ______ break.', ['New Year', 'winter', 'summer'], 1, '«the two-week <b>winter</b> break … Tomas … has invited me to spend the break with his family».'),
       ('7. El Carnaval is celebrated for ______ days.', ['two', 'four', 'five'], 0, '«It is a lively <b>two-day</b> festival».'),
       ('8. Usually, El Carnaval takes place in ______ towns.', ['coastal', 'mountain', 'river'], 0, '«especially active in <b>coastal</b> towns».'),
       ('9. El Carnaval is considered important because of the ______.', ['water fight', 'character costumes', 'family gathering'], 2, '«an important event because it <b>brings families together</b>».'),
       ('10. The Sun Festival is celebrated in ______ city.', ['El Callao', 'Mérida', 'Caracas'], 1, '«held every February in the city of <b>Mérida</b>».'),
       ('11. Tomas’s family is planning to go to Canaima National Park by a ______.', ['car', 'flight', 'horse'], 1, '«by taking a local <b>flight</b>».'),
       ('12. It is better to visit the Angel Falls in ______.', ['September', 'August', 'February'], 2, '«The best time … is between December and <b>February</b>» (August and September are the dry season).')]
R3T = ['Do you know that there is a sport for memory? Memory sports are international competitions where athletes try to remember things like names, numbers, or cards in a short time. Mongolia has won the most medals and broken world records in memory competitions. Young Mongolian athletes have amazed the world with their powerful memory skills. Thanks to their strong traditions, training, and talent.',
       'Mongolia is a country in Asia with a rich culture and strong traditions. Even though it has a small population, Mongolia has become a leading country in memory championships. Mongolian athletes have won 861 medals in 80 international competitions over the past eight years, including gold, silver, and bronze. That’s more than many larger countries have won.',
       'The Mongolian Memory Academy is a special school that trains young memory athletes. It started in 2010 in Moron city. Many students come from small towns, mountains and countryside areas. The academy is supported by the Oyu Tolgoi mining company, which provides food and accommodation for students. Oyu Tolgoi is one of the largest mining companies in the country. It is involved in the extraction of copper and gold. So far, the Mongolian Memory Academy has trained more than 10,000 students. The academy now has five branches in different parts of Mongolia.',
       'One of the most successful athletes is a 16-year-old girl named Yuma. She started memory training just three years ago. Today, she holds 10 junior medals. Her most recent achievement was in Turkey, where she set three new records. While in Germany, she earned two medals, and in Qatar, she secured five. She says that success comes from daily practice, mental focus, and believing in yourself.',
       'Memory athletes in Mongolia follow special routines to keep their minds sharp. In addition to maintaining a healthy diet, they listen to soft music with alpha waves, which is known to help improve mental clarity and focus. However, special traditional practices like breathing exercises and meditation help athletes reduce stress in memory sports.']
R3A = [('What sports are young Mongolian good at?', 'Memory sport(s)', ['memory']),
       ('How many medals have the Mongolian athletes won?', '861 medals', ['861']),
       ('Where is the Mongolian Memory Academy located? (city)', 'Moron (city)', ['moron']),
       ('How does Oyu Tolgoi company support students? By ______', '(By) providing food and accommodation (any one is correct)', ['food', 'accommodation', 'accomodation'])]
R3Q = [('17. Oyu Tolgoi is a company extract ______.', ['bronze', 'gold', 'silver'], 1, '«It is involved in the extraction of copper and <b>gold</b>».'),
       ('18. The academy has ______ branches in different places in Mongolia.', ['two', 'three', 'five'], 2, '«The academy now has <b>five</b> branches».'),
       ('19. Yuma got two medals in ______.', ['Germany', 'Turkey', 'Qatar'], 0, '«While in <b>Germany</b>, she earned two medals».'),
       ('20. Mongolians practice traditional activities like ______ to reduce stress.', ['diet', 'music', 'meditation'], 2, '«traditional practices like breathing exercises and <b>meditation</b> help athletes reduce stress».')]


def psg(T):
    return '<div class="psg">' + ''.join(f'<p>{p}</p>' for p in T) + '</div>'


def half(Q):
    for q in Q:
        q['m'] = 0.5
        for p in q.get('p', []):
            p['m'] = 0.5
    return Q


def exam():
    Q = []
    Q += mcs('Listening 1 · Items 1–7', 'You are going to hear a conversation between Sara and Ahmed. Choose the correct option.', L1Q, sayit=L1S)
    Q.append(short('Listening 2 · Part One · Items 8–11', 'You are going to hear a story about Nazar Hadi. Write a short answer (not more than FOUR WORDS).', L2A, sayit=L2S, n0=8))
    Q += mcs('Listening 2 · Part Two · Items 12–15', 'Choose the correct option.', L2Q, sayit=L2S)
    Q += half(mcs('Vocabulary · Items 1–5 (½ mark each)', 'Choose the correct word for each blank. (There are three extra words in the box.)', VQ, psg=VP))
    g = short('Grammar · Items 6–10 (½ mark each)', 'Complete each sentence with ONE word only.', GA, n0=6)
    g['m'] = 2.5
    for p in g['p']:
        p['m'] = 0.5
    Q.append(g)
    Q += half(mcs('Grammar/Vocabulary · Items 11–20 (½ mark each)', 'Choose the correct option.', GVQ, psg=GVP, start=11))
    for i, (t, st, a, w) in enumerate(R1):
        Q.append({'m': 1, 'k': 'mc', 't': sec(f'Reading 1 · Item {i+1}', 'Read the text. Is the statement True or False?') + f'<div class="psg"><p>{t}</p></div><b>Statement:</b> {st}', 'o': ['True', 'False'], 'a': 0 if a else 1, 's': [('True' if a else 'False') + ': ' + w]})
    Q += mcs('Reading 2 · Items 6–12', 'Read the text (a letter). Then choose the correct option.', R2Q, extra=psg(R2T))
    Q.append(short('Reading 3 · Task 1 · Items 13–16', 'Read the text. Write a short answer (not more than FOUR WORDS).', R3A, extra=psg(R3T), n0=13))
    Q += mcs('Reading 3 · Task 2 · Items 17–20', 'Choose the correct option.', R3Q, extra=psg(R3T))
    Q.append(wr('Writing 1', 5, 'Write at least <b>85 words</b> on the following topic:',
                '<p><b>“Learning other languages is important for future success.”</b></p><p>Do you agree or not? Give your reasons.</p><p><i>Your writing should be clear, convincing and well-organised.</i></p>',
                ['Say clearly if you agree or disagree.', 'Give two or three reasons with examples (jobs, travel, study abroad, communication …).', 'Linking words: First, … Moreover, … However, … In conclusion, …', 'At least 85 words.'],
                'I strongly agree that learning other languages is important for future success. First, many companies today work with people from different countries, so employees who speak two or three languages can get better jobs and higher salaries. Second, students who want to study abroad need English or another language to understand their lessons and make friends. Moreover, learning a new language helps us understand other cultures and makes travelling easier and more enjoyable. Some people think translation apps are enough, but they cannot replace real communication. In conclusion, learning languages opens many doors in our future.',
                RUB_OP, 85))
    Q.append(wr('Writing 2', 10, 'Complete the following task. Write at least <b>100 words</b> about:',
                '<p><b>“A day you won something”</b></p><ul><li>What it is</li><li>When you won it and where</li><li>Who helped you to win</li><li>How you felt after all</li></ul><p><i>Your writing should be clear and well-organised.</i></p>',
                ['Tell a story in the past simple (I won, I felt, we practised …).', 'Cover all four points: what, when and where, who helped, how you felt.', 'Add details to engage the reader: feelings, people, the place.', 'At least 100 words.'],
                'I will never forget the day I won the first prize in the school Quran recitation competition. It happened last year in March, in the big hall of our school in Nizwa.<br><br>For two months, I practised every day after school. My teacher, Mr. Khalid, helped me a lot. He listened to me carefully and corrected my mistakes. My father also encouraged me and took me to the mosque to practise in front of people.<br><br>On the day of the competition, I was very nervous, but when I started reciting, I felt calm. When the judges announced my name, I could not believe it! I felt proud and happy, and my family celebrated with me that evening.',
                RUB_NAR10, 100, rows=12))
    return meta(11, 2024, Q)
