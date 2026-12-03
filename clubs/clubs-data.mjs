// The Club Hour catalogue (Stephanie, 2026-12-03). Club Hour is 3:15–4:15: 20 minutes of music,
// then an art club and one Discover (science) or People & Places (social) club, about 15–20
// minutes each. Each child picks one music club, one art club, and one more.
// `art` is the Codex prompt for the picture (clubs/tools/codex-art.mjs); `how` is a grown-up note.
export const SHELVES = [
  {
    id: "music",
    title: "Music",
    say: "Pick your music club. You'll play it for 20 minutes every Club Hour.",
    color: "#7c5cff",
    clubs: [
      { id: "piano", title: "Piano", say: "Piano. Play songs on the keys.", how: "Simply Piano", art: "a small shiny red toy upright piano with a few floating colorful music notes" },
      { id: "guitar", title: "Guitar", say: "Guitar. Strum songs on the strings.", how: "Simply Guitar (child-size guitar)", art: "a small child-size acoustic guitar in warm honey wood with a blue strap and floating music notes" },
      { id: "singing", title: "Singing", say: "Singing. Learn to sing songs in tune.", how: "Simply Sing", art: "a cute pink toy microphone on a little stand with colorful floating music notes" },
      { id: "drums", title: "Drums", say: "Drums. Keep the beat.", how: "Outside teacher or home practice pad", art: "a small colorful toy drum kit with two drumsticks and a cymbal" },
      { id: "violin", title: "Violin", say: "Violin. Play with a bow.", how: "Outside teacher", art: "a small child-size violin with its bow, shiny warm brown wood" },
      { id: "music-time", title: "Music Time", say: "Music Time. Bells, shakers, and songs.", how: "Little musicians: songs, rhythm, bells, shakers", art: "a rainbow toy xylophone with two mallets, a pair of maracas, and a little jingle bell" }
    ]
  },
  {
    id: "art",
    title: "Art",
    say: "Pick your art club.",
    color: "#ff6b9a",
    clubs: [
      { id: "drawing", title: "Drawing", say: "Drawing. Draw animals, people, and places.", how: "Simply Draw and the drawing prompts", art: "an open sketchbook with a cute drawing of a smiling cat, with a few chunky colored pencils beside it" },
      { id: "painting", title: "Painting", say: "Painting. Paint with brushes and lots of colors.", how: "Watercolor or tempera; messy days are helper days", art: "a small wooden easel with a bright painting of a sun and flowers, and a paint palette with a brush" },
      { id: "clay", title: "Clay Sculpting", say: "Clay. Squish and shape clay into anything.", how: "Air-dry clay or play dough", art: "a few cute handmade clay animals, a turtle and a snail, made of colorful modeling clay, with a small lump of clay" },
      { id: "paper", title: "Paper Crafts", say: "Paper crafts. Cut, fold, and glue paper.", how: "Kid scissors, glue stick, collage", art: "colorful paper cutouts, a folded paper crown, a glue stick, and safety scissors with round tips" },
      { id: "build-it", title: "Build-It Sculptures", say: "Build-it sculptures. Make big things from boxes.", how: "Recycled boxes, tape, tubes", art: "a friendly robot sculpture made from cardboard boxes and paper tubes with bottle-cap eyes" },
      { id: "nature-art", title: "Nature Art", say: "Nature art. Make pictures with leaves and sticks.", how: "Collected outdoor materials", art: "a smiling face picture arranged on the ground from autumn leaves, pinecones, small sticks, and pebbles" }
    ]
  },
  {
    id: "discover",
    title: "Discover",
    say: "Discover clubs are science. Find out how the world works.",
    color: "#1fb58f",
    clubs: [
      { id: "bugs", title: "Bugs & Critters", say: "Bugs and critters. Look closely at tiny animals.", how: "Magnifier, bug jar, outdoor hunts", art: "a cute ladybug and a friendly green caterpillar on a leaf, with a big magnifying glass" },
      { id: "space", title: "Space & Stars", say: "Space and stars. Rockets, planets, and the moon.", how: "Books, videos, night sky", art: "a cute little rocket ship flying past a ringed planet, a smiling moon, and small stars" },
      { id: "fizzy", title: "Fizzy Science", say: "Fizzy science. Mix things and watch what happens.", how: "Kitchen experiments: baking soda, vinegar, colors", art: "a glass science flask bubbling over with colorful rainbow foam and bubbles" },
      { id: "weather", title: "Weather Watchers", say: "Weather watchers. Sun, rain, wind, and snow.", how: "Daily weather chart, rain gauge", art: "a fluffy smiling cloud with raindrops, a bright sun peeking out, and a small rainbow" },
      { id: "dinos", title: "Dinosaurs & Fossils", say: "Dinosaurs and fossils. Dig up the past.", how: "Fossil dig kit, books", art: "a cute friendly green dinosaur standing next to a small fossil bone and a toy digging brush" },
      { id: "magnets", title: "Magnets & Machines", say: "Magnets and machines. Pull, push, and build.", how: "Magnets, ramps, gears, simple machines", art: "a red horseshoe magnet pulling small metal paper clips, with a few colorful toy gears" },
      { id: "plants", title: "Seeds & Gardens", say: "Seeds and gardens. Grow something.", how: "Seeds in cups, windowsill garden", art: "a small terracotta pot with a green sprout and two leaves, a little watering can, and seed packets" },
      { id: "body", title: "My Amazing Body", say: "My amazing body. How your body works.", how: "Books, stethoscope, movement experiments", art: "a cute smiling cartoon heart character next to a toy doctor stethoscope" },
      { id: "ocean", title: "Ocean Animals", say: "Ocean animals. Whales, fish, and octopus.", how: "Books, videos, aquarium trip", art: "a cute smiling blue whale, a little orange octopus, and a striped fish in a splash of water" }
    ]
  },
  {
    id: "people",
    title: "People & Places",
    say: "People and places clubs are about people, history, and how the world works together.",
    color: "#ff9f1c",
    clubs: [
      { id: "castles", title: "Knights & Castles", say: "Knights and castles. Life long ago.", how: "History: the Middle Ages", art: "a cute toy stone castle with flags on its towers and a small toy knight with a shield" },
      { id: "world", title: "Around the World", say: "Around the world. Visit a new country.", how: "Geography and cultures: a country a week", art: "a cute toy globe surrounded by tiny landmarks: a pyramid, a pagoda, and a windmill" },
      { id: "shop", title: "Little Shop", say: "Little shop. Make things, sell things, count money.", how: "Business and money: pricing, selling, saving", art: "a small wooden toy shop stand with a striped awning, a little cash box, and shiny coins" },
      { id: "helpers", title: "Town Helpers", say: "Town helpers. The people who keep our town running.", how: "Community: firefighters, mail, farmers, doctors", art: "a cute red toy fire truck next to a blue mailbox with a letter" },
      { id: "chef", title: "Junior Chef", say: "Junior chef. Cook real food in the kitchen.", how: "Life skills: cooking, measuring, kitchen safety", art: "a white chef hat on a mixing bowl with a wooden spoon, an egg, and a whisk" },
      { id: "kindness", title: "Kindness Crew", say: "Kindness crew. Help people and be a good friend.", how: "Social skills: manners, sharing, helping, hosting", art: "two cute plush teddy bears hugging, one holding out a wrapped gift with a bow" },
      { id: "bible-lands", title: "Bible Lands", say: "Bible lands. How people lived in Bible times.", how: "History with faith: daily life in Bible times", art: "a small desert tent, a rolled-up scroll, a clay oil lamp, and a cute camel" },
      { id: "explorers", title: "Maps & Explorers", say: "Maps and explorers. Find your way and discover new places.", how: "Maps, compasses, famous explorers", art: "an old treasure map with a red X, a brass compass, and a small spyglass" },
      { id: "farm", title: "Farm to Table", say: "Farm to table. Where our food comes from.", how: "Farms, milk, eggs, gardens; ties to milk pickup", art: "a cute black and white cow next to a glass bottle of milk and a basket of eggs" }
    ]
  }
];

const CLUBS = Object.fromEntries(SHELVES.flatMap((shelf) => shelf.clubs.map((club) => [club.id, { ...club, shelf: shelf.id }])));

export const clubById = (id) => CLUBS[id] || null;

// Club Hour slots: music, art, and one more from Discover or People & Places.
export const SLOTS = [
  { id: "music", shelves: ["music"] },
  { id: "art", shelves: ["art"] },
  { id: "more", shelves: ["discover", "people"] }
];
