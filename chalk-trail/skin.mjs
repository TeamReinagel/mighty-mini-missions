// Chalk Trail's skin: look, words and sounds. Nothing here changes the rules or the difficulty
// (rules.mjs). A second theme is a second object with the same keys.
// This one: Pip the puppy crosses stepping stones made of chalk letters, toward home for Christmas.
// Art: Suno image-1, soft clay storybook style; sprites cut from their cream backdrop with
// play/cutout.py. Music: Suno, instrumental, kept quieter than the event sounds.

const A = "./assets/";

export const SKIN = {
  id: "pup-trail",
  title: "Pip's Chalk Trail",
  hero: A + "pip.png",
  stone: A + "stone.png",
  goldStone: A + "stone-gold.png",
  gatekeeper: A + "owl.png",
  heart: A + "heart.png",
  treat: A + "bone.png",
  erase: A + "eraser.png",
  music: A + "music.mp3",
  musicVolume: 0.14,
  // The site's shared button pictures (shared/UI-ICONS.md), each with its label.
  icons: { done: "../shared/ui-icons/done.jpg", listen: "../shared/ui-icons/listen.jpg", help: "../shared/ui-icons/help.jpg", back: "../shared/ui-icons/back.jpg", play: "../shared/ui-icons/play.jpg" },
  worlds: {
    guided: { bg: A + "bg-meadow.jpg", goal: A + "bone.png", ground: "#8fd17a" },
    sticks: { bg: A + "bg-meadow.jpg", goal: A + "bone.png", ground: "#8fd17a" },
    curves: { bg: A + "bg-snow.jpg", goal: A + "scarf.png", ground: "#e9f1fb" },
    slides: { bg: A + "bg-candy.jpg", goal: A + "lollipop.png", ground: "#ffc0dc" },
    bumps: { bg: A + "bg-home.jpg", goal: A + "doghouse.png", ground: "#d9e8f5" }
  },
  // Shown only if a picture fails to load, so the game never breaks.
  fallback: { "pip.png": "🐶", "owl.png": "🦉", "heart.png": "❤️", "bone.png": "🦴", "scarf.png": "🧣", "lollipop.png": "🍭", "doghouse.png": "🏠", "eraser.png": "🧽" },
  lines: {
    hello: "Pip's magic chalk turns letters into stepping stones. Let's walk the trail!",
    pickOne: "Tap the stone.",
    pickTwo: "Pick a stone. Gold stones jump two!",
    write: (n) => `Write big ${n}.`,
    trace: (n) => `Trace big ${n}. Start at the green dot.`,
    done: "Tap the green check when you're done.",
    good: ["Hop!", "Yes!", "There it is!", "Stone!"],
    missLook: (n) => `This is big ${n}. Your turn.`,
    noHearts: "Out of hearts. Let's walk the trail again.",
    trailDone: "You made it!",
    gateHello: "Hoot! Write the letters I ask for, and I'll open the gate.",
    gateAsk: (n) => `Hoot! Can you write big ${n}?`,
    gateOpen: "Hoot hoot! You can write all of these. The gate is open!"
  },
  // Short everyday sounds, one per event (WebAudio). Never a buzzer.
  sounds: {
    tap: [{ f: 320, type: "triangle", t: 0.07, v: 0.09 }],
    good: [{ f: 1320, type: "sine", t: 0.12, v: 0.06 }, { f: 1760, type: "sine", t: 0.12, v: 0.05, at: 0.06 }],
    hop: [{ f: 420, to: 720, type: "sine", t: 0.14, v: 0.07 }],
    treat: [{ f: 880, type: "triangle", t: 0.08, v: 0.06 }, { f: 1175, type: "triangle", t: 0.1, v: 0.06, at: 0.08 }],
    miss: [{ f: 170, type: "sine", t: 0.12, v: 0.08 }],
    win: [{ f: 660, type: "triangle", t: 0.1, v: 0.06 }, { f: 880, type: "triangle", t: 0.1, v: 0.06, at: 0.11 }, { f: 1320, type: "triangle", t: 0.16, v: 0.06, at: 0.22 }]
  }
};
