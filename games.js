// Activities on a child's page. Missions is one option.
// To add a game, append an object with title, icon, href, the skills it practices, and the
// levels it suits. `tile` is a small copy of the icon for the home screen; make it with
// `python3 tools/make-tiles.py` (the full-size icon is used until it exists). A child's home screen shows the games that practice something they are
// working on at their level; everything else waits under "More games".
// A game with `after` stays off both lists for that child until the earlier skill is in use.
// The flag lives in localStorage `mighty-ready.v1` and is set by the game that comes before it.

// Skill ids are stored in each profile's `practicing` list, so keep existing ids stable.
// `kid` is the short label children see on a tile; `label` is what grown-ups see.
window.MIGHTY_SKILLS = [
  { id: "colors-shapes", label: "Colors & shapes", kid: "Colors & shapes" },
  { id: "counting", label: "Counting & numbers", kid: "Counting" },
  { id: "directions", label: "Following directions", kid: "Directions" },
  { id: "letters", label: "Letter names (big & little)", kid: "Letters" },
  { id: "letter-sounds", label: "Letter sounds", kid: "Letter sounds" },
  { id: "writing", label: "Writing letters", kid: "Writing" },
  { id: "blending", label: "Sounding out words (CVC)", kid: "Sounding out" },
  { id: "sight-words", label: "Sight words", kid: "Sight words" },
  { id: "rhyming", label: "Rhyming", kid: "Rhymes" },
  { id: "math-facts", label: "Adding & subtracting", kid: "Math" },
  { id: "money", label: "Coins & money", kid: "Coins" },
  { id: "feelings", label: "Naming feelings", kid: "Feelings" },
  { id: "word-study", label: "Compound words, contractions & word jobs", kid: "Word study" },
  { id: "number-sense", label: "Skip counting, odd & even, bar graphs", kid: "Number sense" },
  { id: "missions", label: "Real-world missions", kid: "Go play" },
  { id: "game-design", label: "Designing games", kid: "My games" }
];

// Youngest to oldest. A game's `levels` list says which of these it suits.
window.MIGHTY_STAGES = [
  { id: "toddler", label: "Toddler" },
  { id: "prek", label: "Pre-K" },
  { id: "k", label: "Kindergarten" },
  { id: "1st", label: "1st grade" },
  { id: "2nd", label: "2nd grade" }
];

window.MIGHTY_GAMES = [
  {
    id: "today-with-joyce",
    title: "Today with Joyce",
    icon: "./classroom/joyce.png",
    tile: "./shared/tiles/today-with-joyce.webp",
    href: "./classroom/",
    alwaysHome: true
  },
  {
    // Lined paper on the screen, for writing anything. Not a game: nothing is checked or scored.
    id: "writing-pad",
    title: "My Writing",
    icon: "./writing-pad/assets/icon.png",
    tile: "./shared/tiles/writing-pad.webp",
    href: "./writing-pad/",
    practices: ["writing"],
    homeFor: ["max", "gabi", "connor", "ethan"],
    levels: ["toddler", "prek", "k", "1st", "2nd"]
  },
  {
    id: "missions",
    title: "Missions",
    kind: "missions",
    icon: "./logo.png",
    tile: "./shared/tiles/missions.webp",
    iconScale: 1.55,
    practices: ["missions"],
    levels: ["prek", "k", "1st", "2nd"]
  },
  {
    id: "monster-hunt",
    title: "Monster Hunt",
    icon: "./word-monsters/icons/icon-192.png",
    tile: "./shared/tiles/monster-hunt.webp",
    href: "./word-monsters/",
    archive: true,
    practices: ["colors-shapes", "counting", "letters", "letter-sounds"],
    levels: ["toddler", "prek", "k"]
  },
  {
    id: "lost-helpers",
    title: "The Lost Helpers",
    icon: "./lost-helpers/assets/icon.jpg",
    tile: "./shared/tiles/lost-helpers.webp",
    href: "./lost-helpers/",
    practices: ["colors-shapes", "counting", "letters", "letter-sounds", "sight-words", "rhyming", "math-facts", "money"],
    levels: ["toddler", "prek", "k", "1st", "2nd"]
  },
  {
    id: "ghost-word-run",
    title: "Christmas Word Run",
    icon: "./ghost-word-run/icons/icon-192.png?v=2",
    tile: "./shared/tiles/ghost-word-run.webp",
    href: "./ghost-word-run/",
    practices: ["sight-words", "rhyming"],
    levels: ["k", "1st", "2nd"]
  },
  {
    id: "coin-record-run",
    title: "Coin Record Run",
    icon: "./coin-record-run/icons/icon-192.png",
    tile: "./shared/tiles/coin-record-run.webp",
    href: "./coin-record-run/",
    practices: ["money", "counting"],
    levels: ["k", "1st", "2nd"]
  },
  {
    id: "monster-maker",
    title: "Monster Maker",
    icon: "./monster-maker/icons/icon-192.png",
    tile: "./shared/tiles/monster-maker.webp",
    href: "./monster-maker/",
    practices: ["counting", "math-facts", "feelings"],
    levels: ["prek", "k", "1st", "2nd"]
  },
  {
    id: "train-set",
    title: "Train Set",
    icon: "./train-set/icons/icon-192.png",
    tile: "./shared/tiles/train-set.webp",
    href: "./train-set/",
    practices: ["colors-shapes"],
    levels: ["toddler", "prek"]
  },
  {
    // Quest: knowing numerals by sight (nb-PK-6, then KR-Math-1). Role: step. Rules in number-train/rules.mjs.
    id: "number-train",
    title: "Number Train",
    icon: "./number-train/assets/icon.png",
    tile: "./shared/tiles/number-train.webp",
    href: "./number-train/",
    profiles: ["ethan", "connor", "gabi"],
    practices: ["counting"],
    homeFor: ["ethan"],
    levels: ["toddler", "prek", "k"],
    category: "quest",
    role: "step",
    milestones: ["nb-PK-6", "KR-Math-1"]
  },
  {
    id: "hatch-match",
    title: "Hatch Match",
    icon: "./hatch-match/icons/icon-192.png",
    tile: "./shared/tiles/hatch-match.webp",
    href: "./hatch-match/",
    practices: ["letters"],
    levels: ["prek", "k"]
  },
  {
    id: "otter-slide",
    title: "Otter Slide",
    icon: "./otter-slide/icons/icon-192.png",
    tile: "./shared/tiles/otter-slide.webp",
    href: "./otter-slide/",
    practices: ["blending"],
    levels: ["prek", "k", "1st"]
  },
  {
    id: "color-tap",
    title: "Dino Picnic",
    icon: "./color-tap/assets/icon.jpg",
    tile: "./shared/tiles/color-tap.webp",
    href: "./color-tap/",
    profiles: ["ethan"],
    practices: ["colors-shapes"],
    levels: ["toddler"]
  },
  {
    id: "snack-count",
    title: "Sundae Stand",
    icon: "./snack-count/assets/icon.jpg",
    tile: "./shared/tiles/snack-count.webp",
    href: "./snack-count/",
    profiles: ["ethan", "connor", "gabi", "max"],
    practices: ["counting"],
    levels: ["toddler", "prek", "k"],
    after: { ethan: "colors" }
  },
  {
    id: "flower-beds",
    title: "Flower Beds",
    icon: "./flower-beds/assets/icon.png",
    tile: "./shared/tiles/flower-beds.webp",
    href: "./flower-beds/",
    profiles: ["gabi"],
    practices: ["counting"],
    levels: ["prek", "k"],
    after: { gabi: "count-10" }
  },
  {
    id: "more-or-fewer",
    title: "Lost Sheep",
    icon: "./more-or-fewer/assets/icon.jpg",
    tile: "./shared/tiles/more-or-fewer.webp",
    href: "./more-or-fewer/",
    profiles: ["connor"],
    practices: ["counting"],
    levels: ["prek", "k"],
    after: { connor: "count-20", gabi: "numbers" }
  },
  {
    // Quest: a card game for more and fewer (nb-PK-5, nb-K-5). Role: step. Rules in kitty-party/rules.mjs.
    id: "kitty-party",
    title: "Kitty Cupcake Party",
    icon: "./kitty-party/assets/icon.png",
    tile: "./shared/tiles/kitty-party.webp",
    href: "./kitty-party/",
    profiles: ["gabi", "connor"],
    practices: ["counting"],
    levels: ["prek", "k"],
    category: "quest",
    role: "step",
    after: { connor: "count-20", gabi: "numbers" }
  },
  {
    id: "pattern-park",
    title: "Dino Express",
    icon: "./pattern-park/assets/icon.jpg",
    tile: "./shared/tiles/pattern-park.webp",
    href: "./pattern-park/",
    profiles: ["connor", "gabi"],
    practices: ["counting"],
    levels: ["prek", "k"],
    after: { connor: "compare", gabi: "compare" }
  },
  {
    id: "nest-numbers",
    title: "Nest Numbers",
    icon: "./nest-numbers/assets/icon.jpg",
    tile: "./shared/tiles/nest-numbers.webp",
    href: "./nest-numbers/",
    profiles: ["connor"],
    practices: ["counting"],
    levels: ["prek", "k"]
  },
  {
    id: "big-little",
    title: "Big or Little",
    icon: "./big-little/assets/icon.jpg",
    tile: "./shared/tiles/big-little.webp",
    href: "./big-little/",
    profiles: ["connor"],
    practices: ["counting"],
    levels: ["prek", "k"]
  },
  {
    id: "basket-sort",
    title: "Basket Sort",
    icon: "./basket-sort/assets/icon.jpg",
    tile: "./shared/tiles/basket-sort.webp",
    href: "./basket-sort/",
    profiles: ["connor"],
    practices: ["colors-shapes"],
    levels: ["prek", "k"]
  },
  {
    id: "shape-tap",
    title: "Shape Blocks",
    icon: "./shape-tap/assets/icon.jpg",
    tile: "./shared/tiles/shape-tap.webp",
    href: "./shape-tap/",
    profiles: ["connor"],
    practices: ["colors-shapes"],
    levels: ["prek", "k"]
  },
  {
    id: "my-name",
    title: "My Name",
    icon: "./my-name/assets/icon.jpg",
    tile: "./shared/tiles/my-name.webp",
    href: "./my-name/",
    profiles: ["connor"],
    practices: ["letters"],
    levels: ["prek", "k"]
  },
  {
    id: "two-jobs",
    title: "Two Jobs",
    icon: "./two-jobs/assets/icon.jpg",
    tile: "./shared/tiles/two-jobs.webp",
    href: "./two-jobs/",
    profiles: ["connor"],
    practices: ["directions"],
    homeFor: ["connor"],
    levels: ["prek", "k"]
  },
  {
    id: "sound-bugs",
    title: "Jungle Jump",
    icon: "./sound-bugs/assets/icon.jpg",
    tile: "./shared/tiles/sound-bugs.webp",
    href: "./sound-bugs/",
    profiles: ["connor"],
    practices: ["letter-sounds"],
    levels: ["prek", "k"],
    after: { connor: "letters" }
  },
  {
    id: "sound-teams",
    title: "Tide Pool",
    icon: "./sound-teams/assets/icon.jpg",
    tile: "./shared/tiles/sound-teams.webp",
    href: "./sound-teams/",
    profiles: ["gabi"],
    practices: ["blending"],
    levels: ["prek", "k"],
    after: { gabi: "blending" }
  },
  {
    id: "block-trade",
    title: "Moon Crates",
    icon: "./block-trade/assets/icon.jpg",
    tile: "./shared/tiles/block-trade.webp",
    href: "./block-trade/",
    profiles: ["max"],
    practices: ["math-facts"],
    levels: ["1st", "2nd"]
  },
  {
    id: "word-tree",
    title: "Word Tree",
    icon: "./word-tree/assets/icon.png",
    tile: "./shared/tiles/word-tree.webp",
    href: "./word-tree/",
    profiles: ["gabi", "max"],
    practices: ["sight-words"],
    homeFor: ["gabi"],
    levels: ["prek", "k", "1st"]
  },
  {
    id: "letter-lights",
    title: "Letter Lights",
    icon: "./letter-lights/assets/icon.png",
    tile: "./shared/tiles/letter-lights.webp",
    href: "./letter-lights/",
    profiles: ["connor", "gabi"],
    practices: ["letters"],
    homeFor: ["connor"],
    levels: ["prek", "k"]
  },
  {
    id: "dump-truck",
    title: "Dump Truck",
    icon: "./dump-truck/assets/icon.png",
    tile: "./shared/tiles/dump-truck.webp",
    href: "./dump-truck/",
    profiles: ["connor"],
    practices: ["counting"],
    homeFor: ["connor"],
    levels: ["prek", "k"]
  },
  {
    // Game Recipe tags (GAME_RECIPE.md §5): a Quest that takes him a step from tracing to writing
    // letters from memory. Joyce steps connor-write-1 to 4; milestone KR-Read-7.
    id: "chalk-trail",
    title: "Pip's Chalk Trail",
    icon: "./chalk-trail/assets/icon.png",
    tile: "./shared/tiles/chalk-trail.webp",
    href: "./chalk-trail/",
    profiles: ["connor", "gabi"],
    practices: ["writing"],
    homeFor: ["connor"],
    levels: ["prek", "k"],
    category: "quest",
    role: "step",
    milestones: ["KR-Read-7"]
  },
  {
    // Game Recipe tags: a Maker that reinforces writing letters he already writes (review),
    // on Monster Maker's engine with Chalk Trail's chalkboard. No Joyce step; progress log only.
    id: "letter-monsters",
    title: "Letter Monster Maker",
    icon: "./letter-monsters/assets/icon.png",
    tile: "./shared/tiles/letter-monsters.webp",
    href: "./letter-monsters/",
    profiles: ["connor", "gabi"],
    practices: ["writing"],
    levels: ["prek", "k"],
    category: "maker",
    role: "review",
    milestones: ["KR-Read-7"]
  },
  {
    id: "word-workshop",
    title: "Word Workshop",
    icon: "./word-workshop/assets/icon.png",
    tile: "./shared/tiles/word-workshop.webp",
    href: "./word-workshop/",
    profiles: ["max"],
    practices: ["word-study"],
    homeFor: ["max"],
    levels: ["1st", "2nd"]
  },
  {
    id: "penguin-pond",
    title: "Penguin Pond",
    icon: "./penguin-pond/assets/icon.png",
    tile: "./shared/tiles/penguin-pond.webp",
    href: "./penguin-pond/",
    profiles: ["max"],
    practices: ["number-sense", "math-facts"],
    homeFor: ["max"],
    levels: ["1st", "2nd"]
  },
  {
    id: "design-studio",
    title: "Design with Sid",
    icon: "./design-studio/icon.svg",
    href: "./design-studio/",
    profiles: ["max"],
    practices: ["game-design"]
  },
  {
    id: "mario-super-world",
    title: "Mario Super World",
    icon: "./max-games/mario-super-world/icon.png",
    tile: "./shared/tiles/mario-super-world.webp",
    href: "./max-games/mario-super-world/",
    profiles: ["max"],
    practices: ["game-design"]
  }
];

// Home and More both use this. A future skill stays hidden until its `after` flag is true.
window.gameOpen = function gameOpen(profile, game, flags) {
  if (!game) return false;
  if (game.alwaysHome) return true;
  if (!profile) return false;
  if (Array.isArray(game.profiles) && !game.profiles.includes(profile.id)) return false;
  const need = game.after?.[profile.id];
  if (need) return Boolean(flags?.[need]);
  return true;
};

// A game is on the home screen when it practices a checked skill, a later skill he has
// opened, or it is one of the games placed there for him.
window.gameHome = function gameHome(profile, game) {
  if (!profile || !game) return false;
  if (game.alwaysHome) return true;
  if (Array.isArray(game.homeFor) && game.homeFor.includes(profile.id)) return true;
  if (game.after && Object.prototype.hasOwnProperty.call(game.after, profile.id)) return true;
  const practicing = new Set(profile.practicing || []);
  return (game.practices ?? []).some((skill) => practicing.has(skill)) &&
    (!Array.isArray(game.levels) || !profile.stage || game.levels.includes(profile.stage));
};
