// Placement: find where a child should start on a ladder of skills, in about five minutes.
//
// A ladder is an ordered list of rungs, easiest first. Each rung asks up to four questions.
// Three right on the first try passes the rung. Two not-right (a wrong tap or "I don't know yet")
// stops it. With four choices a child who only guesses passes a rung about 1 time in 20.
//
// The search starts just below what is usual for the child's age, jumps two rungs at a time while
// the child keeps passing (or keeps not passing), then closes in. It ends when it has found the
// highest rung passed with the next rung not passed, or after MAX_RUNGS rungs.
//
// This mirrors the "Show me" rule already used in the family's classroom: no teaching first, only
// the first answer counts, and asking for help leaves the question as not yet.
//
// Nothing here touches the network or storage. The page decides what to keep.

export const PASS_AT = 3;
export const STOP_AT = 2;
export const MAX_RUNGS = 7;

const LEVEL_ORDER = ["PK", "K", "1", "2", "3", "4", "5"];

/** A small seeded random source, so a test can replay a session. */
export function seeded(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The level that is usual for an age in whole years. */
export function levelForAge(age) {
  if (age <= 4) return "PK";
  if (age >= 10) return "5";
  return LEVEL_ORDER[age - 4];
}

/** Start one level below the usual one, so the first questions are likely to go well. */
export function startIndex(ladder, age) {
  const usual = LEVEL_ORDER.indexOf(levelForAge(age));
  const from = LEVEL_ORDER[Math.max(0, usual - 1)];
  const index = ladder.findIndex((rung) => LEVEL_ORDER.indexOf(rung.level) >= LEVEL_ORDER.indexOf(from));
  return index === -1 ? ladder.length - 1 : index;
}

export function createSession({ ladder, age, rng = Math.random }) {
  if (!Array.isArray(ladder) || ladder.length === 0) throw new Error("A placement needs a ladder.");
  const state = {
    ladder,
    rng,
    lo: -1, // highest rung passed
    hi: ladder.length, // lowest rung not passed
    visited: [], // { index, passed, right, asked }
    current: null,
    asked: 0
  };
  open(state, startIndex(ladder, age));
  return state;
}

function open(state, index) {
  const rung = state.ladder[index];
  const items = rung.items(state.rng);
  if (items.length < PASS_AT + STOP_AT - 1) throw new Error(`Rung ${rung.id} needs at least four questions.`);
  state.current = { index, items, at: 0, right: 0, notRight: 0 };
}

/** The question on screen now, or null when the placement is finished. */
export function question(state) {
  if (!state.current) return null;
  const { index, items, at } = state.current;
  return { rung: state.ladder[index], item: items[at], number: state.asked + 1 };
}

/** Record the first answer. `choice` is the index tapped, or null for "I don't know yet". */
export function answer(state, choice) {
  const now = state.current;
  if (!now) throw new Error("This placement is finished.");
  const item = now.items[now.at];
  const right = choice !== null && choice === item.answer;
  if (right) now.right += 1;
  else now.notRight += 1;
  now.at += 1;
  state.asked += 1;

  const passed = now.right >= PASS_AT;
  const stopped = now.notRight >= STOP_AT;
  if (!passed && !stopped) return { right, rungDone: false, done: false };

  state.visited.push({ index: now.index, passed, right: now.right, asked: now.at });
  if (passed) state.lo = Math.max(state.lo, now.index);
  else state.hi = Math.min(state.hi, now.index);

  const next = nextIndex(state);
  if (next === null) {
    state.current = null;
    return { right, rungDone: true, done: true };
  }
  open(state, next);
  return { right, rungDone: true, done: false };
}

function nextIndex(state) {
  const { lo, hi, ladder, visited } = state;
  if (hi - lo <= 1) return null;
  if (visited.length >= MAX_RUNGS) return null;
  if (hi === ladder.length) return Math.min(lo + 2, ladder.length - 1); // still passing: jump up
  if (lo === -1) return Math.max(hi - 2, 0); // nothing passed yet: jump down
  return Math.floor((lo + hi) / 2); // close in
}

export function finished(state) {
  return state.current === null;
}

/**
 * What the placement found, in words a parent can use.
 *   showed  - rungs the child passed in this sitting
 *   notYet  - rungs tried and not passed
 *   start   - the rung to begin teaching at, or null when the child passed the top rung
 *   below   - true when the child did not pass the easiest rung tried (start at the very beginning)
 */
export function result(state) {
  const { ladder, lo, hi, visited } = state;
  const label = (entry) => ({ id: ladder[entry.index].id, can: ladder[entry.index].can, level: ladder[entry.index].level });
  const start = lo + 1 < ladder.length ? ladder[lo + 1] : null;
  return {
    showed: visited.filter((v) => v.passed).sort((a, b) => a.index - b.index).map(label),
    notYet: visited.filter((v) => !v.passed).sort((a, b) => a.index - b.index).map(label),
    start: start ? { id: start.id, can: start.can, level: start.level, evidence: start.evidence || [] } : null,
    level: start ? start.level : "5",
    top: start === null,
    below: lo === -1,
    // The search stopped early when the cap was reached with untested rungs between lo and hi.
    settled: hi - lo <= 1,
    asked: state.asked
  };
}

// ---- helpers for writing rungs ----

export function int(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

export function shuffle(rng, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function sample(rng, list, n) {
  return shuffle(rng, list).slice(0, n);
}

/**
 * A multiple-choice question. `correct` and `wrong` entries are strings or { label, say }.
 * Wrong answers equal to the correct one, or repeated, are dropped; three are kept.
 */
export function choice(rng, { say, text, art, read, correct, wrong }) {
  const norm = (c) => (typeof c === "string" ? { label: c } : c);
  const right = norm(correct);
  const seen = new Set([right.label]);
  const others = [];
  for (const c of wrong.map(norm)) {
    if (seen.has(c.label)) continue;
    seen.add(c.label);
    others.push(c);
    if (others.length === 3) break;
  }
  const choices = shuffle(rng, [right, ...others]);
  return { say, text: text ?? say, art: art || "", read: read || "", choices, answer: choices.indexOf(right) };
}
