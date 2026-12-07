// The rules of Dump Truck: which loads come up, how a load is judged, and what Joyce says.
// The look lives in skin.mjs and the screen in app.mjs.
// Number words, kept here so the rules load without a browser (the tests run them in Node).
const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen"];
export const word = (n) => WORDS[n] || String(n);

// Each level is one of Connor's Joyce counting steps. `min` and `max` match the step.
export const LEVELS = [
  { id: "5", label: "To 5", steps: ["connor-count-5"], skill: "Counting", min: 1, max: 5, flag: "count-5", next: "10" },
  { id: "10", label: "To 10", steps: ["connor-count-10"], skill: "Counting", min: 1, max: 10, flag: "count-10" }
];

// The bed holds three rows of five. Rocks past the order still land, so the next tap is never
// the answer; past this many the pile just waits.
export const MOST = 15;

/**
 * The next load. Loads come from a shuffled bag, so every amount in the level comes up before
 * any repeats (Joyce's counting to 10 needs a right first try on each one). `again` is a load
 * missed a couple of problems ago, which comes back first.
 */
export function nextLoad(level, bag, rng, { again = null, last = null } = {}) {
  if (again != null) return { count: again, bag: bag || [] };
  let left = (bag || []).filter((n) => n >= level.min && n <= level.max);
  if (!left.length) {
    left = Array.from({ length: level.max - level.min + 1 }, (_, i) => level.min + i);
    for (let i = left.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      [left[i], left[j]] = [left[j], left[i]];
    }
    // A fresh bag does not open with the load just played.
    if (left.length > 1 && left.at(-1) === last) [left[0], left[left.length - 1]] = [left[left.length - 1], left[0]];
  }
  const count = left.pop();
  return { count, bag: left };
}

/** Judged only when the truck goes. */
export function verdict(loaded, count) {
  if (loaded === count) return "exact";
  return loaded < count ? "short" : "over";
}

const rocks = (n) => (n === 1 ? "rock" : "rocks");
const Word = (n) => {
  const w = word(n);
  return w.charAt(0).toUpperCase() + w.slice(1);
};

// No line ever says how many rocks are in the truck, except Joyce counting along when asked.
export const lines = {
  prompt: (n) => `This truck needs ${word(n)} ${rocks(n)}. Tap the rock pile to load ${n === 1 ? "it" : "them"}. Then tap Go.`,
  empty: (n) => `The truck is empty. It needs ${word(n)} ${rocks(n)}. Count as you load them.`,
  miss: (why, n) => `${why === "short" ? "Not enough" : "Too many"}. Count the rocks in the truck. It needs ${word(n)}.`,
  full: "The truck can't hold any more. Count them, then put some back.",
  // The help: Joyce counts what is in the truck, then says what the truck needs.
  counted: (made, n) => (made === 0
    ? `The truck is empty. It needs ${word(n)}. Tap the pile and count with each rock.`
    : `That's ${word(made)}. The truck needs ${word(n)}.`),
  right: (n) => `${Word(n)} ${rocks(n)}!`
};
