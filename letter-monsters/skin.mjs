// Letter Monster Maker's skin: words, names and pictures. The monster drawings come from Monster
// Maker's engine (../monster-maker/monster.js). Art: Codex (ChatGPT image tool) from the brief in
// the Downloads/lm-art folder, December 2026: the workshop, Chalky the host, the icon, a chalk poof.

export const SKIN = {
  title: "Letter Monster Maker",
  bgWorkshop: "./assets/bg-build.jpg",
  bgHome: "./assets/bg-home.jpg",
  mascot: "./assets/mascot.webp",
  poof: "./assets/chalk-dust.webp",
  icons: { done: "../shared/ui-icons/done.jpg", listen: "../shared/ui-icons/listen.jpg", help: "../shared/ui-icons/help.jpg", back: "../shared/ui-icons/back.jpg", play: "../shared/ui-icons/play.jpg", next: "../shared/ui-icons/play.jpg" },
  lines: {
    hello: "Let's build a monster! Every letter you write turns into a monster part.",
    shape: "Pick a shape for your monster.",
    color: "Pick a color.",
    part: (noun, n) => `Your monster needs ${noun}! Write big ${n}.`,
    again: (n) => `Write big ${n}.`,
    got: (one, count) => (count === 1 ? `One ${one}!` : `${count}!`),
    more: (noun) => `Write another letter for more ${noun}, or tap the arrow.`,
    full: (noun) => `That's all the ${noun} it can hold!`,
    miss: (n) => `This is big ${n}. Write it again.`,
    feeling: "How does your monster feel?",
    name: "Write any letter you know. Your monster's name will start with it!",
    nameMiss: "Hmm, I couldn't read that one. Try a big letter you know.",
    named: (name) => `Its name is ${name}!`,
    meet: (name) => `Meet ${name}! You built it with your letters.`
  },
  // Names by first letter (two each, so a second monster with the same letter is new).
  names: {
    A: ["Ari", "Ajax"], B: ["Bobo", "Bix"], C: ["Coco", "Cubby"], D: ["Dot", "Dozer"], E: ["Echo", "Elmo"],
    F: ["Fizz", "Fudge"], G: ["Gobo", "Gus"], H: ["Huggy", "Hopper"], I: ["Iggy", "Ivy"], J: ["Jojo", "Jelly"],
    K: ["Kiki", "Kazoo"], L: ["Lulu", "Lumpy"], M: ["Mo", "Muffin"], N: ["Nibs", "Noodle"], O: ["Ollie", "Oomph"],
    P: ["Pip", "Puddle"], Q: ["Quill", "Quinn"], R: ["Rumble", "Roo"], S: ["Sprout", "Squish"], T: ["Toot", "Tiki"],
    U: ["Ugo", "Umber"], V: ["Vroom", "Vinny"], W: ["Wobble", "Waffle"], X: ["Xander", "Xylo"], Y: ["Yoyo", "Yeti"],
    Z: ["Zippy", "Ziggy"]
  },
  feelings: { happy: "happy", silly: "silly", proud: "proud", surprised: "surprised", sleepy: "sleepy", sad: "sad" },
  sounds: {
    tap: [{ f: 320, type: "triangle", t: 0.07, v: 0.09 }],
    pop: [{ f: 520, to: 880, type: "sine", t: 0.12, v: 0.08 }],
    miss: [{ f: 170, type: "sine", t: 0.12, v: 0.08 }],
    done: [{ f: 660, type: "triangle", t: 0.1, v: 0.06 }, { f: 880, type: "triangle", t: 0.1, v: 0.06, at: 0.11 }, { f: 1320, type: "triangle", t: 0.16, v: 0.06, at: 0.22 }]
  }
};
