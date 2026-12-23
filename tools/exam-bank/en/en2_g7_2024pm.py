"""اللغة الإنجليزية · السابع · ٢٠٢٤/٢٠٢٥ · الفصل الثاني · الدور الأول · الفترة المسائية.
المصدر: زاويتي (ملف امتحانات السابع ف٢ ٢٠٢٤/٢٠٢٥، ص ١٥–٢٩: الامتحان ودليل التصحيح ونص الاستماع)."""
from s2en import meta, RUB_OP, RUB_NAR
from g789s2common import build789

L1T = ['When I was young, I used to walk to school with my brothers. We enjoyed walking through the farms under the date palms.',
       'In the past we did not have electricity. In the summer we slept outside. Some people used to sleep under the trees during the day.',
       'What I miss about my life in the past is going on fishing trips. I used to go with my father on our small boat. We had great fun.',
       'I liked playing hawalees with my cousins. It was our way of entertainment. At the weekend, we played different traditional games with other children.',
       'Swimming in the wadi was my best free time activity. I used to swim in the wadi every day. I really miss that very much.']
L1A = ['C', 'F', 'A', 'B', 'E']
L2T = ['Celebrations unite different communities around the world, mixing traditions, joy, and cultural heritage to mark special moments and shared achievements.',
       'Celebrating the New Year in China is great fun. The Chinese New Year, known as the Spring Festival, is the most important celebration in China. It usually occurs between January and February.',
       'On Chinese New Year\'s Evening, families gather for dinner. They often serve traditional dishes such as dumplings, fish, and rice. Fireworks usually begin at midnight to welcome the New Year and drive away evil spirits. Children, along with their families, watch the fireworks and go to bed late.',
       'On New Year\'s Day, children receive red envelopes containing money. People decorate their homes with red banners, lights, and flowers. They also clean their houses beforehand to get rid of bad luck.',
       'The celebration often lasts for 15 days and ends with a big festival. My favorite part of this festival is the dragon dance.']
L2Q = [('The other name for the Chinese New Year is ______.', ['Winter Festival', 'Summer Festival', 'Spring Festival'], 2, '«known as the <b>Spring Festival</b>».'),
       ('The Chinese New Year usually happens between ______.', ['November and December', 'January and February', 'March and April'], 1, '«between <b>January and February</b>».'),
       ('On the Chinese New Year\'s evening, families ______.', ['gather for dinner', 'watch films', 'decorate homes'], 0, '«families <b>gather for dinner</b>».'),
       ('On New Year\'s Day, ______ are given to children.', ['new clothes', 'red envelopes', 'toys'], 1, '«children receive <b>red envelopes</b> containing money».'),
       ('The Chinese New Year celebration lasts for ______ days.', ['15', '10', '5'], 0, '«lasts for <b>15</b> days».')]
GP = ['The dodo bird is famous (1) being extinct in the 17th (2). It was located in the island of Mauritius in (3) Indian Ocean. This bird was about 2 meters tall and (4) around 18 kilograms. It (5) a rounded body, small wings (6) a large hooked beak. It used to (7) fruits, seeds and fallen nuts.',
      'The dodo birds became extinct (8) Spanish sailors hunted them for their meat. Other animals started to feed on dodo eggs and destroyed their (9).',
      'Nowadays, some dodo birds skeletons are preserved in (10) around the world.']
GQ = [(['for', 'should', 'ago'], 0, 'famous <b>for</b> …'),
      (['country', 'century', 'time'], 1, 'the 17th <b>century</b>.'),
      (['a', 'an', 'the'], 2, '<b>the</b> Indian Ocean.'),
      (['lived', 'weighed', 'celebrated'], 1, '<b>weighed</b> around 18 kilograms.'),
      (['had', 'have', 'is'], 0, 'Past: It <b>had</b> a rounded body.'),
      (['and', 'but', 'at'], 0, 'small wings <b>and</b> a large hooked beak.'),
      (['sleep', 'eat', 'work'], 1, 'used to <b>eat</b> fruits and seeds.'),
      (['because', 'on', 'in'], 0, 'Reason: <b>because</b> sailors hunted them.'),
      (['festival', 'accident', 'habitat'], 2, 'destroyed their <b>habitat</b>.'),
      (['museums', 'illnesses', 'facilities'], 0, 'skeletons are preserved in <b>museums</b>.')]
R1L = ['‘Tree Planting Day’ celebration takes place in the sixth month.', 'Ameer went to a local hospital because he had a terrible back pain.',
       'Swimming helps with weight loss, burning 367 calories in 30 minutes.', 'Birds should not be kept at home. They should be free outside.']
R1B = [('A', 'We need to eat healthy food such as fruits and vegetables.'), ('B', 'Parrots, pigeons and doves prefer their natural habitat.'),
       ('C', 'People from different places plant trees in parks.'), ('D', 'It improves your sleep and helps you have a good night’s sleep.'),
       ('E', 'The doctor advised him to rest for three days.'), ('F', 'Therefore, if you swim every day you will lose weight easily.')]
R1A = [('C', 'Tree Planting Day → people plant trees'), ('E', 'hospital → the doctor advised him'), ('F', 'swimming → lose weight'), ('B', 'birds free outside → natural habitat')]
R2T = ['Dear Khalid,',
       'How are you doing? Thank you for your last email in May. I was really happy to read about your plans for the future. Now, it’s my turn to share my ideas on my dream job.',
       'In class, our English teacher asked us to write about the future jobs we would like to have when we finish school. I spent a lot of time thinking about this and even asked my mother to get her advice on what I should work in the future.',
       'I love Design. I always enjoy this subject and I often get excellent marks. My mother encouraged me to think about becoming a graphic designer and I love the idea. I hope to create amazing designs and work on exciting projects in the future.',
       'I feel so excited when I imagine myself studying at a design college in Oman. Staying close to my family is important to me, so I prefer to study here rather than going outside.',
       'That’s all about me! I’d like to hear from you soon.', 'Best wishes,<br>Nasser']
R2Q = [('When did Nasser get Khalid\'s email?', 'in May', ['may']), ('What did Nasser’s teacher tell his students to do? To …', 'write about future jobs', [['write', 'job']]),
       ('Who advised Nasser about his future job?', 'his mother', ['mother', 'mum']), ('Which subject does Nasser like?', 'Design', ['design']),
       ('What does he like to be in the future?', 'a graphic designer', ['graphic designer']), ('Where does Nasser want to study in the future?', 'a design college in Oman', ['oman'])]
W1 = ('Write at least <b>60 words</b> on the following topic: <b>“In the future, our life will be better and easier”</b>',
      '<p>Do you agree or not? Give your reasons.</p><p><i>Your writing should be clear, convincing and well-organised.</i></p>',
      ['Say clearly if you agree or disagree.', 'Give two or three reasons with examples (robots, transport, medicine, learning …).', 'Future: will + verb.', 'At least 60 words.'],
      'I agree that our life will be better and easier in the future. First, robots will do many jobs at home, like cleaning and cooking, so people will have more free time. Also, transport will be faster and safer. For example, electric cars will drive by themselves. In addition, doctors will find new medicine for many illnesses. However, we must use technology carefully. In conclusion, I think the future will be bright.',
      RUB_OP, 60)
W2 = ('Complete the following task. Write at least <b>60 words</b>: <b>“A Good Day at School.”</b>',
      '<ul><li>When was that day?</li><li>What did you do?</li><li>How was the weather?</li><li>Why was it good?</li><li>How did you feel?</li></ul><p><i>Your writing should be clear and well-organised.</i></p>',
      ['Answer all five questions.', 'Past simple: was, went, played, won …', 'Use time words: In the morning, Then, At the end of the day …', 'At least 60 words.'],
      'Last Tuesday was a good day at school. The weather was sunny and cool. In the morning, our class had a science trip to the school garden, and we planted some trees. After that, our team won the football match in the PE lesson. At the end of the day, my teacher gave me a certificate because I got full marks in the English test. I felt very proud and happy.',
      RUB_NAR, 60)


def exam():
    Q = build789('img/g7e-24s2pm/', 'You are going to hear five short texts about <b>life in the past</b>. Match the pictures with the texts. (There is ONE extra picture.)',
                 L1T, L1A, 'You are going to hear a talk about <b>Chinese New Year Celebration</b>. Choose the correct option.', L2Q, L2T,
                 GP, GQ, R1L, R1B, R1A, R2T, R2Q, W1, W2)
    return meta(7, 2024, 'pm', Q)
