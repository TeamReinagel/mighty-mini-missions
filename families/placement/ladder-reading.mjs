// The reading placement ladder, letter names through grade 5 comprehension. Easiest rung first.
//
// Rungs up to "long-words" are spoken: the page says the prompt and, where a choice is a picture,
// the picture's name. From "sentences" on, the child reads alone. Those items set `read`, the text
// to read silently, and the page does not speak it.
//
// Limits to say plainly to a parent: tapping cannot measure how smoothly a child reads aloud, and
// a short check cannot stand in for listening to a child read. Every passage here was written for
// this project.

import { choice, sample, shuffle } from "./engine.mjs";

const CAPS = "ABCDEFGHIJKLMNOPRSTUVWYZ".split("");
const LOOKALIKE = { b: ["d", "p", "q"], d: ["b", "p", "q"], p: ["q", "b", "d"], q: ["p", "d", "b"], n: ["m", "h", "u"], m: ["n", "w", "h"], g: ["q", "y", "j"], a: ["e", "o", "u"], i: ["l", "j", "t"], f: ["t", "l", "k"], h: ["n", "k", "b"], u: ["n", "v", "w"] };

const FIRST_SOUND = [
  { word: "moon", right: ["🐭", "mouse"], wrong: [["🐶", "dog"], ["🍎", "apple"], ["🐟", "fish"]] },
  { word: "sun", right: ["🧦", "sock"], wrong: [["🐱", "cat"], ["🥚", "egg"], ["🚗", "car"]] },
  { word: "ball", right: ["🐻", "bear"], wrong: [["🐷", "pig"], ["🌙", "moon"], ["🦆", "duck"]] },
  { word: "fish", right: ["🍴", "fork"], wrong: [["🐮", "cow"], ["🌳", "tree"], ["🔑", "key"]] },
  { word: "top", right: ["🐢", "turtle"], wrong: [["🐸", "frog"], ["🍌", "banana"], ["⭐", "star"]] },
  { word: "pig", right: ["🍕", "pizza"], wrong: [["🐝", "bee"], ["🥕", "carrot"], ["🌧️", "rain"]] },
  { word: "dog", right: ["🚪", "door"], wrong: [["🐱", "cat"], ["☀️", "sun"], ["🍎", "apple"]] },
  { word: "leaf", right: ["🦁", "lion"], wrong: [["🐟", "fish"], ["🥚", "egg"], ["🚗", "car"]] }
];

const LETTER_SOUND = [
  ["fish", "f"], ["moon", "m"], ["sun", "s"], ["top", "t"], ["pig", "p"], ["bed", "b"], ["dog", "d"], ["nest", "n"], ["lamp", "l"], ["rug", "r"], ["hat", "h"], ["jam", "j"]
];
const CONSONANTS = "bdfghjklmnprstvw".split("");

// [picture, the word, three near misses]
const CVC = [
  ["🐱", "cat", ["cot", "cut", "can"]],
  ["🐶", "dog", ["dig", "dot", "bog"]],
  ["☀️", "sun", ["sin", "sub", "fun"]],
  ["🐷", "pig", ["peg", "pin", "big"]],
  ["🛏️", "bed", ["bad", "bet", "red"]],
  ["🚌", "bus", ["bug", "but", "bud"]],
  ["🎩", "hat", ["hot", "hit", "had"]],
  ["🦊", "fox", ["fix", "box", "fog"]],
  ["🐛", "bug", ["bag", "big", "bun"]],
  ["🥜", "nut", ["net", "not", "hut"]]
];

const BLENDS = [
  ["🐟", "fish", ["fist", "dish", "fits"]],
  ["🚢", "ship", ["shop", "chip", "sip"]],
  ["🐸", "frog", ["fog", "flog", "from"]],
  ["⭐", "star", ["stir", "scar", "tar"]],
  ["🦆", "duck", ["dock", "buck", "dusk"]],
  ["🕐", "clock", ["cluck", "lock", "click"]],
  ["🥁", "drum", ["dram", "rum", "drip"]],
  ["🐥", "chick", ["check", "thick", "chip"]],
  ["🚚", "truck", ["trick", "tuck", "track"]],
  ["🛝", "slide", ["slid", "side", "sled"]]
];

const LONG_VOWELS = [
  ["🎂", "cake", ["cack", "coke", "cape"]],
  ["🪁", "kite", ["kit", "kate", "kilt"]],
  ["🦴", "bone", ["bon", "bane", "bun"]],
  ["🌧️", "rain", ["ran", "run", "ruin"]],
  ["⛵", "boat", ["bat", "boot", "bolt"]],
  ["🐑", "sheep", ["ship", "shape", "shop"]],
  ["🚂", "train", ["tran", "tram", "trail"]],
  ["🐍", "snake", ["snack", "sneak", "snag"]],
  ["🌳", "tree", ["tee", "try", "three"]],
  ["🌙", "moon", ["moan", "mon", "noon"]]
];

const TWO_PART = [
  ["🐦", "bird", ["bride", "bard", "bid"]],
  ["🌽", "corn", ["con", "coin", "cone"]],
  ["🐰", "rabbit", ["rabid", "robot", "ribbon"]],
  ["🕷️", "spider", ["spied", "speeder", "slider"]],
  ["🐯", "tiger", ["trigger", "timer", "tinder"]],
  ["🧑‍🌾", "farmer", ["framer", "former", "firmer"]],
  ["🪟", "window", ["widow", "winnow", "winter"]],
  ["🧺", "basket", ["basked", "biscuit", "blanket"]],
  ["✏️", "pencil", ["penny", "pension", "pebble"]],
  ["🐢", "turtle", ["turned", "title", "tunnel"]]
];

const SENTENCES = [
  { read: "The frog jumped off the log and into the pond.", q: "Where did the frog land?", correct: "in the pond", wrong: ["on the log", "in the grass", "on a rock"] },
  { read: "Sam put on his coat because it was cold outside.", q: "Why did Sam put on his coat?", correct: "It was cold.", wrong: ["It was raining.", "He was late.", "It was new."] },
  { read: "Nan fed the hens before she ate her own lunch.", q: "What did Nan do first?", correct: "fed the hens", wrong: ["ate lunch", "washed up", "took a nap"] },
  { read: "The little boat rocked when the big ship went past.", q: "What made the little boat rock?", correct: "the big ship", wrong: ["the wind", "a fish", "a storm"] },
  { read: "Mia could not find her left shoe, so she looked under the bed.", q: "What was Mia looking for?", correct: "her shoe", wrong: ["her bed", "her sock", "her cat"] },
  { read: "After the rain stopped, the children ran outside to play.", q: "When did the children go out?", correct: "after the rain stopped", wrong: ["before lunch", "when it got dark", "while it rained"] }
];

const LONG_WORDS = [
  { read: "We saw an ___ at the zoo.", correct: "elephant", wrong: ["elegant", "element", "envelope"] },
  { read: "Please ___ to feed the dog.", correct: "remember", wrong: ["remainder", "member", "reminder"] },
  { read: "The ___ flew from flower to flower.", correct: "butterfly", wrong: ["buttermilk", "butterscotch", "battery"] },
  { read: "It is ___ to play with matches.", correct: "dangerous", wrong: ["generous", "dinosaur", "dungeons"] },
  { read: "She was ___ because her tower fell.", correct: "unhappy", wrong: ["unhook", "happily", "happen"] },
  { read: "The glass is ___, so be careful.", correct: "breakable", wrong: ["breakfast", "breaking", "bearable"] }
];

const PASSAGES = {
  2: [
    {
      read: "Ben found a small brown bird on the grass. It could not fly. Ben put it in a box with a soft cloth. The next day the bird hopped out and flew to a tree. Ben felt glad and a little sad.",
      qs: [
        { q: "Where did Ben find the bird?", correct: "on the grass", wrong: ["in a tree", "in a box", "at school"] },
        { q: "Why did Ben put the bird in a box?", correct: "to keep it safe", wrong: ["to sell it", "to scare it", "to hide it from his mom"] },
        { q: "Why was Ben a little sad?", correct: "The bird left.", wrong: ["The bird was hurt.", "The box broke.", "It rained."] }
      ]
    },
    {
      read: "Bees are busy in summer. They fly from flower to flower to drink nectar. Dust from the flowers, called pollen, sticks to their legs. When a bee lands on the next flower, some pollen rubs off. This helps the plant make seeds.",
      qs: [
        { q: "What is this mostly about?", correct: "how bees help plants", wrong: ["how to grow flowers", "why bees sting", "what bees look like"] },
        { q: "What is pollen?", correct: "dust from flowers", wrong: ["a kind of bee", "a sweet drink", "a seed"] },
        { q: "What happens when pollen rubs off on a flower?", correct: "The plant can make seeds.", wrong: ["The bee gets sick.", "The flower closes.", "The nectar dries up."] }
      ]
    }
  ],
  3: [
    {
      read: "Otis the beaver worked all night. He dragged branches to the stream and packed mud between them. By morning the water behind his dam had spread into a wide, still pond. Now Otis could swim to his food without a fox catching him on land.",
      qs: [
        { q: "What did Otis build?", correct: "a dam", wrong: ["a nest", "a bridge", "a boat"] },
        { q: "Why is the pond good for Otis?", correct: "He can reach his food safely.", wrong: ["He likes to play in it.", "Fish taste better there.", "Foxes like to swim."] },
        { q: "Which word tells what the pond water was like?", correct: "still", wrong: ["rushing", "frozen", "salty"] }
      ]
    },
    {
      read: "Lena planted bean seeds in two pots. She put one pot by the window and one in a dark closet. She watered both the same. After two weeks, the window plant was tall and green. The closet plant was thin and pale.",
      qs: [
        { q: "What was different about the two pots?", correct: "how much light they got", wrong: ["how much water they got", "the kind of seed", "the size of the pot"] },
        { q: "What can you tell from Lena's test?", correct: "Beans need light to grow well.", wrong: ["Beans do not need water.", "Closets are warm.", "Pale plants are older."] },
        { q: "How long did Lena wait?", correct: "two weeks", wrong: ["two days", "one month", "one week"] }
      ]
    }
  ],
  4: [
    {
      read: "For most of history, people believed that the Sahara had always been a desert. Then scientists found something surprising in rock paintings thousands of years old: pictures of giraffes, cattle, and people swimming. Lake beds, now dry, held the bones of fish and hippos. The evidence pointed one way. About eight thousand years ago, the Sahara was green.",
      qs: [
        { q: "What is the main idea?", correct: "The Sahara was once a green place with water.", wrong: ["Rock paintings are hard to find.", "Hippos live in deserts.", "Scientists like to travel."] },
        { q: "Which detail is evidence for the main idea?", correct: "fish bones in dry lake beds", wrong: ["the Sahara is very large", "people believed it was always a desert", "the scientists were surprised"] },
        { q: "\"The evidence pointed one way\" means that", correct: "all the clues led to the same conclusion.", wrong: ["the paintings showed a road.", "the scientists disagreed.", "the bones all faced north."] }
      ]
    },
    {
      read: "Jonah had practiced the song for weeks, but when he stepped onto the stage his hands shook. He played the first line wrong. Someone coughed. He stopped, took a slow breath, and began again from the top. This time he did not look at the crowd. He looked at the keys and thought only about the next note.",
      qs: [
        { q: "What problem did Jonah face?", correct: "He was nervous and made a mistake.", wrong: ["He left his music at home.", "The piano was broken.", "The crowd walked out."] },
        { q: "What does starting again show about Jonah?", correct: "He does not give up easily.", wrong: ["He is careless.", "He dislikes the crowd.", "He wants to go home."] },
        { q: "Which is the best theme for this story?", correct: "You can recover from a mistake by staying calm and trying again.", wrong: ["Practice is a waste of time.", "Crowds are unkind.", "Music is too hard for children."] }
      ]
    }
  ],
  5: [
    {
      read: "Our town should turn the empty lot on Pine Street into a garden instead of a parking lot. A survey of 200 neighbors found that 150 wanted more green space. The town already has three parking lots within two blocks, and on most days they are half empty. Besides, everyone knows gardens are nicer than cars.",
      qs: [
        { q: "What is the author's claim?", correct: "The lot should become a garden.", wrong: ["The town needs more parking.", "Surveys cannot be trusted.", "Pine Street is too busy."] },
        { q: "Which part is the weakest evidence?", correct: "\"everyone knows gardens are nicer than cars\"", wrong: ["the survey of 200 neighbors", "three parking lots within two blocks", "the lots are half empty on most days"] },
        { q: "Which new fact would most weaken the argument?", correct: "A school opening nearby will bring many more cars.", wrong: ["Gardens need water.", "The lot is on Pine Street.", "Some neighbors grow tomatoes."] }
      ]
    },
    {
      read: "When the first settlers' journals describe the valley, they call it empty. But the Miwok family who had gathered acorns there for generations would not have used that word. They knew which oak groves gave the best harvest and where the creek ran even in dry years. The same land, seen by two peoples, was two different places.",
      qs: [
        { q: "Why did the settlers call the valley empty?", correct: "They did not see how it was already being used.", wrong: ["Nothing grew there.", "The Miwok told them it was.", "There was no water."] },
        { q: "What is the author's main point?", correct: "How people describe a place depends on what they know about it.", wrong: ["The settlers were good writers.", "Acorns are an important food.", "Valleys are usually dry."] },
        { q: "What does the author most likely think of using only the settlers' journals?", correct: "They tell only part of the story.", wrong: ["They are the most accurate source.", "They are too long to read.", "They should be thrown away."] }
      ]
    }
  ]
};

const WORD_PARTS = [
  { read: "Which word means \"not able to be seen\"?", correct: "invisible", wrong: ["visible", "vision", "revise"] },
  { read: "A preview is something you see ___.", correct: "before", wrong: ["after", "again", "never"] },
  { read: "The trail was treacherous after the storm, so the hikers moved slowly and carefully.\n\nTreacherous most likely means", correct: "dangerous", wrong: ["pretty", "short", "dry"] },
  { read: "Mara was reluctant to jump in. She stood at the edge for a long time.\n\nReluctant means", correct: "not eager", wrong: ["very excited", "angry", "tired"] },
  { read: "A telescope helps you see things that are", correct: "far away", wrong: ["very small", "underwater", "inside the body"] },
  { read: "If you misjudge a distance, you", correct: "judge it wrongly", wrong: ["judge it twice", "refuse to judge it", "judge it early"] }
];

function pictureWord(pool) {
  return (rng) =>
    sample(rng, pool, 4).map(([art, word, wrong]) =>
      choice(rng, { say: `Tap the word ${word}.`, text: "Tap the word for the picture.", art, correct: word, wrong })
    );
}

function passages(grade) {
  return (rng) =>
    shuffle(rng, PASSAGES[grade]).flatMap((p) =>
      p.qs.map((q) => choice(rng, { say: "", text: q.q, read: p.read, correct: q.correct, wrong: q.wrong }))
    );
}

export const READING_LADDER = [
  {
    id: "capitals",
    level: "PK",
    can: "Names capital letters",
    evidence: ["rf-PK-3"],
    items: (rng) =>
      sample(rng, CAPS, 4).map((letter) =>
        choice(rng, { say: `Tap the letter ${letter}.`, text: "Tap the letter you hear.", correct: letter, wrong: sample(rng, CAPS.filter((c) => c !== letter), 3) })
      )
  },
  {
    id: "lowercase",
    level: "K",
    can: "Names lowercase letters, including b, d, p, and q",
    evidence: ["rf-K-1"],
    items: (rng) =>
      sample(rng, Object.keys(LOOKALIKE), 4).map((letter) =>
        choice(rng, { say: `Tap the letter ${letter.toUpperCase()}.`, text: "Tap the letter you hear.", correct: letter, wrong: LOOKALIKE[letter] })
      )
  },
  {
    id: "first-sound",
    level: "K",
    can: "Hears the first sound in a word",
    evidence: ["rf-K-4"],
    items: (rng) =>
      sample(rng, FIRST_SOUND, 4).map((it) =>
        choice(rng, {
          say: `Which one starts with the same sound as ${it.word}?`,
          text: `Which one starts like "${it.word}"?`,
          correct: { label: it.right[0], say: it.right[1] },
          wrong: it.wrong.map(([label, say]) => ({ label, say }))
        })
      )
  },
  {
    id: "letter-sound",
    level: "K",
    can: "Matches a sound to its letter",
    evidence: ["rf-K-2"],
    items: (rng) =>
      sample(rng, LETTER_SOUND, 4).map(([word, letter]) =>
        choice(rng, {
          say: `Which letter makes the first sound in ${word}?`,
          text: `Which letter starts "${word}"?`,
          correct: letter,
          wrong: sample(rng, CONSONANTS.filter((c) => c !== letter), 3)
        })
      )
  },
  { id: "cvc", level: "K", can: "Reads short-vowel words like cat and sun", evidence: ["rf-K-7"], items: pictureWord(CVC) },
  { id: "blends", level: "1", can: "Reads words with sh, ch, ck, and blends", evidence: ["rf-1-1", "rf-1-2"], items: pictureWord(BLENDS) },
  { id: "long-vowels", level: "1", can: "Reads silent-e and vowel-team words", evidence: ["rf-1-3", "rf-1-4"], items: pictureWord(LONG_VOWELS) },
  { id: "two-part", level: "1", can: "Reads r-vowel and two-syllable words", evidence: ["rf-1-5", "rf-1-7"], items: pictureWord(TWO_PART) },
  {
    id: "sentences",
    level: "1",
    can: "Reads a sentence alone and understands it",
    evidence: ["rf-1-9", "rc-1-2"],
    items: (rng) => sample(rng, SENTENCES, 4).map((s) => choice(rng, { say: "", text: s.q, read: s.read, correct: s.correct, wrong: s.wrong }))
  },
  {
    id: "long-words",
    level: "2",
    can: "Reads longer words in a sentence",
    evidence: ["rf-2-3", "rf-2-4"],
    items: (rng) => sample(rng, LONG_WORDS, 4).map((s) => choice(rng, { say: "", text: "Which word fits?", read: s.read, correct: s.correct, wrong: s.wrong }))
  },
  { id: "passage-2", level: "2", can: "Reads a short passage and finds what it is about", evidence: ["rc-2-3", "rf-2-6"], items: passages(2) },
  { id: "passage-3", level: "3", can: "Answers from the text and explains cause and effect", evidence: ["rc-3-1", "rc-3-5"], items: passages(3) },
  {
    id: "word-parts",
    level: "3",
    can: "Works out new words from word parts and context",
    evidence: ["rf-3-2", "rc-4-6"],
    items: (rng) => sample(rng, WORD_PARTS, 4).map((s) => choice(rng, { say: "", text: "Tap the best answer.", read: s.read, correct: s.correct, wrong: s.wrong }))
  },
  { id: "passage-4", level: "4", can: "Finds the main idea, the evidence, and the theme", evidence: ["rc-4-2", "rc-4-3"], items: passages(4) },
  { id: "passage-5", level: "5", can: "Weighs an author's argument and point of view", evidence: ["rc-5-4", "rc-5-5"], items: passages(5) }
];
