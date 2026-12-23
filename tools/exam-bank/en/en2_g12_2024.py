"""اللغة الإنجليزية · الثاني عشر (Core) · ٢٠٢٤/٢٠٢٥ · الفصل الثاني · الدور الأول (First Session).
المصدر: ملف امتحانات الثاني عشر ف٢ ٢٠٢٤/٢٠٢٥، الامتحان ص ٣–١٨ ودليل التصحيح ص ١٩–٢٦. لا يتضمّن الملف نص الاستماع."""
from s2en1012 import meta, mcs, short, wr, sec, RUB10
from en2_g11_2024 import half, psg

NOTE = 'لا يتضمّن ملف الامتحان الرسمي نص الاستماع ولا تسجيله، فحُذف قسم الاستماع (١٥ درجة) وصار الاختبار من ٥٥ درجة: المفردات والقواعد والقراءة والكتابة. وأسئلة الكتابة تقيّمها بنفسك بسلّم التصحيح الرسمي بعد مقارنتها بنموذجٍ إرشادي.'
FOOT = 'الأسئلة من امتحان وزارة التربية والتعليم، والإجابات وسلّم التصحيح من دليل التصحيح الرسمي. في أسئلة الكتابة تقيّم كتابتك بنفسك بسلّم التصحيح.'

RUB_INFO10 = [
    (10, 'Presents relevant information clearly and in an interesting way. Very good use of details and examples. Writing is very well-structured, clear and coherent. A varied range of grammar and vocabulary with a very good level of accuracy.'),
    (8, 'Presents relevant information with reasonable success. Good use of details and examples. Writing is generally well-structured, and mostly clear and coherent. A fair range of grammar and vocabulary with a good level of accuracy.'),
    (6, 'Manages to present relevant information, but only in a somewhat limited way. Minimal use of details and examples. Writing is not well-structured, but is still reasonably clear and coherent. A limited range of grammar and vocabulary with a reasonable level of accuracy.'),
    (4, 'Attempts to present information, but the results are obviously inadequate. Poor use of details and examples. Writing is poorly-structured, and often unclear. A very limited range of grammar and vocabulary with frequent errors.'),
    (2, 'Presents very little relevant information indeed. No use of details and examples. Writing is incoherent and confusing. Extremely limited range of grammar and vocabulary with frequent serious errors.'),
    (0, 'No attempt at the task: irrelevant, hardly any writing at all, not written in English, or complete nonsense.'),
]

VQ = [('16. Everyone at work likes Ali’s friendly ______. He is polite to all his colleagues.', ['citizenship', 'personality', 'proposal', 'experience'], 1, 'Ali’s friendly <b>personality</b>.'),
      ('17. It was ______ that so many people lost their homes in the recent earthquake.', ['diverse', 'ethical', 'tragic', 'flexible'], 2, 'It was <b>tragic</b> that so many people lost their homes.'),
      ('18. Before writing his report, Faris will ______ all the facts he has collected.', ['fundraise', 'convince', 'dedicate', 'analyse'], 3, 'Faris will <b>analyse</b> all the facts.'),
      ('19. Frederick Sanger was ______ to win the Nobel Prize in Chemistry twice.', ['bizarre', 'proud', 'furious', 'stressful'], 1, 'He was <b>proud</b> to win the Nobel Prize twice.'),
      ('20. Fatima left her job after just one month because it was ______ paid.', ['badly', 'rapidly', 'responsibly', 'generously'], 0, 'It was <b>badly</b> paid.')]
GD = 'Speaker A: Hi Hasan, (21) ______ you still interested in summer camps?<br>Speaker B: Not anymore. I (22) ______ go to these camps many years ago.<br>Speaker A: Well, my cousin (23) ______ me an online advertisement yesterday for a summer camp and it looks great.<br>Speaker B: Really? What activities do they have?<br>Speaker A: They have hiking, swimming and woodworking. They also offer English courses (24) ______ focus on improving language skills.<br>Speaker B: That all sounds very interesting! In fact, this summer camp is (25) ______ exciting than I ever imagined it could be.<br>Speaker A: Let’s register together then.'
GQ = [('Blank (21):', ['Do', 'Are'], 1, '<b>Are</b> you still interested … (be + adjective).'),
      ('Blank (22):', ['used', 'used to'], 1, 'Past habit: I <b>used to</b> go.'),
      ('Blank (23):', ['sent', 'was sent'], 0, 'Active past simple: my cousin <b>sent</b> me.'),
      ('Blank (24):', ['who', 'which'], 1, 'Relative pronoun for things: courses <b>which</b> focus on …'),
      ('Blank (25):', ['more', 'most'], 0, 'Comparative with «than»: <b>more</b> exciting than.')]
GVP = ['Niki Lauda was a famous race-car driver (26) France. He won the World Racing Competition three times. In 1976, Lauda had a (27) crash during a race in Germany and his car caught fire. He (28) serious injuries, including severe burns and a broken arm. After the accident, Lauda worked to (29) safety rules in racing, especially using better helmets. (30) car racing could be dangerous, Lauda strongly believed that the safety of drivers was very important.']
GVQ = [('Blank (26):', ['about', 'from', 'to', 'at'], 1, 'a race-car driver <b>from</b> France.'),
       ('Blank (27):', ['terrible', 'superb', 'hospitable', 'basic'], 0, 'a <b>terrible</b> crash … his car caught fire.'),
       ('Blank (28):', ['created', 'avoided', 'suffered', 'promoted'], 2, 'He <b>suffered</b> serious injuries.'),
       ('Blank (29):', ['improve', 'improves', 'improved', 'improving'], 0, 'worked to + base form: to <b>improve</b>.'),
       ('Blank (30):', ['Moreover', 'Therefore', 'But', 'Although'], 3, 'Contrast in one sentence: <b>Although</b> car racing could be dangerous, …')]

R1 = [('Each year, Zahra Al Aufi taught women the Holy Quran and basic reading skills in the villages near her home in Al Hamra. In 2017, she won the Sultan Qaboos Award for Voluntary Work. One year later, she received another award from the Woman Magazine in Dubai.',
       'Zahra Al Aufi received one award only in 2017.', 1, 'In 2017 she won the Sultan Qaboos Award; the second award came <b>one year later</b> (2018).'),
      ('A wildfire spread across parts of California in January 2025. It is estimated that 18,000 houses were completely destroyed. The government has not yet rebuilt the homes but has provided temporary shelter for 700,000 people in different areas of the state.',
       'The government has rebuilt new homes for 700,000 people.', 0, '«The government has <b>not yet rebuilt</b> the homes but has provided temporary shelter».'),
      ('David hopes his daughter, Sara, will become an engineer and join Zaha Architects where he works. However, Sara believes that journalism is the right career for her. She enjoys writing about business and culture. Her dream is to work for The Times newspaper in London.',
       'Sara would prefer to be a journalist rather than an engineer.', 1, '«Sara believes that <b>journalism</b> is the right career for her».'),
      ('Dear Tariq,<br>We are pleased to inform you that you have successfully passed the exam. Please take note that your interview for the Sales Manager position is scheduled for Monday at 10 am at our head office. Please arrive 15 minutes early.<br>Yours sincerely,<br>Human Resources Department',
       'Tariq should arrive at 10 am for the interview.', 0, 'The interview is at 10 am, but «Please arrive <b>15 minutes early</b>» (9:45 am).'),
      ('Hi Kaltham,<br>I just sent my CV to your email. Please read the part about my work experience and let me know if you have any comments or suggestions. Don’t worry about the language mistakes—I’ve already made the necessary corrections.<br>Thanks a lot!<br>Muna',
       'Muna asked Kaltham to correct the language mistakes in the CV.', 0, '«Don’t worry about the language mistakes—<b>I’ve already made</b> the necessary corrections».'),
      ('Al Bayt was one of the football stadiums used in the 2022 World Cup in Qatar. Its design looks like a Bedouin tent and its capacity exceeds 60,000 seats. This stadium has VIP hotel rooms with balconies that have a view of the football field.',
       'VIP hotel guests can watch football matches from their balconies.', 1, '«VIP hotel rooms with <b>balconies that have a view of the football field</b>».'),
      ('A group of engineers developed a smart jacket called BreezeWear. It helps users to stay warm in the winter and cool in the hot summer. It will be available soon on the Amazon website for about 45 OMR, plus 8 OMR for delivery.',
       'BreezeWear costs 45 OMR including free delivery.', 0, '«about 45 OMR, <b>plus 8 OMR for delivery</b>».')]

R2T = ['<b>Smartwatches: Positive or Negative?</b>',
       'It is rare to see people wearing traditional watches nowadays. Many people favour smartwatches—not because of their stylish designs or affordable price, but mainly for their health-related features. There are now over 500 million active users who depend on these modern devices to manage their health. However, there are different opinions on whether smartwatches encourage a healthier lifestyle or have negative effects.',
       'One important benefit of smartwatches is their ability to motivate people to increase their physical activity. Research conducted in 2022 by Harvard Medical School found that smartwatch users who walk 10,000 steps a day can lose up to 16% of their body weight, while those who walk 5,000 steps a day can only lose about 9%. Also, smartwatches can monitor the user’s heart health and detect unusual heart rates or even high blood pressure. A study by the University of Seoul found that using a smartwatch reduced the number of heart attacks by 28%. This is because smartwatch notifications helped people go to the doctor early. According to the UN, heart disease causes more deaths than cancer and lung disease combined. Therefore, this makes the heart monitoring feature in smartwatches very useful for users with heart disease.',
       'On the other hand, smartwatches also have some disadvantages. Psychology Magazine recently reported that because smartwatches track heart health all day, users often feel high stress levels. Many smartwatch users have low self-esteem because they feel their health is not good enough. A survey of students at the University of Tokyo in 2021 found that 45% of smartwatch users completed their daily steps, even when they were extremely tired or sick. Another negative point is that some medical experts do not trust smartwatches and believe that incorrect heart rate readings may cause people to panic and rush to hospital needlessly. Furthermore, smartwatch companies such as Fitbit and Garmin have been criticised for misleading customers to increase sales. For instance, researchers from the University of Notre Dame discovered that some smartwatches contain harmful materials, even though they are advertised as being made from recycled and eco-friendly parts.',
       'In conclusion, smartwatches enable users to keep a close eye on their health, but they can cause stress if not used properly or in a balanced way. The smartwatch market will continue to grow as it is very profitable for tech companies. Reports indicate that traditional watch brands such as CASIO and OMEGA plan to produce smartwatches while AIGNER will not. Personally, I still prefer classic watches unlike my brother who owns two smartwatches. I might buy a smartwatch in the future, but only as a gift for a friend.']
R2Q = [('38. People prefer smartwatches because of their ______.', ['stylish designs', 'affordable price', 'health features'], 2, '«not because of their stylish designs or affordable price, but mainly for their <b>health-related features</b>».'),
       ('39. Walking 5,000 steps daily can lead to a ______ reduction in body weight.', ['9%', '16%', '28%'], 0, '«those who walk 5,000 steps a day can only lose about <b>9%</b>».'),
       ('40. A study by the University of ______ found that smartwatches reduced heart attacks.', ['Tokyo', 'Seoul', 'Notre Dame'], 1, '«A study by the University of <b>Seoul</b> found that using a smartwatch reduced the number of heart attacks».'),
       ('41. According to the UN, the main cause of death in the world is ______ disease.', ['cancer', 'lung', 'heart'], 2, '«<b>heart</b> disease causes more deaths than cancer and lung disease combined».'),
       ('42. Psychology Magazine reported ______ stress levels among smartwatch users.', ['high', 'low', 'balanced'], 0, '«users often feel <b>high</b> stress levels».'),
       ('43. Researchers found that some smartwatches contain ______ materials.', ['recycled', 'harmful', 'eco-friendly'], 1, '«some smartwatches contain <b>harmful</b> materials».'),
       ('44. The watch brand that will not produce smartwatches is ______.', ['AIGNER', 'OMEGA', 'CASIO'], 0, '«CASIO and OMEGA plan to produce smartwatches while <b>AIGNER</b> will not».'),
       ('45. The writer might buy a smartwatch for ______.', ['himself', 'his brother', 'his friend'], 2, '«only as a gift for <b>a friend</b>».')]

R3T = ['<b>The Man Who Stopped the Desert</b>',
       'Yacouba Sawadogo was a simple farmer from Nigeria, often seen on his land wearing a traditional African robe and hat. He was born in 1946 in a small village called Gourga where he lived and watched the farms dry up year after year due to a lack of rainfall. Many people had to leave their homes and lands in the village because farming was not possible. However, Yacouba chose to stay and fight the drought.',
       'In 1980, Yacouba started using an ancient farming method called Zai. The main feature of this method involved digging small holes in the ground, each around 30 cm deep. Yacouba then filled these holes with fertilisers and seeds. The holes collected rainwater, keeping the soil wet and rich in nutrients. This method created perfect conditions for plants to grow, which was particularly important in dry areas. No one believed his idea would work including his cousins who called him ‘the crazy farmer’ for spending long hours digging holes in the hot sun. It was a slow process, but Yacouba had no doubt it could bring the soil back to life.',
       'In 1984, the land began gradually to change. The holes Yacouba had dug held rainwater, and the seeds began to grow. Later, he planted different crops like corn and millet. Following his success, Yacouba started the Zai Market in 1989 where he taught local farmers the Zai farming method. This market was organised two times a year−the first shortly after the harvest, and the second just before the rainy season. Moreover, he established a seed bank from which he provided farmers with high quality seeds to plant. As a result, Gourga and nearby villages were able to grow more crops.',
       'For many years, Yacouba was well-known only within Nigeria. However, his amazing story became famous with the documentary The Man Who Stopped the Desert in 2010. The film was directed by Mark Dodd and broadcast by the BBC as part of its World Stories series. In the same year, the film received the Audience Choice Award in the United Kingdom. In 2011, it won the Special Jury Award at the Ekotopfilm Festival in Slovakia.',
       'In April 2018, Yacouba went to Sweden to receive the Right Livelihood Award which recognized his great efforts in fighting desertification. Many articles and scientific papers about his work have been published including in the American Science Magazine. Furthermore, the Die Zeit Institute in Germany conducted research on the Zai technique in the Sahara Desert. Yacouba spoke at the United Nations Climate Change Conference held in Namibia in 2021.',
       'Yacouba Sawadogo died on 3rd December, 2023, leaving behind a forest of half a million square meters with over 60 types of trees. His sons and brothers set up a training center to teach Zai technique in neighbouring countries while his daughter wrote a book about his life. He was a true hero who rightly deserves the title ‘The Man Who Stopped the Desert’.']
R3A = [('Which African country was Yacouba from?', 'Nigeria', ['nigeria']),
       ('Why did the villagers of Gourga leave their homes and lands? Because ______', 'farming was not possible / (of) drought / dry land or farms / lack of rainfall / no rain', ['farming', 'drought', 'dry', 'rain']),
       ('What did Yacouba put in the holes in the ground? (List one)', 'Fertilisers / Seeds', ['fertili', 'seed']),
       ('Who called Yacouba ‘the crazy farmer’?', '(His) cousins', ['cousin']),
       ('What crops did Yacouba grow? (List one)', 'corn / millet', ['corn', 'millet']),
       ('How many times did Yacouba organise Zai Market each year?', '2 / two / twice', ['2', 'two', 'twice'])]
R3Q = [('52. The documentary ‘The Man Who Stopped the Desert’ was produced in ______.', ['2010', '2011', '2018'], 0, '«the documentary The Man Who Stopped the Desert in <b>2010</b>».'),
       ('53. Yacouba received the ______ Award in Sweden.', ['Audience Choice', 'Special Jury', 'Right Livelihood'], 2, '«went to Sweden to receive the <b>Right Livelihood</b> Award».'),
       ('54. Yacouba gave a talk at the United Nations Climate Change Conference in ______.', ['Germany', 'Namibia', 'Slovakia'], 1, '«the United Nations Climate Change Conference held in <b>Namibia</b> in 2021».'),
       ('55. A book about the life of Yacouba was written by his ______.', ['brother', 'son', 'daughter'], 2, '«his <b>daughter</b> wrote a book about his life».')]


def exam():
    Q = []
    Q += half(mcs('Vocabulary · Items 16–20 (½ mark each)', 'Choose the correct option.', VQ))
    Q += half(mcs('Grammar · Items 21–25 (½ mark each)', 'Choose the correct option.', GQ, extra=f'<div class="psg"><p>{GD}</p></div>', start=21))
    Q += mcs('Grammar/Vocabulary · Items 26–30', 'Choose the correct option.', GVQ, psg=GVP, start=26)
    for i, (t, st, a, w) in enumerate(R1):
        Q.append({'m': 1, 'k': 'mc', 't': sec(f'Reading 1 · Item {i+31}', 'Read the text. Is the statement True or False?') + f'<div class="psg"><p>{t}</p></div><b>Statement:</b> {st}', 'o': ['True', 'False'], 'a': 0 if a else 1, 's': [('True' if a else 'False') + ': ' + w]})
    Q += mcs('Reading 2 · Items 38–45', 'Read the text. Then choose the correct option.', R2Q, extra=psg(R2T))
    Q.append(short('Reading 3 · Task One · Items 46–51', 'Read the text. Write a short answer (not more than FOUR WORDS or a NUMBER).', R3A, extra=psg(R3T), n0=46))
    Q += mcs('Reading 3 · Task Two · Items 52–55', 'Choose the correct option.', R3Q, extra=psg(R3T))
    Q.append(wr('Writing 1', 10, 'Write at least <b>100 words</b> on the following topic:',
                '<p><b>‘A Famous Person I Want to Meet’</b></p><p>You can write about:</p><ul><li>Who is this person?</li><li>Why is he/she famous?</li><li>Why do you want to meet him/her?</li><li>What can you learn from this person?</li></ul><p><i>Your writing should be clear and well-organised.</i></p>',
                ['Introduce the person in the first sentence.', 'Cover all four points: who, why famous, why you want to meet them, what you can learn.', 'Give details and examples (achievements, dates, qualities).', 'At least 100 words.'],
                'The famous person I would most like to meet is Malala Yousafzai, a young woman from Pakistan who fights for girls’ right to education.<br><br>She became famous when she was a teenager because she spoke bravely about the importance of school for girls, even when it was dangerous. In 2014, she won the Nobel Peace Prize and became the youngest person ever to receive it. She also started a fund that helps millions of girls go to school.<br><br>I want to meet her because I admire her courage. I would like to ask her how she stayed strong after facing such serious danger.<br><br>From her, I can learn that one person can change the world, and that education is the key to a better future.',
                RUB_INFO10, 100, rows=12))
    Q.append(wr('Writing 2', 10, 'Complete the following task. Write at least <b>100 words</b>.',
                '<p><b>Situation:</b> Imagine you are Sameer/Sameera. You have just received an email from the Director of Oman TV asking you for ideas for a new TV programme.</p><p><b>Task:</b> Write a reply to this email, including:</p><ul><li>Your TV programme type (e.g., sports, health, travel, science, etc.)</li><li>Why it is a good programme</li><li>What the programme will include</li><li>Any extra information or details</li></ul><p><i>Your writing should be clear and well-organised.</i></p>',
                ['It is an email: start with a greeting (Dear Director,) and end with a closing (Best regards, Sameer). Missing either loses two marks.', 'Cover all four points: type, why it is good, what it will include, extra details.', 'Use a polite, formal style.', 'At least 100 words.'],
                'Dear Director,<br><br>Thank you for your email asking for ideas for a new TV programme. I would like to suggest a weekly health programme called “Healthy Oman”.<br><br>I think it is a good programme because many young people today eat fast food and do not exercise enough. The programme can teach families simple ways to live a healthier life.<br><br>Each episode will include an interview with an Omani doctor, a cooking section with healthy traditional recipes, and short exercise routines that viewers can do at home. We could also visit schools to show healthy competitions between students.<br><br>Finally, the programme could be shown on Friday evenings, when families are at home together, and it could have a mobile app with extra tips.<br><br>Best regards,<br>Sameer',
                RUB10, 100, rows=12))
    ex = meta(12, 2024, Q, mins=180, note=NOTE, total=55)
    ex['foot'] = FOOT
    ex['tts'] = False
    return ex
