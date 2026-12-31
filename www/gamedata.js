// SPDX-License-Identifier: AGPL-3.0-or-later
// Angel Love: what is asked and hidden in the Game Room. The rules of the games are in games.js.
// The first answer is the right one; the game mixes them. New questions always go at the end of their list.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
// [the question, the right answer, three others, why]
var TRIVIA = [
  ["baby", "Babies", [
    ["About how many weeks does a pregnancy last?", "40 weeks", "20 weeks", "30 weeks", "52 weeks", "About forty weeks, counted from before the first day."],
    ["Why does a newborn baby often know a parent's voice?", "Babies can hear before they are born", "It is written on the bracelet", "Babies read lips", "The nurse explains it", "In the last months before birth, babies hear voices and music."],
    ["About how long does a newborn baby sleep in a whole day?", "14 to 17 hours", "5 hours", "8 hours", "23 hours", "Most newborns sleep fourteen to seventeen hours, but in short pieces."],
    ["What is the soft spot on a baby's head called?", "The fontanelle", "The tonsil", "The kneecap", "The eardrum", "The fontanelle lets the head grow. It closes by itself later."],
    ["What is the very first milk after a birth called?", "Colostrum", "Buttermilk", "Oat milk", "Custard", "Colostrum is thick and golden, and full of protection."],
    ["At about what age do most babies start to eat soft foods?", "About 6 months", "2 days", "2 weeks", "3 years", "Around six months, when they can sit with help and hold up their head."],
    ["When does the first tooth usually come?", "At about 6 months", "On the first day", "At 3 years", "At 5 years", "Often around six months, but every baby has a clock of its own."],
    ["How far can a newborn baby see clearly?", "About as far as your face, when you hold the baby", "Across the street", "To the moon", "Not at all", "About eight to twelve inches. Just right for looking at you."],
    ["How many teeth are in a full set of baby teeth?", "20", "8", "32", "50", "Twenty baby teeth. Grown-ups have up to thirty-two."],
    ["When do most babies give their first real smile?", "At about 2 months", "In the first hour", "At 1 year", "At 2 years", "Between six and eight weeks, most babies smile back at you."],
    ["When do many children take their first steps?", "Around the first birthday", "At 1 month", "At 3 months", "At 4 years", "Around one year. Some start earlier, and some take more time."],
    ["Which game teaches a baby that you still exist when you are hidden?", "Peekaboo", "Chess", "Baseball", "Checkers", "Peekaboo! You go away, and you always come back."]]],
  ["health", "Health and food", [
    ["Which sweet food is not safe for a baby under one year old?", "Honey", "Mashed banana", "Sweet potato", "Soft pears", "Honey can carry germs that make a baby very sick. Wait until after the first birthday."],
    ["A two month old baby has a temperature of 100.4 degrees or more. What do you do?", "Call the doctor right away", "Wait three days", "Put on a warm coat", "Go swimming", "A fever in such a young baby always needs a doctor, right away."],
    ["How long should you wash your hands with soap?", "At least 20 seconds", "1 second", "5 seconds", "10 minutes", "Twenty seconds. That is about as long as singing Happy Birthday two times."],
    ["Which vitamin does the skin make in the sun?", "Vitamin D", "Vitamin C", "Vitamin K", "Vitamin B 12", "Vitamin D helps to build strong bones."],
    ["What is the safest way for a baby to sleep?", "On the back", "On the tummy", "On a big pillow", "Sitting up", "On the back, on a firm, flat bed, with nothing else in it."],
    ["When is a good time for the first visit to the dentist?", "By the first birthday", "At 10 years", "At 16 years", "Never", "When the first tooth is there, or by the first birthday."],
    ["How much toothpaste does a baby need for the first teeth?", "As much as a grain of rice", "A whole tube", "A tablespoon", "A cup", "A tiny smear, like a grain of rice. From three years on, a pea."],
    ["Which mineral in milk makes bones strong?", "Calcium", "Gold", "Copper", "Salt", "Calcium is in milk, yogurt and cheese, and in some green vegetables too."],
    ["How should you serve grapes to a toddler?", "Cut lengthwise into small pieces", "Whole", "Frozen and whole", "On a long stick", "Whole round foods can block the throat. Cut them lengthwise, in quarters."],
    ["Who has more bones?", "A newborn baby", "A grown-up", "They have the same number", "Neither has bones", "A baby has nearly three hundred. Many grow together, and a grown-up has two hundred and six."],
    ["What should you put on a child's skin before a sunny day at the beach?", "Sunscreen", "Butter", "Glue", "Lemonade", "Sunscreen, a hat and some shade. Young babies stay in the shade."],
    ["Where do medicines belong in a house with children?", "Locked up, and up high", "On the kitchen table", "In the toy box", "Under the bed", "Up high, out of sight, and locked."]]],
  ["animal", "Animals and pets", [
    ["What is a baby kangaroo called?", "A joey", "A puppy", "A kid", "A calf", "A joey is as small as a jelly bean when it is born."],
    ["What is a baby goat called?", "A kid", "A lamb", "A foal", "A cub", "A kid, just like yours!"],
    ["What is a baby swan called?", "A cygnet", "A gosling", "A chick pea", "A piglet", "Cygnets sometimes ride on a parent's back."],
    ["What will a tadpole be when it grows up?", "A frog", "A fish", "A snake", "A bird", "First it swims with a tail, and then the legs grow."],
    ["What is a baby deer called?", "A fawn", "A foal", "A pup", "A duckling", "Many fawns have white spots, to hide in the forest."],
    ["Which treat is dangerous for a dog?", "Chocolate", "A dog biscuit", "A bit of carrot", "Plain cooked chicken", "Chocolate can make a dog very sick. Keep it out of reach."],
    ["How does a dog cool down on a hot day?", "It pants", "It takes off its fur", "It barks", "It purrs", "Panting lets the heat out. Shade and water help too."],
    ["What does it often mean when a cat purrs?", "It feels cozy", "It is a dog", "It wants to swim", "It is raining", "Mostly it feels cozy. Sometimes a cat also purrs to calm itself."],
    ["What is a family of lions called?", "A pride", "A school", "A flock", "A pack of cards", "The lions in a pride take care of the cubs together."],
    ["Which animal has the biggest baby in the world?", "The blue whale", "The elephant", "The horse", "The mouse", "A newborn blue whale is about as long as a bus."],
    ["How many legs does a spider have?", "8", "4", "6", "100", "Eight. Insects have six."],
    ["Which bird father keeps the egg warm on his feet in the ice and snow?", "The emperor penguin", "The robin", "The parrot", "The chicken", "The father stands in the cold for about two months. What a dad!"]]],
  ["story", "Stories and rhymes", [
    ["What did Cinderella lose on the stairs?", "A glass slipper", "Her hat", "A key", "A tooth", "And the slipper fit nobody else."],
    ["How many bears did Goldilocks visit?", "3", "2", "5", "7", "Papa Bear, Mama Bear and Baby Bear."],
    ["Which house could the big bad wolf not blow down?", "The house of bricks", "The house of straw", "The house of sticks", "The house of paper", "The third little pig took the time to use bricks."],
    ["What did Humpty Dumpty sit on?", "A wall", "A horse", "A cake", "A cloud", "And then he had a great fall."],
    ["What frightened Little Miss Muffet away?", "A spider", "A lion", "The wind", "A clock", "It sat down beside her."],
    ["What did the ugly duckling become?", "A swan", "A prince", "A duck", "An eagle", "He was a swan all the time."],
    ["What happens when Pinocchio tells a lie?", "His nose grows", "He turns green", "It rains", "He falls asleep", "His nose gets longer with every lie."],
    ["Who does Red Riding Hood want to visit?", "Her grandmother", "The king", "Her teacher", "The dentist", "She has a basket of good things for her grandmother."],
    ["Which animal did Alice follow down the hole?", "A white rabbit", "A black cat", "A brown bear", "A red fox", "He had a watch, and he was very late."],
    ["What was the witch's house in Hansel and Gretel made of?", "Bread, cake and sugar", "Gold", "Ice", "Bricks", "They were so hungry that they started to eat the roof."],
    ["What did Jack get for the cow?", "Magic beans", "A bicycle", "A golden ring", "A loaf of bread", "And the next morning there was a giant beanstalk."],
    ["Who never wants to grow up?", "Peter Pan", "Robin Hood", "Santa Claus", "The big bad wolf", "He lives in Neverland, with the lost boys."]]],
  ["home", "Growing up and home", [
    ["How many colors do we usually count in a rainbow?", "7", "3", "5", "12", "Red, orange, yellow, green, blue, indigo and violet."],
    ["Which shape has three sides?", "A triangle", "A square", "A circle", "A star", "Three sides and three corners."],
    ["Which two colors make green?", "Blue and yellow", "Red and white", "Black and white", "Red and blue", "Mix blue paint and yellow paint, and there it is."],
    ["How many weeks are in a year?", "52", "12", "24", "100", "Fifty-two weeks, and one day more. In a leap year two."],
    ["What should you do if your clothes catch fire?", "Stop, drop and roll", "Run fast", "Jump up and down", "Hide in a closet", "Stop, drop and roll. Practice it as a game."],
    ["Which number do you call in an emergency in the United States?", "911", "123", "411", "555", "Teach your child the number, and your address."],
    ["Where should children under thirteen ride in a car?", "In the back seat", "In the front seat", "On a lap", "In the trunk", "The back seat is the safest place for children."],
    ["What must you always wear on a bicycle?", "A helmet", "A crown", "Slippers", "A raincoat", "A helmet, every single ride. Parents too!"],
    ["How many sides does a stop sign have?", "8", "4", "6", "10", "Eight sides, and it is red."],
    ["How many minutes are in two hours?", "120", "60", "90", "200", "Sixty and sixty is one hundred and twenty."],
    ["What do plants need to grow?", "Water and light", "Milk and cookies", "Shoes", "Music lessons", "Water, light, air, and something from the soil."],
    ["Which of these is a good job for a three year old?", "Putting toys in the box", "Driving the car", "Cooking on the stove", "Paying the bills", "Small jobs make small people proud."]]],
  ["play", "Music and play", [
    ["Which instrument usually has eighty-eight keys?", "The piano", "The guitar", "The drum", "The flute", "Fifty-two white ones, and thirty-six black ones."],
    ["Who wrote the famous lullaby that many music boxes play?", "Johannes Brahms", "George Washington", "Albert Einstein", "Henry Ford", "Brahms wrote it for a friend who had a new baby."],
    ["The teddy bear was named after a president. Which one?", "Theodore Roosevelt", "Abraham Lincoln", "John Kennedy", "George Washington", "His nickname was Teddy, and he would not shoot a bear."],
    ["How many strings does a violin have?", "4", "2", "6", "12", "Four strings, and a bow to make them sing."],
    ["How many cards are in a normal deck, without the jokers?", "52", "20", "36", "100", "Four suits, with thirteen cards each."],
    ["In which game must you only move when Simon says so?", "Simon Says", "Hopscotch", "Marbles", "Bingo", "If Simon did not say it, do not move!"],
    ["What do you do in hopscotch?", "Hop over squares on the ground", "Drink a glass of milk", "Swim", "Throw a ball in a basket", "One foot, two feet, and pick up the stone."],
    ["What do you need to fly a kite?", "Wind", "Snow", "A key", "A candle", "Wind, a string, and a place without wires and trees."],
    ["What do you call a song that helps a child fall asleep?", "A lullaby", "A march", "A polka", "An anthem", "Parents everywhere in the world sing lullabies."],
    ["Which of these do you shake to make music?", "Maracas", "A piano", "A violin", "A trumpet", "Rice in a closed bottle works too."],
    ["In checkers, what do you get when you reach the far side of the board?", "A king", "A cookie", "A queen bee", "A goal", "Then you say, king me!"],
    ["What did the first jigsaw puzzles show?", "Maps", "Cats", "Trains", "Pizzas", "A map maker in London cut a map into pieces, to teach where countries are."]]]];
// [what happens, what a loving parent does, two others, why]
var SITUATIONS = [
  ["Your toddler paints on the wall with a crayon. What do you do?", "Stay calm, clean it together, and show the paper", "Throw away every crayon in the house", "Pretend it did not happen", "Children learn where to paint when somebody shows them."],
  ["Your child is afraid of the dark. What helps?", "Listen, and put on a small night light", "Laugh about it", "Lock the door", "A fear feels real. Being heard makes it smaller."],
  ["Two children want the same toy. What do you do?", "Help them take turns", "Give it to the louder one", "Leave the room and shut the door", "Taking turns has to be learned, like tying shoes."],
  ["Your child breaks a cup, and tells you the truth about it. What do you say?", "Thank you for telling me", "You always break everything", "I do not believe you", "When the truth is safe, children keep telling it."],
  ["Your child does not want to eat the peas. What do you do?", "Offer them again another day, without a fight", "Nobody leaves the table until midnight", "Never cook vegetables again", "Many children need to try a food ten times or more."],
  ["The first day of school is tomorrow, and your child is nervous. What helps?", "Talk about it, and visit the school together", "Say that school is terrible", "Say nothing, and see what happens", "Knowing what will happen makes brave feet."],
  ["You shouted, and now you are sorry. What do you do?", "Say sorry, and give a hug", "Shout again", "Say it was the dog", "A parent who says sorry teaches how to say sorry."],
  ["A baby has been crying for a long time, and you are at your limit. What do you do?", "Put the baby safely in the crib, breathe, and call somebody", "Shake the baby", "Shout until it is quiet", "Never shake a baby. A few minutes in a safe crib are fine, while you breathe and ask for help."],
  ["Your child asks why there is only one parent at home. What do you say?", "Families come in many shapes, and you are loved", "Do not ask me that", "Go and play outside", "An honest, warm answer is a good place to stand."],
  ["Your child tells you that somebody at school is mean. What comes first?", "Listen to the whole story", "Say that it is nothing", "Tell your child to be mean too", "Listen first. Then make a plan together, and talk with the school."],
  ["It is time to leave the playground, and there are tears. What helps?", "Say five more minutes, before it is time to go", "Leave without the child", "Promise to live at the playground", "A small warning makes a big change easier."],
  ["Your child shows you a drawing, and you cannot tell what it is. What do you say?", "Tell me about your picture", "What is that supposed to be?", "I can draw better", "Then you hear the story too, and that is the best part."]];
// [the place in the house and what is there, is it safe (1) or not (0), why]
var HOUSE = [
  ["In the crib there is a flat mattress with a tight sheet, and nothing else.", 1, "An empty crib is a safe crib."],
  ["In the crib there is a big soft pillow, and six stuffed animals.", 0, "Soft things in the crib can cover a baby's face. Take them out."],
  ["A pot of soup is on the stove, and the handle points out into the room.", 0, "A small hand can pull it down. Turn handles to the back."],
  ["The cleaning bottles are in a high cupboard with a lock.", 1, "Locked and high. Well done."],
  ["There is a gate at the top of the stairs, and it is closed.", 1, "A gate at the top, and one at the bottom."],
  ["The bath is full of water, and nobody is in the room.", 0, "Even a little water is dangerous. Empty the bath right away."],
  ["The tall bookcase is screwed to the wall.", 1, "Now it cannot fall when somebody climbs."],
  ["There is a hot cup of coffee on the edge of the low table.", 0, "Hot drinks burn small children very often. Put them far back, and up high."],
  ["The empty sockets in the wall have covers.", 1, "Small fingers cannot get in."],
  ["A tiny battery from the remote control is on the carpet.", 0, "A swallowed button battery is an emergency. Pick up small batteries, and lock them away."],
  ["The smoke alarm was tested this month.", 1, "Once a month, press the button and listen."],
  ["The cord of the window blind hangs down next to the crib.", 0, "Cords can wrap around a neck. Move the crib, and tie up the cord."],
  ["The baby is on the changing table, and you walk away to answer the telephone.", 0, "A baby can roll in one second. Keep one hand on the baby."],
  ["You try the bath water with your elbow, and it feels just warm.", 1, "The elbow is a good thermometer."],
  ["The toy box has a lid that stays open by itself.", 1, "It cannot fall on small fingers."],
  ["A bag of peanuts is open on the couch, next to the toddler.", 0, "Nuts can block the throat of a small child."],
  ["The car seat for the baby faces the back of the car.", 1, "Facing the back is the safest way for babies."],
  ["The pool in the garden has no fence.", 0, "A pool needs a fence on every side, and a gate that locks."],
  ["The number of the poison help line is on the refrigerator.", 1, "In a hurry you will be glad to find it there."],
  ["The dog and the new baby are alone together in the living room.", 0, "Even the sweetest pet needs a grown-up in the room with a baby."]];
// [the start of the rhyme, the right word, three others, what it is from]
var RHYMES = [
  ["Twinkle, twinkle, little star, how I wonder what you", "are", "eat", "sing", "wear", "Twinkle, twinkle, little star, how I wonder what you are."],
  ["Humpty Dumpty sat on a wall. Humpty Dumpty had a great", "fall", "ball", "hat", "nap", "He had a great fall."],
  ["Jack and Jill went up the hill, to fetch a pail of", "water", "butter", "sand", "milk", "A pail of water."],
  ["Hickory, dickory, dock. The mouse ran up the", "clock", "rock", "stairs", "tree", "The mouse ran up the clock."],
  ["Mary had a little lamb. Its fleece was white as", "snow", "milk", "sheep", "toast", "White as snow."],
  ["Row, row, row your boat, gently down the", "stream", "street", "stairs", "drain", "Gently down the stream."],
  ["Hey diddle diddle, the cat and the", "fiddle", "puddle", "poodle", "griddle", "The cat and the fiddle."],
  ["The cow jumped over the", "moon", "spoon", "fence", "farmer", "The cow jumped over the moon."],
  ["Little Miss Muffet sat on a", "tuffet", "bucket", "trumpet", "blanket", "A tuffet is a small, low seat."],
  ["Little Boy Blue, come blow your", "horn", "nose", "candle", "whistle", "Come blow your horn."],
  ["Baa, baa, black sheep, have you any", "wool", "food", "socks", "sleep", "Yes sir, yes sir, three bags full."],
  ["One, two, buckle my", "shoe", "belt", "bag", "hat", "One, two, buckle my shoe."],
  ["Old MacDonald had a", "farm", "car", "cold", "band", "E, I, E, I, O!"],
  ["The itsy bitsy spider climbed up the water", "spout", "slide", "melon", "bottle", "Up the water spout."],
  ["Rock-a-bye baby, on the tree", "top", "house", "swing", "trunk", "On the tree top."],
  ["Jack be nimble, Jack be quick, Jack jump over the candle", "stick", "cake", "light", "box", "Over the candle stick."],
  ["Pat-a-cake, pat-a-cake, baker's", "man", "hat", "dog", "bread", "Bake me a cake as fast as you can."],
  ["This little piggy went to", "market", "school", "Boston", "bed", "And this little piggy stayed home."],
  ["Rain, rain, go away, come again another", "day", "way", "train", "cloud", "Come again another day."],
  ["London Bridge is falling", "down", "up", "asleep", "apart", "Falling down, falling down."]];
// Things you can hear: [sound, what it is, a hint]. The matching game uses the first word for the cards.
var HEAR = [["puppy", "a puppy", "It wags its tail."], ["kitten", "a kitten", "It likes milk and string."], ["cow", "a cow", "It gives milk."], ["goat", "a goat", "Its baby is called a kid."], ["sheep", "a sheep", "It wears wool all year."], ["pig", "a pig", "It loves mud."], ["horse", "a horse", "It can carry a rider."], ["chick", "a chick", "It came out of an egg."], ["duck_m", "a duck", "It lives on the pond."], ["roar", "a lion", "It is the king of the animals."], ["elephant", "an elephant", "It has a very long nose."], ["monkey", "a monkey", "It climbs, and likes bananas."], ["gull", "a seagull", "It lives by the sea."], ["doorbell", "the doorbell", "Somebody is outside."], ["phone", "the telephone", "Somebody wants to talk to you."], ["kettle", "the kettle", "It is nearly time for tea."], ["train", "a train", "It runs on rails."], ["rattle", "a baby rattle", "A baby shakes it."], ["musicbox", "a music box", "You wind it up."], ["tambourine", "a tambourine", "You shake it and hit it."], ["bikebell", "a bicycle bell", "It says, here I come, on two wheels."], ["siren", "a siren", "Make room, somebody needs help."], ["camera", "a camera", "Say cheese!"], ["zip", "a zipper", "It closes your jacket."], ["splash", "a splash", "Something fell in the water."], ["flush", "the toilet", "Now wash your hands."], ["sneeze", "a sneeze", "Bless you!"]];
// Two cards that go together: [first word, second word, the sound when they meet]
var PAIRS = [["bottle", "milk", "swallow"], ["sock", "shoe", "strap"], ["toothbrush", "toothpaste", "brush"], ["pillow", "blanket", "cloth"], ["soap", "bath", "bubbles"], ["puppy", "leash", "leash"], ["kitten", "yarn", "kitten"], ["umbrella", "rain", "water"], ["crayon", "paper", "crayon"], ["key", "door", "door"], ["bread", "butter", "yum"], ["bucket", "sand", "dig"]];
// Things for the diaper bag. Grandma says each one.
var BAG = ["a pack of diapers", "the wet wipes", "a bottle of milk", "a clean bib", "the sun hat", "a warm blanket", "the pacifier", "the teddy bear", "a little snack", "a clean shirt", "the sunscreen", "a picture book"];
var BAND = [["drum_l", "Left drum", "#e2475f"], ["bell", "Bell", "#f4c430"], ["clap", "Clap", "#5aa469"], ["drum_r", "Right drum", "#3f69a8"]];
// The hidden picture game. A thing: [name, a clear glimpse, a harder glimpse, the sound when it is found]. The drawings are in games.js, by name.
var HIDDEN = [
  ["teddy bear", "I see something brown and soft, with a round ear.", "I see something fuzzy, just right for hugging.", "giggle"], ["sock", "I see red and white stripes. It is made for a foot.", "I see something soft that has lost its twin.", "cloth"], ["ball", "I see something round and blue. I think it bounces.", "I see something that would roll away if I touched it.", "ball"],
  ["baby bottle", "I see something white and tall, with a soft tip for a baby's mouth.", "I see something that a hungry baby cries for.", "swallow"], ["rubber duck", "I see something yellow, with an orange beak.", "I see something little that loves the bathtub.", "duck_m"], ["key", "I see something golden and small, that opens a door.", "I see something with teeth, but it never bites.", "door"],
  ["star", "I see something yellow, with five points.", "I see something that belongs high up in the night.", "sparkle"], ["winter hat", "I see something purple and warm, to wear on your head.", "I see something woolly, with a fluffy white ball on top.", "zip"], ["book", "I see something flat and green, with many pages.", "I see something that is full of stories.", "page"],
  ["spoon", "I see something silver and long, for eating soup.", "I see something shiny, with a tiny bowl at one end.", "dishes"], ["toy car", "I see something red, with black wheels.", "I see something that goes beep beep.", "car"], ["cup", "I see something orange with a handle, to drink from.", "I see something that wants to be filled with cocoa.", "pour"],
  ["apple", "I see something red and round, with a green leaf.", "I see something crunchy that grew on a tree.", "crunch"], ["banana", "I see something yellow, bent like a smile.", "I see something that a monkey would love to peel.", "monkey"], ["umbrella", "I see something pink, that opens up when it rains.", "I see something that keeps you dry.", "water"],
  ["toy fish", "I see something orange, with fins and a tail.", "I see something that looks ready to swim away.", "splash"], ["flower", "I see pink petals around a yellow middle.", "I see something that smells sweet, and bees like it too.", "birds"], ["drum", "I see something round with a flat top, and two sticks.", "I see something that would make a loud parade.", "drum"]];
// Six pictures with nine places each, from top left to bottom right: [the place, what it looks like, color, sound]
var HIDEOUTS = [
  ["The nursery", "#fde4ec", "#d9b48c", [["the curtain", "cloth", "#8fb8de", "curtain"], ["the high shelf", "box", "#a9713f", "wood"], ["the night lamp", "mound", "#f4c430", "lamp"], ["the crib", "box", "#c98f62", "creak_l"], ["the rocking chair", "mound", "#7b4f2c", "creak_r"], ["the dresser", "box", "#8a5a34", "drawer"], ["the toy box", "box", "#3f69a8", "toybox"], ["the fluffy rug", "mound", "#b07cc6", "carpet"], ["the laundry basket", "box", "#d8b878", "cloth"]]],
  ["The kitchen", "#e6f3e4", "#cfc3ae", [["the kitchen window", "cloth", "#e2475f", "curtain"], ["the cupboard", "box", "#7b9e6b", "door"], ["the refrigerator", "box", "#aebfcc", "door"], ["the sink", "water", "#5fa9d6", "water"], ["the kitchen table", "box", "#a9713f", "dishes"], ["the high chair", "box", "#d98a3d", "creak_l"], ["the oven mitt", "mound", "#c9414f", "cloth"], ["the shopping bag", "box", "#b98d5a", "paper"], ["the doormat", "mound", "#6b5a3f", "carpet"]]],
  ["The park", "#bfe3f7", "#7cb860", [["the top of the tree", "bush", "#3f7d35", "birds"], ["the bird house", "box", "#b8481f", "bird"], ["the tall poplar", "trunk", "#6b4a2b", "wind"], ["the slide", "box", "#e08a00", "whoosh"], ["the bench", "box", "#7b4f2c", "wood"], ["the round bush", "bush", "#4c8f3f", "crunch"], ["the flower bed", "bush", "#7a5fb0", "dig"], ["the duck pond", "water", "#3d8fc4", "splash"], ["the picnic blanket", "mound", "#c9414f", "cloth"]]],
  ["The beach", "#c8ecf9", "#ecd9a0", [["the lighthouse", "box", "#c9414f", "door"], ["the big sunshade", "mound", "#e08a00", "wind"], ["the palm tree", "trunk", "#8a5a34", "gull"], ["the rowing boat", "box", "#7b4f2c", "creak_l"], ["the waves", "water", "#3d9fd1", "waves"], ["the big rock", "mound", "#7d8790", "splash"], ["the sand castle", "mound", "#c9a45c", "dig"], ["the picnic cooler", "box", "#3f69a8", "drawer"], ["the beach towel", "cloth", "#5aa469", "cloth"]]],
  ["The farm", "#dff0fb", "#b7a05a", [["the hayloft", "mound", "#d9b23f", "crunch"], ["the barn door", "box", "#a83226", "door"], ["the old oak tree", "trunk", "#5e4126", "birds"], ["the tractor", "box", "#2f8f4e", "car"], ["the wooden fence", "box", "#a9713f", "wood"], ["the haystack", "mound", "#e0bd4a", "horse"], ["the mud puddle", "water", "#7a5a3a", "pig"], ["the pumpkin patch", "bush", "#d9701f", "chick"], ["the milk can", "box", "#9aa5ad", "cow"]]],
  ["Grandma's attic", "#efe3d0", "#a08262", [["the round window", "cloth", "#7a5fb0", "curtain"], ["the coat stand", "trunk", "#5e4126", "hangers"], ["the dusty shelf", "box", "#8a5a34", "sneeze"], ["the travel chest", "box", "#6b4a2b", "toybox"], ["the old armchair", "mound", "#b8481f", "couch"], ["the tall clock", "box", "#7b4f2c", "bell"], ["the doll house", "box", "#d77fa1", "doorbell"], ["the pile of blankets", "mound", "#5a83b8", "cloth"], ["the music box", "box", "#c9a227", "musicbox"]]]];
// The 30 levels: five stages, and every stage goes through all six pictures.
// [name, things to find, other things, hard clues, mistakes you may make]
var HIDE_STAGES = [["Beginner", 3, 2, 0, 5], ["Finder", 4, 3, 0, 4], ["Detective", 5, 3, 0, 3], ["Riddle solver", 5, 3, 1, 3], ["Master", 6, 3, 1, 2]];
var CORNERS = ["top left", "top middle", "top right", "middle left", "in the middle", "middle right", "bottom left", "bottom middle", "bottom right"];
// The games: id, name, who leads it, what to do. The name after that is for the daily report.
var ROOMGAMES = [
  ["trivia", "Parent Trivia", "joy", "Ten questions, with four answers each. Choose a group.", "Parent Trivia"],
  ["match", "Matching game", "gran", "The cards are closed. Open two at a time, and find the pairs. Every card keeps its number.", "the matching game"],
  ["sound", "Whose sound is it?", "ollie", "Listen to a sound, and say what it is. There is a hint if you want one.", "the sound game"],
  ["bag", "Pack the diaper bag", "gran", "Grandma says what goes in the bag. Remember it, and pack it in the same order. The list gets longer every time.", "packing the diaper bag"],
  ["band", "The baby band", "ollie", "Listen to the music, and play it back. It gets longer every time.", "the baby band"],
  ["safe", "Safe or not safe?", "nurse", "Walk through the house with Nurse Penny. Is it safe for a child?", "the safe house game"],
  ["would", "What would you do?", "hart", "Real life with children. What would a loving parent do?", "a talk about parenting"],
  ["rhyme", "Finish the rhyme", "clara", "Aunt Clara starts a rhyme, and you say how it ends.", "finishing rhymes"],
  ["money", "Shopping with coins", "button", "Add it up, count the change, and find the better buy.", "the shopping game"],
  ["hide", "Hidden picture", "gran", "Things are hiding in a picture with nine places. Key 1 is top left, key 5 is the middle, and key 9 is bottom right. Look in a place, and say what is peeking out. Be careful, there are other things too! There are 30 levels, or you can choose a picture.", "the hidden picture game"],
  ["fish", "Go Fish", "gran", "Ask the others for cards you have in your hand. Four of the same are a set. When they say go fish, you draw a card from the pond. The most sets win. Press B to hear the table. Who plays?", "Go Fish"],
  ["rainbow", "Rainbow Cards", "ollie", "Lay a card with the same color, or the same number, as the card on the table. There are cards that make the next player skip, turn the game around, or give two or four cards. The first one without cards wins. Press B to hear the table. Who plays?", "Rainbow Cards"],
  ["stack", "Stack Race", "clara", "Four piles in the middle count from 1 to 12. Lay the next number from your hand, from your side piles, or best of all, from your goal pile. A star can be any number. To end your turn, put one card on a side pile. The first one without goal cards wins. A short game has 5 goal cards, and a long one has 10. Press B to hear the table. Who plays?", "Stack Race"]];
