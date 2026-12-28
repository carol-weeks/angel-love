// SPDX-License-Identifier: AGPL-3.0-or-later
// Angel Love: every spoken line. art/build_voices.py records them with Piper: voices/<group>_<number>.flac
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
// Who speaks: the name on the screen.
var CAST = { joy: "Miss Joy, from the adoption office", nurse: "Nurse Penny", doc: "Doctor Maple", gran: "Grandma Rose", button: "Mrs. Button, from the shop", ollie: "Mr. Ollie", clara: "Aunt Clara", hart: "Mrs. Hart, from the orphanage", vet: "Doctor Finn, the vet", mom: "You", dad: "You", kid: "Your child", big: "Your child" };
var LINES = {
  welcome: ["joy", ["Welcome to Angel Love! I am Miss Joy, from the adoption office. I have been waiting to meet you.", "Hello, and welcome! I am Miss Joy. One parent, a big heart, and a little one who needs you. That is a real family."]],
  how: ["joy", ["There are two ways to begin. I can take you to the hospital, where a newborn baby is waiting. Or you can go to the orphanage, and meet the children there."]],
  call: ["joy", ["Good news! Your baby has been born, healthy and strong. Come to the hospital as fast as you can. But drive carefully!"]],
  calls: ["joy", ["Good news! Your babies have been born, healthy and strong. Yes, more than one! Come to the hospital, and bring extra blankets."]],
  hosp: ["nurse", ["Hello! I am Nurse Penny. Somebody here has been waiting for you. Sit down, hold out your arms, and support the head. There. Meet your baby.", "Quietly now, come in. Look who is awake! Those eyes have been looking for you all morning."]],
  hospname: ["nurse", ["Now, what name shall I write on the little bracelet?", "And what is this little one called?"]],
  hospready: ["nurse", ["The papers are signed, and the doctor is happy. You are ready to take your baby home. Remember, back to sleep, support the head, and call us any time."]],
  carseat: ["nurse", ["Before you go, let me see you use the car seat. Do it step by step."]],
  carok: ["nurse", ["Perfect. That is how it is done. Off you go, little family!", "Click! I love that sound. Drive safely!"]],
  homefirst: ["gran", ["Welcome home, my dears! I washed the tiny clothes, and filled every drawer. The nursery is ready. Oh, let me look at that face!"]],
  granhelp: ["gran", ["You rest a little. I raised four of my own, and I know my way around a diaper."]],
  morning: ["gran", ["Good morning! Did you get any sleep at all?", "Good morning, sunshine. The coffee is hot.", "Up already? So is somebody else, I hear.", "A new day! Let's see what it brings."]],
  night: ["gran", ["Good night, my dears. You did well today. You really did.", "Sleep tight. Tomorrow is a brand new page.", "The dishes can wait. Good night."]],
  granpraise: ["gran", ["Look at you! You were born for this.", "That is just how I would do it.", "You make it look easy, dear."]],
  grantired: ["gran", ["Every parent has days like this. Drink some water, and try again."]],
  form: ["hart", ["Good morning, and welcome to Sunny Hill. I am Mrs. Hart. Before you meet the children, there is a form to fill out. Take your time. There are no wrong answers on this page."]],
  interview: ["hart", ["Thank you. Now a few questions about taking care of a child. Just tell me what you would do."]],
  right: ["hart", ["Yes. That is a good answer.", "Exactly right.", "I like that. I am writing it down.", "Yes. I can tell you have thought about this."]],
  wrong: ["hart", ["Hmm. Let me tell you how I see it.", "Not quite. Let us talk about that one."]],
  approved: ["hart", ["I have read your form, and I have listened to you. I am happy to say, you are approved! Come. The children are in the garden."]],
  notyet: ["hart", ["You have a kind heart, but I would like you to think about these questions once more. We can try again right now, or another day. The door is always open."]],
  again: ["hart", ["You are back! Your papers are still good, so you may go straight to the children."]],
  meet: ["hart", ["Sit down here on the grass, and let the little one come to you.", "Take all the time you need. Children know, you know."]],
  adopted: ["hart", ["It is official. Here are the papers, and here is the most important thing: a hand to hold. Congratulations, you are a family.", "Signed and sealed! In all my years, this is still the best part of the day."]],
  reporthi: ["joy", ["Time for the daily report! Tell me about the day. What did you do, and how did it go?", "Hello! I would love to hear about your day. Let's do the daily report together."]],
  reportgood: ["joy", ["What a wonderful report. You notice everything.", "Thank you! It is clear how well you know your child."]],
  reportok: ["joy", ["Thank you for the report. Days go by so fast, it is easy to lose count.", "Thank you. Keep looking closely. The little things are the big things."]],
  gift: ["joy", ["You have a gift today! Thank you for coming back.", "Look what came in the mail for you!"]],
  goal: ["joy", ["A daily goal is done! Well done.", "One goal finished. Keep going!"]],
  goals: ["joy", ["All five goals are done! You are amazing!"]],
  milestone: ["gran", ["Oh! Did you see that? Write it in the baby book, quickly!", "Oh my goodness, what a moment!"]],
  birthday: ["gran", ["Happy birthday! I baked a cake, and nobody may look at the shape of it.", "Happy birthday to you, my darling! Blow out the candles!"]],
  shophi: ["button", ["Welcome to the shopping center! Three floors of everything. What are you looking for?", "Hello again! We have so many new things today.", "Come in, come in! The little ones may touch everything."]],
  shopthanks: ["button", ["A lovely choice! Shall I put a bow on it?", "Oh, that will look adorable.", "Thank you! It is in the bag.", "That one is my favorite too."]],
  shopno: ["button", ["I am sorry, that is a little more than you have right now."]],
  photo: ["button", ["Look here! Look at the ducky! Say cheese! Got it."]],
  dochi: ["doc", ["Hello there! I am Doctor Maple. Let's see how much you have grown.", "Come in! Who do we have here? What a strong grip!"]],
  docheart: ["doc", ["Now I listen to the heart. Oh, that is a lovely, strong beat.", "Quiet now, let me listen. Yes. Just as it should be."]],
  docshot: ["doc", ["One tiny pinch, and it is over. Hold your little one close, and keep talking."]],
  docgood: ["doc", ["Everything looks wonderful. You are doing a great job. Come back soon for the next checkup.", "Healthy and happy! That is what I like to see."]],
  docsick: ["doc", ["Poor little thing. Don't worry, I see this every day. Give the medicine three times, with lots of rest and cuddles, and it will be over soon."]],
  docwell: ["doc", ["No fever, clear ears, and a big smile. There is nothing wrong today, but you did well to ask."]],
  parkhi: ["ollie", ["Good day! I am Mr. Ollie, I look after things around here. What a fine little one!", "Hello, hello! The best bench is free today.", "Well, look who is here! Come and have some fun."]],
  clarahi: ["clara", ["Welcome to the library! I am Aunt Clara. We whisper here, but we may giggle.", "Hello, little reader. I saved you a pillow."]],
  granhi: ["gran", ["Come in, come in! Oh, you have grown since Tuesday!", "There you are! I just put the kettle on."]],
  gohome: ["ollie", ["Come back soon! Bye-bye!", "What a nice visit. Get home safely!"]],
  vethi: ["vet", ["Hello, I am Doctor Finn. Up on the table, please. Not you, the one with the fur."]],
  vetgood: ["vet", ["Shiny coat, clean teeth, happy heart. A very healthy animal.", "All good! Here is a treat for being so brave. And one for you, if you like."]],
  petadopt: ["vet", ["Animals need a home too. Walk around quietly, and see who comes to you."]],
  pethome: ["vet", ["I think you were just chosen. Take good care of each other!"]],
  trickyes: ["vet", ["Yes! Good job! Give a treat, right away."]],
  quest: ["joy", ["There is a new quest today!"]],
  mom_shh: ["mom", ["Hush now. I'm here. Mommy's here.", "I've got you. I've got you, sweetheart.", "It's okay, my love. Everything is okay."]],
  dad_shh: ["dad", ["Hush now. I'm here. Daddy's here.", "I've got you. I've got you, little one.", "It's okay, my love. Everything is okay."]],
  mom_love: ["mom", ["I love you all the way to the moon.", "You are the best thing that ever happened to me.", "Who has the cutest nose in the world? You do!", "I am so glad you are mine."]],
  dad_love: ["dad", ["I love you all the way to the moon.", "You are the best thing that ever happened to me.", "Who has the cutest nose in the world? You do!", "I am so glad you are mine."]],
  mom_boo: ["mom", ["Where are you? Where are you? Peekaboo!"]], dad_boo: ["dad", ["Where are you? Where are you? Peekaboo!"]],
  mom_yum: ["mom", ["Here comes the airplane! Open wide!", "Mmm, is that good? Yummy!"]], dad_yum: ["dad", ["Here comes the airplane! Open wide!", "Mmm, is that good? Yummy!"]],
  mom_all: ["mom", ["All clean! Who is all clean? You are!"]], dad_all: ["dad", ["All clean! Who is all clean? You are!"]],
  mom_night: ["mom", ["Good night, little one. Sweet dreams."]], dad_night: ["dad", ["Good night, little one. Sweet dreams."]],
  mom_pet: ["mom", ["Oh, what a good, good pet!", "Who's a sweetie? You are!"]], dad_pet: ["dad", ["Who's a good pet? You are!", "Come here, you furry goofball!"]],
  kid_mom: ["kid", ["Mama! My mama!"]], kid_dad: ["kid", ["Dada!"]], kid_more: ["kid", ["More! More!"]], kid_no: ["kid", ["No! Not that one!"]], kid_up: ["kid", ["Pick me up, please! Up!"]], kid_love: ["kid", ["I love you!"]], kid_bye: ["kid", ["Bye-bye!"]], kid_pet: ["kid", ["Doggy! Kitty!"]], kid_wow: ["kid", ["Oh, wow!"]], kid_again: ["kid", ["Again! Do it again!"]],
  big_hi: ["big", ["Hi! Are you going to stay and play?", "Hello. Do you like dinosaurs?", "Will you read me a story?"]],
  big_home: ["big", ["Is this really my room? For always?"]],
  big_love: ["big", ["I love you.", "You are my favorite person.", "Can we stay like this for a while?"]],
  big_again: ["big", ["That was so much fun! Can we do it again?", "Best day ever!"]],
  big_yum: ["big", ["Can I have some more, please?", "That was delicious!"]],
  big_clean: ["big", ["Look! My teeth are shiny!"]],
  big_night: ["big", ["Good night. Leave the door open a little."]]
};
// The storybooks are read by Aunt Clara, one page at a time.
BOOKS.forEach(function (b) { LINES["bk_" + b[0]] = ["clara", b[2]]; });
QUESTS.forEach(function (q, i) { LINES["q" + (i + 1)] = [q[1], [q[2]]]; LINES["qe" + (i + 1)] = [q[1], [q[4]]]; });
// The Game Room: a welcome to every game, a word after every answer, and every question.
LINES.gopen = ["ollie", ["Welcome to the Game Room! Pull up a chair. There is room for everybody."]];
[["trivia", "joy", "Welcome to Parent Trivia! Ten questions, and no wrong way to learn."], ["match", "gran", "Every card has a friend. Can you find them? I always forget where I saw the last one."], ["sound", "ollie", "Close your eyes and open your ears! What do you hear?"], ["bag", "gran", "Going out with a little one? Then we pack the bag. Listen well, dear."], ["band", "ollie", "One, two, three, music! I play first, and then you."], ["safe", "nurse", "Come, we walk through the house together. You tell me what is safe for a child."], ["would", "hart", "There is no perfect parent. But there are kind answers. What would you do?"], ["rhyme", "clara", "I know the beginning. Do you know the end?"], ["hide", "gran", "Somebody has hidden things all over this picture! Put on your glasses, or open your ears, and help me look."], ["money", "button", "Every coin counts when you have a family. Let us do some shopping!"]].forEach(function (x) { LINES["gi_" + x[0]] = [x[1], [x[2]]]; });
[["joy", ["That is right! Wonderful.", "Yes! You know your babies."], ["Not quite. But now you know.", "A good guess. Here is the answer."]], ["gran", ["Yes, dear! Just like that.", "What a good memory you have!"], ["Oh, not that one, dear.", "Never mind. I mix them up too."]], ["ollie", ["Good ears! That is it.", "Yes! You got it."], ["No, but it was a tricky one.", "Not this time. Listen again next time."]], ["nurse", ["Exactly right. You have a careful eye.", "Yes. That is how we keep them safe."], ["Look again. Let me explain.", "Not quite. This one is important."]], ["clara", ["Yes! That is how it ends.", "Oh, you know it by heart!"], ["Almost. Listen to how it goes.", "That would be a funny ending!"]], ["button", ["Right to the last coin!", "Yes! You are a clever shopper."], ["Not quite. Let us count again.", "Oh dear, the numbers got away from us."]]].forEach(function (x) { LINES["gy_" + x[0]] = [x[0], x[1]]; LINES["gn_" + x[0]] = [x[0], x[2]]; });
LINES.gwin = ["joy", ["What a game! You were brilliant.", "Three stars! I will tell everybody about this."]];
LINES.gend = ["joy", ["That was a good game! Shall we go again?", "That was fun. Every game makes you a little better."]];
TRIVIA.forEach(function (c) { LINES["gt_" + c[0]] = ["joy", c[2].map(function (q) { return q[0]; })]; });
LINES.gwould = ["hart", QUESTIONS.concat(SITUATIONS).map(function (q) { return q[0]; })];
LINES.gsafe = ["nurse", HOUSE.map(function (q) { return q[0]; })];
LINES.grhyme = ["clara", RHYMES.map(function (q) { return q[0] + " what?"; })];
LINES.gbag = ["gran", BAG.map(function (x) { return x.charAt(0).toUpperCase() + x.slice(1) + "."; })];
// Hidden picture: the clear glimpses come first, and then the harder ones.
LINES.ghide = ["gran", HIDDEN.map(function (h) { return h[1]; }).concat(HIDDEN.map(function (h) { return h[2]; }))];
LINES.ghideno = ["gran", ["Nothing is hiding here, dear. Let us look somewhere else.", "Only dust. Let us try another place."]];
// The card games with bots.
[["fish", "gran", "Get your fishing rod, dear. We are playing Go Fish!"], ["rainbow", "ollie", "Rainbow Cards! Match the color, or match the number. And watch out for me!"], ["stack", "clara", "Stack Race! We count to twelve, again and again. Who empties the goal pile first?"]].forEach(function (x) { LINES["gi_" + x[0]] = [x[1], [x[2]]]; });
[["gran", "I am ready, dear. Be gentle with an old lady.", "I win! Oh my, I still have it.", "Well, look at that! You beat me fair and square.", "I have one card left, dear!", ["Oh dear, all those cards!", "That was not very nice, sweetheart!"], ["Go fish, dear!", "No, dear. Go fish!"], "Here you are, sweetheart."],
 ["ollie", "Deal me in! I have been practicing.", "Ha! I win! Good game, everybody.", "You win! I want a rematch.", "Watch out, one card left!", ["Oh no! More cards!", "I will remember that one!"], ["Go fish, my friend!", "Nope! Go fish!"], "Drat. Here, take them."],
 ["clara", "How lovely. I will shuffle, and you begin.", "I win! What a nice surprise.", "You win! That was beautifully played.", "Only one card left for me.", ["Oh! My poor hand is so full now.", "Well, that changes my story."], ["Go fish, little one.", "I am sorry. Go fish!"], "Yes, I do. Here you are."]].forEach(function (b) {
  ["hi", "win", "lose", "last", "take", "fish", "give"].forEach(function (k, i) { LINES["gb_" + k + "_" + b[0]] = [b[0], [].concat(b[i + 1])]; });
  LINES["gf_" + b[0]] = [b[0], ["aces", "twos", "threes", "fours", "fives", "sixes", "sevens", "eights", "nines", "tens", "jacks", "queens", "kings"].map(function (r) { return "Do you have any " + r + "?"; })]; });
["mom", "dad"].forEach(function (p) { LINES[p + "_last"] = [p, ["Last card!"]]; LINES[p + "_fish"] = [p, ["No, go fish!"]]; });
LINES.ghpass = ["gran", ["You passed the level! What sharp senses you have.", "On to the next level, dear. You are getting good at this!"]];
LINES.ghagain = ["gran", ["That was a few guesses too many, dear. Let us try that one again."]];
LINES.ghall = ["gran", ["All thirty levels! There is nothing left in this town that you cannot find."]];
