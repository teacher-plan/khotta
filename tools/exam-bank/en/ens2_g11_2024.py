"""اللغة الإنجليزية (اختياري) · الحادي عشر · ٢٠٢٤/٢٠٢٥ · الفصل الثاني · الدور الأول (First Session).
المصدر: ملف امتحانات الحادي عشر الاختياري ف٢ ٢٠٢٤/٢٠٢٥: الامتحان ص ١–١٣ ونص الاستماع ص ١٤–١٥ ودليل التصحيح ص ١٦–٢٢."""
from s2en1012 import mcs, short, wr, say, sec
from ens1112 import meta, RUB_REP10, RUB_OP10


def psg(T):
    return '<div class="psg">' + ''.join(f'<p>{p}</p>' for p in T) + '</div>'


L1S = say([('Customer', 'Hi! I’m looking for a gift for my sister, but at a reasonable price.'),
           ('Shop Assistant', 'Sure! May I ask what is the gift for? I mean is it her wedding, graduation, or something else?'),
           ('Customer', 'It’s her birthday. She’s turning 25 this weekend.'),
           ('Shop Assistant', 'I see! Do you already have something in mind for the gift?'),
           ('Customer', 'Not yet. I’ve checked your Instagram account to see all the options you have, but I couldn’t decide. My friend said that it’s better if I come to the shop and see the products in person.'),
           ('Shop Assistant', 'Well, in that case, I suggest that you walk around the shop for a few minutes. You might find a suitable gift.'),
           ('Customer', 'Thanks, I will. My sister is addicted to shopping. She loves classic watches and, of course, fashion clothes. But her favourite products are always skincare items.'),
           ('Shop Assistant', 'You can find many skincare options over there.'),
           ('Customer', 'Yes, I can see them, but I think I’d rather buy her a handbag this time.'),
           ('Shop Assistant', 'Well, handbags are always a great choice! We have top handbag brands like Michael Kors, Kate Spade, and Coach. And you’re lucky, they’re all on sale for a limited time!'),
           ('Customer', 'Great! but if I’m not mistaken, her current handbag is from Coach, so I think I’ll buy her Kate Spade handbag.'),
           ('Shop Assistant', 'Kate Spade is a great brand! But what colour do you prefer?'),
           ('Customer', 'I think I’ll go for beige.'),
           ('Shop Assistant', 'I’m sorry, it’s unavailable. This handbag model comes in only two colours: pink and black, but at the moment, even pink is out of stock.'),
           ('Customer', 'That’s okay. I’ll take the black one. How much does it cost?'),
           ('Shop Assistant', 'The regular price is between $200 and $250, but with our special offer, the handbag will cost you just $180.'),
           ('Customer', 'That’s a real bargain!'),
           ('Shop Assistant', 'It’s indeed. Our shop also offers free gift wrapping and a personalized note as well.'),
           ('Customer', 'I really appreciate that. I’m sorry but I’ve just remembered that I need to make a quick call. I’ll come back in about 10 minutes.'),
           ('Shop Assistant', 'Sure, madam! Your gift will be ready in just 5 minutes. We’ll be waiting for you to finish your call.'),
           ('Customer', 'Thanks. And one more thing. I will pay with a credit card as I don’t have any cash with me right now.'),
           ('Shop Assistant', 'No problem. And if you don’t mind, we’d really appreciate it if you could rate our service on the app store.'),
           ('Customer', 'Absolutely! You deserve a 5-star rating for your excellent service.'),
           ('Shop Assistant', 'Thank you so much.')])
L1Q = [('1. The customer is looking for a gift for her sister\'s ______.', ['wedding', 'birthday', 'graduation'], 1, '«It’s her <b>birthday</b>».'),
       ('2. The shop assistant suggested that the customer ______ to find a suitable gift.', ['check Instagram', 'ask a friend', 'walk around the shop'], 2, '«I suggest that you <b>walk around the shop</b> for a few minutes».'),
       ('3. The customer said that her sister’s favourite products are ______.', ['skincare items', 'watches', 'clothes'], 0, '«her favourite products are always <b>skincare items</b>».'),
       ('4. The customer decided to buy a handbag from the ______ brand.', ['Coach', 'Michael Kors', 'Kate Spade'], 2, '«I think I’ll buy her <b>Kate Spade</b> handbag» (her current one is from Coach).'),
       ('5. The available colour for the handbag is ______.', ['beige', 'black', 'pink'], 1, 'Beige is unavailable and pink is out of stock: «I’ll take the <b>black</b> one».'),
       ('6. The cost of the handbag is ______ with the special offer.', ['$180', '$200', '$250'], 0, '«with our special offer, the handbag will cost you just <b>$180</b>».')]
L1B = [('7. The shop offers free gift wrapping and a personalized note.', 1, '«Our shop also offers free gift wrapping and a personalized note».'),
       ('8. The gift will be ready in 10 minutes.', 0, '«Your gift will be ready in just <b>5 minutes</b>» (10 minutes is the customer’s call).'),
       ('9. The customer will pay in cash.', 0, '«I will pay with a <b>credit card</b> as I don’t have any cash».'),
       ('10. The customer is happy about the shop service.', 1, '«You deserve a 5-star rating for your excellent service».')]
L2S = say(['The Alhambra Palace is probably the most famous Islamic building in Spain. It’s almost 800 years old. It represents an amazing example of Andalusian architecture. This palace was built by Ibn al-Ahmar who ruled from 1238 to 1273. The name “Alhambra” means “The Red One” in Arabic. It was called that because its walls look red when the sun goes down. The palace was the official government center, where the rulers controlled the whole country. But some people disagreed with building the palace because it was very expensive.',
           'It’s estimated that the building of the Alhambra Palace took 12 years. The Alhambra was not just a palace but also a small city and a fortress. It was home to the Muslim rulers of Granada and their advisors and ministers as well. The palace includes many famous parts which tourists can visit like beautiful gardens, and old mosques.',
           'One of the most impressive features of the Alhambra is its wonderful decoration. The columns are covered with Arabic writings, geometric patterns, and floral designs. These decorations show the great skill of the artists and architects of that time. The walls are also beautifully decorated with wood and colorful tiles.',
           'The Alhambra Palace was the official center of the Nasrid dynasty, which ruled parts of Spain for about 200 years. The Nasrid dynasty rule of the country ended in 1492. After that, King Ferdinand and his wife Queen Isabella decided to make the Alhambra as the royal palace for the Spanish kings and their families. Unfortunately, over the years, parts of the palace were changed, and some areas were damaged.',
           'Today, the Alhambra is a UNESCO World Heritage Site. It’s also Spain\'s most visited tourist attraction. Last year, the Alhambra Palace received over two million visitors from around the world. This means that the Alhambra Palace is even more visited than the famous Prado Museum in Madrid.',
           'Visitors should book tickets in advance because the number of visitors allowed to enter the place is limited each day. The palace is open to visitors all year. However, it’s recommended that the best time to visit it is in spring or summer. Finally, the Alhambra Palace is one of those rare places that everyone should experience and visit at least once in their lifetime.'])
L2A = [('How old is the Alhambra Palace?', '(almost) 800 years', ['800', 'eight hundred']),
       ('Who built the Alhambra Palace?', 'Ibn al-Ahmar', ['ahmar', 'ahmer']),
       ('Why did some people disagree with building the Alhambra Palace? Because ______', '(it was) (very) expensive', ['expensive', 'cost']),
       ('How long did it take to build Alhambra Palace?', '12 years', ['12', 'twelve']),
       ('Which famous parts of the Alhambra visitors can visit? (List one)', 'gardens / mosques (accept one of them)', ['garden', 'mosque']),
       ('What are the walls of the Alhambra Palace decorated with? (List one)', 'wood / tiles (accept one of them)', ['wood', 'tile'])]
L2B = [('The Nasrid dynasty rule of the country ended in ______.', '1492', ['1492']),
       ('Alhambra became a royal palace for the Spanish kings and their ______.', 'families', ['famil']),
       ('The Alhambra is more visited than Prado ______ in Madrid.', 'Museum', ['museum']),
       ('The best time to visit Alhambra Palace is in spring or ______.', 'summer', ['summer'])]

R1T = ['Dear Mr. Rashid Ali,<br>Director of Oman Radio,',
       'I am pleased to propose a podcast series that celebrates the lives and works of some of the most influential authors in modern Arabic literature. The podcast consists of six episodes, but you might consider increasing the number after the first season. Each episode will be about one famous writer such as Naguib Mahfouz, Taha Hussein and others whose writings have shaped Arab culture across generations.',
       'I recommend that the first episode be about Tayeb Salih (1929-2009). He is widely regarded as one of Sudan’s most respected writers. The episode will cover Salih’s early life in Sudan where he was born in Al-Obeid village. He was strongly connected to local Sudanese traditions which had a big influence on how he saw the world. His move to Egypt to study at Cairo University in 1949 was significant because he was introduced to Western ideas that affected his later works.',
       'Tayeb Salih wrote several novels and short stories, which have been translated into more than thirty languages. However, his novel Season of Migration to the North in 1966 is the most successful one. He spent about four years writing this novel which explores the clash between tradition and modernity. The story is about a Sudanese man named Mustafa Saeed who moves between Sudan and England and discovers the cultural differences between the two societies.',
       'Another important piece of Salih’s work that I suggest including in the podcast is The Doum Tree. This short story is the first book written by Salih and it was published in 1960. The story takes place in a small Sudanese where locals have deep connections to an old tree. In the story, the government wants to remove the tree to build a new school, but the villagers strongly refuse. This conflict between old beliefs and new ideas in the modern world is a common theme in his works.',
       'Tayeb Salih received wide recognition for his literary achievements. His novel Season of Migration to the North was named the ‘greatest Arabic novel of the 20th century’ by the Arab Literary Academy in 2001. It was also turned into a film in 2008. His influence on Arabic culture was so deep. Therefore, Mirghani Cultural Centre launched the al-Tayeb Salih Prize for Literature in his honour in 2002. Tayeb Salih died in London in 2009 at the age of 80 after a long illness.',
       'Finally, I hope you find this proposed radio program worthy of consideration. I would suggest that the second episode focus on the Omani famous writer, Jokha Alharthi. I run a podcast called Books &amp; Young Minds and I would be happy to cooperate with Oman Radio on this project.',
       'I look forward to your reply.<br>Best regards,<br>Alia Saif']
R1A = [('What is Mr. Rashid Ali’s position?', 'Director of Oman Radio', ['director']),
       ('Where was Tayeb Salih born?', 'Al-Obeid / Sudan (both are accepted)', ['obeid', 'sudan']),
       ('Why was Salih’s studying in Egypt very important? Because ______', 'he was introduced to Western ideas', ['western']),
       ('How long did it take Salih to write ‘Season of Migration to the North’?', 'Four years / 4 years', ['four', '4']),
       ('When was Salih’s first work published?', '1960', ['1960']),
       ('Who selected ‘Season of Migration to the North’ the greatest Arabic novel?', 'the Arab Literary Academy', ['academy', 'literary'])]
R1B = [('The podcast will include ______ episodes.', 'six', ['six', '6']),
       ('Tayeb Salih died in 2009 in ______.', 'London', ['london']),
       ('Alia Saif recommends the second episode of the podcast be about ______.', 'Jokha Alharthi', ['jokha', 'harthi']),
       ('The writer has a podcast named ______.', 'Books & Young Minds', ['young minds', 'books'])]
R2T = ['<b>Thomas Edison</b>',
       '(1) Thomas Edison was born on February 11, 1847, in the United States. When he was a child, he struggled in school because his reading was slow due to dyslexia. His teachers mistakenly thought he was just careless. They failed to support his unique way of learning, as a result, he felt depressed and increasingly disconnected from school life. Fortunately, his mother, Nancy Edison, recognized his <u>potential</u> and decided to educate him at home. She encouraged his passion for science and invention.',
       '(2) His mother continued teaching him at home because she could not afford a tutor. From a young age, Edison had to work to help support his mother and siblings. He sold newspapers and home-made snacks on the train between Port Huron and Detroit. Despite of such conditions, he managed to read books and carry out simple experiments during his spare time. These early experiences helped shape his future.',
       '(3) As Edison grew older, his keen interest in inventing became stronger. At the age of 11, he sat up a small laboratory in the basement of his home, using basic tools and chemicals he bought with his own earnings. His first invention was an electric vote recorder in 1869. It was designed to speed up vote counting in government offices. However, officials refused to change their system and rejected the device, so his first invention failed to get attention and was almost unknown.',
       '(4) But Edison was determined and never gave up. In 1872, he left his hometown and moved to New York City. At that time, the large American city still used gas lamps for lighting which were extremely <u>hazardous</u> and gave poor light. This problem inspired Edison to find a solution to help the New Yorkers. So, in 1879, he invented the first light bulb. This most well-known invention has transformed the world forever by enabling people to light their homes and streets.',
       '(5) Edison continued to invent important technologies, including the phonograph which is considered the first machine to record and play sound. Most importantly, he invented the first electric power station which provided New York City with electricity. However, this invention caused Edison a conflict with other scientists like Nikola Tesla who disagreed with Edison’s idea for using direct current (DC) for electricity. Their disagreement is known as the ‘War of Currents’.',
       '(6) By the time of his death in 1931, Thomas Edison had over 1,000 patents that transformed the way people lived. These patents included famous inventions like the electric pen, the motion picture camera, the storage battery, and many others. He is remembered as the greatest inventor in modern history.']
R2Q = [('11. Thomas Edison struggled in school because of his ______.', ['carelessness', 'dyslexia', 'depression'], 1, '«his reading was slow due to <b>dyslexia</b>» (his teachers mistakenly thought he was careless).'),
       ('12. The word <u>potential</u> in paragraph (1) means ______.', ['ability', 'weakness', 'enthusiasm'], 0, 'His mother recognized his <b>potential</b> = his <b>ability</b>.'),
       ('13. Edison’s first invention was in ______.', ['1869', '1872', '1879'], 0, '«His first invention was an electric vote recorder in <b>1869</b>».'),
       ('14. Edison’s invention which did not get enough attention was the ______.', ['electric pen', 'storage battery', 'vote recorder'], 2, 'The electric <b>vote recorder</b> «failed to get attention and was almost unknown».'),
       ('15. The word <u>hazardous</u> in paragraph (4) means ______.', ['old', 'dangerous', 'safe'], 1, 'Gas lamps were extremely <b>hazardous</b> = <b>dangerous</b>.'),
       ('16. The invention of the ______ caused an argument known as the ‘War of Currents’.', ['phonograph', 'light bulb', 'power station'], 2, 'The first electric <b>power station</b> «caused Edison a conflict with … Nikola Tesla … the ‘War of Currents’».')]
SUBH = ['A. Snack sales on trains', 'B. Edison’s early school life', 'C. Setting up a laboratory', 'D. Nikola Tesla disagreement', 'E. The invention of the light bulb', 'F. Edison marriage', 'G. The end of Edison’s life']


def exam():
    Q = []
    Q += mcs('Listening 1 · Task One · Items 1–6', 'You are going to hear a conversation between a customer and a shop assistant. Choose the correct option.', L1Q, sayit=L1S)
    from s2en1012 import yn
    Q.append(yn('Listening 1 · Task Two · Items 7–10', 'Decide whether each statement is True or False.', [(s[3:], a, w) for s, a, w in L1B], sayit=L1S, n0=7))
    Q.append(short('Listening 2 · Part One · Items 11–16', 'You are going to hear a talk about the Alhambra Palace. Write a short answer (not more than FOUR WORDS or a NUMBER).', L2A, sayit=L2S, n0=11))
    Q.append(short('Listening 2 · Part Two · Items 17–20', 'Complete the missing words (not more than TWO WORDS).', L2B, sayit=L2S, n0=17))
    Q.append(short('Reading 1 · Task One · Items 1–6', 'Read the text. Write a short answer (not more than FOUR WORDS or A NUMBER).', R1A, extra=psg(R1T), n0=1))
    Q.append(short('Reading 1 · Task Two · Items 7–10', 'Complete the missing words (not more than TWO WORDS).', R1B, extra=psg(R1T), n0=7))
    Q += mcs('Reading 2 · Task One · Items 11–16', 'Read the text. Then choose the correct option.', R2Q, extra=psg(R2T))
    Q.append({'m': 4, 'k': 'sels', 'each': 1, 't': sec('Reading 2 · Task Two · Items 17–20', 'Match the paragraphs with the sub-headings. (There are THREE extra sub-headings.)') + psg(R2T),
              'opts': SUBH, 'p': [{'l': '17. Paragraph 2 is about', 'a': SUBH[0]}, {'l': '18. Paragraph 3 is about', 'a': SUBH[2]},
                                  {'l': '19. Paragraph 5 is about', 'a': SUBH[3]}, {'l': '20. Paragraph 6 is about', 'a': SUBH[6]}],
              's': ['17. A (he sold newspapers and home-made snacks on the train)', '18. C (he set up a small laboratory in the basement)', '19. D (the ‘War of Currents’ with Nikola Tesla)', '20. G (his death in 1931 and his patents)']})
    Q.append(wr('Writing 1', 10, 'Complete the following task. Write at least <b>100 words</b>.',
                '<p><b>Survey report:</b> In a survey, 200 Omani teenagers were asked ‘Who do you spend time with on holidays?’ and ‘What are your favourite holiday activities?’ Use the information in the charts to write a report.</p><img src="img/g11n-24s2/ch1.webp" alt="Bar chart: favourite holiday activities. Doing sports 30%, shopping 15%, using social media 40%, joining courses 15%." loading="lazy" style="display:block;width:100%;max-width:420px;height:auto;margin:8px auto;background:#fff;border-radius:10px"><img src="img/g11n-24s2/ch2.webp" alt="Bar chart: who do you spend time with on holidays. By myself 20%, with my friends 35%, with my family 45%." loading="lazy" style="display:block;width:100%;max-width:420px;height:auto;margin:8px auto;background:#fff;border-radius:10px"><p><i>Your writing should be clear and well-organised.</i></p>',
                ['Start with an introduction: who was asked, how many, and what about.', 'Report the main figures: the most and least popular answers in each chart.', 'Use report language: The survey shows that …, The majority …, Only 15% …, In conclusion …', 'At least 100 words.'],
                'This report presents the results of a survey in which 200 Omani teenagers were asked who they spend time with on holidays and what their favourite holiday activities are.<br><br>According to the first chart, almost half of the teenagers (45%) spend their holidays with their family. Friends come second with 35%, while only 20% prefer to spend their time by themselves.<br><br>As for holiday activities, using social media is the most popular activity, chosen by 40% of the teenagers. Doing sports comes next at 30%. Shopping and joining courses are the least popular, with only 15% each.<br><br>In conclusion, most Omani teenagers spend their holidays with family and friends, and they spend a lot of time on social media. It would be useful to encourage more of them to join courses and do sports.',
                RUB_REP10, 100, rows=12))
    Q.append(wr('Writing 2', 10, 'Write at least <b>100 words</b> on the following topic:',
                '<p><b>‘Social media advertising and influencers make people buy things they don’t need.’</b></p><p>Explain your argument for both sides (for and against) and give your conclusion.</p><p><i>Your writing should be clear, convincing and well-organised.</i></p>',
                ['Introduce the topic in one or two sentences.', 'Give arguments FOR (impulse buying, fake reviews, pressure to follow trends) and AGAINST (useful information, discounts, people can choose).', 'Finish with your own conclusion.', 'At least 100 words.'],
                'Today, social media is full of advertisements and influencers who show new products every day. Some people believe that they make us buy things we do not need.<br><br>On the one hand, influencers often present products in an attractive way and say that everyone must have them. Young people especially feel pressure to follow trends, so they buy clothes, gadgets and make-up that they never use. Also, many adverts offer limited-time discounts, which push people to buy quickly without thinking.<br><br>On the other hand, social media adverts can be useful. They tell us about new products, compare prices and show honest reviews. In the end, the buyer makes the final decision, so responsible people only buy what they really need.<br><br>In conclusion, I believe social media advertising can encourage unnecessary shopping, but if we think carefully and plan our budget, we can benefit from it without wasting money.',
                RUB_OP10, 100, rows=12))
    return meta(11, 2024, Q)
