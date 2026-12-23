"""اللغة الإنجليزية · الثامن · ٢٠٢٤/٢٠٢٥ · الفصل الثاني · الدور الأول · الفترة المسائية.
المصدر: زاويتي (ملف امتحانات الثامن ف٢ ٢٠٢٤/٢٠٢٥، ص ١٥–٢٩: الامتحان ودليل التصحيح ونص الاستماع).
ملاحظة: في دليل التصحيح تبادلت إجابتا السؤالين ٨ و٩ من القراءة ٢ مكانيهما، فوُضعت كلٌّ تحت سؤالها."""
from s2en import meta, img, RUB_OP, RUB_NAR
from g789s2common import build789

D = 'img/g8e-24s2pm/'
L1T = ['Everyone laughed in the cinema. The comedy movie of “Pink Panther” had funny scenes and great jokes that made people happy.',
       'People take photos in the park. They smile and capture fun moments with brothers and sisters. Taking pictures is an exciting activity.',
       'She covered her eyes as the dinosaurs appeared on screen. The horror movie was scary but also exciting to watch.',
       'People clapped as the magician did a fun trick. He made a rabbit disappear and then appear in a hat.',
       'Families have a picnic in the park. They eat tasty food, play games, and enjoy the fresh air together.']
L1A = ['D', 'B', 'F', 'C', 'A']
L2T = ['Roller skates are special shoes with wheels that help people move smoothly on flat surfaces and smooth ground. They were first invented in the 18th century and have become popular for fun, exercise, and sports. Many people enjoy roller skating in parks and smooth streets. Some famous roller sports include artistic skating, roller derby, and speed skating.',
       'There are two main types of roller skates. Inline skates have wheels in one straight line, making them fast and good for racing. Quad skates have two rows of wheels, making them easier to balance. Roller skating has many benefits. It helps improve balance, coordination, and heart health. It also strengthens leg muscles and keeps the body active. People of all ages can enjoy roller skating indoors or outdoors. Whether for fun or competition, roller skating is an exciting and healthy activity.',
       'Remember that when you go roller skating, you should wear helmets and pads for protection from injury.']
L2Q = [('People use roller skates to move ______.', ['in the air', 'on the ground', 'in the sea'], 1, '«move smoothly on flat surfaces and smooth <b>ground</b>».'),
       ('Roller skates were first used in the ______.', ['4th century', '8th century', '18th century'], 2, '«first invented in the <b>18th century</b>».'),
       ('Inline skates are good for ______.', ['balancing', 'racing', 'flying'], 1, '«fast and good for <b>racing</b>».'),
       ('Roller skates make your ______ stronger.', ['legs', 'mouth', 'nose'], 0, '«It also strengthens <b>leg</b> muscles».'),
       ('People should wear ______ and pads while skating for protection.', ['socks', 'helmets', 'shoes'], 1, '«you should wear <b>helmets</b> and pads».')]
GP = ['Food (1) very important for our health (2) energy. It gives our bodies the proteins and vitamins they need (3) grow, stay (4), and fight sickness. Eating a balanced (5) with fruits, vegetables, and proteins can help us stay active and focused. Good food also makes us (6) happy and healthy. Choosing (7) right food is important because (8) affects how we think, move, and live every day. Without proper (9), our bodies become weak and (10).']
GQ = [(['has', 'have', 'is'], 2, 'Food (uncountable) <b>is</b> very important.'),
      (['and', 'because', 'that'], 0, 'health <b>and</b> energy.'),
      (['at', 'from', 'to'], 2, 'need <b>to</b> grow.'),
      (['strong', 'unhealthy', 'weak'], 0, 'stay <b>strong</b> and fight sickness.'),
      (['brain', 'diet', 'sport'], 1, 'a balanced <b>diet</b>.'),
      (['eat', 'feel', 'work'], 1, 'makes us <b>feel</b> happy.'),
      (['an', 'but', 'the'], 2, '<b>the</b> right food.'),
      (['it', 'they', 'we'], 0, '<b>it</b> (food) affects how we think.'),
      (['book', 'computer', 'food'], 2, 'Without proper <b>food</b>.'),
      (['healthy', 'fit', 'tired'], 2, 'weak and <b>tired</b>.')]
R1L = ['Alexander Graham Bell invented the telephone in 1876.', 'Pizza is a famous food. It has bread, tomato sauce, and cheese. People add meat or vegetables.',
       'Football is a famous sport. Two teams play with a ball.', 'Protecting the environment is important. Recycling, saving water, and planting trees help nature.']
R1B = [('A', 'Many people around the world love its taste.'), ('B', 'When we arrived home, the electricity was cut off.'),
       ('C', 'It helped people speak to each other easily, even if they were far apart.'), ('D', 'The project was successful, showing strong teamwork and excellent planning skills.'),
       ('E', 'We all need to care for the Earth to keep it clean.'), ('F', 'They try to score goals. It needs teamwork, skill, and speed to win.')]
R1A = [('C', 'the telephone → speak to each other'), ('A', 'pizza → love its taste'), ('F', 'football → score goals'), ('E', 'the environment → care for the Earth')]
R2T = ['Dear Omar,',
       'I hope you are doing well! I’m sending this email while enjoying my coffee in one of the best cafes in Venice. I’ve heard that you are planning to visit Italy in the coming weeks. Here are some useful tips about transport in Italy.',
       'Italy has many ways to travel. You can take the train to go from one city to another. Trains are fast and comfortable. The bus is good for short trips in the city. In big cities, you can also take the metro.',
       'If you need a car, you can take a taxi or rent a car. But remember, Italian cities have small streets and a lot of traffic! Many people like to ride a bicycle or a scooter, especially in cities like Rome and Milan because they don’t need parking.',
       'One of the most famous types of transport in Italy is the gondola! Gondolas are traditional boats in Venice. They are long, narrow, and moved by a gondolier using a long oar. Gondolas were once the main transport in Venice, but now they are mostly used by tourists. On a gondola ride, people can see canals and old buildings. Gondolas are expensive compared to other types of transport. A ride usually costs around 80 to 100 euros for 30–40 minutes, but the price can be more expensive and higher in the evening.',
       'Have a good trip!<br>Sultan']
_T = ['train', 'bus', 'taxi', 'metro', 'bicycle', 'bike', 'scooter', 'car', 'gondola']
R2Q = [('Which country is Omar planning to travel to?', 'Italy', ['italy']),
       ('What types of transport do people use there? (List two)', 'train / buses / taxis / metro / bicycle or scooter (any two)', [[a, b] for i, a in enumerate(_T) for b in _T[i+1:]]),
       ('Why do people enjoy riding bicycles there?', 'No parking needed / small streets / a lot of traffic', ['parking', 'small street', 'traffic']),
       ('What can people see on a gondola ride?', 'canals and old buildings', ['canal', 'old building']),
       ('How much does it cost to ride a gondola?', '80 to 100 euros', [['80', '100']]),
       ('When can gondolas be more expensive?', 'In the evening', ['evening'])]
W1 = ('Write at least <b>60 words</b> on the following topic: <b>“Eating homemade food is better than food at streets”</b>',
      '<p>Do you agree or not? Give your reasons.</p><p><i>Your writing should be clear, convincing and well-organised.</i></p>',
      ['Say clearly if you agree or disagree.', 'Give two or three reasons (health, cleanliness, cost, family time …).', 'Use: First, … Also, … In addition, … In conclusion, …', 'At least 60 words.'],
      'I agree that eating homemade food is better than eating food in the streets. First, homemade food is healthier because we use fresh vegetables, meat and less oil and salt. Also, it is cleaner, because we know how it is cooked. In addition, it is cheaper than eating in restaurants. Finally, when we eat at home, the family sits together and talks. In conclusion, homemade food is better for our health and our family.',
      RUB_OP, 60)
W2 = ('Write a story of at least <b>60 words</b> based on the following pictures. You can use the words in the box to help you. You can also put in more details to make your story lively and interesting.',
      '<div class="ibox">woke up &nbsp;·&nbsp; left &nbsp;·&nbsp; decided &nbsp;·&nbsp; bike &nbsp;·&nbsp; arrived &nbsp;·&nbsp; advised &nbsp;·&nbsp; father &nbsp;·&nbsp; returned</div>'
      + f'<div class="vpic">{img(D, "w2", "six pictures of a boy who was late for school")}</div>',
      ['Tell what happens in all six pictures, in order.', 'Use the words in the box.', 'Past simple: woke up, missed, rode, arrived …', 'At least 60 words.'],
      'Last Monday, Ahmed woke up late at 6:30 a.m. He was very worried. He got dressed quickly and ran out, but the school bus left without him. So, he decided to ride his bike to school. He rode very fast, but he arrived at 8:00, and the gate was closed. The teacher advised him, “Don’t be late next time!” At 1:30 p.m., his father came, and they returned home by car. Ahmed promised to sleep early.',
      RUB_NAR, 60)


def exam():
    Q = build789(D, 'You are going to hear five short texts about <b>entertainment</b>. Match the pictures with the texts. (There is ONE extra picture.)',
                 L1T, L1A, 'You are going to hear a text about <b>roller skates</b>. Choose the correct option.', L2Q, L2T,
                 GP, GQ, R1L, R1B, R1A, R2T, R2Q, W1, W2)
    return meta(8, 2024, 'pm', Q)
