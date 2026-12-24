"""اللغة الإنجليزية · الخامس · ٢٠٢٤/٢٠٢٥ · الفصل الثاني · الدور الأول · الفترة الصباحية.
المصدر: زاويتي (ملف امتحانات الخامس ف٢ ٢٠٢٤/٢٠٢٥، ص ١–١٥: الامتحان ودليل التصحيح ونص الاستماع)."""
from s2en import meta
from g5s2common import build5s2

L1T = [
    [('Shop assistant', 'Malik, you\'re going to buy an animal, right?'), ('Malik', 'Yes, that\'s right.'), ('Shop assistant', 'What kind of animal do you want?'),
     ('Malik', 'I want a rainbow fish.'), ('Shop assistant', 'Ok. Remember to change its water two times a week.'), ('Malik', 'I promise to look after it.')],
    [('Maha', 'Mum, can you help me please?'), ('Mum', 'Sure, what\'s the problem?'), ('Maha', 'I want to bake some cake in the oven, but I don\'t know how to use it.'),
     ('Mum', 'Oh, I see. You need to turn on this button. Look!'), ('Maha', 'Thanks, Mum.')],
    [('Girl 1', 'Yesterday, I went to the aquarium. I saw so many animals! It was great!'), ('Girl 2', 'What did you see there?'), ('Girl 1', 'I saw some dolphins.'),
     ('Girl 2', 'What were they doing?'), ('Girl 1', 'They were jumping in the water.'), ('Girl 2', 'Cool!')],
    [('Doctor', 'Hello, Salim. What\'s the matter?'), ('Salim', 'Hi Dr. Ahmed. My ear is aching. It\'s painful.'), ('Doctor', 'When did you start feeling sick?'),
     ('Salim', 'Yesterday evening. I couldn\'t sleep at all.'), ('Doctor', 'You should take some medicine and you will feel better.')],
    [('Amjed', 'Where have you been?'), ('Wael', 'I\'ve been to the desert in Bidiya.'), ('Amjed', 'When did you go there?'), ('Wael', 'I went there last week.'),
     ('Amjed', 'What should I take if I go there?'), ('Wael', 'It is very hot, so you need to take a hat.'), ('Amjed', 'Great.')],
]
L1S = ['Malik wants to buy a parrot.', 'Maha is making cake.', 'The dolphins were eating fish.', 'Salim couldn\'t sleep because of an earache.', 'He went to Bidiyah last week.']
L1A = [0, 1, 0, 1, 1]
L1W = ['False: Malik wants a <b>rainbow fish</b>.', 'True: «I want to <b>bake some cake</b> in the oven».', 'False: the dolphins were <b>jumping</b> in the water.',
       'True: «My ear is aching … I couldn\'t sleep at all».', 'True: «I went there <b>last week</b>».']
L2T = [('Teacher', 'Hi Huda! How was your trip to the aquarium with your family?'), ('Huda', 'I went there yesterday. It was an amazing trip!'),
       ('Teacher', 'Great! What did you see there?'), ('Huda', 'I saw an octopus. It was climbing out of the tank. I also saw three turtles looking out of the water.'),
       ('Teacher', 'Did you see any other sea animals?'), ('Huda', 'Yes, I saw some seals. They were amazing.'), ('Teacher', 'Wow! What were they doing?'),
       ('Huda', 'They weren’t swimming, they were playing with balls.'), ('Teacher', 'It sounds like you had a great time at the aquarium!'),
       ('Huda', 'Yes, it was a nice trip. I felt very happy. I enjoyed my time there.')]
L2Q = [('Huda went to the aquarium ______.', ['last week', 'yesterday', 'on Sunday'], 1, '«I went there <b>yesterday</b>».'),
       ('The ______ was climbing out of the tank.', ['whale', 'shark', 'octopus'], 2, '«I saw an <b>octopus</b>. It was climbing out of the tank».'),
       ('Huda saw ______ turtles looking out of the water.', ['three', 'five', 'one'], 0, '«I also saw <b>three</b> turtles».'),
       ('The seals were ______ with balls.', ['climbing', 'playing', 'walking'], 1, '«they were <b>playing</b> with balls».'),
       ('Huda felt very ______ with her trip.', ['happy', 'sad', 'angry'], 0, '«I felt very <b>happy</b>».')]
GP = ['Have you (1) visited Ibra Safari World? I went there (2) see different animals. It (3) amazing. I saw many (4) animals like lions and camels. The leopard was (5). Some animals were (6) and sleeping. Suddenly, my brother had a (7) because he (8) junk food. My father told him that he (9) eat healthy food like (10).']
GQ = [(['but', 'ever', 'do'], 1, 'Have you <b>ever</b> visited …? (present perfect question).'),
      (['to', 'from', 'in'], 0, 'Purpose: I went there <b>to</b> see animals.'),
      (['are', 'was', 'am'], 1, 'Past, singular «It» → <b>was</b>.'),
      (['sea', 'ocean', 'land'], 2, 'Lions and camels are <b>land</b> animals.'),
      (['run', 'ran', 'running'], 2, 'Past continuous: was + verb-ing → <b>running</b>.'),
      (['relaxing', 'reading', 'cooking'], 0, 'Animals were <b>relaxing</b> and sleeping.'),
      (['cold', 'stomachache', 'cough'], 1, 'Junk food → a <b>stomachache</b>.'),
      (['cleaned', 'mopped', 'ate'], 2, 'He <b>ate</b> junk food.'),
      (['should', 'have', 'is'], 0, 'Advice → he <b>should</b> eat healthy food.'),
      (['fruits', 'exercise', 'coffee'], 0, 'Healthy food like <b>fruits</b>.')]
R1L = ['“Hello kids, we got news that sharks were swimming here today.', 'Salim is very sick. He is coughing all the time.',
       'In my kitchen, the kettle and the freezer are the most useful machines.', 'Reem is going to buy an animal from a pet shop.',
       'Fatma went to Brazil one week ago.']
R1B = [('A', 'She wants to buy a cat. She promised to look after it.'), ('B', 'I boil water with the kettle, and I store food in the freezer.'),
       ('C', 'If you see a shark, remember don\'t get too close! They are dangerous.”'), ('D', 'Quickly please. We’re going to get the bus.'),
       ('E', 'She loved to swim there every morning. Her favourite place was the beach.'), ('F', 'He can’t go to school. He’s got a sore throat.')]
R1A = ['C', 'F', 'B', 'A', 'E']
R1W = ['1 → C (sharks: don\'t get too close)', '2 → F (sick, coughing: a sore throat)', '3 → B (the kettle and the freezer)',
       '4 → A (buy an animal: a cat)', '5 → E (Brazil: the beach)', 'The extra text is D.']
R2T = ['Hi Marwa', 'How are you? Hope you are doing well. I was happy to read your e-mail last week when I was in Muscat. I’m writing to tell you about my favourite machine.',
       'We have got a lot of different machines at home. All machines are useful because they help to do work easily. For example, mum can heat the food by using the microwave. She did it in a minute. Last week, my dad bought a new washing machine. It helps to wash all clothes at the same time. However, my favourite machine is the coffee machine. I can make my coffee fast. That is all for now. I hope that was useful. Write to me soon.',
       'Bye<br>Noora']
R2Q = [('Who wrote the e-mail?', 'Noora', ['noora']), ('Where did she read the e-mail?', 'Muscat', ['muscat']),
       ('How can mum heat the food?', 'using the microwave', ['microwave']), ('When did her dad buy the washing machine?', 'Last week', ['last week']),
       ('What is her favourite machine?', 'Coffee machine', ['coffee'])]
W1 = (['family', 'trip', 'camping', 'happy', 'walking'],
      'Last weekend, my family and I went on a camping trip to the mountains. We drove there by car and the weather was sunny. In the evening, we put up our tent, made a fire and sat around it. My father told us funny stories. The next morning, we went walking in the mountains with our bags. We were very happy.')
W2 = ('How you can stay fit and healthy.', ['What exercise do you usually do?', 'What food do you often eat?', 'What do you usually do to relax?'],
      ['Answer all three questions.', 'Present simple: I usually play …, I often eat …', 'Capital letters and full stops.', 'At least 40 words.'],
      'I want to stay fit and healthy. I usually play football with my friends after school, and I go swimming at the weekend. I often eat fruit, vegetables and fish, and I drink a lot of water. I don\'t eat much junk food. To relax, I read stories and sleep early. Being healthy makes me happy.')


def exam():
    Q = build5s2('img/g5e-24s2am/', 'You are going to hear five short texts about <b>activities</b>. For each text, there is one statement. Is the statement True or False?',
                 L1S, L1A, L1T, L1W, 'You are going to hear a short interview about <b>a visit to an aquarium</b>. Listen and choose the correct option.', L2Q, L2T,
                 GP, GQ, R1L, R1B, R1A, R1W, R2T, R2Q, W1, W2)
    return meta(5, 2024, 'am', Q)
