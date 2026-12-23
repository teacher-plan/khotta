"""اللغة الإنجليزية · التاسع · ٢٠٢٤/٢٠٢٥ · الفصل الثاني · الدور الأول · مدارس الفترة المسائية.
المصدر: زاويتي (ملف امتحانات التاسع ف٢ ٢٠٢٤/٢٠٢٥، ص ١٦–٣٠: الامتحان ودليل التصحيح ونص الاستماع)."""
from s2en import meta, RUB_OP, RUB_NAR
from g789s2common import build789

L1T = ['The quiz show was amazing yesterday. The players had to answer hard questions. Everyone was excited to know the winner. Finally, one person got the prize!',
       'Last week, I attended a fantastic concert. The music was loud, and the lead singer\'s voice filled the whole place. I really enjoyed it.',
       'It was the first time for me to be in the opera. The performance was strong. The musicians played very well. Everyone was listening quietly.',
       'I watched a YouTube interview where the host asked some nice questions. The guest answered them happily, sharing some of his interesting stories.',
       'In this show, the performer was wearing puppets on his fingers, making funny sounds. The children laughed and enjoyed the performance.']
L1A = ['C', 'A', 'F', 'D', 'B']
L2T = ['Muttrah Market is one of Oman’s oldest and most famous markets. It is located in Muscat which is the capital city of Oman. It has been a major trading center for over 200 years due to its location on trade routes between India and China.',
       'The market is called the "Market of Darkness" because of its narrow paths and low ceilings, which block the sunlight. It has two main gates, the first one facing the Sea of Oman and the other one leading to the old city. The market’s design reflects traditional Omani architecture, preserving its historic charm.',
       'Muttrah Market is divided into six different sections, offering a variety of goods. For example, visitors can find and buy Omani traditional items, silverware and handicrafts like khanjars and jewelry. That makes it a great place to experience Omani culture and heritage.',
       'Besides shopping, the market offers a lively atmosphere with its mix of sights, sounds, and aromas. Tourists can explore the busy passages, enjoy the view of the port, and walk along the beautiful Muttrah Corniche. Since the market is near Sultan Qaboos Port, visitors can see large, wonderful ships carrying goods or tourists.',
       'Muttrah Market is a must-visit destination for those looking to experience Oman’s rich history, culture, and traditional shopping.']
L2Q = [('Muttrah Market has been a trading center for over ______ years.', ['20', '200', '2000'], 1, '«for over <b>200</b> years».'),
       ('Narrow paths and low ______ block the sunlight in the market.', ['gates', 'walls', 'ceilings'], 2, '«narrow paths and low <b>ceilings</b>, which block the sunlight».'),
       ('Muttrah Market consists of ______ different sections.', ['five', 'six', 'seven'], 1, '«divided into <b>six</b> different sections».'),
       ('In the market, tourists can buy traditional items, handicrafts and ______.', ['labware', 'software', 'silverware'], 2, '«traditional items, <b>silverware</b> and handicrafts».'),
       ('Tourists can see big, beautiful ______ carrying goods there.', ['ships', 'trucks', 'planes'], 0, '«large, wonderful <b>ships</b> carrying goods».')]
GP = ['Before a trip, travellers need to (1) their accommodation early. They (2) take necessary items and keep everything in a big (3). Good tourists are people (4) plan for their trips. They know how (5) to check the weather before packing. They also have (6) be respectful to local traditions. No matter (7) they go, tourists should behave (8). By visiting famous landmarks, tourists learn about new (9). A journey is better (10) everything is organized.']
GQ = [(['write', 'book', 'travel'], 1, '<b>book</b> their accommodation.'),
      (['should', 'have', 'has'], 0, 'Modal + base verb: They <b>should</b> take …'),
      (['ticket', 'guide', 'suitcase'], 2, 'keep everything in a big <b>suitcase</b>.'),
      (['who', 'why', 'which'], 0, 'people <b>who</b> plan.'),
      (['traditional', 'majestic', 'important'], 2, 'They know how <b>important</b> (it is) to check the weather.'),
      (['to', 'in', 'off'], 0, 'have <b>to</b> be respectful.'),
      (['where', 'while', 'whatever'], 0, 'No matter <b>where</b> they go.'),
      (['loudly', 'politely', 'angrily'], 1, 'behave <b>politely</b>.'),
      (['guests', 'cultures', 'passports'], 1, 'learn about new <b>cultures</b>.'),
      (['when', 'will', 'how'], 0, 'better <b>when</b> everything is organised.')]
R1L = ['Fatima likes photography, especially natural places.', 'Suhar Fort is in the coastal city of Suhar.',
       'You should read about any country’s culture before travelling to it.', 'Ahmed Bin Majed was a famous Omani sailor and explorer.']
R1B = [('A', 'Reading about the rules and the customs gives you a better understanding of that country.'), ('B', 'He is known as the "Lion of the Sea" due to his experience in the Arabian Sea and the Indian Ocean.'),
       ('C', 'She studies all the time for the final exams next June at Sultan Qaboos University.'), ('D', 'It is a symbol of Oman\'s rich history. It attracts visitors who are interested in Oman\'s ancient history.'),
       ('E', 'So, she spends most of her time taking photos of the mountains and the wadis in her village.'), ('F', 'They are great chess players. They got the first place in their school last year.')]
R1A = [('E', 'photography → taking photos of the mountains'), ('D', 'Suhar Fort → a symbol of Oman\'s history'), ('A', 'read about culture → rules and customs'), ('B', 'a sailor → the Lion of the Sea')]
R2T = ['Dear Mr. Hassan,',
       'I hope you are doing well. I am writing to nominate my colleague, Khalid, for the Best Worker of the Year award. I believe he deserves this award because he is hard-working, responsible, and always helps others.',
       'Khalid has been with the company for seven years, and during this time, he has proven to be a very reliable employee. He always comes to work on time and finishes his tasks well. He stays calm under pressure and supports his team whenever needed. Above all, his critical thinking skills make him very important to the company.',
       'Khalid is also polite and respectful. He treats everyone kindly and is always ready to help. That most important quality and what makes him a great team member is his positive attitude.',
       'In terms of appearance, his neat look shows that he takes his job seriously. Khalid always wears clean and professional clothes. He looks organised and tidy every day.',
       'Khalid also has many creative ideas. He suggests new ways to improve our work and make our team more successful. He enjoys learning and sharing his knowledge with others. His latest idea about social media marketing was the best this year.',
       'For all these reasons, I strongly recommend Khalid for this award. He is a great worker and a good example for everyone. Thank you for reading my letter.', 'Faithfully,<br>Ahmed']
R2Q = [('Who is the email to?', 'Mr. Hassan', ['hassan']), ('How long has Khalid been with the company?', 'Seven / 7 years', ['seven', '7']),
       ('Why is Khalid important to the company?', 'his critical thinking skills', ['critical thinking']), ('What quality makes Khalid a great team member?', 'his positive attitude', ['positive attitude']),
       ('What does Khalid\'s appearance show in his job?', 'He takes his job seriously', ['serious']), ('What was Khalid\'s best idea about?', 'Social media marketing', ['social media'])]
W1 = ('Write at least <b>80 words</b> on the following topic: <b>“A picnic in the mountains is better than a picnic by the sea.”</b>',
      '<p>Do you agree or not? Give your reasons.</p><p><i>Your writing should be clear, convincing and well-organised.</i></p>',
      ['Say clearly if you agree or disagree.', 'Give three reasons with examples (weather, activities, views, safety …).', 'Linking words: First, … Moreover, … On the other hand, … In conclusion, …', 'At least 80 words.'],
      'I agree that a picnic in the mountains is better than a picnic by the sea. First, the weather in the mountains, like Jabal Akhdar and Jabal Shams, is cool and fresh, even in summer, while the beach is often hot and humid. Second, there are many activities to do there, such as hiking, climbing and camping under the stars. Moreover, the views of the valleys and old villages are amazing. On the other hand, the sea is nice for swimming, but it is very crowded at weekends. In conclusion, I prefer the mountains for a relaxing picnic.',
      RUB_OP, 80)
W2 = ('Complete the following task. Write at least <b>80 words</b>.',
      '<p>Write a story about a school trip to a historic place in Oman. Include where it was, who you went with, what you saw there and how you felt.</p><p><i>Your writing should be clear and well-organised.</i></p>',
      ['Cover all four points: the place, the people, what you saw and your feelings.', 'Past simple: went, visited, saw, learnt, felt …', 'Use time words: In the morning, When we arrived, After that, At the end of the day …', 'At least 80 words.'],
      'Last month, our school organised a trip to Nizwa Fort. I went with my classmates and two of our teachers. We left school early in the morning by bus and arrived at nine o’clock. First, we climbed the huge round tower and enjoyed the view of the palm trees and the old market. Then, a guide showed us old weapons, coffee pots and secret rooms, and he told us about the history of the fort. After that, we visited the souq and bought some dates. I felt proud of our history, and it was an unforgettable trip.',
      RUB_NAR, 80)


def exam():
    Q = build789('img/g9e-24s2pm/', 'You are going to hear five short texts about <b>different shows</b>. Match the pictures with the texts. (There is ONE extra picture.)',
                 L1T, L1A, 'You are going to hear a text about <b>Muttrah Market</b>. Choose the correct option.', L2Q, L2T,
                 GP, GQ, R1L, R1B, R1A, R2T, R2Q, W1, W2)
    return meta(9, 2024, 'pm', Q)
