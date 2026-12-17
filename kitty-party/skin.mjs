// Kitty Cupcake Party's look, words, sounds and story. Rules live in rules.mjs; a second theme
// only needs a new copy of this file. All characters are original.

const A = "./assets/";

export const SKIN = {
  title: "Kitty Cupcake Party",
  treat: A + "cupcake.webp",
  treatName: "cupcakes",
  gold: A + "gold-sprinkle.webp",
  more: A + "party-popper.webp",
  fewer: A + "nap.webp",
  party: A + "party.jpg",
  cake: A + "cake.webp",
  music: A + "music.mp3",   // "Kitty Cupcake Party", made with Suno on 2026-12-17
  musicVolume: 0.12,
  me: { name: "Muffin", art: A + "muffin.webp" },

  story: [
    { art: [A + "queen-purrline.webp", A + "cake.webp"], line: "Tonight is Queen Purrline's birthday party!" },
    { art: [A + "muffin.webp", A + "cupcake.webp"], line: "Muffin the kitty needs cupcakes for the party cake." },
    { art: [A + "sprinkles.webp", A + "glitter-paws.webp", A + "rosie.webp"], line: "In every room, a kitty wants to play cards. Play a card with more cupcakes to win!" }
  ],

  rooms: {
    kitchen: { name: "Kitchen", bg: A + "bg-kitchen.jpg", rival: "Sprinkles", face: A + "sprinkles.webp", deco: A + "cake.webp",
      hi: "Hi! I'm Sprinkles. I baked these cupcakes. Want to play cards?", win: "Yum! You win!", lose: "My turn to win!", bye: "Take the cake! It's for the party." },
    craft: { name: "Craft room", bg: A + "bg-craft.jpg", rival: "Glitter Paws", face: A + "glitter-paws.webp", deco: A + "balloons.webp",
      hi: "Glitter Paws here! Beat me and you get my balloons!", win: "Sparkly! You win!", lose: "Glitter for me!", bye: "Balloons for the party!" },
    garden: { name: "Garden", bg: A + "bg-garden.jpg", rival: "Rosie", face: A + "rosie.webp", deco: A + "flowers.webp",
      hi: "I'm Rosie. My kitties nap in the garden, so listen for nap rounds!", win: "You picked well!", lose: "This one's mine!", bye: "Flowers for the party!" },
    music: { name: "Music room", bg: A + "bg-music.jpg", rival: "Maestro Meow", face: A + "maestro-meow.webp", deco: A + "music.webp",
      hi: "Maestro Meow! Let's play cards with a beat!", win: "Bravo!", lose: "A note for me!", bye: "Music for the party!" },
    ballroom: { name: "Ballroom", bg: A + "bg-ballroom.jpg", rival: "Queen Purrline", face: A + "queen-purrline.webp", deco: A + "crown.webp",
      hi: "It's my birthday! I show my next cards. Can you save a big card for my big one?", win: "Well played!", lose: "A royal win for me!", bye: "My party is ready! Thank you!" }
  },

  lines: {
    more: (rival) => `Play a card with more cupcakes than ${rival}.`,
    fewer: (rival) => `Nap round! The kitties are full. Play a card with fewer cupcakes than ${rival}.`,
    guided: "Play a card with more cupcakes than mine. The glowing card has more. Tap it!",
    justEnough: (nap) => `Just enough! You saved your ${nap ? "small" : "big"} cards. A gold sprinkle for the cake!`,
    smartSave: "No card could win, so you gave your smallest. Smart save! A gold sprinkle for the cake.",
    badSave: "No card could win that one. Next time, give your smallest card.",
    same: (n, nap) => `Same! You both have ${n}. Same isn't ${nap ? "fewer" : "more"}. Try another card.`,
    missMore: (rival) => `That card has fewer. See ${rival}'s extra cupcakes? Try a card with more.`,
    missFewer: "That card has more. It's nap time, so try a card with fewer.",
    hintMore: "Line them up. Which of your cards has more? Look for the extras.",
    hintFewer: "Line them up. Which of your cards has fewer?",
    outOfHearts: "Out of hearts. Let's shuffle and play again!",
    mapNext: (room) => `${room.rival} is waiting in the ${room.name}.`,
    mapAll: "Every room is ready. Tap the party!",
    partyAll: "Happy birthday, Queen Purrline! Tap the kitties to make them dance. Then show Mom your party!",
    partySome: (left) => `The party is getting ready. ${left} more ${left === 1 ? "room" : "rooms"} to go.`
  },

  // One short sound per event (a card flip, a chime, a soft bump), never a buzzer.
  sounds: {
    tap: [{ type: "sine", f: 660, t: 0.05, v: 0.06 }],
    flip: [{ type: "triangle", f: 520, to: 440, t: 0.1, v: 0.05 }],
    win: [{ type: "sine", f: 784, t: 0.12, v: 0.11 }, { type: "sine", f: 988, t: 0.12, v: 0.11, at: 0.1 }, { type: "sine", f: 1319, t: 0.16, v: 0.11, at: 0.2 }],
    gold: [{ type: "sine", f: 1319, t: 0.08, v: 0.07 }, { type: "sine", f: 1568, t: 0.08, v: 0.07, at: 0.07 }, { type: "sine", f: 2093, t: 0.12, v: 0.07, at: 0.14 }],
    miss: [{ type: "triangle", f: 330, t: 0.1, v: 0.09 }],
    dance: [{ type: "sine", f: 700, t: 0.12, v: 0.08 }]
  }
};
