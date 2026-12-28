import sys,os,re,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/..')
from w import *
def psg(show,page):       # نصّ القراءة من طبقة النصّ في الملف: كل فقرة سطر
    t=subprocess.run(['pdftotext','-layout','-f',str(page),'-l',str(page),f"{os.environ['PDF']}/{show}.pdf",'-'],capture_output=True,text=True).stdout.split('\n')
    i=next(k for k,x in enumerate(t) if x.startswith('Read the text')); L=[x for x in t[i+1:] if x.strip() and not re.fullmatch(r'\s*\d+\s*',x)]
    b=min(len(x)-len(x.lstrip()) for x in L); P=[]
    for x in L:
        z=re.sub(r'\s+',' ',x).strip()
        if len(x)-len(x.lstrip())>b+1 or not P or P[-1].endswith(',') and len(P[-1])<20 or z in('Warm regards,',): P.append(z)
        else: P[-1]+=' '+z
    return '\n'.join(P)
def G(items,m,t,gr,intro):
    out=[]
    for i,(s,an,c) in enumerate(items):
        k=dict(gr=gr)
        if c: k['c']=c.split(' | ')
        out.append(q(m,'mcq' if c else t,(intro+'\n' if i==0 else '')+s,an,**k))
    return out
g=lambda n:f'Gap ({n})'
def paper(per,pages,vt,V,box,gt,G1,G2,r1,R1,R1b,r2,R2,TF,W1,A1,W2,A2):
    Q=G([(g(i+1),a,c) for i,(a,c) in enumerate(V)],1,'mcq',1,'Read the text and choose the correct option for each gap.\n'+vt)
    Q+=G([(g(i+1),a,None) for i,a in enumerate(G1)],.5,'short',2,'Complete the conversation with the correct word from the box. There are extra words.\nBox: '+box+'\n'+gt)
    Q+=G(G2,.5,'mcq',3,'Choose the correct option to complete the sentence.')
    Q+=G(R1,1,'mcq',4,'Read the text and choose the correct option.\n'+psg('827',r1))
    Q+=G([(s,a,None) for s,a in R1b],1,'fill',4,'Complete the missing words (not more than two words).')
    Q+=G([(s,a,None) for s,a in R2],1,'short',5,'Read the text. For each question, write a short answer (not more than FOUR WORDS or a NUMBER).\n'+psg('827',r2))
    Q+=G([(s,a,None) for s,a in TF],1,'tf',5,'Decide whether each statement is True or False.')
    Q+=[q(5,'creative',W1,A1),q(10,'creative',W2,A2)]
    exam(f'g10-en-2023-s1-{per}','827','828',pages,60,Q,sum_note='أُدخلت الورقة بلا قسم الاستماع (١٥ درجة): نصّ التسجيل غير منشور مع الامتحان')
paper('am','6-15|4-7',
'Social media has become an integral part of our daily lives especially the new generation that is known as (1) ____ natives. They spend hours on their devices to (2) ____ with others on different platforms. One popular social media application is Facebook. It is a (3) ____ where users can create personal accounts, add friends, and (4) ____ photos, and videos. Facebook allows users to connect with people from all over the world. Users can also (5) ____ in groups and communities based on their interests.',
[('digital','old | digital | traditional | extreme'),('interact','interact | blog | release | send'),('website','blogger | device | brand | website'),('share','log in | share | solve | contact'),('participate','participate | cause | reduce | produce')],
'are – the – will – so – a – off – but – for – as – than',
'''Speaker A: Your new camera looks nice. What (1) ____ you do with it?
Speaker B: Well, I'm planning to make a short film about a site that no one knows about.
Speaker A: Do you have (2) ____ particular place in mind?
Speaker B: Not yet. I am thinking of an old fort in my village, (3) ____ I do not have enough information about it.
Speaker A: This sounds interesting! I can help you look (4) ____ the information you need.
Speaker B: That's kind of you. Two heads are better (5) ____ one. You are a true friend.''',
['will','a','but','for','than'],
[('Bahla Fort was ____ between the 12th and 15th centuries by Banu Nebhan.','built','build | built | builds | building'),
('I came ____ some amazing information about festivals in Africa while I was reading a magazine.','across','in | off | up | across'),
("Ali failed his last math's test. ____, he studied very hard to pass his next test.",'Therefore','Therefore | But | However | Due to'),
('Ahmed is not ____ tall as his brother. He is shorter.','as','a | the | than | as'),
('My father is the ____ video game player in the family.','worst','more | worst | worse | less')],
9,[('Amal is doing a project about ancient ____.','structures','structures | cities | money'),
('The Pyramids of Giza are built as ____.','tombs for pharaohs','houses for ancient Egyptians | temples for worship | tombs for pharaohs'),
('They are over ____ years old.','4,500','500 | 2,500 | 4,500'),
('Pyramid of Khufu was the tallest ____ structure in the world.','artificial','natural | artificial | modern'),
('The pyramids were made of ____ blocks.','limestone','limestone | granite | sandstone'),
('The ancient Egyptians align the pyramids with the ____.','directions','directions | surroundings | stars')],
[('Inside the pyramids, there are big rooms and ____.','passageways'),
('The Pyramids of Giza are considered one of the ____ wonders of the ancient world.','seven'),
('The students will create ____ of the pyramids as part of the project.','models'),
('Amal shares the project with her friend because she is interested in ____.','historical architecture')],
11,[('Where was Elon Musk born? (country)','South Africa'),
('How old was Musk when he learned computer programming?','(age of) 12 / twelve (years old)'),
("Which fields did Musk study at Queen's University?",'physics and economics (accept both or one)'),
('Why did Musk drop out of Stanford University?','(to) start (his own) businesses'),
("What was Musk's first successful business?",'Zip2 / (company for maps and business directories)'),
('When did Musk found SpaceX company?','(in) 2002')],
[('SpaceX was not successful in developing reusable rockets.','False'),('Musk became the CEO of Tesla in 2008.','True'),
('Neuralink and OpenAI companies produce safe technologies for humans.','True'),('Millions of dollars have been donated by Elon Musk to healthcare institutions.','False')],
'Write at least 80 words on the following topic:\n“Fighting climate change is the responsibility of governments only.”\nDo you agree or not? Give your reasons.\nYour writing should be convincing and well-organized.',
'''I do not agree that fighting climate change is the responsibility of governments only. It is true that governments can make strong laws, build solar and wind farms and stop factories from polluting the air. However, they cannot succeed without the help of ordinary people.
First, families use a lot of energy every day. If we switch off lights, share cars and buy fewer things, we will produce less carbon dioxide. Second, schools can teach students to recycle and plant trees. For example, my class planted twenty trees last year. Finally, companies should use clean energy and less plastic.
In conclusion, climate change affects everyone, so all of us must work together to stop it.''',
'Complete the following narrative writing task. Write at least 100 words.\nWrite about: “A day you spent without using social media”.\n• When was it?\n• Why did it happen?\n• What did you do?\n• How did you feel?\nYour writing should be clear and well-organized.',
'''Last Friday, I spent a whole day without using social media. It was not my plan. On Thursday night, my phone fell into the water and stopped working, so my father took it to a repair shop.
When I woke up, I looked for my phone as usual, and I felt bored and a little worried. Then my mother asked me to help her make breakfast. After that, I went with my grandfather to our farm. We picked dates, and he told me funny stories about his childhood. In the afternoon, I played football with my cousins, and in the evening I finished a book that I had started months ago.
By the end of the day, I felt calm and happy. I realised that I had talked to my family more than ever. Now I switch off my phone every Friday morning, because real life is more interesting than a small screen.''')
paper('r2','20-29|9-12',
"Climate change is a serious (1) ____ to our planet's balance. The burning of fossil fuels (2) ____ dangerous gases into the atmosphere. These gases, including carbon dioxide and methane, (3) ____ the warming of the Earth. Consequently, the average global temperature is rising, leading to natural (4) ____, such as floods and droughts. To solve this issue, people shifted to using reusable energy (5) ____, such as solar and wind powers. Recycling waste can also play a significant role in reducing the negative effects on the environment.",
[('threat','evidence | threat | policy | ocean'),('releases','effects | recycles | releases | predicts'),('cause','discover | emit | survive | cause'),('disasters','habitats | sites | disasters | solutions'),('sources','sources | dangers | risks | facts')],
'does – will – a – because – but – very – than – was – as – the',
'''Speaker A: Ali, what is (1) ____ oldest mosque in the world?
Speaker B: I think it is the Quba Mosque. It (2) ____ built when prophet Mohammed (PBUH) first arrived in Medina.
Speaker A: It is really (3) ____ old! Is it still in a good condition?
Speaker B: Actually, it has been renovated by the Saudi government. Why are you asking about that?
Speaker A: That's (4) ____ I have a project about ancient structures in the world. Where can I find more information about Quba?
Speaker B: Well, I have a book about “Islamic Mosques”. I (5) ____ give it to you.
Speaker A: I appreciate that. Thank you.''',
['the','was','very','because','will'],
[("My house is ____ modern than our neighbour's house.",'more','most | more | least | much'),
('She told her son to hurry ____ and take his bath or he will miss the bus.','up','up | on | out | across'),
('Her computer stopped working. ____, she could not send her assignment via e-mail.','Therefore','Therefore | However | Because | Due to'),
('That student is ____ smart as her mother. She can answer any question quickly.','as','than | less | as | the'),
('I wanted to go to the cinema, ____ I did not have enough money to buy a ticket.','but','so | as a result of | because | but')],
23,[('Snapchat was created by ____.','three friends','three friends | two brothers | a husband and wife'),
('When Snapchat was first created, it was called ____.','Picaboo','Picaboo | Snapking | Messenger'),
('Snapchat was processing around ____ images per second in 2012.','25','24 | 25 | 26'),
("Snapchat's ____ feature allows users to add fun filters and lenses.",'Discover','Stories | Discover | Map'),
('Snapchat introduced “Snap Map” in ____.','2017','2013 | 2015 | 2017'),
("Most of Snapchat's active users are ____ years old.",'between 18 and 24','below 18 | between 18 and 24 | above 24')],
[('Around 61% of the Snapchat users are ____.','females'),("Snapchat's daily views of ____ have increased by 400% since it started.",'videos'),
('Salim was surprised to discover that Snapchat comes in the ____ place.','ninth / 9th / nine'),("Salim's next search will be about ____.",'Facebook')],
25,[('What is the main cause of climate change?','human activities'),('Why are nesting beaches disappearing?\nBecause of ____','rising sea levels'),
('What is the best temperature for turtle eggs to hatch safely?','29 degrees celsius'),('Which turtle gender grows in cooler sands?','male(s) / male turtles'),
('Where did scientists build cooler nurseries for turtles?','(at) Junquillal Beach'),('What is turtles’ main source of food?','coral reefs / corals / reefs')],
[('Coral reefs are suffering from a “bleaching” effect due to rising sea temperatures.','True'),('The Caribbean Sea has lost almost all of its coral reefs since 2005.','False'),
('Solar and wind powers can slow down the rate of climate change.','True'),('MPAs are unsafe places for sea turtles to nest and grow.','False')],
'Write at least 80 words on the following topic:\n“Social media has only positive effects on teenagers’ lives.”\nDo you agree or not? Give your reasons.\nYour writing should be convincing and well-organized.',
'''I do not agree that social media has only positive effects on teenagers’ lives. Of course, it has many benefits. It helps teenagers keep in touch with their friends, learn new skills and find information for school projects.
On the other hand, it also has serious negative effects. Firstly, many teenagers spend hours on their phones, so they sleep late and get lower marks. Secondly, some of them face cyberbullying, which can make them sad and lonely. In addition, sitting for a long time without exercise is bad for their health.
To sum up, social media is useful, but it can be harmful too. Teenagers should use it for a limited time every day.''',
'Complete the following narrative writing task. Write at least 100 words.\nWrite about: “An interesting visit you made to a famous site in/out of Oman”.\n• When was it?\n• Who went with you?\n• What did you do?\n• How did you feel?\nYour writing should be clear and interesting.',
'''Last winter, I visited Bahla Fort with my family. It is one of the most famous sites in Oman, and it is on the World Heritage List. We left home early in the morning because the drive was long.
When we arrived, I was amazed by the high walls and the huge towers. A friendly guide showed us the old rooms and told us how people had lived there hundreds of years ago. Then my brother and I climbed to the top of a tower and took photos of the green palm trees around the fort. After that, we walked to the old market, where my mother bought a beautiful clay pot.
In the evening, we were tired but very happy. I felt proud of my country and its history. I would like to go back next year with my school friends.''')
