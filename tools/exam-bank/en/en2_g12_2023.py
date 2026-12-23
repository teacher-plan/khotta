"""اللغة الإنجليزية · الثاني عشر (Core) · ٢٠٢٣/٢٠٢٤ · الفصل الثاني · الدور الأول (First Session).
المصدر: ملف امتحانات الثاني عشر ف٢ ٢٠٢٣/٢٠٢٤، الامتحان ص ٣–٢٠ ودليل التصحيح ص ١٢٤–١٣١. لا يتضمّن الملف نص الاستماع."""
from s2en1012 import meta, mcs, short, wr, sec, RUB10
from en2_g11_2024 import half, psg
from en2_g12_2024 import RUB_INFO10, FOOT

NOTE = 'لا يتضمّن ملف الامتحان الرسمي نص الاستماع ولا تسجيله، فحُذف قسم الاستماع (١٥ درجة) وصار الاختبار من ٥٥ درجة: المفردات والقواعد والقراءة والكتابة. وفي المفردة ٣٠ يظلّل دليل التصحيح «uses» و«use» معاً، فقُبلتا. وأسئلة الكتابة تقيّمها بنفسك بسلّم التصحيح الرسمي بعد مقارنتها بنموذجٍ إرشادي.'

VQ = [('16. Khalid is ______ with video games. He is always on his laptop.', ['obsessed', 'terrified', 'worried', 'interested'], 0, 'Khalid is <b>obsessed</b> with video games.'),
      ('17. My father does not like anyone who ______ him lies.', ['buys', 'does', 'tells', 'wants'], 2, 'anyone who <b>tells</b> him lies.'),
      ('18. My teacher is very ______ so if we do not submit our homework on time, we will lose marks.', ['patient', 'bored', 'tolerant', 'strict'], 3, 'a very <b>strict</b> teacher.'),
      ('19. Maryam\'s ______ is cooking, so her dream is to become a chef.', ['interruption', 'passion', 'relation', 'situation'], 1, 'Maryam\'s <b>passion</b> is cooking.'),
      ('20. It is very ______ when you are stuck in traffic for a long time.', ['fruitful', 'stressful', 'useful', 'powerful'], 1, 'It is very <b>stressful</b>.')]
GD = 'Speaker A: Hi, Julie. How\'s your job search going?<br>Speaker B: Hi Lisa! Last week, I (21) ______ at adverts online but, I found nothing that interested me.<br>Speaker A: Oh! Well, I\'m (22) ______ the careers adviser tomorrow. She runs group sessions for students in the mornings.<br>Speaker B: That sounds like a good idea. I\'ve been thinking about arranging a meeting with her (23) ______.<br>Speaker A: It\'s always good to get some advice (24) ______ a professional.<br>Speaker B: Great! Hopefully, she can advise me.<br>Speaker A: I\'m sure she can. You know, it helps to have someone to discuss (25) ______ issues with.<br>Speaker B: Exactly! Thanks, Lisa. I really appreciate your help.<br>Speaker A: You\'re welcome, Julie. We\'re all in this together.'
GQ = [('Blank (21):', ['look', 'looked'], 1, 'Past simple with «Last week»: I <b>looked</b>.'),
      ('Blank (22):', ['meeting', 'met'], 0, 'Future arrangement: I\'m <b>meeting</b> … tomorrow.'),
      ('Blank (23):', ['too', 'yet'], 0, 'Affirmative sentence: with her <b>too</b>.'),
      ('Blank (24):', ['for', 'from'], 1, 'advice <b>from</b> a professional.'),
      ('Blank (25):', ['these', 'this'], 0, 'Plural noun: <b>these</b> issues.')]
GVP = ['The Copaiba tree is a medicinal tree (26) grows in South America. Since the 16th century, the tree’s oil (27) been used in medicine by local Brazilians. This oil is widely used in cosmetic (28) like soaps, creams, and lotions because of its ability to soothe dry and sensitive skin. However, in Bolivia doctors use the oil to treat some (29) such as colds, coughs, and sore throats by taking two drops daily mixed with a tablespoon of honey. Modern medicine now (30) it to heal wounds and some skin diseases.']
GVQ = [('Blank (26):', ['where', 'whose', 'who', 'which'], 3, 'Relative pronoun for a thing: a tree <b>which</b> grows.'),
       ('Blank (27):', ['is', 'will', 'has', 'are'], 2, 'Present perfect passive with «Since»: the oil <b>has</b> been used.'),
       ('Blank (28):', ['products', 'proposals', 'standards', 'services'], 0, 'cosmetic <b>products</b> like soaps, creams, and lotions.'),
       ('Blank (29):', ['accidents', 'illnesses', 'disasters', 'injuries'], 1, '<b>illnesses</b> such as colds, coughs, and sore throats.'),
       ('Blank (30):', ['used', 'using', 'uses', 'use'], 2, 'Present simple, singular subject: Modern medicine now <b>uses</b> it. (The official key also shades «use».)')]

R1 = [('One day, Noor attended a blood donation camp in Salalah. After waiting for an hour, she was informed that she could not donate blood because she had just returned from India. She was very disappointed.',
       'Noor donated some blood.', 0, '«she was informed that she <b>could not donate</b> blood».'),
      ('Last month, I participated in a marathon held in our city. It was a very successful event where runners pushed themselves to their limits. I tried hard to finish the race within the time I had set for myself. Unfortunately, I fell and hurt my foot but eventually I managed to cross the finish line.',
       'The writer was unable to complete the marathon.', 0, '«eventually I <b>managed to cross the finish line</b>».'),
      ('Hi Arwa,<br>I\'m going to the Book Exhibition, and I would like you to help me buy some short stories for my students. They are interested in comedy. After that, we can go and buy some adventure stories. Can we meet at the entrance at 6pm?<br>See you there,<br>Nada',
       'Nada’s students like funny stories.', 1, '«They are interested in <b>comedy</b>».'),
      ('According to a Moroccan Red Crescent report, an earthquake hit Marrakesh on the 8th of September 2023. Approximately, three thousand died and around six thousand people were injured. Unfortunately, many people lost their homes.',
       'Many people were made homeless because of the earthquake.', 1, '«many people <b>lost their homes</b>».'),
      ('I love big cats like lions and tigers, but I would never dare to keep one at home. However, some people do. They use these pets to show off to their friends. In my opinion, this is extremely dangerous as these animals are wild.',
       'The writer agrees that big cats should be kept as pets.', 0, '«In my opinion, this is <b>extremely dangerous</b>».'),
      ('My favourite film of all time is the black and white version of King Kong which was first produced in 1933. Since then, there have been different versions made in colour but I like the black and white one best.',
       'The writer prefers the old version of the King Kong movie.', 1, '«I like the <b>black and white one</b> (1933) best».'),
      ('Dear Mr. Omar,<br>Congratulations! Your application for the job title ‘Mechanical Engineer’ has been accepted. We\'d like to invite you for an interview next Monday at 10am in our head office. Please bring all your original certificates.<br>Sincerely,<br>Mr. Naseeb Al Omrani<br>Human Resource Manager',
       'Omar is employed as a Human Resource Manager.', 0, 'Omar applied to be a <b>Mechanical Engineer</b> and is invited to an interview; Mr. Naseeb is the Human Resource Manager.')]

R2T = ['<b>Are Extreme Sports Worth the Risk?</b>',
       'Playing extreme sports can sometimes lead to nasty accidents like broken bones or head injuries. This is because extreme sports involve high speeds, great heights, and a high level of physical fitness. Some experts say that sports like freestyle skiing and sky diving are risky, but they can be made safer by using the proper equipment and having emergency plans in place. Doctors believe that these risks can be further reduced by educating the public about the dangers involved.',
       'Many surveys have been conducted to discover who does extreme sports and why they do them. In 2018, one research article reported that both boys and girls like extreme sports. Usually, people in their twenties are more into these sports because they are seeking adventure and challenges. According to the 2020 Edmonton Journal, Canada, even ten-to-twelve-year-olds are keen on snowboarding and rock climbing. Furthermore, a German Sports Magazine stated that teenagers from fifteen to eighteen are choosing extreme sports like BMX bicycle racing over traditional sports like football and volleyball. In one incident, a mother who lost her son in a BMX bicycle racing event, said that she chose to focus on the joy and excitement her son had got from it rather than blaming BMX cycling for his death.',
       'A study in 2021 found that extreme sports are not only popular, but they are also big business. Companies organise campaigns and advertisements to primarily make more money and they use this type of advertising to get people\'s attention and persuade them to buy their products. For example, Red Bull, an energy drink company has established itself as a major sponsor of extreme sports events and athletes. It has significantly contributed to the growth and popularity of extreme sports. Through its "Red Bull Signature Series", the company sponsored the Red Bull Cliff Diving World Series event in Oman in 2017.',
       'A study in Britain in 2022 stated that extreme sports are highly dangerous because of the unpredictable factors which make these sports both thrilling and dangerous. Before this study was conducted, it was believed that these sports were only dangerous because of the environment they take place in and the physical demands they make of participants.',
       'To conclude, it is true that there is a high-risk factor involved in extreme sports. My opinion is that we cannot prevent people from participating, but we can try to raise people\'s awareness and try to reduce the risks involved in these sports.']
R2Q = [('38. People involved in extreme sports need to be very ______.', ['fit', 'appealing', 'popular'], 0, '«extreme sports involve … a high level of <b>physical fitness</b>».'),
       ('39. Extreme sports include sports such as ______.', ['football', 'sky diving', 'volleyball'], 1, '«sports like freestyle skiing and <b>sky diving</b> are risky» (football and volleyball are traditional sports).'),
       ('40. A study in ______ established that both girls and boys are equally attracted to extreme sports.', ['2018', '2021', '2022'], 0, '«In <b>2018</b>, one research article reported that both boys and girls like extreme sports».'),
       ('41. According to the Edmonton Journal people between the ages of ______ are keen on rock climbing.', ['20-29', '15-18', '10-12'], 2, '«even <b>ten-to-twelve</b>-year-olds are keen on snowboarding and rock climbing».'),
       ('42. In Germany, teenagers prefer ______ to traditional sports.', ['BMX racing', 'snowboarding', 'freestyle skiing'], 0, '«choosing extreme sports like <b>BMX bicycle racing</b> over traditional sports».'),
       ('43. Companies sponsor extreme sport events to mainly increase their ______.', ['challenges', 'profits', 'advertisements'], 1, '«to primarily <b>make more money</b>».'),
       ('44. The World Series Cliff Diving event was held in ______ in 2017.', ['Britain', 'Canada', 'Oman'], 2, '«the Red Bull Cliff Diving World Series event in <b>Oman</b> in 2017».'),
       ('45. The writer believes it is better to ______ extreme sports.', ['stop people doing', 'educate people about', 'conduct more surveys on'], 1, '«we cannot prevent people from participating, but we can try to <b>raise people\'s awareness</b>».')]

R3T = ['<b>Jia Jia- A Kidnapped Boy</b>',
       'This story happened to my family in October 1988. Back then, I lived with my husband and my only child called Jia Jia. At the weekends, we used to take him to the Xi’an city zoo to watch the animals. I worked for a grain exporting company, but when it was harvest time, I had to visit suppliers in the countryside. During this time, Jia Jia would stay at home with his dad.',
       'On one of the trips, I received a telegram message from my manager with six words on it: ‘Emergency at home, return right now.’ I was terrified. I did not know what had happened. I returned immediately and I was shocked when I heard that my son was missing. My husband had left him in front of a shop to buy some cold water but when he came out, he could not find him. I searched everywhere and distributed printed flyers with my son’s picture and description at Xi’an’s railway, bus station, market, and zoo but without success. Imagine my child was only two years old! I thought my son was lost and we would eventually find him. However, a week later, the police informed me that my son might have been kidnapped. It was a terrible shock.',
       'Nineteen years later in 2007, I volunteered to work with a website called Baby Come Home, which helps reunite families with their missing children. The Chinese government set up a DNA database in 2009, where parents who had lost a child, and children who suspected they may have been kidnapped could register their DNA. I immediately registered. While working with this website, I managed to connect 29 children with their parents but was unable to find my own son despite all my efforts.',
       'On 10th of May 2020, I received a call from Xi’an Public Security saying that my son Jia Jia had been found. A private detective provided the police with evidence that someone in southwest China had paid 6000 Yuan to adopt a child from Xi’an over thirty years ago. The detective presented a picture of the boy as an adult. Using face recognition technology, the police narrowed down their search and found his address and his new name. A doctor convinced him to take a DNA test on the 3rd of May which later confirmed that he was definitely my son.',
       'My husband and I were informed by the authorities that we would meet on Monday the 18th of May and the China Central Television (CCTV) would run a live broadcast of the event. Once Jia Jia saw me, he ran into my arms as he used to when he was a small child. All of us, mother, son and father cried and cried. Nowadays, Jia Jia continues to live in Chengdu with his wife and family where he runs an import business. We talk to each other every day on China\'s social media platform "Wechat". I am so happy that at long last my son and I are reunited.']
R3A = [('What did Jia Jia do at weekends when he was young?', '(go to / visit) Xian city zoo / watch (see) animals', ['zoo', 'animal']),
       ('Why did his mother have to go to the countryside?', 'to visit suppliers / it is harvest time / because of her job (work, business)', ['supplier', 'harvest', 'job', 'work', 'business', 'company']),
       ('Who told his mother about the emergency at home?', '(her) manager', ['manager']),
       ('Where was Jia Jia kidnapped from?', '(in front of) a shop / market', ['shop', 'market']),
       ('How old was he when he was kidnapped?', 'two / 2 (years old)', ['2', 'two']),
       ('Which website did his mother join as a volunteer?', 'Baby Come Home / BCH', [['baby', 'home'], 'bch'])]
R3Q = [('52. The DNA database was established in ______.', ['2007', '2009', '2020'], 1, '«The Chinese government set up a DNA database in <b>2009</b>».'),
       ('53. Having ______ helped the police find Jia Jia.', ['a photograph', 'an address', 'a new name'], 0, '«The detective presented a <b>picture</b> of the boy as an adult. Using face recognition technology, the police … found his address and his new name».'),
       ('54. The date of the ______ was the 18th of May.', ['DNA test', 'family meeting', 'kidnapping'], 1, '«we would <b>meet</b> on Monday the 18th of May» (the DNA test was on the 3rd of May).'),
       ('55. Jia Jia works as a ______.', ['detective', 'doctor', 'businessman'], 2, '«he runs an import <b>business</b>».')]


def exam():
    Q = []
    Q += half(mcs('Vocabulary · Items 16–20 (½ mark each)', 'Choose the correct option.', VQ))
    Q += half(mcs('Grammar · Items 21–25 (½ mark each)', 'Choose the correct option.', GQ, extra=f'<div class="psg"><p>{GD}</p></div>', start=21))
    gv = mcs('Grammar/Vocabulary · Items 26–30', 'Choose the correct option.', GVQ, psg=GVP, start=26)
    gv[-1]['alt'] = [3]
    Q += gv
    for i, (t, st, a, w) in enumerate(R1):
        Q.append({'m': 1, 'k': 'mc', 't': sec(f'Reading 1 · Item {i+31}', 'Read the text. Is the statement True or False?') + f'<div class="psg"><p>{t}</p></div><b>Statement:</b> {st}', 'o': ['True', 'False'], 'a': 0 if a else 1, 's': [('True' if a else 'False') + ': ' + w]})
    Q += mcs('Reading 2 · Items 38–45', 'Read the text. Then choose the correct option.', R2Q, extra=psg(R2T))
    Q.append(short('Reading 3 · Task One · Items 46–51', 'Read the text. Write a short answer (not more than FOUR WORDS or a NUMBER).', R3A, extra=psg(R3T), n0=46))
    Q += mcs('Reading 3 · Task Two · Items 52–55', 'Choose the correct option.', R3Q, extra=psg(R3T))
    Q.append(wr('Writing 1', 10, 'Write at least <b>100 words</b> on the following topic:',
                '<p><b>"A job I would love to have"</b></p><p><i>Your writing should be clear, and well-organised.</i></p>',
                ['Name the job in the first sentence.', 'Explain why you love it, what the job involves and how you will prepare for it (study, skills).', 'Give details and examples.', 'At least 100 words.'],
                'The job I would love to have in the future is a pilot. Since I was a child, I have been amazed by aeroplanes, and every time we travel I watch the planes taking off from the window.<br><br>A pilot has a very important job. He or she must fly the plane safely, check the weather, and work closely with the crew and air traffic control. I think it is an exciting job because pilots visit many countries and meet people from different cultures.<br><br>To achieve my dream, I am working hard in mathematics, physics and English, because these subjects are necessary for pilot training. After school, I hope to join a flight academy.<br><br>I believe being a pilot needs responsibility and courage, and I am ready for this challenge.',
                RUB_INFO10, 100, rows=12))
    Q.append(wr('Writing 2', 10, 'Complete the following task. Write at least <b>100 words</b>.',
                '<p><b>Situation:</b> Imagine that you are Yasir/Yusra. You have just received this email from Salim/Salma who wants your advice on how to prepare for <b>a class presentation</b>.</p><p><b>Task:</b> Write a reply to this email. Advise your friend on:</p><ul><li>How to choose a topic</li><li>How to organise the presentation</li><li>How to start it</li><li>When to ask questions about the topic</li><li>What extra materials to include</li></ul><p><i>Your writing should be clear and well-organised.</i></p>',
                ['It is an email: start with a greeting (Dear Salim,) and end with a closing (Best wishes, Yasir). Missing either loses two marks.', 'Give advice on all five points.', 'Useful language: You should … / Try to … / Don’t forget to … / It is a good idea to …', 'At least 100 words.'],
                'Dear Salim,<br><br>Thanks for your email. I am happy to help you prepare for your class presentation.<br><br>First, choose a topic that you really enjoy and know something about, because you will speak with more confidence. Then organise your presentation into three parts: an introduction, the main ideas, and a short conclusion.<br><br>You should start with something interesting, like a surprising fact or a question, to get your classmates’ attention. Don’t ask questions in the middle; it is better to ask and answer questions at the end, after you finish your main points.<br><br>Finally, include some extra materials such as pictures, a short video or a few slides to make your presentation clearer.<br><br>Good luck!<br>Best wishes,<br>Yasir',
                RUB10, 100, rows=12))
    ex = meta(12, 2023, Q, mins=180, note=NOTE, total=55)
    ex['foot'] = FOOT
    ex['tts'] = False
    return ex
