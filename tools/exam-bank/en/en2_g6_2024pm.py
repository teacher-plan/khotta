"""اللغة الإنجليزية · السادس · ٢٠٢٤/٢٠٢٥ · الفصل الثاني · الدور الأول · الفترة المسائية.
المصدر: زاويتي (ملف امتحانات السادس ف٢ ٢٠٢٤/٢٠٢٥، ص ١٦–٣٠: الامتحان ودليل التصحيح ونص الاستماع)."""
from s2en import meta
from g6s2common import build6s2

L1T = [('Sara', 'Welcome, Adam! We heard you had a hiking accident last weekend. Can you tell us what happened?'),
       ('Adam', 'Yes, I was hiking with my friends in the mountains when I dropped on a wet rock and fell down.'), ('Sara', 'That sounds strange! Were you badly hurt?'),
       ('Adam', 'Luckily, I only hurt my ankle, but I couldn’t walk well. My friends helped me stand up and called for help.'), ('Sara', 'How long did it take for help to arrive?'),
       ('Adam', 'About an hour. The ambulance arrived quickly and took me to the hospital.'), ('Sara', 'That’s great! Any advice for people who enjoy hiking?'),
       ('Adam', 'Always wear the correct shoes and check the weather before hiking.')]
L1S = ['Adam had a hiking accident.', 'He dropped on a wet rock.', 'Adam hurt his leg.', 'His friends did not call for help.', 'The emergency services took two hours to arrive.']
L1A = [1, 1, 0, 0, 0]
L1W = ['1. True: «you had a hiking accident last weekend».', '2. True: «I dropped on a wet rock and fell down».', '3. False: he hurt his <b>ankle</b>.',
       '4. False: «My friends … <b>called for help</b>».', '5. False: about <b>an hour</b>.']
L2T = ['It’s 6:00 pm on Saturday and everyone in my family helps at home. My name’s Sami. My dad and I wash the car every Friday, but we haven’t done it this week yet. He also takes out the rubbish on Tuesdays and Wednesdays.',
       'My sister Huda dusts the furniture and helps mum clear the table after dinner. I think they’re cooking in the kitchen now because it smells amazing! Today, I’ve already vacuumed the carpet and cleaned the windows, but I haven’t put away my clothes yet.',
       'Oh, I just remembered I can’t find my favourite green jacket! I love it because it’s warm. I’m going to ask mum if she has seen it.']
L2Q = [('When is Sami speaking?', ['5:00 pm', '6:00 pm', '7:00 pm'], 1, '«It’s <b>6:00 pm</b> on Saturday».'),
       ('What day do Sami and his dad wash the car?', ['Friday', 'Tuesday', 'Wednesday'], 0, '«We wash the car every <b>Friday</b>».'),
       ('Who is dusting the furniture?', ['Mum', 'Huda', 'Sami'], 1, '«My sister <b>Huda</b> dusts the furniture».'),
       ('Where does the smell come from?', ['the kitchen', 'the garden', 'the garage'], 0, '«they’re cooking in <b>the kitchen</b> … it smells amazing».'),
       ('What colour is Sami’s jacket?', ['red', 'blue', 'green'], 2, '«my favourite <b>green</b> jacket».')]
GP = ['I came back from an amazing adventure. I haven’t put away my things (1). I (2) warm and comfortable at home. I bought new clothes that (3) great, but they are (4) small for me. Some parts of the trip were (5) because there were some dangerous animals near the road. The adventure was (6) planned, but (7) enjoyed it. My experiences (8) me feel more confident. You have (9) finished your adventure. I (10) to go on another trip soon!']
GQ = [(['yet', 'soon', 'ever'], 0, 'Negative present perfect: haven’t … <b>yet</b>.'),
      (['felt', 'smell', 'sound'], 0, 'I <b>felt</b> warm and comfortable.'),
      (['fit', 'taste', 'look'], 2, 'Clothes that <b>look</b> great.'),
      (['too', 'very', 'not'], 0, '<b>too</b> small for me (a problem).'),
      (['unclear', 'unsafe', 'unhappy'], 1, 'Dangerous animals → <b>unsafe</b>.'),
      (['carefully', 'clearly', 'badly'], 2, '«… was <b>badly</b> planned, but …» (contrast with «but»).'),
      (['everybody', 'someone', 'nobody'], 0, '«but <b>everybody</b> enjoyed it».'),
      (['made', 'taught', 'got'], 0, 'make + someone + verb: <b>made</b> me feel.'),
      (['should', 'never', 'already'], 2, 'You have <b>already</b> finished.'),
      (['hope', 'stop', 'forget'], 0, 'I <b>hope</b> to go on another trip soon!')]
R1 = [('Hey Fatima, I love wearing my sweatshirt in winter. It keeps me warm on cold mornings. It\'s striped! Let’s meet for coffee soon and talk about everything.',
       ['The sweatshirt is uncomfortable.', 'The sweatshirt is striped.', 'The sweatshirt is colorful.'], 1, 'B: «It\'s <b>striped</b>!».'),
      ('I just bought a tie for the school event. It looks so smart with my suit! It’s plain, which makes it look even more beautiful.',
       ['The tie is plain.', 'The tie is patterned.', 'The tie is tight.'], 0, 'A: «It’s <b>plain</b>».'),
      ('Hey Salma, I love how comfortable my new leggings are! They are baggy and colorful! I also got a bracelet to match them. Let’s take photos together.',
       ['The leggings are woolly.', 'The leggings are tight.', 'The leggings are baggy.'], 2, 'C: «They are <b>baggy</b> and colorful».'),
      ('Hello Aisha, I had a great time at the café today wearing my casual outfit. My spotted scarf went perfectly together. My new earrings also match it.',
       ['The scarf is short.', 'The scarf is spotted.', 'The scarf is soft.'], 1, 'B: «My <b>spotted</b> scarf».'),
      ('I’m so excited about my cousin’s wedding this weekend! My dress matches my belt. Also, my dress is formal and looks bright. It is perfect for this occasion.',
       ['The dress is formal.', 'The dress is informal.', 'The dress is casual.'], 0, 'A: «my dress is <b>formal</b>».')]
R2T = ['<b>Cooking a Traditional Omani Meal</b>',
       'Saeed and his cousin Ali wanted to cook a traditional Omani meal. They had already prepared the ingredients. They decided to make a popular Omani dish.',
       'First, they chopped the meat and added salt and pepper. Ali mixed everything well and Saeed wrapped the meat in banana leaves. "These smells delicious!" Ali said. Then, they placed it in a hot oven to bake. While waiting, they made a thin Omani bread. Saeed had never made it before, but he watched carefully. He cut the dough and fried it in a hot pan. "It looks brown!" he said. Ali just boiled some tea. "It tastes like home!" he smiled.',
       'When the dish was ready, they ate together. The meat was soft and tasty. Saeed and Ali learned that cooking traditional food is fun and special!']
R2Q = [('Who cooked the meal?', 'Saeed and Ali / cousin', ['saeed', 'cousin']), ('What did they add to the meat?', 'salt and pepper', [['salt', 'pepper']]),
       ('Where did they bake the meat?', 'in a hot oven', ['oven']), ('What did Saeed fry?', 'dough', ['dough', 'bread']),
       ('How was the meat?', 'soft and tasty', ['soft', 'tasty'])]
W1 = ('<p><b>Situation:</b> Imagine that you are Ahmed/Ameera, and you have decided to go on a camping trip with your family next week.</p><p><b>Task:</b> Write an email to your friend Ali/Alia, telling him/her about the camping trip you are planning.</p>',
      ['A greeting at the start (Dear Ali, / Hi Alia,) and a closing at the end (Best wishes, …).', 'Where and when you are going, what you are going to take and do.',
       'Future: I am going to …, we will …', 'At least 50 words.'],
      'Dear Ali,\nHow are you? I have great news! Next week, my family and I are going to go camping in the desert at Wahiba Sands. We are going to take a big tent, warm blankets, a torch, a map and lots of water. During the day, we will ride camels and walk on the dunes. At night, we will make a campfire, cook dinner and watch the stars. I am very excited!\nBest wishes,\nAhmed')
W2 = ('Traditional clothes in Oman',
      ['What men wear (dishdasha, kumma, massar, khanjar …).', 'What women wear (colourful dress, lihaf, jewellery …).',
       'When people wear them and why they are special.', 'At least 50 words.'],
      'Traditional clothes in Oman are beautiful and special. Omani men wear a long white dishdasha. On their heads, they wear a kumma or a massar. On special days, they also wear a khanjar. Omani women wear colourful dresses and a lihaf on their heads, and they wear gold jewellery at weddings. People wear traditional clothes at school, at work and on Eid. I am proud of our traditional clothes.')


def exam():
    Q = build6s2('You’re going to hear an interview between <b>Adam</b> and <b>Sara</b>. There are five statements. Is each statement True or False?',
                 L1S, L1A, L1W, L1T, 'You are going to hear a text about <b>A Busy Saturday Afternoon</b>. Listen, and choose the correct option.', L2Q, L2T,
                 GP, GQ, R1, R2T, R2Q, W1, W2)
    return meta(6, 2024, 'pm', Q)
