import sys,os,re,subprocess; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/..')
from w import *
P=os.environ['PDF']
def txt(s): return subprocess.run(['pdftotext','-layout',f'{P}/{s}.pdf','-'],capture_output=True,text=True).stdout
J=lambda z:re.sub(r'\s+',' ',z).strip()
def sec(t,a,b): i=t.index(a); return t[i:t.index(b,i)]
def paras(z):           # فقرات النصّ: سطر أعمق بدايةً من السطر المعتاد = فقرة جديدة، وكذلك السطر الذي يسبقه سطر قصير منتهٍ بنقطة
    L=[x for x in z.split('\n') if x.strip() and not re.fullmatch(r'\s*\d+\s*',x)]; w=max(len(x.rstrip()) for x in L); out=[]; pre=None
    for x in L:
        new=pre is None or (re.search(r'[.!?)"”]\s*$',pre) and len(pre.rstrip())<w*.86)
        if new: out.append(J(x))
        else: out[-1]+=' '+J(x)
        pre=x
    return '\n'.join(out)
def rows(z,lo,hi):      # «رقم. خيار  خيار  خيار»
    R={}
    for x in z.split('\n'):
        m=re.match(r'\s*(\d+)\.\s+(.+)',x)
        if m and lo<=int(m[1])<=hi and len(re.split(r'\s{2,}',m[2].strip()))>1: R[int(m[1])]=[c for c in re.split(r'\s{2,}',m[2].strip())]
    return R
def G(L,gr,intro): 
    L[0]['s']=intro+'\n'+L[0]['s']
    for x in L: x['gr']=gr
    return L
def lis(t,script,l1,l2):
    z=re.sub(r'(?m)^ENGLISH, GRADE.*$|\f','',txt(script)); a=re.split(r'Listening 2:?',z); one=a[0]; two=a[1]
    T=[J(x) for x in re.split(r'(?m)^\s*\d\s*[-.]\s',one)[1:]]; assert len(T)==5,T
    intro,opts,an=l1; f='Listening script:\n'+'\n'.join(f'{i}. {x}' for i,x in enumerate(T,1))
    A=G([q(1,'mcq',f'Text {i+1}',opts[k],c=opts) for i,k in enumerate(an)],1,intro+' Choose the correct option for each text. There is ONE extra option.'); A[0]['f']=f
    intro,Q=l2; b=re.split(r'TWICE\.|FOUR WORDS\)\.',two)[-1]; b=paras(b)
    B=G([q(1,'short',s,x,g='Complete accuracy in grammar and spelling is not required, but the answer must be clear.') for s,x in Q],2,intro+' For each question, write a short answer (not more than FOUR WORDS).'); B[0]['f']='Listening script:\n'+b.replace("Ali has been riding his bike","Ahmed has been riding his bike")
    return A+B
def paper(id,show,ans,script,L1,L2,V,gt,box,ga,ct,ca,co,r1,r1x,y,ra,rq,W1,A1,W2,A2,title='',fix={},**k):
    t=txt(show); Q=lis(t,script,L1,L2) if script else []
    v=sec(t,'VOCABULARY','GRAMMAR '); it=re.findall(r'(?m)^\s*\d\.\s*(\([a-z]+\)[^\n]*)\n\s*e\.g[.,]*\s*(.+?)(?=\n\s*\d\.?\s|\n\s*\n|\Z)',re.sub(r'\n\s*\n','\n',v)+'\n\n',re.S); assert len(it)==5,it
    H=[]
    for (d,e),(p,w) in zip(it,V):
        e=J(e); m=re.search(re.escape(p)+r'\s*(_ ?)+',e); assert m,(p,e)
        e=J(e[:m.start()]+p+' _'*(len(w)-len(p))+' '+e[m.end():]); e=re.sub(r'_ ([.,”])',r'_\1',e); H.append(q(.5,'fill',f'{J(d)}\ne.g. {e}',w,g='Spelling must be correct.'))
    Q+=[dict(x,s='Read the definition and the example, then write the COMPLETE word.\n'+x['s']) for x in H]
    b=box.split(); Q+=G([q(.5,'mcq',f'Gap ({6+i})',w,c=b) for i,w in enumerate(ga.split())],4,'Choose the correct word from the box for each gap. There are five extra words.\n'+gt)
    o=[z.split(' | ') for z in co.split('\n')]; assert len(o)==10
    Q+=G([q(.5,'mcq',f'Gap ({11+i})',o[i][int(x)-1],c=o[i]) for i,x in enumerate(ca)],5,'Read the text and choose the correct option for each gap.\n'+ct)
    z=sec(t,'READING 1','READING 2'); z=z[z.index('Texts'):].split('\n',1)[1]; T=[J(x) for x in re.split(r'(?m)^\s*\d\.\s',z)[1:]]; T=[x.replace('over- using','overusing') for x in T]; T=[re.sub(r'\s*\d+$|\s*ENGLISH, GRADE.*','',re.sub(r'\s*\d*\s*ENGLISH, GRADE.*','',x)).strip() for x in T]; assert len(T)==4,T
    Q+=G([q(1,'match',x,a) for x,a in zip(T,r1)],6,'Match each text with the correct picture (A–F). There are two extra pictures.'); Q[-4].update(px=[7,1060,660+y[0],1020+y[2],660+y[1]],f=r1x)
    if 'fl1' in k: n,x=k.pop('fl1'); Q[-5+n]['fl']=x
    i=t.index('READING 2'); z=t[i:]; z=z[z.index('complete the task.')+18:]; z=z[:z.index('ENGLISH, GRADE')]; ps=paras(z)
    for a,c in fix.items(): assert a in ps,(a,ps); ps=ps.replace(a,c)
    o=[x.split(' | ') for x in rq.split('\n')]; assert len(o)==6
    Q+=G([q(1,'mcq',x[0],x[int(a)],c=x[1:]) for x,a in zip(o,ra)],7,'Read the text and choose the correct option.\n'+ps)
    if 'flr' in k: n,x=k.pop('flr'); Q[-7+n]['fl']=x
    Q+=[q(4,'creative',W1,A1,g='Present ALL the information, fully and clearly, in a well-organised paragraph.'),q(6,'creative',W2,A2,g='If the greeting or the closing is missing, one mark is deducted.')]
    if not script: k['sum_note']='أُدخلت الورقة بلا قسم الاستماع (١٠ درجات): نصّ التسجيل غير منشور مع الامتحان'
    print(f'--- {id}\n{ps}\n'+'\n'.join(T)+'\n'+'\n'.join(x['s'] for x in H)) if os.environ.get('SHOW') else 0
    exam(id,show,ans,'2-11|1-4',40,Q,cell=(510,660),**k)
w1=lambda who,b:f'Write a paragraph about {who}. Use ALL the information in the box. Your writing should be correct and well-organised.\nBox:\n'+b
w2=lambda s:'Write at least 75 words on the following task. Your writing should be clear and well-organised.\n'+s
paper('g9-en-2023-s1-am','739','740','741',
('You are going to hear five people speaking. Who are they?',['hairdresser','nurse','pilot','surgeon','waitress','mechanic'],[2,4,3,5,0]),
('You are going to hear a story about Ahmed.',[('What did Ahmed want to learn?','to ride a bike / ride a bike / riding a bike'),("What colour was Ahmed's bike?",'red'),("How did Ahmed feel when he couldn't succeed at first?",'frustrated'),('Who offered to help Ahmed?','Ali / his brother / his big brother / his older brother'),('What happened when Ahmed turned back and found that nobody was holding him?','became confused and fell / he fell / fell')]),
[('tra','travel'),('dr','dream'),('hel','helpful'),('fam','famine'),('ach','achieve')],
'"Where (6) ____ you been?" This was the question my father used (7) ____ ask me every time I came home late. I had to convince him if I wanted to sleep without being beaten (8) ____ lectured. He was once a soldier, which is why everything had to run like clockwork (9) ____ home. "The army makes men," he used to say. Until he died, we never (10) ____ a fight at home.',
'at had do or of to is in does have','have to or at had',
"Teenage has lots of things going (11) ____, like school and many other (12) ____. But it's also (13) ____ to make time (14) ____ fun activities that make you (15) ____! Whether it's playing your favorite (16) ____, hanging out (17) ____ friends and family, or taking breaks to (18) ____ things you enjoy is good for your mind (19) ____ heart. It helps you grow and (20) ____ happy inside.",
'2241232413','''of | on | at | for
personalities | responsibilities | properties | identities
scary | powerless | worthless | important
for | on | so | as
frightened | happy | nervous | sad
tasks | duties | hobbies | stories
or | with | for | on
did | does | don't | do
and | because | but | that
inspect | observe | feel | lead''',
'CFEA','A a girl reading a book, B a boy eating, C a boy giving money to a poor boy, D a racing car, E an astronaut with a flag, F a man running',(93,305,480),
'233213','''____ provides Earth with light and heat. | The Moon | The Sun | A planet
There are ____ planets in our solar system. | six | seven | eight
The smaller bodies that orbit around planets are called ____. | constellations | stars | moons
What is the name of our galaxy? | Earth | Milky Way | atmosphere
Scientists and astronauts use ____ to travel beyond Earth's atmosphere. | spacecrafts | planes | hot air balloons
The writer dreams to be ____. | a designer | a pilot | an astronaut''',
w1('a writer called Leo Tolstoy','famous / writer / philosopher\nborn / 1828 / Yasnaya Polyana, Russia\nmarried / 1862\nbooks and novels / Boyhood, Resurrection\nnominated / Nobel prize / 4 times\ndied / 1910'),
'Leo Tolstoy was a famous writer and philosopher. He was born in 1828 in Yasnaya Polyana, Russia. He got married in 1862. He wrote many books and novels, such as Boyhood and Resurrection. He was nominated for the Nobel Prize four times. He died in 1910, but people all over the world still read his books.',
w2('Your friend Saleh / Sara is doing a project about spending money. He / She sent you an email asking for help. Write an email to him / her talking about when, where and how to spend your money in the best way.'),
'Dear Saleh,\nThank you for your email. I am happy to help you with your project about spending money.\nFirst, you should spend your money only when you really need something. It is a good idea to wait for the sales because the prices are lower. Second, compare the prices in different shops before you buy anything. I usually go to the big supermarkets because they have good offers. Finally, make a list and a budget every month. Save some money for the future and give some to the poor.\nI hope my ideas are useful. Good luck with your project!\nBest wishes,\nAli',
fl1=(3,'يذكر النصّ أن غاغارين أول من مشى على القمر، والصواب أنه نيل أرمسترونغ؛ أما غاغارين فأول من سافر إلى الفضاء.'),fix={'(Space is A Wonderful Place)':'Space is a Wonderful Place'})
paper('g9-en-2023-s1-pm','742','743','744',
('You are going to hear five people speaking. Who are they?',['doctor','policeman','mother','patient','student','taxi driver'],[4,5,0,1,2]),
('You are going to hear a story about Ali and his friends.',[('When did Ali and his friends go to the park? (day)','Saturday / on Saturday'),('Who was the best frisbee player?','Khalid'),('Where did they go for a walk?','around the park'),('What kind of movie did they watch?','comedy'),('How did Ali feel about the time he spent with his friends?','happy')]),
[('lou','loudly'),('dr','drug'),('enor','enormous'),('for','forget'),('sw','sweep')],
'The giant panda (6) ____ a beloved animal that is known for its black and white fur and gentle nature. It is also one of the (7) ____ endangered animals in the world, with only about 1,800 individuals left in the wild. Pandas are native to China, (8) ____ they live in bamboo forests in the mountains. Pandas eat up to 80 pounds (9) ____ bamboo per day, which they spend about 12 hours eating. Pandas are facing several threats, including habitat loss, poaching, and climate change. Conservation efforts are underway (10) ____ protect pandas and their habitat, but they remain at risk.',
'of more is when to in at are where most','is most where of to',
'Ibn Sina was a (11) ____ Muslim scientist. He was born (12) ____ 980. By the (13) ____ of 16, he was very smart and knew a lot. He was a doctor, philosopher, and writer. He is (14) ____ as the "Father of Modern Medicine." Ibn Sina (15) ____ over 450 books on many subjects, including medicine and philosophy. The most famous (16) ____ he wrote is The Canon of Medicine, (17) ____ was used as a medical textbook for centuries. He was also a famous (18) ____ because he wrote extensively about the stars, planets, and galaxies. Ibn Sina was a brilliant scientist and philosopher. (19) ____ work changed the way people think in the West. He is considered to be among (20) ____ most important scientists in history.',
'2314124133','''helpless | famous | powerless | nameless
on | at | in | to
age | old | year | month
know | knew | knowing | known
wrote | discovered | opened | tore
play | book | story | comic
where | when | who | which
astronomer | teacher | doctor | surgeon
My | Her | His | Their
a | an | the | this''',
'DFAC','A an astronaut with a flag, B a microscope, C a satellite, D a space shuttle, E planets around a big circle, F a telescope',(88,294,484),
'213323','''____ was the first form of money. | Coins | Bartering | Paper money
The first coins were introduced ____. | around 600 BC | during the Middle Ages | in the 13th century
Coins were made of ____. | gold | silver | gold and silver
The ____ often changed the value of the coins. | rulers | merchants | precious metal
The ____ invented the paper money. | Europeans | Chinese | Turkish
The writer prefers using ____. | coins | paper money | electronic money''',
w1('the former Sultan of Oman, Sultan Qaboos','born / 1940 / Salalah\neducated / England\nattended / Royal Military Academy / Sandhurst\nruled / Oman / 1970-2020\nestablished / Sultan Qaboos University / 1986\nreceived / many awards\ndied / Muscat / 2020'),
'Sultan Qaboos was the former Sultan of Oman. He was born in 1940 in Salalah. He was educated in England and he attended the Royal Military Academy at Sandhurst. He ruled Oman from 1970 to 2020. He established Sultan Qaboos University in 1986. He received many awards during his life. He died in Muscat in 2020, and the Omani people will always remember him.',
w2('You are Ali / Alia and your pen friend Jack / Jane is from England. He / She wants to know how you celebrate your national day. Write a letter to tell him / her about how you celebrate it.'),
"Dear Jack,\nThank you for your letter. I am very happy to tell you about our national day.\nWe celebrate the national day of Oman in November every year. Before that day, people put flags and colourful lights on their houses, cars and streets. At school, we sing the national anthem, read poems and do traditional dances. In the evening, I go with my family to watch the fireworks. My mother cooks delicious Omani food and we wear our traditional clothes. We feel very proud of our country.\nI hope you can visit Oman and celebrate with us one day.\nYours,\nAli")
paper('g9-en-2023-s1-r2','745','746','747',
('You are going to hear five people speaking. Which type of stories are they talking about?',['science-fiction','myth','non-fiction','autobiography','legend','biography'],[3,2,1,5,4]),
('You are going to hear a text about the solar system.',[('When was the solar system formed?','4.5 billion years ago'),('What is the nearest planet to the sun?','Mercury'),('How long does it take for the Earth to orbit the sun?','a year / one year / 1 year'),('Which planets do not have any moons?','Mercury and Venus / Venus and Mercury'),('What is the brightest object in our daytime sky?','the sun / sun')]),
[('bo','boring'),('adven','adventures'),('b','bite'),('em','employ'),('lig','lightly')],
'Space is a vast place that surrounds Earth. It (6) ____ filled with stars, planets, and galaxies, all floating in the immense darkness. Astronauts, (7) ____ are always prepared well, travel to space in rockets (8) ____ explore the universe. They wear special suits and helmets to breathe (9) ____ space. Studying space helps scientists understand the origins (10) ____ our world and the possibility of life beyond Earth.',
'than to if of who is in were big whatever','is who to in of',
"Teen Time, an (11) ____ program, engages teenagers in workshops to (12) ____ their skills. It (13) ____ polite behaviour, respect (14) ____ kindness. Teens also (15) ____ the opportunity to contribute to (16) ____ community. Students not only learn, (17) ____ also make friends and (18) ____ confidence. Some have (19) ____ progress, while others haven't (20) ____ their potential yet.",
'2312431413','''popular | attractive | danger | irritating
defend | decrease | enhance | erase
stimulates | claims | breaks | betray
however | and | moreover | while
do | has | does | have
they | them | their | these
but | whenever | that | although
builds | building | built | build
shown | showing | showed | shows
kicked | refused | realized | dried''',
'DFAB','A a woman and a child in an untidy room, B a girl looking at another well-dressed girl, C two people with backpacks, D a boy watching TV, E a boy walking, F a sad girl standing away from other girls',(92,303,480),
'213332','''People used to change products in a way called ____. | limitation | bartering | method
The ____ of gold and silver made people use them for daily life needs. | value | money | item
People used paper money as it was ____ to use in trading. | difficult | heavy | easy
Paper bills and coins are ____ that we are using nowadays. | government | gold and silver | fiat money
The history of money in every country provides an overall sight of its ____. | wallet | money | development
We can better understand how money works if we learn about the ____. | government | challenges | money''',
w1('a scientist called Jaber Bin Hayyan','born / 721 / Iran\nchemistry / engineering / philosophy\ncalled / chemistry\'s father\nfirst / use chemistry / history\ndiscover / hydrochloric acid / nitric acid\nknown as / Geber / Europe\ndied / Kufa / 815'),
"Jaber Bin Hayyan was a famous Muslim scientist. He was born in 721 in Iran. He studied chemistry, engineering and philosophy. He is called chemistry's father because he was the first person to use chemistry in history. He discovered hydrochloric acid and nitric acid. He was known as Geber in Europe. He died in Kufa in 815.",
w2('You are Ali / Alya. Your friend Salim / Salma wants to know more about your best friend. Write a letter / email to him / her and introduce your best friend.'),
"Dear Salim,\nHow are you? I hope you are well. In this email, I want to tell you about my best friend.\nHis name is Omar and he is fifteen years old. He is tall and he has got short black hair and brown eyes. Omar is friendly, honest and very helpful. He always helps me with my homework. We are in the same class and we have been friends for six years. In our free time, we play football and ride our bikes near the beach. He wants to be a doctor in the future.\nI am sure you will like him. Write to me soon.\nBest wishes,\nAli",
fix={'Certainly! The story':'The story'})
D=dict(gov='ظفار')
paper('g9-en-2023-s1-am-dhf','748','749','750',
('You are going to hear five teens speaking. What are their hobbies?',['reading books','listening to music','taking photos','going fishing','going shopping','watching cartoons'],[2,4,5,0,1]),
('You are going to hear Ali talking about his first time going to the cinema.',[('How old was Ali when he first went to the cinema?','nine / nine years old'),('Who went with Ali to the cinema?','his sister and mother / his mother and sister'),('What was the name of the first film Ali watched?','The Dinosaur / Dinosaur'),('Why did Ali start to cry in the cinema?','he felt afraid / felt afraid / afraid'),('When does Ali usually like to go to the cinema? (day)','Saturday / every Saturday')]),
[('di','dirty'),('sh','shout'),('dr','dream'),('act','active'),('slo','slowly')],
"Salim and Ali, (6) ____ are university students, are fast runners. They won many prizes in international races among countries. They (7) ____ on a running race yesterday when it rained heavily in Muscat. They (8) ____ continue running because the ground was full of water. They decided to (9) ____ to the hotel and start the race again (10) ____ the ground is dry.",
"return to couldn't which the who returned were under when","who were couldn't return when",
"Aesop's fables are a collection (11) ____ stories which were (12) ____ by a man who (13) ____ in the Ancient Greece between 620 and 650 BC. (14) ____ are mostly short stories that (15) ____ people about life. Each fable ends with (16) ____ moral. In fables, the (17) ____ are animals that act and talk like people. Aesop's fables are the (18) ____ famous fables in the world. Many of (19) ____ were translated into many different (20) ____.",
'1124433234','''of | at | in | to
written | taken | broken | fallen
live | lived | living | lively
I | He | We | They
think | reply | do | teach
then | that | a | an
authors | teachers | characters | doctors
enough | most | much | more
my | your | them | his
categories | contents | poems | languages''',
'BCFD','A a hand holding a food tray, B a hand holding a mobile phone, C a boy running and a bowl of fruit, D a person sleeping next to an alarm clock, E a cigarette, F a bottle of pills',(92,303,500),
'321331','''People prefer fast food because it is ____. | healthy | unhealthy | tasty
Fast food is causing harm to societies and ____. | restaurants | people | chiefs
The word "addicting" in paragraph one means ____. | can't stop | can control | not important
The text shows that ____ of fat people are eating fast food. | half | less than half | more than half
The meat of the fast food is not healthy because of ____ machines. | clean | old | dirty
The writer decided to ____ buying from fast food restaurants. | stop | stay | continue''',
w1('an author called Jane Austen','born / Steventon / 1775\nfather / teacher\nseven / brothers and sister\nwrote / novels / plays\nsix / novels\nfirst novel / Sense and Sensibility / 1811\ndied / July 18th, 1817'),
'Jane Austen was a famous author. She was born in Steventon in 1775. Her father was a teacher and she had seven brothers and sisters. She wrote novels and plays. She wrote six novels, and her first novel was Sense and Sensibility, which was published in 1811. She died on July 18th, 1817.',
w2('You are Naser / Nada. Your British friend John / Julia wants to spend a two-week holiday in your region and has written asking for information and advice. Write a letter / email to tell him / her when to come, where to go and the activities they can do.'),
"Dear John,\nI was very happy to read your email. It is a great idea to spend your holiday in Dhofar.\nThe best time to come is between July and September because the weather is cool and everything is green. You should visit Wadi Darbat, where you can take a boat and see the waterfalls. You can also go to Al Mughsail beach and enjoy the blowholes. Don't forget to visit the old market in Al Haffa to buy frankincense and drink fresh coconut water. You can also go camping in the mountains.\nI can't wait to see you!\nYours,\nNaser",**D)
paper('g9-en-2023-s1-pm-dhf','751','752','753',
('You are going to hear five people speaking. What are they doing?',['talking about work','shopping','playing basketball','watching a movie','teaching','cooking'],[5,3,4,1,0]),
("You are going to hear about Nasser's trip to Jamaica.",[('When did Nasser go to Jamaica? (year)','2015'),('Who went with Nasser to Jamaica?',"his brother / Nasser's brother"),('How much did the hotel cost a day?','10 rials / ten rials'),('Where did Nasser go on the first day?','the Blue Mountain / Blue Mountain'),('What did Nasser see in the forest?','birds / beautiful birds')]),
[('mo','money'),('pub','publish'),('cu','curly'),('dr','drug'),('frie','friendly')],
'My office is a place (6) ____ I can do my work and feel relaxed (7) ____ the same time. Of course, I have all the necessary equipment on my desk. I have the telephone next (8) ____ the fax machine. My computer is in the center of my desk (9) ____ the calendar is directly in front of me. I have (10) ____ comfortable office chair to sit on.',
'a and to where at up have is must are','where at to and a',
"I (11) ____ television can be good (12) ____ bad. (13) ____ example, television is good because it makes our lives (14) ____ interesting. Also, television helps people learn more (15) ____ the world because people (16) ____ many new places when they watch films and reports. (17) ____ television can also be bad. Many people become fat because (18) ____ watch television all day and (19) ____ exercise. Also, television (20) ____ the eyes if you watch it for a long time.",
'4434123312','''ride | like | live | think
at | of | in | or
If | That | For | Out
by | with | any | more
about | as | where | when
hit | see | cut | eat
Behind | Under | However | Above
he | she | they | it
don't | wasn't | isn't | hasn't
fixes | hurts | makes | becomes''',
'CAEF','A a man taking photos with a camera, B a person riding a bicycle, C a pile of coins, D a person working at a computer, E two people fishing in a boat, F two people carrying shopping bags',(92,305,480),
'112331','''People spend ____ time on the internet. | a lot of | little | some
Research in the past was done using ____. | library | Google | shops
By using the internet, it takes a second to make a ____ online. | meal | call | future
A popular reason why people prefer to surf the internet is ____. | recycling | environment | entertainment
Theft of Personal Information is one of the internet ____. | advantages | social networking | disadvantages
People need to be very ____ when using the internet. | careful | weak | social''',
w1('a writer called Tawfiq Al-Hakim','born / Alexandria / 1898\nfamous / play writer\nschool / Cairo\nworked / government\nfirst play / French / "The fate of the cockroach"\nwrote / many books\ndied / 1987'),
'Tawfiq Al-Hakim was a famous play writer. He was born in Alexandria in 1898. He went to school in Cairo and then he worked for the government. He wrote his first play, "The fate of the cockroach", in French. He wrote many books. He died in 1987, but people still enjoy reading his plays.',
w2('You are Amal / Ahmed. Your friend Sally / Sam is collecting data for a school project about what grade 9 students do every day. Write a letter / email to tell him / her about your daily routine.'),
"Dear Sam,\nThank you for your email. I am happy to help you with your school project. This is my daily routine.\nI wake up at five o'clock, pray and have breakfast with my family. Then I go to school by bus at half past six. I have eight lessons every day and my favourite subject is English. I come back home at two o'clock, have lunch and take a short rest. In the afternoon, I do my homework and play football with my friends. After dinner, I read a story and go to bed at ten.\nGood luck with your project!\nBest wishes,\nAhmed",**D)
paper('g9-en-2023-s1-r2-dhf','754','755','756',
('You are going to hear five people speaking. What type of money are they talking about?',['paper money','animal exchange','credit cards','metal coins',"whales' teeth",'shell money'],[3,0,4,5,2]),
('You are going to hear a story about "The bag of gold coins".',[('Where did the poor man find the bag?','in the market / the market / market'),('How much money was in the bag?','100 gold coins / one hundred gold coins'),('What did the rich man offer?','a reward / reward'),('What did the rich man and Sam decide to do?','go to the king'),('Who got the money at the end?','the poor man / Sam / poor man')]),
[('b','bank'),('for','forget'),('po','poem'),('ti','tidy'),('ba','badly')],
'Yesterday the information (6) ____ I downloaded on the laptop was gone. I took it to a technician to examine it. He said that (7) ____ needed to be set up. The problem was that this laptop belonged to (8) ____ friend. I paid a lot of money (9) ____ fix this laptop. I learned an important lesson: I should (10) ____ very careful when I use other people\'s things.',
'mine it to which the who my be its when','which it my to be',
"Tawfiq Al-Hakim is a (11) ____ famous Arab novelist (12) ____ also a play writer. He is considered (13) ____ be one of the most (14) ____ Arab poets in the 20th Century. He (15) ____ an interesting style of writing. He (16) ____ born in Egypt (17) ____ 1898 to a family of mixed race. His father was an Egyptian judge (18) ____ his mother was Turkish. Tawfiq Al-Hakim was (19) ____ for writing about politics. He (20) ____ about 237 books.",
'3244112424','''little | many | very | few
by | and | through | about
with | for | under | to
small | weak | unpopular | important
had | have | having | hasn't
was | were | is | are
of | in | at | on
so | isn't | never | but
waken | known | given | drawn
broke | told | spoke | wrote''',
'CEFA','A a cup of coffee, B make-up tools, C a jar of cream, D a glass of soft drink with a straw, E doughnuts, a sandwich, a burger and fries, F medicine bottles, pills and a syringe',(92,306,482),
'211233','''Ice cream is made of ____ products. | flour | dairy | vegetable
In ____ there are many names for different types of ice cream. | the USA | Brazil | Spain
The first people to eat a kind of ice cream were the ____. | Chinese | Romans | Americans
Nero's favourite ice cream was made of ____. | chocolate, coffee and yoghurt | snow, honey and nuts | cream, sugar and fruit
Ice cream became popular in the ____ century. | 18th | 19th | 20th
____ made ice cream popular. | Cartons | Bars | Fridges''',
w1('a playwright called William Shakespeare','born / 1564 / England\nstudied / poetry / history\nfirst job / actor\nwrote / books / plays\nplays / Hamlet / Romeo and Juliet\ntwo daughters / one son\ndied / 1616'),
'William Shakespeare was a famous playwright. He was born in England in 1564. He studied poetry and history. His first job was an actor. Then he wrote many books and plays, such as Hamlet and Romeo and Juliet. He had two daughters and one son. He died in 1616.',
w2('Your friend Salim / Salma won 1000 rials in a writing competition. He / She wants suggestions for how to spend the money. Write a letter / email to your friend to suggest what to do with the money.'),
"Dear Salim,\nCongratulations! I am very happy that you won the writing competition. You asked me how to spend the money, so here are my suggestions.\nFirst, you should save half of the money in the bank because you may need it for your studies. Second, you could buy a new laptop. It will help you to write more stories and do your homework. You can also buy presents for your parents to thank them. Finally, I think it is a good idea to give some money to poor people.\nI hope you like my ideas. Write to me soon.\nBest wishes,\nAhmed",**D)
D=dict(gov='الظاهرة')
paper('g9-en-2023-s1-am-dhr','757','758',None,None,None,
[('uni','unique'),('ti','tidy'),('sh','shout'),('aut','author'),('cur','currency')],
'James Naseem (6) ____ born on 6 November, 1861 in Canada. (7) ____ father and mother died of typhoid fever (8) ____ he was at the age of nine, so he lived with his uncle (9) ____ took care of him. When he was young, he liked (10) ____ spend his days outside playing different games. When he became older, he studied physical education.',
'is was ago when His to for she who in','was His when who to',
'It is true that Laila is not very good looking. In fact most people think that she is (11) ____. She (12) ____ got long curly hair. She is short (13) ____ very fat. She (14) ____ scruffy clothes. However, she has a very nice (15) ____. She is always friendly and (16) ____. She deals with people in a good way. She is always (17) ____ even when she has problems. But (18) ____ best thing about her is that she is (19) ____. You can trust and believe (20) ____ she says to you.',
'2323213432','''beautiful | ugly | handsome | nice
had | have | has | is
or | and | in | on
wearing | wear | wears | wore
appearance | personality | shape | size
polite | rude | tough | impolite
angry | selfish | cheerful | sad
an | a | than | the
clever | brave | honest | helpful
when | what | where | who''',
'CEAD','A a boy ice-skating, B students in a classroom, C three students holding certificates and a cup, D medicine bottle and pills, E an astronaut, rockets and planets, F a person windsurfing',(92,308,490),
'311233','''The idea of part-time work for teenagers is ____ in modern countries. | strange | new | popular
Teenagers cannot get real work experience ____. | at school | in part-time jobs | in full-time jobs
Part-time jobs can help teenagers to become ____. | punctual | irresponsible | careless
Part-time jobs teach teenagers that it is ____ to make money. | unusual | hard | impossible
Teenagers can develop their communication skills through ____. | academic studies | earning money | team work
For teenagers, studying is ____ working in part-time jobs. | as important as | less important than | more important than''',
w1('a famous writer called Taha Hussein','famous / Egyptian / writer\nborn / 28th October 1898\ntwo years / eye disease / blind\nread / history / literature and Islam\nwrote / more than fifty books / several languages\nawarded / more than 36 awards / the Collar of the Nile\ndied / 1973'),
'Taha Hussein was a famous Egyptian writer. He was born on 28th October 1898. When he was two years old, he had an eye disease and became blind. He read about history, literature and Islam. He wrote more than fifty books, which were translated into several languages. He was awarded more than 36 awards, such as the Collar of the Nile. He died in 1973.',
w2('There are many features that make people different. Write a letter / email to your classmate Fahed / Fatima. Tell him / her about your best friend. Introduce your friend, and describe his / her looks and personality.'),
"Dear Fahed,\nHow are you? I am writing to tell you about my best friend.\nMy best friend is Khalid. He is fifteen years old and he lives next to my house. He is tall and thin. He has got short curly hair, brown eyes and a nice smile. Khalid is a very kind and honest person. He always tells the truth and helps other people. He is also funny, so everyone likes to sit with him. We play football together every weekend and study for our exams at my house.\nI hope you can meet him soon.\nBest wishes,\nAhmed",
flr=(6,'اختار النموذج «as important as»، لكن النصّ يذكر أن أولوية المراهقين هي التركيز على دراستهم، فالدراسة أهمّ.'),**D)
paper('g9-en-2023-s1-r2-dhr','759','760',None,None,None,
[('sca','scary'),('dr','dream'),('sp','spend'),('po','poor'),('aut','author')],
'Medicine is a kind (6) ____ drugs. People use medicine when they (7) ____ sick or have pains. They come in forms of pills, drinks (8) ____ creams. They can buy what are called painkillers (9) ____ the pharmacy. However, if people use them for a long time, they will be harmful. Lots of people are addicted to medicine (10) ____ they can get easily from pharmacies or even shops.',
'who or the are which is from his they of','of are or from which',
'Salma is a teenager (11) ____ is a creative and talented story writer. She likes reading (12) ____ writing stories. She reads different types of books, however, (13) ____ favourite is science-fiction stories. She (14) ____ in a story writing (15) ____ last year and won the (16) ____ of the best fictional story. She said that her parents encouraged her to (17) ____ her skill of writing. They read her writings and buy new stories (18) ____ her. Her friends also give her their (19) ____ about her stories. She said (20) ____ it helped her a lot to be a better writer.',
'2312442113','''which | who | when | where
but | if | and | another
her | she | mine | his
remembered | participated | hanged out | saved
medicine | audience | coins | competition
museum | community | myth | prize
destroy | improve | contain | behave
for | from | too | in
opinions | members | problems | shapes
then | they | that | the''',
'BAFD','A an untidy bedroom, B a happy boy holding a cup, C a girl watching TV, D the sun, E two people playing badminton, F a woman carrying shopping bags',(88,299,494),
'212312','''Students feel worried because of ____. | school | exams | games
Feeling relaxed helps students to ____. | recall | forget | practice
Practicing the ____ technique helps students to remember. | sleeping | breathing | miming
____ makes students feel nervous. | Cola | Chocolate | Caffeine
Students can organize their time by making a ____. | timetable | diagram | note
Students should start with ____ questions. | hard | easy | short''',
w1('a famous navigator called Ahmed bin Majid','born / 1418 / Oman\njob / sailor\ninvented / compass\nstarted / trip / ten years\nsailed / over seas\nwrote / more than 30 books\ndied / 1500'),
'Ahmed bin Majid was a famous Omani navigator. He was born in Oman in 1418. His job was a sailor. He invented the compass. He started his first trip when he was ten years old and he sailed over many seas. He wrote more than 30 books. He died in 1500.',
w2('You are Ali / Alia and your parents give you 25 rials every month. Write an email to your friend Tariq / Asma and tell him / her how you spend your money.'),
"Dear Tariq,\nHow are you? In your last email, you asked me how I spend my money, so I will tell you.\nMy parents give me 25 rials every month. First, I save ten rials because I want to buy a new bike next summer. Then I spend about eight rials on food and drinks at school. I also buy a new story every month because I love reading. On Fridays, I go out with my friends and we have juice or ice cream. Finally, I give two rials to poor people.\nHow do you spend your money? Write to me soon.\nBest wishes,\nAli",**D)
