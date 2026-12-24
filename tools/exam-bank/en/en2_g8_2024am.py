"""اللغة الإنجليزية · الثامن · ٢٠٢٤/٢٠٢٥ · الفصل الثاني · الدور الأول · الفترة الصباحية.
المصدر: زاويتي (ملف امتحانات الثامن ف٢ ٢٠٢٤/٢٠٢٥، ص ١–١٤: الامتحان ودليل التصحيح ونص الاستماع)."""
from s2en import meta, img, RUB_OP, RUB_NAR
from g789s2common import build789

D = 'img/g8e-24s2am/'
L1T = ['Oceans sometimes get polluted by ships. Oil from the ships is very dangerous to marine life when it gets into the water.',
       'The toxic waste from factories can create dead zones in the ocean where no marine life can survive. All chemical waste is dangerous.',
       'Plastic bags and ropes can trap fish, turtles, and other sea creatures, making it difficult to swim.',
       'Many fish accidentally eat plastic waste, mistaking it for food, which can be deadly for them.',
       'It\'s important to keep the coasts clean by throwing trash in bins and not leaving waste on the beach.']
L1A = ['D', 'B', 'C', 'A', 'F']
L2T = ['Bus travel can be one of the best and cheapest ways to get around Peru. Traveling by buses is the most common way for people to travel in Peru. There are different types of buses to use for transportation. One type of bus service is known as colectivo. It is a type of bus that is used as a shared taxi. Passengers are allowed to take 30 kg of luggage when traveling in these buses.',
       'The second type is the Night Buses. They are especially comfortable with big seats to sleep on. They save people a night\'s accommodation. This way, you arrive fresh and relaxed at your new destination in the morning. Each bus has a guide who will give information about the places you are passing.',
       'Another type of buses are minibuses. They are incredibly cheap. Make sure when you choose a bus, choose it for its safety.']
L2Q = [('The most common way for people to travel in Peru is ______.', ['buses', 'trains', 'ships'], 0, '«Traveling by <b>buses</b> is the most common way».'),
       ('A shared ______ is called colectivo.', ['train', 'plane', 'taxi'], 2, '«colectivo … is used as a shared <b>taxi</b>».'),
       ('Passengers are allowed to take ______ of luggage.', ['13 kg', '30 kg', '300 kg'], 1, '«Passengers are allowed to take <b>30 kg</b> of luggage».'),
       ('Night buses have comfortable big ______ that save you accommodation.', ['seats', 'bathrooms', 'meals'], 0, '«comfortable with big <b>seats</b> to sleep on».'),
       ('Each bus has a ______ who will give you information about a place you are passing.', ['book', 'guide', 'laptop'], 1, '«Each bus has a <b>guide</b>».')]
GP = ['Transport is very important in our life. People have been using transport (1) thousands of years. There (2) different kinds of transport and an airplane is one of (3) fastest forms of public transport. Passengers (4) buy tickets before they book their seats. Although they sometimes cost lots of (5), they are fast, comfortable (6) safe. People use aeroplanes for different purposes. Some of them (7) for business, others for studying and some for tourism. In addition, there are cargo planes that (8) use to carry their products or goods. If people had only one simple way of transport, it (9) be difficult for them to go for long (10).']
GQ = [(['at', 'for', 'on'], 1, 'Present perfect continuous + period: <b>for</b> thousands of years.'),
      (['are', 'is', 'am'], 0, 'There <b>are</b> + plural «kinds».'),
      (['the', 'that', 'than'], 0, 'Superlative: one of <b>the</b> fastest …'),
      (['has to', 'should', 'have to'], 2, 'Obligation, plural «Passengers» → <b>have to</b>.'),
      (['books', 'money', 'maps'], 1, 'cost lots of <b>money</b>.'),
      (['and', 'of', 'by'], 0, 'fast, comfortable <b>and</b> safe.'),
      (['carry', 'travel', 'skate'], 1, 'Some of them <b>travel</b> for business.'),
      (['kids', 'cyclists', 'passengers'], 2, 'cargo planes that <b>passengers</b> use to carry their goods (as in the key).'),
      (['going to', 'would', 'is'], 1, 'Second conditional: If + past, … <b>would</b> + verb.'),
      (['airport', 'transport', 'distance'], 2, 'go for long <b>distances</b>.')]
R1L = ['One of the most popular types of film or book is called a mystery.', 'Great white shark is a huge sea creature. It lives in the ocean. It can attack humans.',
       'My mother cooks delicious dishes on special occasions like Eid Al Fitr, Eid Al-Adha, weddings and Ramadan.', 'People used to travel to enjoy attractive places. Some of them use cars and others planes.']
R1B = [('A', 'On the other hand, there are people who travel for business or for treatment.'), ('B', 'People should save and clean oceans. They should stop throwing the rubbish in the sea.'),
       ('C', 'Dolphins are one of the most beautiful and peaceful animals in the world.'), ('D', 'It is dangerous and people should be careful while they are swimming.'),
       ('E', 'These types of stories could be about something strange, secret, a puzzle or a riddle to be solved.'), ('F', 'There are many traditional dishes and halwa is one of our favourite traditional sweets.')]
R1A = [('E', 'a mystery → stories about something strange or secret'), ('D', 'the shark can attack → it is dangerous'), ('F', 'delicious dishes → traditional dishes and halwa'), ('A', 'travel to enjoy → on the other hand, travel for business')]
R2T = ['Hi Fahad,',
       'I must tell you about an exciting adventure I had a few days ago! I went hiking with my friends in the mountains. The journey was easy at first, we enjoyed the views and the landscape. Unfortunately, we took a wrong turn and got lost. We went through many wadis and paths, and they all looked alike!',
       'At first, we were scared and confused, but we decided to keep walking and find the way back. Then, we saw a small cave. Inside, we found an old wooden box under some rocks. It was not full of treasure, but there were some old letters and rusty coins inside! Maybe someone left them there a long time ago. We took a short break, had our meal and continued walking. On the way, we suddenly found a big oasis with trees and cool water which was not on the map. We decided to mark the place for camping in the future.',
       'Two hours later, we finally found the right path and went home. It felt like a real adventure from a movie! I kept thinking about what to do with the box we found, and I decided to give it to the museum. Next time, you should come with me! Let’s talk soon, I have more to tell you!',
       'Take care,<br>Salim']
R2Q = [('Where did Salim go for the adventure?', 'In the mountains', ['mountain']), ('Who went hiking with Salim?', 'Friends', ['friend']),
       ('How did Salim and friends get lost?', 'took a wrong turn', ['wrong turn']),
       ('What did they find inside the cave?', 'Old wooden box / old letters / rusty coins', ['box', 'letter', 'coin']),
       ('When did they finally find the right path?', 'Two hours later / after two hours', [['two', 'hour'], ['2', 'hour']]),
       ('What did Salim do with the box?', 'Gave it to the museum', ['museum'])]
W1 = ('Write at least <b>60 words</b> on the following topic: <b>“Social Media is useful”</b>',
      '<p>Do you agree or not? Give your reasons.</p><p><i>Your writing should be clear, convincing and well-organised.</i></p>',
      ['Say clearly if you agree or disagree.', 'Give two or three reasons with examples.', 'You may mention one problem, then answer it (However, …).', 'At least 60 words.'],
      'I agree that social media is useful. First, it helps us keep in touch with our relatives and friends who live far away. We can send messages, photos and videos in seconds. Also, we can learn new things and read the news quickly. For example, many teachers share useful lessons online. However, we should not spend too much time on it. In conclusion, social media is useful if we use it wisely.',
      RUB_OP, 60)
W2 = ('Write a story of at least <b>60 words</b> based on the following pictures. You can use the words in the box to help you. You can also put in more details to make your story lively and interesting.',
      '<div class="ibox">rescued &nbsp;·&nbsp; gold medal &nbsp;·&nbsp; water hose &nbsp;·&nbsp; smoke &nbsp;·&nbsp; fire fighter &nbsp;·&nbsp; fell &nbsp;·&nbsp; happy &nbsp;·&nbsp; helped</div>'
      + f'<div class="vpic">{img(D, "w2", "six pictures of a fire fighter rescuing a boy and a cat")}</div>',
      ['Tell what happens in all six pictures, in order.', 'Use the words in the box.', 'Past simple and past continuous: was burning, saw, rescued, fell …', 'At least 60 words.'],
      'One afternoon, a fire fighter saw black smoke coming from a house. The house was on fire! Quickly, he took the water hose and started to put out the fire. Then he heard a boy shouting inside. He ran into the house and rescued the boy. Later, another boy fell from the window, but he landed safely on a big mattress. The brave fire fighter also helped a small cat. At the end, the boy got a gold medal for being brave, and everyone was happy.',
      RUB_NAR, 60)


def exam():
    Q = build789(D, 'You are going to hear five short texts about <b>ocean pollution</b>. Match the pictures with the texts. (There is ONE extra picture.)',
                 L1T, L1A, 'You are going to hear a documentary about <b>transport in Peru</b>. Choose the correct option.', L2Q, L2T,
                 GP, GQ, R1L, R1B, R1A, R2T, R2Q, W1, W2)
    return meta(8, 2024, 'am', Q)
