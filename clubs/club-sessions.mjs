// What a child does in each Club Hour session. Joyce reads `say` aloud; `need` is the grown-up's
// materials line. Sessions go in order and start over after the last one, so a club grows
// deeper the first time through and becomes familiar practice after that.
// Music clubs on Simply (or with a teacher) repeat one practice line. Music Time is a 20-session
// family class (Intro to Music); its sessions go in order and stop at the last one.

const simply = (app) => [{
  title: "Practice",
  say: `Open ${app} and do your next lesson. Keep playing until the timer is done. Then come back and tap I'm done.`,
  need: `${app} on a tablet, headphones if siblings are close`
}];

export const SESSIONS = {
  // Music
  piano: simply("Simply Piano"),
  guitar: simply("Simply Guitar"),
  singing: simply("Simply Sing"),
  drums: [{ title: "Practice", say: "Get your drumsticks. Practice the beats your teacher showed you. Count out loud: one, two, three, four. Play until the timer is done.", need: "Practice pad or drum, sticks, the teacher's practice list" }],
  violin: [{ title: "Practice", say: "Get your violin. Practice what your teacher showed you. Stand tall and play slowly. Play until the timer is done.", need: "Violin, the teacher's practice list" }],
  // Music Time: Intro to Music, a 20-session family class (Stephanie, 2026-12-03). The plan is
  // `Music Time/CURRICULUM.md` in the homeschool folder. `need` lists what to have ready.
  "music-time": [
    { title: "Beat", say: "It's Music Time class! Go to the music circle. When class is over, tap I'm done.", need: "Session 1 in the Music Time plan; egg shakers, tambourine, scarves, a pot and spoon, Jingle Bells" },
    { title: "Tempo, fast and slow", say: "It's Music Time class! Go to the music circle. When class is over, tap I'm done.", need: "Session 2 in the Music Time plan; video: What is Tempo? (Green Bean's Music); egg shakers, a pot and spoon, Flight of the Bumblebee and a lullaby" },
    { title: "Dynamics, loud and quiet", say: "It's Music Time class! Go to the music circle. When class is over, tap I'm done.", need: "Session 3 in the Music Time plan; video: What are Dynamics? (Green Bean's Music); scarves, In the Hall of the Mountain King; start song time with We Wish You a Merry Christmas" },
    { title: "Pitch, high and low", say: "It's Music Time class! Go to the music circle. When class is over, tap I'm done.", need: "Session 4 in the Music Time plan; scarves, Carnival of the Animals: Aviary and Elephant" },
    { title: "Rhythm", say: "It's Music Time class! Go to the music circle. When class is over, tap I'm done.", need: "Session 5 in the Music Time plan; video: What is Rhythm? (Green Bean's Music); egg shakers, a drum-circle video" },
    { title: "Melody", say: "It's Music Time class! Go to the music circle. When class is over, tap I'm done.", need: "Session 6 in the Music Time plan; video: What is Melody? (Green Bean's Music); Dance of the Sugar Plum Fairy" },
    { title: "Open the box", say: "It's Music Time class! Go to the music circle. When class is over, tap I'm done.", need: "Session 7 in the Music Time plan; video: What is Timbre? (Green Bean's Music); the new instruments, Peter and the Wolf opening" },
    { title: "Maracas and egg shakers", say: "It's Music Time class! Go to the music circle. When class is over, tap I'm done.", need: "Session 8 in the Music Time plan; maracas, egg shakers, tambourine, Mexican Hat Dance" },
    { title: "Jingle bells", say: "It's Music Time class! Go to the music circle. When class is over, tap I'm done.", need: "Session 9 in the Music Time plan; jingle bells, Sleigh Ride" },
    { title: "Desk bells and xylophone", say: "It's Music Time class! Go to the music circle. When class is over, tap I'm done.", need: "Session 10 in the Music Time plan; desk bells, xylophone and mallets, Do-Re-Mi" },
    { title: "Song parts", say: "It's Music Time class! Go to the music circle. When class is over, tap I'm done.", need: "Session 11 in the Music Time plan; jingle bells, maracas, tambourine, desk bells C to G, xylophone" },
    { title: "Max's bells and the ending", say: "It's Music Time class! Go to the music circle. When class is over, tap I'm done.", need: "Session 12 in the Music Time plan; desk bells C to G, xylophone, everyone's instruments" },
    { title: "Dress rehearsal", say: "It's Music Time class! Go to the music circle. When class is over, tap I'm done.", need: "Session 13 in the Music Time plan; everyone's instruments, paper and markers for a title card, concert clothes" },
    { title: "Record the video", say: "It's Music Time class! Go to the music circle. When class is over, tap I'm done.", need: "Session 14 in the Music Time plan; everyone's instruments, the title card, a phone propped at kid height" },
    { title: "Premiere", say: "It's Music Time class! Go to the music circle. When class is over, tap I'm done.", need: "Session 15 in the Music Time plan; the video, popcorn; send it to family" },
    { title: "Tambourine", say: "It's Music Time class! Go to the music circle. When class is over, tap I'm done.", need: "Session 16 in the Music Time plan; tambourine, Trepak from The Nutcracker" },
    { title: "Triangle and scraper", say: "It's Music Time class! Go to the music circle. When class is over, tap I'm done.", need: "Session 17 in the Music Time plan; triangle, scraper, whistle, Dance of the Sugar Plum Fairy" },
    { title: "Xylophone", say: "It's Music Time class! Go to the music circle. When class is over, tap I'm done.", need: "Session 18 in the Music Time plan; xylophone and mallets, Carnival of the Animals: Fossils" },
    { title: "Play a tune, and harmony", say: "It's Music Time class! Go to the music circle. When class is over, tap I'm done.", need: "Session 19 in the Music Time plan; video: What is Harmony? (Green Bean's Music); desk bells (C, D, E, G), xylophone, Carol of the Bells" },
    { title: "Closing concert", say: "It's Music Time class! Go to the music circle. When class is over, tap I'm done.", need: "Session 20 in the Music Time plan; everyone's instruments, certificates, the Christmas video" }
  ],

  // Art
  drawing: [
    { title: "Draw your animal", say: "Pick your favorite animal. Draw its body with big shapes first, then add eyes, ears, and a tail.", need: "Paper, crayons or colored pencils; Simply Draw if you like" },
    { title: "Draw a face", say: "Draw a face. Is it happy, silly, or surprised? Add hair, ears, and a hat.", need: "Paper, crayons" },
    { title: "Draw your house", say: "Draw our house. Add the door, the windows, and something in the yard.", need: "Paper, crayons" },
    { title: "Draw what you see", say: "Pick one toy. Put it in front of you and draw exactly what you see.", need: "Paper, pencil, one toy" },
    { title: "Simply Draw", say: "Open Simply Draw and do your next lesson. Then show someone your drawing.", need: "Simply Draw on a tablet, paper, pencil" }
  ],
  painting: [
    { title: "Color mixing", say: "Paint a blob of yellow and a blob of blue. Mix them together. What color did you make? Try red and yellow next.", need: "Red, yellow, blue paint, brush, paper, water cup" },
    { title: "Paint the sky", say: "Paint a big sky. Is it a sunny day, a sunset, or a night with stars?", need: "Paint, brush, paper" },
    { title: "Sponge flowers", say: "Dip a sponge in paint and stamp flowers. Add green stems with a brush.", need: "Sponge pieces, paint, paper" },
    { title: "Paint a feeling", say: "Pick a feeling: happy, mad, or sleepy. Paint it with colors and lines, no picture needed.", need: "Paint, brush, paper" },
    { title: "Paint your favorite thing", say: "Paint your favorite thing in the whole world. Make it big so it fills the paper.", need: "Paint, brush, big paper" }
  ],
  clay: [
    { title: "Snakes and snails", say: "Roll the clay into a long snake. Now curl it up into a snail shell.", need: "Clay or play dough, a mat" },
    { title: "Pinch a bowl", say: "Make a ball. Push your thumb in the middle and pinch around the edge to make a little bowl.", need: "Air-dry clay or play dough" },
    { title: "Clay animal", say: "Make an animal with a body, a head, and legs. Press the pieces together tight.", need: "Clay, a toothpick for details" },
    { title: "Texture stamps", say: "Flatten the clay like a pancake. Press in a fork, a leaf, or a button. What patterns can you make?", need: "Clay, safe objects to press" },
    { title: "Build a tiny food", say: "Make a tiny pretend food: a pizza, a cupcake, or a sandwich.", need: "Colored clay or play dough" }
  ],
  paper: [
    { title: "Paper crown", say: "Cut a strip of paper, add points on top, and decorate it. Tape it into a crown.", need: "Paper, kid scissors, tape, crayons" },
    { title: "Torn paper picture", say: "Tear colored paper into pieces and glue them down to make a picture.", need: "Colored paper, glue stick, base paper" },
    { title: "Fold a fan", say: "Fold the paper back and forth, back and forth. Pinch one end. You made a fan!", need: "Paper" },
    { title: "Cut-out shapes", say: "Cut out circles, squares, and triangles. Glue them into a robot or a house.", need: "Colored paper, kid scissors, glue" },
    { title: "Paper chain", say: "Cut strips of paper. Loop and tape them into a long chain. How long can you make it?", need: "Paper strips, tape" }
  ],
  "build-it": [
    { title: "Box robot", say: "Use boxes and tubes to build a robot. Tape the pieces together. Give it a face.", need: "Recycled boxes, tubes, tape, markers" },
    { title: "Tall tower", say: "Build the tallest tower you can with boxes and cups. Can it stand on its own?", need: "Boxes, paper cups" },
    { title: "Car or boat", say: "Turn a box into a car or a boat. Add wheels, a seat, or a sail.", need: "Box, paper plates, tape" },
    { title: "Animal house", say: "Build a house for a toy animal. Give it a door and a window.", need: "Box, kid scissors (grown-up cuts doors), tape" },
    { title: "Marble run", say: "Tape tubes on the wall or a box to make a run for a ball. Does it roll all the way down?", need: "Paper tubes, tape, a small ball" }
  ],
  "nature-art": [
    { title: "Leaf faces", say: "Collect leaves, sticks, and stones. Make a face on the ground.", need: "Outdoor time or a basket of collected nature bits" },
    { title: "Rock painting", say: "Pick a smooth rock. Paint it into a bug, a face, or a pattern.", need: "Smooth rocks, paint" },
    { title: "Leaf rubbing", say: "Put a leaf under paper. Rub a crayon on top. Watch the leaf appear!", need: "Leaves, paper, crayons with paper peeled off" },
    { title: "Stick pictures", say: "Make a picture with sticks: a house, a person, or a letter.", need: "Sticks" },
    { title: "Nature collage", say: "Glue leaves, petals, and grass onto paper to make a picture.", need: "Collected nature bits, glue, cardboard" }
  ],

  // Discover
  bugs: [
    { title: "Bug hunt", say: "Go on a bug hunt with your magnifying glass. Look under rocks and leaves. How many bugs can you find?", need: "Magnifying glass, outdoor time (or bug pictures indoors)" },
    { title: "Count the legs", say: "Insects have six legs. Spiders have eight. Look at a bug or a picture and count the legs.", need: "Bug book or pictures" },
    { title: "Draw a ladybug", say: "Draw a ladybug: a round red body, a black head, and spots. How many spots did you give it?", need: "Paper, red and black crayons" },
    { title: "Bug moves", say: "Move like bugs: hop like a grasshopper, crawl like a caterpillar, fly like a bee.", need: "Space to move" },
    { title: "Bug house", say: "Make a little bug hotel with sticks, leaves, and bark. Where would a bug like to sleep?", need: "Sticks, leaves, a box or jar" }
  ],
  space: [
    { title: "The planets", say: "Look at a picture of the planets. Which one has rings? Which one is red? Which one do we live on?", need: "Planet book or picture" },
    { title: "Moon shapes", say: "The moon looks different each night. Draw a full moon, a half moon, and a thin crescent.", need: "Paper, crayons" },
    { title: "Build a rocket", say: "Build a rocket from a paper tube. Add a pointy top and fins. Count down: five, four, three, two, one, blast off!", need: "Paper tube, paper, tape" },
    { title: "Day and night", say: "Shine a flashlight on a ball. The bright side is day. The dark side is night. Spin the ball slowly.", need: "Flashlight, a ball" },
    { title: "Star pictures", say: "People see pictures in the stars. Put dots on paper like stars and connect them into a picture.", need: "Dark paper, white crayon or stickers" }
  ],
  fizzy: [
    { title: "Volcano fizz", say: "With a grown-up, put baking soda in a cup. Add vinegar. What happens? Why do you think it bubbles?", need: "Baking soda, vinegar, cup, tray (grown-up helps)" },
    { title: "Sink or float", say: "Guess first: will it sink or float? Then drop it in the water and see. Try five things.", need: "Bowl of water, small objects" },
    { title: "Color drops", say: "Drop food coloring into water and watch it swirl. Try warm water and cold water. Which spreads faster?", need: "Clear cups, warm and cold water, food coloring" },
    { title: "Dancing raisins", say: "Drop raisins into a fizzy drink. Watch them go up and down. The bubbles are lifting them!", need: "Clear cup, sparkling water, raisins" },
    { title: "Melting ice", say: "Put ice in three places: the sun, the shade, and a bowl of water. Which melts first?", need: "Ice cubes, three bowls" }
  ],
  weather: [
    { title: "Weather check", say: "Look outside. Is it sunny, cloudy, rainy, or snowy? Draw today's weather on your chart.", need: "Paper weather chart, crayons" },
    { title: "Cloud watching", say: "Look at the clouds. Do any look like animals? Draw one you see.", need: "A window or outdoor time" },
    { title: "Wind test", say: "Hold up a ribbon outside. Is the wind still, gentle, or strong? Which way is it blowing?", need: "Ribbon or streamer" },
    { title: "Make a rainbow", say: "With a grown-up, shine a flashlight through a glass of water onto white paper. Can you find a rainbow?", need: "Clear glass of water, flashlight, white paper" },
    { title: "Dress for the weather", say: "Pick the right clothes for sunny, rainy, and snowy days. Lay them out or draw them.", need: "Clothes or paper and crayons" }
  ],
  dinos: [
    { title: "Fossil dig", say: "Dig in the sand like a scientist. Brush gently to find the hidden bones.", need: "Bin of sand or rice with toy bones or shells, brush" },
    { title: "Big and small dinos", say: "Some dinosaurs were as big as a house. Some were as small as a chicken. Line up dino toys from smallest to biggest.", need: "Dinosaur toys or pictures" },
    { title: "Plant eater or meat eater", say: "Look at the teeth. Flat teeth eat plants. Sharp teeth eat meat. Sort your dinosaurs.", need: "Dino book or toys" },
    { title: "Make a fossil", say: "Press a toy, a shell, or a leaf into clay. Lift it up. You made a fossil print!", need: "Clay or play dough, shells or toys" },
    { title: "Dino walk", say: "Stomp like a big dinosaur. Run like a fast one. Fly like a pterosaur.", need: "Space to move" }
  ],
  magnets: [
    { title: "Magnet hunt", say: "Walk around with a magnet. What sticks? What doesn't? Make two piles.", need: "Magnet, safe household objects" },
    { title: "Push and pull", say: "Put two magnets close together. Do they pull together or push apart? Flip one over and try again.", need: "Two bar magnets" },
    { title: "Ramp race", say: "Make a ramp with a book. Roll cars down. Make the ramp higher. Do the cars go farther?", need: "Books, a board, toy cars" },
    { title: "Lever lift", say: "Put a ruler over a pencil like a seesaw. Push one end to lift a toy on the other.", need: "Ruler, pencil, small toy" },
    { title: "Gear builder", say: "Build with gears or blocks to make something that turns.", need: "Gear set or building blocks" }
  ],
  plants: [
    { title: "Plant a seed", say: "Fill a cup with soil. Push in a seed. Give it a little water and set it by the window.", need: "Cup, soil, bean or sunflower seeds" },
    { title: "Check your sprout", say: "Look at your seed cup. Has anything changed? Draw what you see today.", need: "The seed cup, paper" },
    { title: "Parts of a plant", say: "Find the roots, the stem, the leaves, and the flower on a plant or a picture.", need: "A plant or picture" },
    { title: "Water walk", say: "Put a celery stick in colored water. Check it tomorrow. Plants drink through their stems!", need: "Celery, cup, food coloring" },
    { title: "Seed sort", say: "Sort seeds and beans by size, color, and shape.", need: "Mixed dry beans and seeds (watch little ones)" }
  ],
  body: [
    { title: "Listen to your heart", say: "Put your hand on your chest and feel your heart. Now do ten jumping jacks. Is it faster?", need: "Toy stethoscope or just a hand" },
    { title: "Your bones", say: "You have more than two hundred bones! Feel the bones in your hand, your knee, and your head.", need: "Body book or picture" },
    { title: "Five senses", say: "Use your senses: find something soft, something loud, something that smells good, something bright, and a yummy taste.", need: "A few things to touch, smell, and taste" },
    { title: "Healthy plate", say: "Draw a plate with a fruit, a vegetable, a protein, and a grain.", need: "Paper plate or paper, crayons" },
    { title: "Body trace", say: "Lie on big paper while a grown-up traces you. Then draw your face and clothes.", need: "Big paper roll, markers" }
  ],
  ocean: [
    { title: "Ocean animals", say: "Look at ocean animals. Which is the biggest? Which has eight arms? Which has a shell?", need: "Ocean book or pictures" },
    { title: "Salt water float", say: "Put an egg in plain water. Then stir in lots of salt. Does the egg float now?", need: "Egg, two cups of water, salt (grown-up helps)" },
    { title: "Deep sea lights", say: "Some deep sea fish make their own light. Draw one on dark paper with bright colors.", need: "Dark paper, bright crayons" },
    { title: "Whale size", say: "A blue whale is longer than our house! Walk out how long you think it is, step by step.", need: "Space outside or a long hallway" },
    { title: "Sea creature moves", say: "Swim like a fish, scuttle like a crab, wiggle like an octopus, glide like a ray.", need: "Space to move" }
  ],

  // People & Places
  castles: [
    { title: "Build a castle", say: "Build a castle with blocks or boxes. Add towers, a gate, and a wall.", need: "Blocks or boxes" },
    { title: "Knight's shield", say: "Design your own knight's shield. Pick colors and an animal for your family.", need: "Cardboard, crayons" },
    { title: "Castle life", say: "Long ago, people lived in castles. Who cooked? Who guarded the gate? Act out a castle job.", need: "Castle book or pictures" },
    { title: "Crown and court", say: "Make a crown. Be the king or queen, and make a kind rule for your castle.", need: "Paper, tape, crayons" },
    { title: "Kind knight", say: "Knights promised to be brave and help others. Do one brave or helpful thing today.", need: "Nothing" }
  ],
  world: [
    { title: "Find it on the globe", say: "Find our home on the globe or map. Then spin and point to a new place. What is it called?", need: "Globe or world map" },
    { title: "Hello around the world", say: "Learn to say hello in three languages: hola, bonjour, and konnichiwa.", need: "Nothing" },
    { title: "Country foods", say: "Try a food from another country, like rice, tortillas, or pasta. Where does it come from?", need: "One food from another country" },
    { title: "Flags", say: "Look at flags. Draw the flag of a country you like.", need: "Flag pictures, paper, crayons" },
    { title: "Pack a trip", say: "Pick a place in the world. What would you pack for a trip there? Is it hot or cold?", need: "A bag and some clothes, or paper" }
  ],
  shop: [
    { title: "Set up shop", say: "Set up a pretend shop with toys. Make a price tag for each one.", need: "Toys, sticky notes, pencil" },
    { title: "Coin sort", say: "Sort coins: pennies, nickels, dimes, and quarters. Which one is worth the most?", need: "A handful of coins" },
    { title: "Buy and sell", say: "Take turns: one person shops, one person sells. Pay with coins and count the change.", need: "Toys, coins" },
    { title: "Make something to sell", say: "Make something people might buy: a drawing, a bracelet, or a card. What price would you ask?", need: "Craft supplies" },
    { title: "Save, spend, share", say: "Split coins into three jars: save, spend, and share. What are you saving for?", need: "Three cups or jars, coins" }
  ],
  helpers: [
    { title: "Who helps us?", say: "Name people who help our town: firefighters, mail carriers, doctors, farmers. What does each one do?", need: "Community helper book or pictures" },
    { title: "Thank-you card", say: "Make a thank-you card for a helper, like our mail carrier.", need: "Paper, crayons" },
    { title: "Fire safety", say: "Practice stop, drop, and roll. Find the doors we'd use to get out of the house.", need: "Space to move" },
    { title: "Play helper", say: "Pick a helper job and act it out: deliver mail, fix a car, or care for a sick toy.", need: "Toys for pretend play" },
    { title: "Build a town", say: "Build a little town with blocks: a fire station, a store, a school, and homes.", need: "Blocks, toy cars" }
  ],
  chef: [
    { title: "Wash and dry", say: "Wash your hands for twenty seconds. Then help wash fruit and vegetables for dinner.", need: "Sink, fruit or vegetables" },
    { title: "Measure and pour", say: "Practice measuring: fill a cup with rice or water and pour it into a bowl without spilling.", need: "Measuring cups, rice or water, bowl" },
    { title: "Make a snack", say: "Make a snack: spread butter or jam on bread, or build a fruit plate.", need: "Bread and a butter knife, or fruit" },
    { title: "Stir and mix", say: "Help mix a recipe. Count each stir out loud.", need: "A simple recipe, bowl, spoon" },
    { title: "Set the table", say: "Set the table for dinner: a plate, a fork, a cup, and a napkin for each person.", need: "Plates, forks, cups, napkins" }
  ],
  kindness: [
    { title: "Kind words", say: "Say something kind to three people today. How did their faces look?", need: "Nothing" },
    { title: "Sharing game", say: "Play a game where you take turns. Say 'your turn' and wait patiently.", need: "A simple game" },
    { title: "Make a gift", say: "Make a small gift or drawing for someone, then give it to them.", need: "Craft supplies" },
    { title: "Feelings faces", say: "Make a happy face, a sad face, and a mad face. What can you do when a friend feels sad?", need: "A mirror if you have one" },
    { title: "Secret helper", say: "Do a secret helpful job, like picking up toys, and don't tell anyone!", need: "Nothing" }
  ],
  "bible-lands": [
    { title: "Tent home", say: "Abraham lived in a tent. Build a tent with blankets and pretend to live in Bible times.", need: "Blankets, chairs" },
    { title: "Shepherd's job", say: "David was a shepherd. Gather the stuffed animal sheep and keep them safe.", need: "Stuffed animals" },
    { title: "Fishing boat", say: "Peter was a fisherman. Make a boat and a net, and pretend to catch fish.", need: "Box, string, paper fish" },
    { title: "Bread making", say: "In Bible times, people made bread every day. Help knead dough or play dough.", need: "Bread dough or play dough" },
    { title: "Scroll writing", say: "People wrote on scrolls. Draw a Bible story on long paper and roll it up.", need: "Long paper, crayons, two pencils" }
  ],
  explorers: [
    { title: "Treasure map", say: "Draw a map of our living room. Mark an X where a treasure is hidden.", need: "Paper, crayons, a small treasure to hide" },
    { title: "Follow the map", say: "Follow a grown-up's map to find the treasure!", need: "A simple map and a hidden treasure" },
    { title: "Compass directions", say: "North, south, east, west. Point to where the sun comes up. That's east!", need: "A compass if you have one" },
    { title: "Explorer walk", say: "Go on an explorer walk. Look for three things you've never noticed before.", need: "Outdoor or indoor walk" },
    { title: "Map your room", say: "Draw your bedroom from above, like a bird would see it.", need: "Paper, crayons" }
  ],
  farm: [
    { title: "Where food comes from", say: "Milk comes from cows. Eggs come from chickens. Where do apples come from? Bread?", need: "Food pictures or real foods" },
    { title: "Farm animal sounds", say: "Make the sound of each farm animal: cow, pig, sheep, chicken, horse.", need: "Farm toys or pictures" },
    { title: "Shake butter", say: "Shake cream in a jar for a long time. It turns into butter!", need: "Small jar, heavy cream (grown-up helps)" },
    { title: "Farm chores", say: "Farmers feed animals every day. Feed a pet or water a plant.", need: "A pet or plant" },
    { title: "Build a farm", say: "Build a farm with a barn, a fence, and animals.", need: "Blocks, farm toys" }
  ]
};
