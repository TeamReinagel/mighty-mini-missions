// Number Train's look, words and sounds. Rules live in rules.mjs; a second theme only needs a new
// copy of this file. Engines, car and block are Train Set's paintings.

const A = "./assets/";
const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const word = (n) => WORDS[n];
const Word = (n) => word(n)[0].toUpperCase() + word(n).slice(1);

export const SKIN = {
  title: "Number Train",
  car: A + "car.webp",
  block: A + "block.webp",
  puff: A + "puff.webp",
  go: A + "go.webp",
  shed: A + "bg-meadow.jpg",

  engines: {
    red: { name: "Poppy", art: A + "engine-red.webp" },
    blue: { name: "Skipper", art: A + "engine-blue.webp" },
    green: { name: "Fern", art: A + "engine-green.webp" },
    yellow: { name: "Sunny", art: A + "engine-yellow.webp" },
    orange: { name: "Rusty", art: A + "engine-orange.webp" },
    purple: { name: "Plum", art: A + "engine-purple.webp" }
  },
  treasures: {
    star: { name: "a star", art: A + "star.webp" },
    whistle: { name: "the gold whistle", art: A + "whistle.webp" }
  },

  lines: {
    meadow: { name: "Meadow", bg: A + "bg-meadow.jpg" },
    farm: { name: "Farm", bg: A + "bg-farm.jpg" },
    pond: { name: "Pond", bg: A + "bg-pond.jpg" },
    valley: { name: "Valley", bg: A + "bg-valley.jpg" },
    candy: { name: "Candy Hills", bg: A + "bg-candy.jpg" },
    snow: { name: "Snow Woods", bg: A + "bg-snow.jpg" },
    night: { name: "Night Ride", bg: A + "bg-night.jpg" }
  },

  say: {
    map: (line) => `Tap the ${line.name} train!`,
    mapAll: "You drove every train! Pick one to drive again.",
    pickEngine: (engine) => `${engine.name} will pull the train!`,
    hi: (engine) => `Choo choo! I'm ${engine.name}. Help me get my cars!`,
    find: (n) => `Find number ${word(n)}.`,
    guided: (n) => `This is number ${word(n)}. Tap number ${word(n)}!`,
    right: (n) => `${Word(n)}!`,
    miss: (tapped, target) => `That's ${word(tapped)}. Find ${word(target)}.`,
    hint: (n) => `Count the dots. Which car has ${word(n)}?`,
    reload: "Out of steam! Let's load the train again.",
    leaving: "All aboard! Choo choo!",
    wonEngine: (engine) => `You got a new engine! This is ${engine.name}.`,
    wonTreasure: (thing) => `You got ${thing.name}!`,
    wonAgain: "You drove the train!"
  },

  // One short sound per event, never a buzzer.
  sounds: {
    tap: [{ type: "sine", f: 620, t: 0.05, v: 0.05 }],
    couple: [{ type: "triangle", f: 240, to: 170, t: 0.07, v: 0.16 }, { type: "sine", f: 880, t: 0.14, v: 0.07, at: 0.06 }],
    miss: [{ type: "triangle", f: 220, to: 180, t: 0.1, v: 0.08 }],
    toot: [{ type: "triangle", f: 466, t: 0.22, v: 0.07 }, { type: "triangle", f: 587, t: 0.22, v: 0.07 }, { type: "triangle", f: 466, t: 0.4, v: 0.07, at: 0.28 }, { type: "triangle", f: 587, t: 0.4, v: 0.07, at: 0.28 }]
  }
};
