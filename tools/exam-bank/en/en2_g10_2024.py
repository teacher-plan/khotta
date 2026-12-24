"""اللغة الإنجليزية · العاشر · ٢٠٢٤/٢٠٢٥ · الفصل الثاني · الدور الأول (First Session).
المصدر: ملف امتحانات العاشر ف٢ ٢٠٢٤/٢٠٢٥، ص ١–٢٢: الامتحان (١–١٣) ونص الاستماع (١٤–١٥) ودليل التصحيح (١٦–٢٢)."""
from s2en1012 import meta, mcs, yn, short, wr, say, sec, RUB_OP, RUB10

L1S = say([('Sarah', 'Today, we have Mr. Ahmed, the founder of Tech Oman company. Welcome to our show Ahmed!'),
           ('Ahmed', 'Thanks, Sarah! I’m glad to be here.'),
           ('Sarah', 'So, Ahmed tell us about Tech Oman. What do you do?'),
           ('Ahmed', 'Actually, unlike other companies that work on mobile apps and educational technology, we in Tech Oman, focus on 3D printing and creating 3D-printed models.'),
           ('Sarah', 'That’s exciting! Let’s talk about how Tech Oman started?'),
           ('Ahmed', 'Well, my interest in technology began during high school in 2008. I later studied at the College of Technology in 2010. At that time, 3D printing was unknown in Oman and it was a chance for myself and my friends to introduce it. Therefore, we officially started Tech Oman in 2015.'),
           ('Sarah', 'How do people get to know about your company?'),
           ('Ahmed', 'We sometimes use advertisements such as newspapers and social media. However, we depend mainly on our official website to market the company’s products and attract new customers.'),
           ('Sarah', 'And how many members are there in Tech Oman so far?'),
           ('Ahmed', 'We started the company with just three members. After five years the number increased to 10 and today our team has 18 members.'),
           ('Sarah', 'That’s amazing! Now, tell us about the major challenges you faced.'),
           ('Ahmed', 'Strangely enough, it wasn’t about receiving funds or following rules. The real challenge was getting equipment. Very few companies made the machines we needed; therefore, waiting for them to be delivered delayed our operations.'),
           ('Sarah', 'Have you got any future plans that you can share with us?'),
           ('Ahmed', 'Well, started in Oman, in 2015, we reached Bahrain and Kuwait markets in 2020. We’re aiming to operate in Qatar by 2026.'),
           ('Sarah', 'What do you enjoy most about your work?'),
           ('Ahmed', 'Of course, earning a lot of money and reaching different markets makes me happy, but what I enjoy the most is creating 3D models to create real solutions.'),
           ('Sarah', 'Great! Thanks, Ahmed, for spending your valuable time with us today!'),
           ('Ahmed', 'My pleasure!')])
L1Q = [('1. Tech Oman company specialises in ______.', ['educational technology', '3D printing', 'mobile apps'], 1, '«we in Tech Oman, focus on <b>3D printing</b>» (unlike other companies that work on mobile apps and educational technology).'),
       ('2. The company was officially founded in ______.', ['2008', '2010', '2015'], 2, '«we officially started Tech Oman in <b>2015</b>».'),
       ('3. The company attracts new customers mainly through its ______.', ['social media', 'website', 'newspaper'], 1, '«we depend mainly on our official <b>website</b>».'),
       ('4. Now, there are ______ members working in Tech Oman company.', ['3', '10', '18'], 2, '«today our team has <b>18</b> members».'),
       ('5. The company’s biggest challenge was ______.', ['following rules', 'getting equipment', 'receiving funds'], 1, '«The real challenge was <b>getting equipment</b>».'),
       ('6. Tech Oman company is planning to operate in ______ by 2026.', ['Qatar', 'Bahrain', 'Kuwait'], 0, '«We’re aiming to operate in <b>Qatar</b> by 2026» (Bahrain and Kuwait were reached in 2020).'),
       ('7. The most exciting part of Ahmed’s job is ______.', ['reaching other markets', 'earning more money', 'creating 3D models'], 2, '«what I enjoy the most is <b>creating 3D models</b>».')]
L2S = say(['A young boy, called James Patterson loved to read books more than anything else. He was born in New York in 1947. Unlike many authors, James never dreamed of writing books himself. After school, he went to university to study English and then he found a job in an advertising company.',
           'Life took an unexpected turn when James wrote his first book in 1976, called ‘The Thomas Berryman Number’, which won a big award! But even with that success, James continued working in advertising. He wrote his stories in his free time, almost as a hobby.',
           'As he was best known for writing crime novels, something incredible happened. He published ‘Along Came a Spider’ in 1993. This was the very first novel about Alex Cross, a brilliant detective who solves tough crimes. The novel became so popular that James decided to quit his advertising job and dedicated himself entirely to writing books. His stories were easy to read because they were short.',
           'James has written more bestselling books than any other author in the world! He actually holds a Guinness World Record as he has written over 200 books! Sometimes he worked with other writers to create new stories as well. Although his books attracted adults, children and teenagers, titles like ‘Maximum Ride’ were specifically loved by teenagers all over the world.',
           'Beyond his successful writing career, James actively supports education. He helped schools and libraries by donating millions of free stories to encourage children to read. In 2023, he started a programme called “Read Bright” to help children in villages access books as he always says, “Reading can change your life”. James Patterson’s story is a wonderful example of how hard work and passion can make dreams come true.'])
L2A = [('Where was James Patterson born?', 'New York / NY', ['new york']),
       ('When was his first book written?', '1976', ['1976', 'seventy six', 'seventysix']),
       ('What type of novels was James famous for?', 'Crime (novels)', ['crime']),
       ('Why were his stories easy to read? Because ______', '(They were) short', ['short'])]
L2B = [('James has written more than 200 books.', 1, '«he has written over 200 books».'),
       ('Only adults were interested in his book ‘Maximum Ride’.', 0, '«‘Maximum Ride’ were specifically loved by teenagers».'),
       ('He donated millions of free stories to schools and libraries.', 1, '«donating millions of free stories».'),
       ('His programme “Read Bright” helped many children in villages.', 1, '«“Read Bright” to help children in villages access books».')]

VP = ['Space travel is becoming popular as more companies (1) new rockets into space. Many rich individuals dream of exploring distant (2). Specialised companies train them how to be safe and (3) mistakes in space. Some people are ready to pay a lot of money to have such experience. However, others might feel (4) when they start floating. Despite these challenges, the (5) for space tourism keeps growing as many people want to explore new horizons like space.']
VQ = [('Blank (1):', ['move', 'launch', 'travel'], 1, 'companies <b>launch</b> new rockets into space.'),
      ('Blank (2):', ['planets', 'tunnels', 'panels'], 0, 'exploring distant <b>planets</b>.'),
      ('Blank (3):', ['succeed', 'persuade', 'avoid'], 2, 'be safe and <b>avoid</b> mistakes.'),
      ('Blank (4):', ['dizzy', 'active', 'violent'], 0, 'feel <b>dizzy</b> when they start floating.'),
      ('Blank (5):', ['decision', 'passion', 'direction'], 1, 'the <b>passion</b> for space tourism keeps growing.')]
GP = ['<b>Haya:</b> Hey Tom, I would like to go on a trip to the mountains. Have you ever (1) there before?',
      '<b>Tom:</b> No, I haven\'t. But I am (2) to go hiking next summer.',
      '<b>Haya:</b> Oh, that\'s interesting! I used to live in a small town near the mountains. It (3) amazing growing up there!',
      '<b>Tom:</b> That sounds incredible! Do you know (4) good hiking paths there? I’m a bit of beginner.',
      '<b>Haya:</b> Absolutely! I could (5) you some recommendations.',
      '<b>Tom:</b> Fantastic, I\'m really excited about it.']
GQ = [('Blank (1):', ['be', 'been'], 1, 'Present perfect: Have you ever <b>been</b> …?'),
      ('Blank (2):', ['planning', 'plan'], 0, 'Present continuous for future plans: I am <b>planning</b> to go.'),
      ('Blank (3):', ['were', 'was'], 1, '«It» is singular → It <b>was</b> amazing.'),
      ('Blank (4):', ['some', 'any'], 1, 'Questions use <b>any</b>: Do you know any …?'),
      ('Blank (5):', ['give', 'gave'], 0, 'Modal + base form: could <b>give</b>.')]

R1T = ['The Japanese diet is famous for its fresh ingredients. It is one of the healthiest diets in the world. People enjoy meals that are simple, fresh and full of flavour. This way of eating uses natural food and avoids packaged or fried food. Traditional markets in Japan such as Tsukiji market, sell fresh fish, fruit and vegetables every day. For example, a piece of tuna costs around $10 per kilogramme, while salad spinach is about $2 per kilogramme and fresh fruit like apples cost around $4 per kilogramme.',
       'In addition to eating fresh products, Japanese people often drink green tea for its health benefits. It is enjoyed at different times of the day for different purposes, such as for energy in the morning or to feel refreshed at work. However, they most often drink green tea after big meals. There are various types of green tea in Japan, each with its own special taste. Sencha is the most common and has a mild taste. Matcha is a powdered tea known for its grassy taste, while Hojicha is a roasted green tea that offers a unique smoky flavour.',
       'White rice remains an essential food in the traditional Japanese diet. It is enjoyed every day across the country. However, each region in Japan has its own special dishes. For example, Miso soup is enjoyed in Kyoto, where it is served with tofu and seaweed. In Osaka, pickled vegetables are common, and in Hokkaido, fresh salmon is very popular. In rural areas, many Japanese people grow their own vegetables which makes their food fresh and cheap.',
       'Fish and seafood are also important in the Japanese diet. Common fish like tuna is used in sushi and grilled dishes. In coastal areas, seafood dishes like "kaisendon", a flavorful rice bowl topped with fresh tuna and shrimp, are widely enjoyed. Another famous seafood in the Japanese diet is called “Ichigoni”. It is a crab dish and is served with a tasty a clear soup. It is often enjoyed as a special dish in coastal areas where plenty of fresh crab is available.',
       'The Japanese diet is more than just food. It is a lifestyle that encourages balance between the body and the mind. Studies show that people who follow this diet have fewer heart diseases and live longer. In Okinawa, a region in southern Japan, many people live over 100 years. The Japanese diet inspires people worldwide to have healthier habits and enjoy longer lives.']
R1Q = [('1. The Japanese diet mainly focuses on ______ food.', ['packaged', 'natural', 'fried'], 1, '«This way of eating uses <b>natural</b> food and avoids packaged or fried food».'),
       ('2. In the Tsukiji market, the price of a kilogramme of tuna is about ______.', ['$2', '$4', '$10'], 2, '«a piece of tuna costs around <b>$10</b> per kilogramme».'),
       ('3. Japanese people mostly drink green tea ______.', ['in the morning', 'during work hours', 'after big meals'], 2, '«they most often drink green tea <b>after big meals</b>».'),
       ('4. The most popular type of green tea in Japan is ______.', ['Matcha', 'Sencha', 'Hojicha'], 1, '«<b>Sencha</b> is the most common».'),
       ('5. The main food in the traditional Japanese diet is ______.', ['white rice', 'Miso soup', 'seaweed'], 0, '«<b>White rice</b> remains an essential food».'),
       ('6. In Japan, the city of ______ is known for fresh salmon.', ['Kyoto', 'Osaka', 'Hokkaido'], 2, '«in <b>Hokkaido</b>, fresh salmon is very popular».')]
R1B = [('Sushi is often made with ______ fish.', 'tuna', ['tuna']),
       ('Ichigoni is a crab dish enjoyed in ______ areas in Japan.', 'coastal', ['coast']),
       ('People who follow the Japanese diet have lower ______ problems.', 'heart / health (disease)', ['heart', 'health']),
       ('In Okinawa, many people live more than a ______ years.', '100 / one hundred', ['100', 'hundred'])]
R2T = ['Hans Andersen was one of the world’s most famous fairy tales’ writers. He was born on April 2nd, 1805, in Denmark. His father was a shoemaker and his mother worked as a housekeeper. The family was very poor and they lived in a small, old house. As a child, Andersen loved reading books and listening to his father telling fairy tales. However, when his father died in 1816, Andersen had to start working at the age of 11 to help his family.',
       'When he was 14 years old, Andersen travelled from Odense city to Copenhagen, the capital of Denmark, with only a few coins. He wanted to become an actor, so he applied to the Royal Danish Theatre. Although he did not get the job, a kind director helped him join a school to get arts lessons in literature and drama. In 1828, at the age of 23, Andersen passed his Arts exams and started writing fairy tales.',
       'Andersen loved writing and he wrote 156 fairy tales that are known all over the world. One of his best-known tales is The Ugly Duckling, published in 1843. It is about a little bird that is treated badly because it looks different but later it grows into a beautiful swan. Another well-known tale is The Little Match Girl, published in 1845. It tells the tragic story of a poor girl selling matches on a cold December night. She has no shoes or warm clothes, and the story reflects the struggles of poor children in Denmark at that time. It is believed that about 6000 copies of this story were sold during Andersen’s lifetime.',
       'Andersen became famous and earned a lot of money from his books. By the 1850s, he was one of Denmark’s most successful writers, earning up to 4000 US dollars per book. He travelled to many countries and met famous authors such as Wilhelm Grimm in Germany and Charles Dickens in England. After years of success, Andersen died on August 4th, 1875, in Copenhagen. Later, in 1913, a statue of The Little Mermaid in Copenhagen was built to honour his work. His birthday, April 2nd, is now celebrated globally as International Children\'s Book Day.']
R2A = [('Where was Andersen born?', '(in) Denmark', ['denmark']),
       ('Why did he start working at an early age?', 'to help his family / because his father died / his family was very poor', ['help', 'father died', 'died', 'poor']),
       ('Which job did he apply for in the Royal Danish Theatre?', '(an) actor', ['actor']),
       ('How old was Andersen when he passed his Arts exams?', '23 (years old) / twenty-three', ['23', 'twenty three', 'twentythree']),
       ('How many fairy tales did he write?', '156 / one hundred fifty-six', ['156', 'fifty six', 'fiftysix']),
       ('Which of Andersen’s tales was published in 1843?', 'The Ugly Duckling', ['ugly duck'])]
R2B = [('During Andersen’s lifetime, no copies of The Little Match Girl tale were sold.', 0, '«about 6000 copies of this story were sold during Andersen’s lifetime».'),
       ('Andersen earned a lot of money from writing fairy tales.', 1, '«Andersen became famous and earned a lot of money from his books».'),
       ('Andersen met famous authors like Wilhelm Grimm in Germany.', 1, '«met famous authors such as Wilhelm Grimm in Germany».'),
       ('The Little Mermaid statue was built in 1875.', 0, '«in 1913, a statue of The Little Mermaid … was built» (1875 is the year he died).')]


def psg(T):
    return '<div class="psg">' + ''.join(f'<p>{p}</p>' for p in T) + '</div>'


def exam():
    Q = []
    Q += mcs('Listening 1 · Items 1–7', 'You are going to hear an interview with Mr. Ahmed the founder of Tech Oman. Choose the correct option.', L1Q, sayit=L1S)
    Q.append(short('Listening 2 · Task One · Items 8–11', 'You are going to hear a biography about James Patterson. Write a short answer (not more than FOUR WORDS or a NUMBER).', L2A, sayit=L2S, n0=8))
    Q.append(yn('Listening 2 · Task Two · Items 12–15', 'Listen. Decide whether each statement is True or False.', L2B, sayit=L2S, n0=12))
    Q += mcs('Vocabulary · Items 1–5', 'For each item, choose the correct option.', VQ, psg=VP)
    Q += mcs('Grammar · Items 1–5', 'For each item, choose the correct option.', GQ, psg=GP)
    Q += mcs('Reading 1 · Task One · Items 1–6', 'Read the text. Then, choose the correct option.', R1Q, extra=psg(R1T))
    Q.append(short('Reading 1 · Task Two · Items 7–10', 'Complete the missing words (not more than TWO WORDS or a NUMBER).', R1B, extra=psg(R1T), n0=7))
    Q.append(short('Reading 2 · Task One · Items 11–16', 'Read the text. Write a short answer (not more than FOUR WORDS or a NUMBER).', R2A, extra=psg(R2T), n0=11))
    Q.append(yn('Reading 2 · Task Two · Items 17–20', 'Decide whether each statement is True or False.', R2B, extra=psg(R2T), n0=17))
    Q.append(wr('Writing 1', 5, 'Write at least <b>80 words</b> on the following topic:',
                '<p><b>‘All students in Oman should use school buses only’</b></p><p>Do you agree or not? Give your reasons.</p><p><i>Your writing should be clear, convincing and well-organised.</i></p>',
                ['Say clearly if you agree or disagree.', 'Give two or three reasons with examples (safety, traffic, cost, the environment, time …).', 'Linking words: First, … Moreover, … However, … In conclusion, …', 'At least 80 words.'],
                'I partly agree that all students in Oman should use school buses only. First, school buses are safe because they are driven by trained drivers who follow strict rules. Second, if all students use buses, there will be less traffic near schools in the morning, so the roads will be safer and less crowded. Moreover, buses save money for families and reduce pollution. However, some students live very close to school or have special needs, so they should be allowed to walk or come with their parents. In conclusion, school buses should be the main way to school, but not the only one.',
                RUB_OP, 80))
    Q.append(wr('Writing 2', 10, 'Complete the following task. Write at least <b>100 words</b>.',
                '<p><b>Situation:</b> Your friend Salim/Salma wants to start a new business, but he/she needs ideas.</p><p><b>Task:</b> Write an email to your friend Salim/Salma. In your email include the following:</p><ul><li>Recommend a business idea.</li><li>Explain why it is a good idea.</li><li>Provide advice on starting a business.</li></ul><p><i>Your writing should be clear and well-organised.</i></p>',
                ['Start with a greeting (Dear Salim,) and end with a closing (Best wishes, …).', 'Cover all three points: the idea, why it is good, and advice.', 'Useful language: I recommend …, You could …, It is a good idea because …, Make sure you …', 'At least 100 words.'],
                'Dear Salim,<br><br>I hope you are well. I heard that you want to start a new business, so I would like to share an idea with you. I recommend opening a small home bakery that sells healthy Omani sweets and bread online.<br><br>This is a good idea because many people today want healthy food, and they prefer ordering from home. Also, you are excellent at cooking, and you do not need a lot of money to start.<br><br>Here is some advice. First, make a simple plan and decide your prices. Second, create a social media page to advertise your products. Finally, start small, listen to your customers and improve step by step.<br><br>Good luck!<br>Best wishes,<br>Ahmed',
                RUB10, 100, rows=12))
    return meta(10, 2024, Q)
