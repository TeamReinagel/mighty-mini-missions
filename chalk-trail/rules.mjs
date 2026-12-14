// Chalk Trail's rules (GAME_RECIPE §4). No look, words or sounds here (skin.mjs), and no DOM,
// so tests can run them.
//
// Category: Quest. Role: step (from tracing and writing his name to writing letters from memory).
// Milestone: KR-Read-7, "Writes many letters (letter reversal is acceptable)".
// Levels: 1 guided practice trail + 4 worlds × (3 trails + 1 gate) = 17.
//   Trail 1 "copy": the letter stays in the corner of the slate.
//   Trail 2 "peek": the letter shows on the slate for a moment, then hides.
//   Trail 3 "memory": he sees the letter on the stone he picks; it hides while he writes.
//   Gate (boss): no picture of the letter at all; Hoot says its name. This is the milestone check.
// Hearts: 3 per trail and per gate. A miss costs one; none left restarts that level.
// Hints: 2 per trail, 1 per gate, refilled each level. A hint replays the letter stroke by stroke
//   and never costs a heart. A letter written after a hint is logged "with help", not as a first try.
// Advance: a trail is 6 hops. A plain stone is 1 hop; a gold stone is 2 hops and a treat.
//   Strategy: plain stones carry the letters he writes best, gold stones the one he writes least.
// Gate: 6 letters asked by name (that world's letters, topped up from earlier worlds).
// Easing floor: after 2 restarts of one level, it quietly shows the letter in the corner, adds a
//   hint, and checks letters a little more forgivingly.
// Done: each gate win marks that world's letters on the game's map. For Joyce, each world is one
//   step (connor-write-1 to 4) learned by her usual first-try rule; KR-Read-7 closes when the
//   first three are learned (22 letters).
// Guided trail: he traces over a model; no hearts, nothing logged as evidence.

import { GUIDED, WORLDS } from "./packs.mjs";

export const RULES = {
  hops: 6, guidedHops: 4, hearts: 3, hints: 2, gateHints: 1, gateAsks: 6,
  peekMs: 2600, easeAfterRestarts: 2, recentTries: 4
};

export const LEVELS = [
  { id: "guided", world: "guided", kind: "guided", letters: GUIDED },
  ...WORLDS.flatMap((w, wi) => [
    ...["copy", "peek", "memory"].map((mode, i) => ({ id: `${w.id}-${i + 1}`, world: w.id, kind: "trail", mode, letters: w.letters })),
    { id: `${w.id}-gate`, world: w.id, kind: "gate", letters: w.letters, extra: WORLDS.slice(0, wi).flatMap((x) => x.letters) }
  ])
];

export const levelIndex = (id) => LEVELS.findIndex((l) => l.id === id);

/** A level is open once the one before it is done. */
export function isOpen(i, done = {}) {
  return i === 0 || Boolean(done[LEVELS[i - 1].id]);
}

/** How well he writes a letter lately: share of the last few first tries that were right; -1 if never tried. */
export function strength(firsts = []) {
  if (!firsts.length) return -1;
  const last = firsts.slice(-RULES.recentTries);
  return last.reduce((a, b) => a + b, 0) / last.length;
}

/**
 * The stones for one step of a trail. Guided: one stone for two steps, then a pair.
 * Otherwise a plain stone (a letter he writes well) and a gold stone (one he writes least
 * well, or hasn't tried yet, in pack order), never the letter he just wrote.
 */
export function stonesFor(level, { step = 0, last = "", strengthOf = () => -1, rng = Math.random } = {}) {
  if (level.kind === "guided") {
    const a = level.letters[step % level.letters.length];
    if (step < 2) return [{ letter: a, gold: false }];
    return [{ letter: a, gold: false }, { letter: level.letters[(step + 1) % level.letters.length], gold: true }];
  }
  const pool = level.letters.filter((x) => x !== last);
  const ranked = pool.map((x, k) => ({ x, s: strengthOf(x), k })).sort((a, b) => b.s - a.s || a.k - b.k);
  const tried = ranked.filter((r) => r.s >= 0);
  const top = (tried.length ? tried : ranked).slice(0, 2);
  const plain = top[Math.floor(rng() * top.length)].x;
  const rest = ranked.filter((r) => r.x !== plain);
  const untried = rest.filter((r) => r.s < 0).sort((a, b) => a.k - b.k);
  const weakest = rest.slice().sort((a, b) => a.s - b.s || b.k - a.k);
  const gold = (untried[0] || weakest[0]).x;
  const pair = [{ letter: plain, gold: false }, { letter: gold, gold: true }];
  return rng() < 0.5 ? pair : pair.reverse();
}

/** The gate's six asks: this world's letters in a shuffled order, topped up from earlier worlds. */
export function gateQueue(level, rng = Math.random) {
  const shuffle = (list) => {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i -= 1) { const j = Math.floor(rng() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  };
  return [...shuffle(level.letters), ...shuffle(level.extra || [])].slice(0, RULES.gateAsks);
}

/** What he sees of the letter while writing. */
export function modeFor(level, eased) {
  if (level.kind === "guided") return "trace";
  if (eased) return "copy";
  return level.kind === "gate" ? "name" : level.mode;
}

export const isEased = (levelId, restarts = {}) => (restarts[levelId] || 0) >= RULES.easeAfterRestarts;

export function startingHearts(level) {
  return level.kind === "guided" ? Infinity : RULES.hearts;
}

export function startingHints(level, eased) {
  if (level.kind === "guided") return 0;
  return (level.kind === "gate" ? RULES.gateHints : RULES.hints) + (eased ? 1 : 0);
}

/** Opened from a Joyce card (?step=connor-write-N): that world, at the first level not done yet. */
export function worldForStep(stepId) {
  return WORLDS.find((w) => w.step === stepId) || null;
}

export function levelForStep(stepId, done = {}) {
  const world = worldForStep(stepId);
  if (!world) return -1;
  if (!done.guided) return 0;
  const mine = LEVELS.map((l, i) => (l.world === world.id ? i : -1)).filter((i) => i >= 0);
  return mine.find((i) => !done[LEVELS[i].id]) ?? mine.at(-1);
}

/** The Joyce step a level's answers report to: only the world the card opened. */
export function reportStep(level, stepId) {
  const world = worldForStep(stepId);
  return world && level.world === world.id ? stepId : "";
}
