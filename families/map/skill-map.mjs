// The Set Free Map: what a child can do, preK through grade 5, in a parent's words.
//
// This is the public program's own map. It was written for this project and follows the
// progression common to public U.S. state standards. It does not copy the family's K-2 milestones
// spreadsheet or the Skills Builder framework, so it can be published.
//
// Three kinds of strand:
//   skill     - reading, writing, and math. These are taught, practiced, and checked.
//   knowledge - science, history, the arts, and practical life. Wide exposure through missions,
//               read-alouds, and real life. Noticed, never quizzed.
//   learner   - learning on your own. The habits that let a child be "set free."
//
// Ids look like "rf-K-3": strand, level, position. An id is permanent once published, because a
// family's saved marks point at it. Add a new line at the END of its list. To retire a line, leave
// it in place and put "(retired) " at the front of its text.
//
// Status: first draft, 2026-11-10. The reading and math sequences still need a specialist's review
// before they guide other families' children. See docs/public-program/README.md.

export const LEVELS = [
  { id: "PK", name: "Pre-K", ages: "3 to 4" },
  { id: "K", name: "Kindergarten", ages: "5" },
  { id: "1", name: "Grade 1", ages: "6" },
  { id: "2", name: "Grade 2", ages: "7" },
  { id: "3", name: "Grade 3", ages: "8" },
  { id: "4", name: "Grade 4", ages: "9" },
  { id: "5", name: "Grade 5", ages: "10" }
];

export const STRANDS = [
  { id: "rf", kind: "skill", area: "Reading", name: "Sounds, letters, and reading words" },
  { id: "rc", kind: "skill", area: "Reading", name: "Understanding what is read" },
  { id: "wr", kind: "skill", area: "Writing", name: "Handwriting, spelling, and writing" },
  { id: "sl", kind: "skill", area: "Writing", name: "Speaking and listening" },
  { id: "nb", kind: "skill", area: "Math", name: "Numbers and place value" },
  { id: "op", kind: "skill", area: "Math", name: "Adding, subtracting, multiplying, dividing" },
  { id: "fr", kind: "skill", area: "Math", name: "Fractions and decimals" },
  { id: "ms", kind: "skill", area: "Math", name: "Measuring, time, money, and data" },
  { id: "ge", kind: "skill", area: "Math", name: "Shapes, space, and patterns" },
  { id: "sc", kind: "knowledge", area: "Knowledge", name: "Science and nature" },
  { id: "hg", kind: "knowledge", area: "Knowledge", name: "History, places, and community" },
  { id: "ar", kind: "knowledge", area: "Knowledge", name: "Art, music, and making" },
  { id: "lf", kind: "knowledge", area: "Knowledge", name: "Body, home, and practical life" },
  { id: "ln", kind: "learner", area: "Learning on your own", name: "Learning on your own" }
];

const MAP = {
  rf: {
    PK: [
      "Enjoys books and turns pages the right way",
      "Sings or says the alphabet",
      "Names at least 10 capital letters",
      "Hears when two words rhyme",
      "Claps the beats (syllables) in a name",
      "Knows their own name in print"
    ],
    K: [
      "Names all capital and lowercase letters",
      "Says the usual sound for each consonant",
      "Says the short sound for each vowel",
      "Says the first sound in a spoken word",
      "Pushes three sounds together to say a word (c-a-t, cat)",
      "Breaks a short word into its sounds",
      "Reads short-vowel words like sun, hop, and bed",
      "Reads about 25 common words by sight (the, is, you, said)",
      "Makes a rhyme for a word"
    ],
    1: [
      "Reads words with sh, ch, th, wh, and ck",
      "Reads words with two consonants together (stop, frog, jump)",
      "Reads silent-e words (cake, bike, home)",
      "Reads common vowel teams (rain, boat, seed, play)",
      "Reads words with ar, or, er, ir, ur",
      "Reads words with endings -s, -es, -ed, -ing",
      "Reads two-syllable words by breaking them into parts",
      "Reads about 100 common words by sight",
      "Reads a first-grade book aloud smoothly enough to follow the story"
    ],
    2: [
      "Reads less common vowel spellings (ou, ow, oi, oy, au, aw, igh, ew)",
      "Reads words with silent letters (knee, write, lamb)",
      "Reads longer words by syllables (fantastic, remember)",
      "Reads words with common prefixes and suffixes (un-, re-, -ful, -less, -ly)",
      "Reads contractions and compound words",
      "Reads a second-grade book aloud with expression",
      "Notices a misread word and fixes it without being told"
    ],
    3: [
      "Reads multi-syllable words on first meeting most of the time",
      "Uses word parts (prefix, root, suffix) to read and understand a new word",
      "Reads irregular words (enough, through, island)",
      "Reads a third-grade chapter book aloud smoothly",
      "Reads silently for 20 minutes and can tell what happened"
    ],
    4: [
      "Reads any unfamiliar word using syllables and word parts",
      "Reads fourth-grade text aloud at a natural speaking pace",
      "Changes pace for hard parts and rereads when lost"
    ],
    5: [
      "Reads fifth-grade books and articles fluently, aloud or silently",
      "Reads poetry and dialogue aloud with fitting expression",
      "Picks up a book on a new subject and can get through its unfamiliar words"
    ]
  },
  rc: {
    PK: [
      "Listens to a short picture book to the end",
      "Points to and names things in pictures",
      "Answers who and what questions about a story just heard",
      "Guesses what might happen next",
      "Learns new words from books and uses them"
    ],
    K: [
      "Retells a familiar story with the beginning, middle, and end",
      "Names the characters and where the story happens",
      "Tells the difference between a made-up story and a book of facts",
      "Asks what an unknown word means",
      "Connects a story to something in their own life",
      "Sorts words into groups (animals, foods, things that go)"
    ],
    1: [
      "Retells a story they read themselves, in order",
      "Answers who, what, where, when, and why about a text",
      "Says the main topic of a short fact book",
      "Uses pictures and headings to find information",
      "Works out a new word's meaning from the sentence around it",
      "Tells how a character feels and why"
    ],
    2: [
      "Tells the lesson or moral of a story",
      "Describes how a character responds to a problem",
      "Finds the main idea of a paragraph",
      "Compares two versions of the same story",
      "Uses a table of contents, glossary, or index",
      "Explains the meaning of a new word using a prefix or suffix",
      "Tells why an author wrote something: to explain, to tell a story, or to persuade"
    ],
    3: [
      "Answers questions by pointing to the words in the text that prove it",
      "Tells the main idea and the details that support it",
      "Describes characters by what they want and what they do",
      "Tells their own point of view apart from the author's or a character's",
      "Explains cause and effect and the order of steps in a text",
      "Understands sayings that do not mean what the words say (it's raining cats and dogs)",
      "Reads a whole chapter book and summarizes it"
    ],
    4: [
      "Summarizes a text without giving opinions",
      "Works out what the text suggests but does not say, and gives the evidence",
      "Names the theme of a story or poem",
      "Compares a first-hand and a second-hand account of the same event",
      "Reads charts, timelines, and diagrams and explains what they add",
      "Uses Greek and Latin word parts to work out meanings (tele-, photo-, -graph)",
      "Explains similes and metaphors"
    ],
    5: [
      "Quotes the text accurately to support an answer",
      "Finds two or more main ideas in a text and how they are supported",
      "Compares how two texts treat the same subject",
      "Explains how a narrator's point of view shapes the story",
      "Judges whether an author's reasons and evidence support a claim",
      "Pulls information from several sources to answer a question",
      "Chooses books for their own purposes and can say why"
    ]
  },
  wr: {
    PK: [
      "Holds a crayon or pencil with fingers, not a fist",
      "Draws lines, circles, and crosses on purpose",
      "Draws a person with a head and limbs",
      "Tells a story about their own drawing",
      "Writes some letters of their own name"
    ],
    K: [
      "Writes their first name with a capital then lowercase letters",
      "Forms all lowercase letters starting in the right place",
      "Forms all capital letters and the numerals 0 to 9",
      "Writes the sounds they hear in a short word (cat, sun)",
      "Leaves spaces between words",
      "Draws and writes a sentence about something that happened",
      "Tells a story for a grown-up to write down"
    ],
    1: [
      "Writes neatly on lines with letters the right size",
      "Spells short-vowel and silent-e words correctly",
      "Spells about 50 common words correctly (they, was, said)",
      "Starts a sentence with a capital and ends it with a period or question mark",
      "Writes three or more sentences about one topic",
      "Writes a story with a beginning, middle, and end",
      "Names nouns, verbs, and describing words in a sentence"
    ],
    2: [
      "Spells words with common vowel teams and endings",
      "Uses capitals for names, places, days, and months",
      "Uses apostrophes in contractions and to show ownership",
      "Writes a paragraph with a topic sentence and supporting details",
      "Writes an opinion and gives reasons for it",
      "Writes the steps for how to do something, in order",
      "Rereads their own writing and fixes mistakes"
    ],
    3: [
      "Writes in cursive or types with all fingers, legibly",
      "Spells most common words and uses a dictionary for others",
      "Uses commas in lists and in addresses, and quotation marks for speech",
      "Writes several connected paragraphs on one topic",
      "Writes a story with characters, a problem, and an ending that fits",
      "Uses linking words (because, also, for example, then)",
      "Revises a draft to make it clearer, not only to fix spelling"
    ],
    4: [
      "Writes a multi-paragraph report with an introduction and conclusion",
      "Supports an opinion with facts and details from reading",
      "Uses complete sentences and fixes run-ons and fragments",
      "Uses there/their/they're, to/too/two, and similar words correctly",
      "Takes notes from a source in their own words",
      "Writes dialogue and description in a story",
      "Types a page in one sitting"
    ],
    5: [
      "Writes a clear, organized essay that a stranger could follow",
      "Researches a question from several sources and lists them",
      "Writes to persuade with a claim, reasons, and evidence",
      "Varies sentences to make writing interesting",
      "Uses verb tenses consistently",
      "Plans, drafts, revises, and edits a piece over several days",
      "Writes for a real reader: a letter, a guide, a review, a story to share"
    ]
  },
  sl: {
    PK: [
      "Speaks in sentences of five or more words",
      "Follows a two-step direction",
      "Takes turns in a conversation",
      "Asks questions to learn something"
    ],
    K: [
      "Follows a three-step direction",
      "Speaks clearly enough for a stranger to understand",
      "Describes a person, place, or thing with details",
      "Listens to others without interrupting",
      "Recites a short poem or song from memory"
    ],
    1: [
      "Tells about an event in order with relevant details",
      "Asks a question to clear up something confusing",
      "Stays on the topic of a conversation",
      "Speaks in complete sentences when the situation calls for it"
    ],
    2: [
      "Retells the key points of something read aloud or watched",
      "Tells a story or experience with facts and details, clearly",
      "Asks a speaker for more information",
      "Follows agreed rules for a group discussion"
    ],
    3: [
      "Gives a short talk on a topic with facts and details",
      "Comes to a discussion prepared and builds on what others said",
      "Explains their own thinking step by step"
    ],
    4: [
      "Presents a report in an organized way, looking at the audience",
      "Restates a speaker's point and the reasons given for it",
      "Disagrees politely and gives a reason"
    ],
    5: [
      "Teaches something they know to another person so that person can do it",
      "Summarizes a talk or video and judges whether its claims are supported",
      "Adjusts how they speak for a friend, a small child, or an adult they do not know"
    ]
  },
  nb: {
    PK: [
      "Counts aloud to 10",
      "Counts up to 5 objects, touching each one once",
      "Knows the last number counted is how many there are",
      "Sees 1, 2, or 3 things and says how many without counting",
      "Tells which of two groups has more",
      "Recognizes the numerals 1 to 5"
    ],
    K: [
      "Counts aloud to 100 by ones and by tens",
      "Counts up to 20 objects and writes the numeral",
      "Counts on from any number instead of starting at 1",
      "Reads and writes numerals 0 to 20",
      "Tells which of two numbers to 10 is greater",
      "Sees a teen number as ten and some more",
      "Sees up to 5 things, or a full ten-frame, and says how many without counting"
    ],
    1: [
      "Counts, reads, and writes numbers to 120",
      "Tells how many tens and ones are in a two-digit number",
      "Compares two-digit numbers using greater than, less than, and equal",
      "Finds 10 more and 10 less than a number without counting",
      "Counts by 2s, 5s, and 10s",
      "Tells whether a number to 20 is odd or even"
    ],
    2: [
      "Reads and writes numbers to 1,000",
      "Tells how many hundreds, tens, and ones are in a number",
      "Compares three-digit numbers",
      "Counts by 5s, 10s, and 100s from any number",
      "Finds 100 more and 100 less than a number without counting",
      "Trades 10 ones for a ten and 10 tens for a hundred"
    ],
    3: [
      "Reads and writes numbers to 10,000",
      "Rounds numbers to the nearest 10 and 100",
      "Places whole numbers on a number line",
      "Estimates an answer before working it out"
    ],
    4: [
      "Reads, writes, and compares numbers to 1,000,000",
      "Knows each place is ten times the place to its right",
      "Rounds any number to any place",
      "Finds factors and multiples, and tells prime from composite to 100"
    ],
    5: [
      "Reads, writes, and compares decimals to thousandths",
      "Knows how multiplying or dividing by 10, 100, or 1,000 shifts the digits",
      "Rounds decimals to any place",
      "Uses whole-number exponents for powers of 10"
    ]
  },
  op: {
    PK: [
      "Adds one more to a small group and says the new amount",
      "Takes one away from a small group and says how many are left",
      "Shares objects fairly between two people",
      "Acts out a simple number story with objects"
    ],
    K: [
      "Adds within 5 from memory",
      "Adds and subtracts within 10 using objects, fingers, or drawings",
      "Finds the number that makes 10 with any number 1 to 9",
      "Breaks a number to 10 into two parts in more than one way",
      "Solves a spoken add or take-away story within 10"
    ],
    1: [
      "Adds and subtracts within 10 from memory",
      "Adds and subtracts within 20 using a strategy such as making ten",
      "Knows the doubles to 10 + 10",
      "Understands the equal sign as 'the same amount as'",
      "Finds the missing number in 8 + ? = 11",
      "Adds a two-digit number and a one-digit number",
      "Solves add and subtract word problems within 20"
    ],
    2: [
      "Adds and subtracts within 20 from memory",
      "Adds and subtracts within 100, including with trading",
      "Adds up to four two-digit numbers",
      "Adds and subtracts within 1,000 using place value",
      "Solves one-step and two-step word problems within 100",
      "Sees equal groups and rows as repeated adding (the start of multiplying)"
    ],
    3: [
      "Explains multiplying as equal groups and dividing as sharing or grouping",
      "Knows the multiplication facts to 10 x 10 from memory",
      "Knows the matching division facts",
      "Adds and subtracts within 1,000 quickly and accurately",
      "Multiplies a one-digit number by a multiple of 10",
      "Solves two-step word problems using all four operations",
      "Uses the fact that 3 x 4 and 4 x 3 give the same answer, and similar rules"
    ],
    4: [
      "Adds and subtracts large numbers with the standard method",
      "Multiplies up to four digits by one digit, and two digits by two digits",
      "Divides up to four digits by one digit, with remainders",
      "Solves multi-step word problems and judges whether the answer is reasonable",
      "Explains what a remainder means in a real problem"
    ],
    5: [
      "Multiplies multi-digit numbers with the standard method",
      "Divides up to four digits by two digits",
      "Adds, subtracts, multiplies, and divides decimals to hundredths",
      "Uses parentheses and the order of operations",
      "Writes a number sentence for a problem described in words",
      "Chooses between mental math, paper, and estimating for the situation"
    ]
  },
  fr: {
    PK: ["Tells whether something is whole or broken into parts"],
    K: ["Cuts or folds something into two equal parts and calls them halves"],
    1: [
      "Splits circles and rectangles into halves and fourths and names the parts",
      "Knows that more equal parts means smaller parts"
    ],
    2: [
      "Splits shapes into halves, thirds, and fourths",
      "Knows equal shares of the same whole need not look alike"
    ],
    3: [
      "Explains a fraction like 3/4 as three parts of size one fourth",
      "Places fractions on a number line",
      "Finds simple equal fractions (1/2 = 2/4)",
      "Compares fractions with the same top or the same bottom number",
      "Writes whole numbers as fractions (3 = 3/1)"
    ],
    4: [
      "Makes and explains equal fractions",
      "Compares fractions with different top and bottom numbers",
      "Adds and subtracts fractions and mixed numbers with the same bottom number",
      "Multiplies a fraction by a whole number",
      "Writes tenths and hundredths as decimals (0.7, 0.25)",
      "Compares decimals to hundredths"
    ],
    5: [
      "Adds and subtracts fractions with different bottom numbers",
      "Multiplies a fraction by a fraction and explains the result with a picture",
      "Divides a whole number by a unit fraction and the reverse",
      "Understands a fraction as division (3/4 is 3 divided by 4)",
      "Solves real problems with fractions and mixed numbers",
      "Moves between fractions, decimals, and simple percents (1/2, 0.5, 50%)"
    ]
  },
  ms: {
    PK: [
      "Compares two things as bigger or smaller, longer or shorter",
      "Uses words like heavy, light, full, and empty",
      "Knows the order of a day: morning, afternoon, night",
      "Sorts things by one feature such as color or size"
    ],
    K: [
      "Compares two objects by length, weight, or how much they hold",
      "Puts three objects in order by length",
      "Names the days of the week",
      "Names penny, nickel, dime, and quarter",
      "Sorts objects into groups and counts each group"
    ],
    1: [
      "Measures length with same-size units laid end to end",
      "Tells time to the hour and half hour",
      "Knows the value of each coin and counts a pile of one kind",
      "Reads a simple picture graph or tally chart and answers questions about it",
      "Names the months and reads a date on a calendar"
    ],
    2: [
      "Measures in inches, feet, centimeters, and meters with a ruler",
      "Estimates a length before measuring",
      "Tells time to the nearest five minutes and knows morning from afternoon times",
      "Counts mixed coins and bills and makes a given amount",
      "Makes and reads a bar graph",
      "Solves add and subtract problems about lengths and money"
    ],
    3: [
      "Tells time to the minute and works out how much time has passed",
      "Measures and estimates weight and liquid volume (grams, kilograms, liters)",
      "Measures to the nearest quarter inch",
      "Finds the area of a rectangle by counting squares and by multiplying",
      "Finds the perimeter of a shape",
      "Makes and reads scaled bar graphs and picture graphs"
    ],
    4: [
      "Converts within a system (feet to inches, kilometers to meters, hours to minutes)",
      "Uses the area and perimeter formulas for rectangles in real problems",
      "Measures and draws angles with a protractor",
      "Makes change and works with money as decimals",
      "Reads and makes line plots, including with fractions"
    ],
    5: [
      "Converts units to solve multi-step real problems",
      "Finds the volume of a box by counting cubes and by multiplying",
      "Plots and reads points on a coordinate grid",
      "Reads a line graph and describes the trend",
      "Plans with a budget, a schedule, or a recipe scaled up or down"
    ]
  },
  ge: {
    PK: [
      "Names circle, square, and triangle",
      "Copies and continues a simple pattern (red, blue, red, blue)",
      "Uses words like on, under, next to, and behind",
      "Completes a simple puzzle"
    ],
    K: [
      "Names squares, circles, triangles, rectangles, and hexagons in any size or turn",
      "Names cubes, cones, cylinders, and spheres",
      "Tells flat shapes from solid shapes",
      "Builds a bigger shape from smaller shapes",
      "Makes and extends patterns with three parts"
    ],
    1: [
      "Describes shapes by sides and corners, not by color or size",
      "Builds and draws shapes from a description",
      "Combines shapes to make new ones",
      "Finds and continues a growing number pattern"
    ],
    2: [
      "Names triangles, quadrilaterals, pentagons, hexagons, and cubes by their sides, corners, and faces",
      "Splits a rectangle into rows and columns of equal squares and counts them",
      "Finds the rule in a number pattern and continues it"
    ],
    3: [
      "Sorts four-sided shapes: square, rectangle, rhombus, and others",
      "Splits shapes into equal areas and names each part as a fraction",
      "Finds patterns in the addition and multiplication tables and explains them"
    ],
    4: [
      "Draws and names points, lines, rays, angles, and parallel and perpendicular lines",
      "Sorts shapes by their angles and lines, including right triangles",
      "Finds lines of symmetry",
      "Makes a number or shape pattern from a rule and describes what else is true of it"
    ],
    5: [
      "Sorts shapes into groups within groups (every square is a rectangle)",
      "Graphs points to solve a real problem",
      "Makes two number patterns from two rules and compares them"
    ]
  },
  sc: {
    PK: [
      "Uses the five senses to explore and describe things",
      "Names common animals and what they eat or where they live",
      "Notices the weather and dresses for it",
      "Knows plants need water and light",
      "Asks why and how questions about the world"
    ],
    K: [
      "Sorts things as living or not living",
      "Tells what plants and animals need to live",
      "Describes the weather over a week and the four seasons",
      "Knows pushes and pulls make things move",
      "Sorts objects by what they are made of",
      "Helps care for a plant or an animal"
    ],
    1: [
      "Names the parts of a plant and what each does",
      "Tells how young animals are like their parents",
      "Describes the sun, moon, and stars and how day turns to night",
      "Explores light and shadows, and how sound is made by shaking",
      "Makes a guess, tries it, and says what happened"
    ],
    2: [
      "Describes the life cycle of a plant, a butterfly, and a frog",
      "Tells how animals help plants spread seeds and pollen",
      "Describes solids and liquids and how heating or cooling changes them",
      "Names landforms and bodies of water",
      "Knows wind and water change the shape of the land",
      "Compares several habitats and what lives in each"
    ],
    3: [
      "Explains how traits pass from parents to young and how surroundings affect them",
      "Explains how forces, including magnets, change how things move",
      "Describes climates around the world and reads a weather chart",
      "Uses fossils to tell about life long ago",
      "Runs a fair test, changing one thing at a time"
    ],
    4: [
      "Explains how energy moves as light, sound, heat, and electricity",
      "Builds a simple circuit",
      "Describes how plants and animals take in information and respond",
      "Explains how rock layers, earthquakes, and erosion shape the earth",
      "Compares energy sources and their effects"
    ],
    5: [
      "Explains that matter is made of particles too small to see",
      "Tells mixing from a change that makes something new",
      "Traces energy in a food web back to the sun",
      "Explains day and night, the seasons, and the moon's phases",
      "Describes the water cycle and how earth's systems affect each other",
      "Designs, tests, and improves a solution to a real problem",
      "Tells an observation from a guess, and says what the notes did not measure"
    ]
  },
  hg: {
    PK: [
      "Says their full name and age",
      "Names the people in their family",
      "Knows familiar community helpers and what they do",
      "Follows simple rules at home and in a group"
    ],
    K: [
      "Says their address and a parent's phone number",
      "Tells about family traditions and holidays",
      "Knows why rules exist and helps make one",
      "Tells then from now using old and new things",
      "Finds land and water on a globe",
      "Tells a need from a want"
    ],
    1: [
      "Draws a simple map of a room or yard",
      "Uses north, south, east, and west",
      "Names their town, state, and country, and finds them on a map",
      "Puts events from their own life on a timeline",
      "Knows the flag and other national symbols and what they stand for",
      "Explains that people work to earn money and trade it for goods and services"
    ],
    2: [
      "Names the seven continents and five oceans",
      "Reads a map with a key, a scale, and a compass rose",
      "Tells how local government makes and carries out rules",
      "Tells the stories of several people who changed their country",
      "Compares life in their community long ago and today",
      "Explains saving, spending, and giving"
    ],
    3: [
      "Describes the first peoples of their region and how they lived",
      "Tells how geography shapes where and how people live",
      "Explains the three branches of government in simple terms",
      "Describes what a citizen's rights and duties are",
      "Tells how communities change over time and why",
      "Explains how supply and price are connected"
    ],
    4: [
      "Tells the history of their own state",
      "Names the regions of their country and what marks each",
      "Uses latitude and longitude to find a place",
      "Describes early exploration and settlement from more than one point of view",
      "Tells a first-hand source from a later account"
    ],
    5: [
      "Tells the story of their country's founding and its founding documents",
      "Places major events of world and national history on a timeline",
      "Explains a historical event's causes and effects",
      "Compares how two sources tell the same event and why they differ",
      "Finds any country on a map and tells something true about it",
      "Explains how a person can take part in their community and government"
    ]
  },
  ar: {
    PK: [
      "Sings songs and moves to music",
      "Draws, paints, and builds for the joy of it",
      "Names basic colors",
      "Plays pretend with roles and a story"
    ],
    K: [
      "Keeps a steady beat",
      "Mixes colors and names what they made",
      "Uses scissors and glue with control",
      "Builds something from a plan in their head and explains it",
      "Acts out a story"
    ],
    1: [
      "Sings in tune with others",
      "Draws from looking, not only from memory",
      "Makes art with several materials",
      "Talks about what they like in a picture or a piece of music",
      "Builds a model of something real"
    ],
    2: [
      "Reads and claps a simple rhythm",
      "Uses line, shape, color, and texture on purpose",
      "Follows written or pictured building instructions",
      "Performs a poem, song, or short play for others"
    ],
    3: [
      "Plays a simple tune on an instrument",
      "Knows several artists or composers and can recognize their work",
      "Designs and makes something to meet a need, then improves it",
      "Gives and takes kind, useful comments on creative work"
    ],
    4: [
      "Reads basic music notation",
      "Uses perspective, shading, or proportion in drawing",
      "Uses tools safely to make something that lasts",
      "Makes something with a computer: a drawing, a story, a simple game"
    ],
    5: [
      "Practices an art, craft, or instrument regularly by choice",
      "Plans and completes a creative project over several weeks",
      "Explains the choices they made in their own work",
      "Shares finished work with a real audience"
    ]
  },
  lf: {
    PK: [
      "Uses the toilet and washes hands on their own",
      "Dresses with a little help",
      "Runs, jumps, climbs, and throws",
      "Helps tidy up",
      "Names feelings such as happy, sad, mad, and scared"
    ],
    K: [
      "Dresses themselves, including zips and buttons",
      "Hops, skips, catches, and balances on one foot",
      "Does a daily chore",
      "Knows basic safety: roads, strangers, fire, and when to get an adult",
      "Calms down with help after being upset",
      "Plays fairly and takes turns"
    ],
    1: [
      "Ties shoes",
      "Rides a bike or scooter, or swims with support",
      "Makes a simple snack",
      "Says sorry and makes it right",
      "Tells which foods help a body grow"
    ],
    2: [
      "Keeps their own space and belongings in order",
      "Follows a simple recipe with supervision",
      "Names a strong feeling and chooses a way to handle it",
      "Works out a disagreement with words",
      "Knows how sleep, food, and movement affect how they feel"
    ],
    3: [
      "Manages a morning or bedtime routine without reminders",
      "Handles a small amount of their own money",
      "Uses simple first aid for a cut or scrape",
      "Notices how someone else feels and responds kindly",
      "Uses a screen with agreed limits and stops when the time is up"
    ],
    4: [
      "Cooks a simple meal",
      "Does their own laundry or another full household job",
      "Stays safe online: keeps personal details private and tells an adult about anything worrying",
      "Stands up for themselves or a friend respectfully"
    ],
    5: [
      "Plans and manages their own time for a day",
      "Saves toward a goal and tracks it",
      "Takes care of a younger child, a pet, or a garden reliably",
      "Finds their way around the neighborhood and knows what to do if lost",
      "Judges whether something online is true, an ad, or an opinion"
    ]
  },
  ln: {
    PK: [
      "Sticks with a hard thing for a few minutes",
      "Tries again after something goes wrong",
      "Chooses what to play and stays with it",
      "Asks for help when stuck"
    ],
    K: [
      "Finishes a short task before starting another",
      "Tries a second way when the first does not work",
      "Says what they are trying to make or do before starting",
      "Listens to a hint and uses it",
      "Says when something is too easy or too hard"
    ],
    1: [
      "Works alone for 10 minutes",
      "Checks their own work against an example",
      "Explains how they solved a problem",
      "Chooses a question they want answered and looks for the answer with help",
      "Keeps going after a mistake without getting upset most of the time"
    ],
    2: [
      "Follows a short written plan",
      "Breaks a job into steps and does them in order",
      "Finds an answer in a book or by asking the right person",
      "Tells what they know from what they are guessing",
      "Practices something on purpose to get better at it"
    ],
    3: [
      "Makes their own plan for a small project and finishes it",
      "Works alone for 30 minutes",
      "Uses more than one source and notices when they disagree",
      "Asks for feedback and uses it",
      "Explains something they learned to someone younger"
    ],
    4: [
      "Sets a goal for the week and reviews it at the end",
      "Works out what they need to learn to do something they want to do",
      "Keeps notes they can use later",
      "Changes the plan when it is not working and says why",
      "Judges whether a source can be trusted"
    ],
    5: [
      "Chooses a subject or skill to pursue and plans how to learn it",
      "Carries a project across several weeks to a finished result",
      "Finds people, books, and tools that can teach them, and uses them",
      "Checks their own understanding by trying to use or teach what they learned",
      "Shares finished work with someone it is useful to",
      "Knows what they are good at, what is hard for them, and what they want to learn next"
    ]
  }
};

/** Every milestone as { id, strand, level, text }. */
export const MILESTONES = STRANDS.flatMap((strand) =>
  LEVELS.flatMap((level) =>
    (MAP[strand.id]?.[level.id] || []).map((text, i) => ({
      id: `${strand.id}-${level.id}-${i + 1}`,
      strand: strand.id,
      level: level.id,
      text
    }))
  )
);

const BY_ID = new Map(MILESTONES.map((m) => [m.id, m]));

export function milestone(id) {
  return BY_ID.get(id) || null;
}

export function forLevel(levelId, strandId) {
  return MILESTONES.filter((m) => m.level === levelId && (!strandId || m.strand === strandId));
}

export function strand(id) {
  return STRANDS.find((s) => s.id === id) || null;
}

export function level(id) {
  return LEVELS.find((l) => l.id === id) || null;
}

/**
 * Ready to be set free: the grade 5 line of every skill strand, plus learning on your own.
 * A child who can do these has the basics and can direct their own learning.
 */
export const SET_FREE = MILESTONES.filter(
  (m) => m.level === "5" && (strand(m.strand).kind === "skill" || m.strand === "ln")
).map((m) => m.id);
