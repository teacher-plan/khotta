"""اللغة الإنجليزية · الخامس · ٢٠٢٤/٢٠٢٥ · الفصل الثاني · الدور الأول · الفترة المسائية.
المصدر: زاويتي (ملف امتحانات الخامس ف٢ ٢٠٢٤/٢٠٢٥، ص ١٦–٣٠: الامتحان ودليل التصحيح ونص الاستماع)."""
from s2en import meta
from g5s2common import build5s2

L1T = [
    [('Abbas', 'Where have you been?'), ('Hazim', 'I\'ve been to Jabal Shams.'), ('Abbas', 'When did you go there?'), ('Hazim', 'I went there two days ago.'),
     ('Abbas', 'What was the weather like there?'), ('Hazim', 'It was very cold, so you need to take your sweater and your jacket.'), ('Abbas', 'Great.')],
    [('Doctor', 'Hello, Muna. What\'s the matter with you?'), ('Muna', 'Hi Dr. Ahmed. I\'m having a rash on my face.'), ('Doctor', 'When did it start?'),
     ('Muna', 'Yesterday. Should I take any medicine?'), ('Doctor', 'Yes, you should put some cream on your face and stay at home.')],
    [('Shop assistant', 'Laila, you\'re going to buy an animal, right?'), ('Laila', 'Yes, that\'s right.'), ('Shop assistant', 'What kind of animal do you want?'),
     ('Laila', 'I want a parrot.'), ('Shop assistant', 'Ok. Don\'t forget to change its food two times a day.'), ('Laila', 'I promise I won\'t forget.')],
    [('Halima', 'Hi Noora, what\'re you doing?'), ('Noora', 'I am ironing my clothes.'), ('Halima', 'Oh, that is great. Do you usually iron your clothes by yourself?'),
     ('Noora', 'Yes, I like helping my mum with the housework.'), ('Halima', 'Amazing. I haven\'t ironed my clothes before. Maybe I should try that.')],
    [('Girl 1', 'Yesterday, I went to the aquarium. I saw so many animals! It was great!'), ('Girl 2', 'What did you see there?'), ('Girl 1', 'I saw some seals.'),
     ('Girl 2', 'What were they doing?'), ('Girl 1', 'They were eating small fish.'), ('Girl 2', 'Cool!')],
]
L1S = ['The weather in Jabal Shams was very cold.', 'Muna is taking medicine for a toothache.', 'Laila will buy a parrot.', 'Noora is using the sewing machine.', 'The seals were eating fish.']
L1A = [1, 0, 1, 0, 1]
L1W = ['True: «It was <b>very cold</b>».', 'False: Muna has <b>a rash on her face</b>; she should put some cream on it.', 'True: «I want a <b>parrot</b>».',
       'False: Noora is <b>ironing</b> her clothes.', 'True: «They were <b>eating small fish</b>».']
L2T = [('Amal', 'Hi Azza! How was your weekend?'), ('Azza', 'It was busy! I helped my mum with household chores.'), ('Amal', 'That’s great! Have you used any new machines at home?'),
       ('Azza', 'Yes, I have. My mum taught me how to use the vacuum cleaner.'), ('Amal', 'Lovely. Have you ever used the blender?'), ('Azza', 'No, I haven’t used the blender before.'),
       ('Amal', 'Did you do any shopping?'), ('Azza', 'Yes, I went food shopping.'), ('Amal', 'What did you enjoy most?'),
       ('Azza', 'My favourite chore was going food shopping with my mum. I love going to the supermarket!'), ('Amal', 'That sounds interesting! What are you doing now?'),
       ('Azza', 'Right now, I’m ironing a shirt for school tomorrow.'), ('Amal', 'You were very helpful, Azza! Well done!')]
L2Q = [('Azza helped her ______ with household chores.', ['grandmother', 'mum', 'sister'], 1, '«I helped my <b>mum</b> with household chores».'),
       ('Azza learnt how to use the ______.', ['vacuum cleaner', 'coffee machine', 'washing machine'], 0, '«My mum taught me how to use the <b>vacuum cleaner</b>».'),
       ('Azza hasn’t used the ______ before.', ['cooker', 'oven', 'blender'], 2, '«I haven’t used the <b>blender</b> before».'),
       ('Azza’s favourite chore was ______.', ['food shopping', 'sewing clothes', 'setting table'], 0, '«My favourite chore was going <b>food shopping</b>».'),
       ('Now, Azza is ______.', ['making a cake', 'ironing a shirt', 'mopping the floor'], 1, '«Right now, I’m <b>ironing a shirt</b>».')]
GP = ['Have you (1) been to Jordan? I went there (2) year. When I (3) visiting Jordan, I ate their famous and (4) food (Mansaf). (5) you want to make it, you need rice, meat and milk (6) eat it. Use (7) animals like camels that live in the (8). You also need a (9) to cook it. Finally, (10) the table with a big dish.']
GQ = [(['ever', 'of', 'for'], 0, 'Have you <b>ever</b> been to …?'),
      (['ago', 'last', 'next'], 1, 'Past time: <b>last</b> year.'),
      (['was', 'were', 'are'], 0, 'Past continuous with «I» → I <b>was</b> visiting.'),
      (['cold', 'fit', 'healthy'], 2, 'Famous and <b>healthy</b> food.'),
      (['But', 'If', 'That'], 1, 'Condition: <b>If</b> you want to make it …'),
      (['on', 'in', 'to'], 2, 'Purpose: <b>to</b> eat it.'),
      (['land', 'sea', 'wild'], 0, 'Camels are <b>land</b> animals.'),
      (['jungle', 'desert', 'ocean'], 1, 'Camels live in the <b>desert</b>.'),
      (['cooker', 'cleaner', 'earache'], 0, 'You need a <b>cooker</b> to cook it.'),
      (['mop', 'iron', 'set'], 2, '<b>Set</b> the table.')]
R1L = ['Nada doesn’t wear the right shoes for the walking trip.', 'Bushra and Fadwa help their mum with the housework every day.',
       'My brother saw some Arabian camels in the desert.', 'You should eat a balanced diet to be fit and healthy.', 'I enjoyed the school trip to the zoo.']
R1B = [('A', 'He took some amazing photos when the camels were drinking water.'), ('B', 'You should also eat a lot of fruit and vegetables every day.'),
       ('C', 'I saw lots of animals. There were monkeys, a panda and polar bear.'), ('D', 'If she wants to go walking on paths, she needs to wear good trainers.'),
       ('E', 'When the children finished lunch, they played football.'), ('F', 'They clean the house and make delicious cake together.')]
R1A = ['D', 'F', 'A', 'B', 'C']
R1W = ['1 → D (the right shoes: good trainers)', '2 → F (housework: they clean the house)', '3 → A (camels in the desert: photos of the camels)',
       '4 → B (a balanced diet: fruit and vegetables)', '5 → C (the zoo: monkeys, a panda and a polar bear)', 'The extra text is E.']
R2T = ['Hello Dr. Yahya', 'How are you? I hope you are doing well. I am writing because I want advice on how to stay healthy.',
       'My name is Saleh. I am twelve years old. In my free time, I like playing video games for two hours daily on my tablet. I also like eating junk food. My favourite dish is French fries. Every day in school, I eat chips and drink juice. After school, I have soda. I never do exercise or play sport. I always spend my day watching TV. I know that all my diet is not balanced, but I need help from you to have a healthy life. Please write soon.',
       'Thank you<br>Saleh']
R2Q = [('Who is the e-mail to?', 'Dr. Yahya', ['yahya']), ('How old is Saleh?', '12 (twelve) years old', [['12'], ['twelve']]),
       ('How long does Saleh play video games daily?', '2 hours', [['2'], ['two']]), ('What is his favourite dish?', 'French fries', ['fries']),
       ('When does he have soda?', 'After school', ['after school'])]
W1 = (['beach', 'breakfast', 'fort', 'swimming', 'happy'],
      'Last Friday, my family and I went to the beach. First, we had breakfast on a big mat near the sea. We ate eggs, bread and fruit. Then, my brother and I made a big sand fort with my mother. After that, we went swimming and played with a ball in the water. We were very happy.')
W2 = ('Your favourite animal.', ['Which animal are you writing about?', 'Where does it live? What does it eat?', 'What does it do? Why do you like it?'],
      ['Answer all the questions.', 'Present simple: it lives …, it eats …', 'Capital letters and full stops.', 'At least 40 words.'],
      'My favourite animal is the camel. It lives in the desert in Oman. It eats grass, leaves and dates, and it can live for many days without water. Camels carry people and heavy things. They also give us milk. I like camels because they are strong, calm and very useful.')


def exam():
    Q = build5s2('img/g5e-24s2pm/', 'You are going to hear five short texts about <b>activities</b>. For each text, there is one statement. Is the statement True or False?',
                 L1S, L1A, L1T, L1W, 'You are going to hear a short interview about <b>machines</b>. Listen and choose the correct option.', L2Q, L2T,
                 GP, GQ, R1L, R1B, R1A, R1W, R2T, R2Q, W1, W2)
    return meta(5, 2024, 'pm', Q)
