"""اللغة الإنجليزية · السابع · ٢٠٢٤/٢٠٢٥ · الفصل الثاني · الدور الأول · الفترة الصباحية.
المصدر: زاويتي (ملف امتحانات السابع ف٢ ٢٠٢٤/٢٠٢٥، ص ١–١٤: الامتحان ودليل التصحيح ونص الاستماع)."""
from s2en import meta, RUB_OP, RUB_NAR
from g789s2common import build789

L1T = ['Eating a healthy breakfast makes you strong. It helps you play, run, and think clearly. Eat well to start your day right.',
       'Germs are everywhere, and they can make you sick. Wash your hands carefully with soap before you eat.',
       'Sleeping is very important! When you sleep, your body gets rest and energy for the next day.',
       'Stay away from candy and soft drinks. Brushing your teeth in the morning and at night will keep them sparkly and healthy!',
       'Don’t stay inside playing video games all day. Playing outside helps you stay healthy and feel happy.']
L1A = ['E', 'C', 'D', 'B', 'F']
L2T = ['Carnival in Brazil is one of the biggest festivals in the world. It happens every year before Lent, usually in February or March, and lasts for about five days. The celebration is famous for its colorful walks, music, dancing, and exciting costumes. The biggest Carnival happens in Rio de Janeiro, where millions of people gather to watch the samba parades.',
       'During the Carnival, people dance samba, a traditional Brazilian music style. Samba schools practise for months to perform in the parade, where they compete for the best performance. The streets are filled with floats, dancers, and people wearing bright costumes.',
       'Carnival is not only about parades. People celebrate with parties on the streets, known as "blocos," where everyone is welcome to join. The festival brings joy, fun, and a sense of community. It is a time when people forget their worries and enjoy the music and culture of Brazil.']
L2Q = [('The Carnival festival lasts for ______ days.', ['three', 'four', 'five'], 2, '«lasts for about <b>five</b> days».'),
       ('The biggest Carnival celebration is in …', ['Sao Paulo', 'Rio de Janeiro', 'Brasilia'], 1, '«The biggest Carnival happens in <b>Rio de Janeiro</b>».'),
       ('Samba is a type of …', ['food', 'costume', 'dance'], 2, '«people <b>dance</b> samba».'),
       ('People wear ______ and join street walks.', ['bright costumes', 'different masks', 'formal clothes'], 0, '«people wearing <b>bright costumes</b>».'),
       ('Carnival is a time for people to …', ['save money', 'have fun', 'travel'], 1, '«The festival brings joy, <b>fun</b> …».')]
GP = ['Many animals (1) endangered today because of human activities. Years (2), some animals were common, but now they are (3). If we do not protect them, they (4) become (5). Governments should (6) stronger laws to protect nature. Loss (7) habitat and pollution also harm wildlife. If we stop (8) the trees, more animals will survive. People must (9) pollution to protect nature. If we work together, endangered animals will have a (10) future.']
GQ = [(['are', 'were', 'is'], 0, 'Present, plural «animals … today» → <b>are</b>.'),
      (['before', 'after', 'ago'], 2, 'Years <b>ago</b>.'),
      (['important', 'interesting', 'disappearing'], 2, 'Common before, but now <b>disappearing</b>.'),
      (['will', 'couldn’t', 'don’t'], 0, 'First conditional: If + present, … <b>will</b> + verb.'),
      (['saved', 'extinct', 'poaching'], 1, 'become <b>extinct</b>.'),
      (['make', 'making', 'made'], 0, 'should + base verb → <b>make</b>.'),
      (['by', 'of', 'under'], 1, 'Loss <b>of</b> habitat.'),
      (['planting', 'cleaning', 'cutting down'], 2, 'stop <b>cutting down</b> the trees.'),
      (['reduce', 'increase', 'produce'], 0, '<b>reduce</b> pollution.'),
      (['bad', 'worse', 'better'], 2, 'a <b>better</b> future.')]
R1L = ['Eating fruits and vegetables daily keeps you healthy and prevents sickness.', 'Diwali is celebrated with lamps, sweets, and colorful fireworks.',
       'Sami likes reading a lot.', 'Elephants are losing their habitats to farms and roads.']
R1B = [('A', 'This reduces the need for coal and protects the environment.'), ('B', 'They provide vitamins that help your body stay strong.'),
       ('C', 'Because they are big animals, they need huge areas to walk and find food.'), ('D', 'Families share meals and decorate their homes with flowers.'),
       ('E', 'His favorite place is the library, where he finds exciting books about different topics.'), ('F', 'You can exchange it within 30 days if you have the receipt.')]
R1A = [('B', 'fruits and vegetables → vitamins'), ('D', 'Diwali → families decorate their homes'), ('E', 'reading → the library'), ('C', 'elephants → huge areas')]
R2T = ['Dear Class,',
       'Our teacher, Ms. Amal, just announced an exciting group project to help endangered tigers! Starting next week, we’ll work in teams to research tiger habitats, create posters, and organize a fundraiser. The money we collect will go to wildlife parks in India that protect tigers from poachers.',
       'First, read about tigers on the National Geographic Kids website and write down three fun facts. Then, bring old magazines, glue, and colored paper on Friday to help make posters. We will also plan a bake sale next month to raise funds.',
       'Ms. Amal says the best team will get a special field trip to the city zoo where they can see many animals up close. This project helps us learn teamwork, share ideas, and show that we care about our planet. Tigers are amazing but at risk—only four thousand remain in the wild. Let’s show everyone how much they matter! If you have questions, ask me during lunch break or reply to this email.',
       'Thanks,<br>Ali']
R2Q = [('What is the school project about?', 'helping endangered tigers', ['tiger']), ('When is the project going to start?', 'Next week', ['next week']),
       ('How do wildlife parks help tigers?', 'Protect them from poachers', ['poacher']), ('Where can children find fun information about tigers?', 'National Geographic Kids website', ['national geographic']),
       ('What is the prize for the winning team?', 'A field trip', ['trip']), ('How many tigers are left in the wild today?', 'Four thousand / 4000', ['4000', '4,000', 'four thousand'])]
W1 = ('Write at least <b>60 words</b> on the following topic: <b>“Life today is better and easier than in the past”</b>',
      '<p>Do you agree or not? Give your reasons.</p><p><i>Your writing should be clear, convincing and well-organised.</i></p>',
      ['Say clearly if you agree or disagree.', 'Give two or three reasons with examples (transport, technology, health, shopping …).', 'Use: First, … Also, … However, … In conclusion, …', 'At least 60 words.'],
      'I agree that life today is better and easier than in the past. First, transport is faster and more comfortable. We travel by car or plane instead of walking or riding camels. Also, technology helps us a lot. We can talk to our families on the phone and learn on the internet. In addition, hospitals and medicine are better, so people live longer. In conclusion, modern life is easier and more comfortable.',
      RUB_OP, 60)
W2 = ('Write a story of at least <b>60 words</b> about the following topic: <b>“Your Eid Al-Adha Holiday”</b>',
      '<ul><li>What did you do?</li><li>How did you feel?</li><li>Where did you go?</li></ul><p><i>Your writing should be clear and well-organised.</i></p>',
      ['Answer the three questions in your story.', 'Past simple: went, visited, ate, felt …', 'Use time words: In the morning, After that, In the evening …', 'At least 60 words.'],
      'Last Eid Al-Adha, I woke up early and wore my new dishdasha. In the morning, I went to the Eid prayer with my father and brothers. After that, we visited my grandparents in Nizwa and ate a delicious breakfast together. On the second day, my family cooked shuwa, and we shared the meat with our neighbours. In the evening, we went to the park and played with my cousins. I felt very happy during the holiday.',
      RUB_NAR, 60)


def exam():
    Q = build789('img/g7e-24s2am/', 'You are going to hear five short texts about <b>healthy lifestyles</b>. Match the pictures with the texts. (There is ONE extra picture.)',
                 L1T, L1A, 'You are going to hear a text about <b>a celebration</b>. Choose the correct option.', L2Q, L2T,
                 GP, GQ, R1L, R1B, R1A, R2T, R2Q, W1, W2)
    return meta(7, 2024, 'am', Q)
