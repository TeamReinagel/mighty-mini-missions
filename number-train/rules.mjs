// Number Train's rules. No look, words or sounds here (skin.mjs), and no DOM, so tests can run them.
//
// Category: Quest. Role: step (from saying numbers to knowing them by sight).
// Milestones: nb-PK-6 "Recognizes the numerals 1 to 5" (lines 1-5), then KR-Math-1 "Identifies
//   numbers 1-10" (lines 6-7). Built for the skill, so an older child can use the later lines.
// The run: the engine calls a number; the child taps the waiting car that wears it. The car couples
//   to the train. `cars` cars fill the train and it leaves the station.
// Guided line: only 1 and 2, the ticket shows the numeral, the right car glows, no hearts, and
//   nothing is logged as evidence.
// After that the ticket shows the amount as dots, never the numeral, so matching shapes isn't enough.
// Hearts: 3 a run. Each wrong car costs one and rolls away. None left reloads the same line.
// Hints: 2 a run, their own bank. A hint puts dots under every waiting numeral; it never costs a heart.
// A missed number comes back after one other number.
// Easing floor: after 2 reloads of one line, two cars wait and the ticket shows the numeral. That is
//   matching, so it is logged as practice, not as a right or wrong first try.
// Progression: each line won adds an engine (then a star and a gold whistle) to the engine shed. He
//   picks which engine pulls the next train.

export const RULES = { hearts: 3, hints: 2, easeAfter: 2 };

export const LINES = [
  { id: "meadow", guided: true, pool: [1, 2], focus: [1, 2], choices: 2, cars: 3, prize: "blue" },
  { id: "farm", pool: [1, 2, 3], focus: [1, 2, 3], choices: 2, cars: 4, prize: "green" },
  { id: "pond", pool: [1, 2, 3], focus: [1, 2, 3], choices: 3, cars: 4, prize: "yellow" },
  { id: "valley", pool: [1, 2, 3, 4, 5], focus: [4, 5, 3], choices: 2, cars: 5, prize: "orange" },
  { id: "candy", pool: [1, 2, 3, 4, 5], focus: [1, 2, 3, 4, 5], choices: 3, cars: 5, prize: "purple", flag: "numbers-5" },
  { id: "snow", pool: [1, 2, 3, 4, 5, 6, 7, 8], focus: [6, 7, 8], choices: 3, cars: 5, prize: "star" },
  { id: "night", pool: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], focus: [6, 7, 8, 9, 10], choices: 3, cars: 5, prize: "whistle", flag: "numbers-10" }
];

export const START_ENGINE = "red";
export const ENGINES = ["red", "blue", "green", "yellow", "orange", "purple"];

export const lineById = (id) => LINES.find((l) => l.id === id) || null;

export function isOpen(state, id) {
  const i = LINES.findIndex((l) => l.id === id);
  return i === 0 || (i > 0 && Boolean(state.done?.[LINES[i - 1].id]));
}

export const nextLine = (state) => LINES.find((l) => !state.done?.[l.id]) || null;
export const isEased = (state, id) => (state.reloads?.[id] || 0) >= RULES.easeAfter;
export const prizes = (state) => LINES.filter((l) => state.done?.[l.id]).map((l) => l.prize);
export const enginesOwned = (state) => ENGINES.filter((e) => e === START_ENGINE || prizes(state).includes(e));

const pick = (rng, list) => list[Math.floor(rng() * list.length)];
function shuffle(rng, list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * The next number to call. `past` lists this run's rounds so far as { target, missed }.
 * Never the same number twice in a row; a number missed two rounds ago comes back now; otherwise
 * one of the line's focus numbers that has been called least.
 */
export function nextTarget(rng, line, past = []) {
  const last = past.at(-1)?.target;
  const owed = past.at(-2);
  if (owed?.missed && owed.target !== last) return owed.target;
  const pool = line.focus.filter((n) => n !== last);
  const times = (n) => past.filter((p) => p.target === n).length;
  const least = Math.min(...pool.map(times));
  return pick(rng, pool.filter((n) => times(n) === least));
}

/** One round: { target, choices, ticket } where ticket is "numeral" (matching) or "dots". */
export function setRound(rng, line, past, { eased = false } = {}) {
  const target = nextTarget(rng, line, past);
  const count = eased ? 2 : line.choices;
  // One other car wears a number this line is teaching, so a new number can't be found by ruling out old ones.
  const near = pick(rng, line.focus.filter((n) => n !== target));
  const others = [near, ...shuffle(rng, line.pool.filter((n) => n !== target && n !== near))].slice(0, count - 1);
  return { target, choices: shuffle(rng, [target, ...others]), ticket: line.guided || eased ? "numeral" : "dots" };
}

/** Judge a tapped car. Returns { right, heart }. */
export function judge(line, round, n) {
  const right = n === round.target;
  return { right, heart: !right && !line.guided };
}

/** What the first tap of a round is logged as: true, false, or null for practice only. */
export function evidence(round, right, helped) {
  if (round.ticket === "numeral") return null;
  return right && !helped;
}
