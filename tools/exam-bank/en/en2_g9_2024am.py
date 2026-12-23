"""اللغة الإنجليزية · التاسع · ٢٠٢٤/٢٠٢٥ · الفصل الثاني · الدور الأول · مدارس الفترة الصباحية.
المصدر: زاويتي (ملف امتحانات التاسع ف٢ ٢٠٢٤/٢٠٢٥، ص ١–١٥: الامتحان ودليل التصحيح ونص الاستماع)."""
from s2en import meta, RUB_OP, RUB_NAR
from g789s2common import build789

L1T = ['We watched a great movie yesterday. The action scenes were exciting, and the sound made it feel real. Everyone stayed quietly enjoying it.',
       'Last week, I got to watch an amazing show. The performer was using a puppet and making funny sounds. The children enjoyed the show happily.',
       'While we were in the circus, the magician used his small stick to get a bird out of his hat. He played many interesting tricks, too.',
       'My brother and I attended an amazing concert last month. The singer’s voice filled the big hall, with music playing softly behind.',
       'The guest and the host sat at the table with a microphone in front of them. They shared some wonderful experiences. It was a nice podcast.']
L1A = ['A', 'D', 'E', 'C', 'B']
L2T = ['The Sultan Qaboos Grand Mosque is an attractive mosque, located in Muscat in Oman. It is the largest mosque in the country. It was built in 1994. It took six years. Sultan Qaboos opened the mosque in 2001. The mosque is a mix of traditional Islamic and modern architecture which shows Oman’s rich cultural heritage. The mosque was designed by an Iraqi architect called Muhammed Makiya.',
       'The mosque’s prayer hall is one of its main features. It can hold over 6,500 male worshippers, with a separate prayer room that accommodates 750 females. The hall is decorated with a beautiful Persian carpet, which is one of the largest handmade carpets in the world. It covers an area of 4200 square meters and weighs about 21 tons. It took four years to be made.',
       'The mosque does not have 1 or 2 minarets, but it has five. The tallest one stands 91 meters high, while the other four are 45 meters tall. Beside the main prayer hall and the minarets, the mosque has a big library and a lecture hall. Also, the mosque is surrounded with beautiful gardens with different flowers and fountains.',
       'Sultan Qaboos Grand Mosque is open for tourists from 8 am to 11 am from Saturday to Thursday. Visitors must dress modestly and follow the mosque’s rules to respect local customs and traditions.']
L2Q = [('Sultan Qaboos Grand Mosque was opened in ______.', ['1994', '2001', '2006'], 1, '«Sultan Qaboos <b>opened</b> the mosque in <b>2001</b>» (1994 is when building started).'),
       ('The mosque was designed by an architect from ______.', ['Bahrain', 'Kuwait', 'Iraq'], 2, '«designed by an <b>Iraqi</b> architect».'),
       ('The hall is decorated with a beautiful ______ carpet.', ['Omani', 'Persian', 'Turkish'], 1, '«a beautiful <b>Persian</b> carpet».'),
       ('This mosque has ______ minarets.', ['2', '4', '5'], 2, '«it has <b>five</b>».'),
       ('The mosque is open for tourists from ______ to Thursday.', ['Saturday', 'Sunday', 'Monday'], 0, '«from <b>Saturday</b> to Thursday».')]
GP = ['Getting a job requires planning. A good CV is needed when (1) for a job. People (2) to write clear and simple application letters, too. They must prove that they have the (3) to work well in a team. Also, many companies prefer hiring people (4) have experience. So, they should include (5) that show their previous experiences. Smart job seekers are (6) prepare well before the (7). Finally, some jobs require (8) to show qualifications. It is (9) to keep learning new skills. A person succeeds (10) he is fully prepared.']
GQ = [(['applying', 'reading', 'hunting'], 0, 'when <b>applying</b> for a job.'),
      (['should', 'must', 'have'], 2, '<b>have</b> to write (should/must are not followed by «to»).'),
      (['stages', 'skills', 'symbols'], 1, 'the <b>skills</b> to work well in a team.'),
      (['who', 'which', 'where'], 0, 'Relative pronoun for people → <b>who</b>.'),
      (['documents', 'employees', 'engines'], 0, 'include <b>documents</b> that show their experience.'),
      (['go', 'going to', 'going'], 1, 'are <b>going to</b> prepare.'),
      (['form', 'report', 'interview'], 2, 'prepare well before the <b>interview</b>.'),
      (['contracts', 'certificates', 'products'], 1, '<b>certificates</b> show qualifications.'),
      (['important', 'nervous', 'social'], 0, 'It is <b>important</b> to keep learning.'),
      (['what', 'why', 'when'], 2, 'A person succeeds <b>when</b> he is fully prepared.')]
R1L = ['The Great Wall of China has been a symbol of Chinese history for a long time.', 'Muna is an electrical engineer who works at a big company.',
       'Noor Aldeen Al-Salmi was an important Omani scholar in the 19th century.', 'Pottery is a part of Oman\'s rich cultural heritage.']
R1B = [('A', 'She wrote a lot of English stories as she studied English literature.'), ('B', 'It has been used for storing water and cooking. It is mainly made of clay and water.'),
       ('C', 'They have been doing research with their team in the history of Oman for two years.'), ('D', 'She studied at the University of Technology and Applied Sciences at the College of Engineering.'),
       ('E', 'He was born in the town of Rustaq and was educated by his father and other local scholars.'), ('F', 'It was built to protect states and empires from enemies. It is 21,196 kilometers long.')]
R1A = [('F', 'the Great Wall → built to protect states'), ('D', 'an engineer → studied at the College of Engineering'), ('E', 'an Omani scholar → born in Rustaq'), ('B', 'pottery → made of clay')]
R2T = ['Dear Sir or Madam,', '<b>Subject: Complaint About My Stay at Dark Star Hotel</b>',
       'I am writing to complain about my stay at Dark Star Hotel from March 10, 2025, to March 15, 2025. Unfortunately, my experience was very bad because of several issues.',
       'First, when I arrived, my room was not clean. The bed sheets were dirty, so I could not use them. There was a strong and unpleasant smell in the room. This made me feel very uncomfortable and ruined my stay at the hotel. The bathroom was not working, the tap was blocked. Can you imagine staying in a room without being able to use the bathroom?',
       'Second, the hotel receptionist was unhelpful in solving any of these problems. When I talked to her about them, she ignored my complaint and did not take any action. Additionally, the hotel was extremely noisy at night, making it difficult to sleep.',
       'Third, the hotel advertised some free services such as a swimming pool and internet. However, the swimming pool was closed for maintenance. Also, the Wi-Fi connection was very weak, and I was unable to use the internet properly. All those issues made my stay at the hotel terrible.',
       'I am writing this letter because I want to get my money back. I believe that I deserve it as the service was below standard. I hope you will ensure better services for future guests.',
       'I look forward to your quick response.', 'Sincerely,<br>Aysha Al Harthi']
R2Q = [('Who wrote the letter?', 'Aysha Al Harthi', ['aysha']), ('Which hotel did the writer stay at?', 'Dark Star Hotel', ['dark star']),
       ('Why couldn’t the writer use the bed sheets?', 'They were dirty', ['dirty']), ('Who did the writer talk to about the problems?', 'The (hotel) receptionist', ['receptionist']),
       ('What free services did the hotel offer but not provide?', 'swimming pool and internet', [['pool', 'internet'], ['pool', 'wi']]),
       ('What does the writer hope the hotel will do for future guests?', '(ensure) better services', ['better service'])]
W1 = ('Write at least <b>80 words</b> on the following topic: <b>“Knowing English is important for a tourist.”</b>',
      '<p>Do you agree or not? Give your reasons.</p><p><i>Your writing should be clear, convincing and well-organised.</i></p>',
      ['Say clearly if you agree or disagree.', 'Give three reasons with examples (communication, directions, safety, culture …).', 'Linking words: First, … Moreover, … However, … In conclusion, …', 'At least 80 words.'],
      'I strongly agree that knowing English is important for a tourist. First, English is spoken in most countries, so it helps tourists communicate with people at airports, hotels and restaurants. Second, signs, maps and timetables are often written in English, so tourists can find their way easily without getting lost. Moreover, if a tourist has a problem, such as losing a passport or feeling ill, English helps him ask for help quickly. Finally, speaking English helps tourists make new friends and learn about other cultures. In conclusion, English makes travelling easier, safer and more enjoyable.',
      RUB_OP, 80)
W2 = ('Complete the following task. Write at least <b>80 words</b>.',
      '<p>Write about the best film you watched last month. Include what it was about, where you watched it, who was with you, how you felt, and why you liked it.</p><p><i>Your writing should be clear and well-organised.</i></p>',
      ['Cover all five points: the story, the place, the people with you, your feelings and your reasons.', 'Past simple and past continuous: watched, was about, were sitting …', 'Use adjectives: exciting, moving, funny, amazing …', 'At least 80 words.'],
      'Last month, I watched an amazing film called “The Lost Desert”. It was about a group of young explorers who got lost in the Empty Quarter and tried to find their way home. I watched it at the cinema in Muscat with my older brother and two cousins. During the film, we were sitting at the edge of our seats because the scenes were exciting. At the end, I felt happy and proud of the brave characters. I liked it because it taught me teamwork and never giving up.',
      RUB_NAR, 80)


def exam():
    Q = build789('img/g9e-24s2am/', 'You are going to hear five short texts about <b>different shows</b>. Match the pictures with the texts. (There is ONE extra picture.)',
                 L1T, L1A, 'You are going to hear a text about <b>Sultan Qaboos Grand Mosque</b>. Choose the correct option.', L2Q, L2T,
                 GP, GQ, R1L, R1B, R1A, R2T, R2Q, W1, W2)
    return meta(9, 2024, 'am', Q)
