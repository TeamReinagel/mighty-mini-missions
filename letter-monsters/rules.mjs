// Letter Monster Maker's rules (GAME_RECIPE §4). No look or words here (skin.mjs), no DOM.
//
// Category: Maker. Role: review: it reinforces letters a child already writes (Chalk Trail's
//   first tries), so it builds volume, not new letters.
// Build: shape → color → eyes, teeth, arms, legs, horns, spots → feeling → name.
//   Shape, color and feeling are free picks (no skill). Each part is letters: every letter he
//   writes right adds one of that part, up to the part's cap. After the first, he may move on.
// Name: he writes any letter he knows; the monster's name starts with it.
// A miss is cheap: the letter draws over his own and he writes it again. No hearts, no music.
// Letters: the ones he has gotten right on a first try in Chalk Trail, plus the practice-trail
//   letters, asked so the same one doesn't come twice in a row and the least-written comes first.
// Done: a finished monster goes to the gallery. Nothing is locked; no grade, no Joyce step.

export const PARTS = [
  { id: "eyes", noun: "eyes", one: "eye", cap: 5 },
  { id: "teeth", noun: "teeth", one: "tooth", cap: 6 },
  { id: "arms", noun: "arms", one: "arm", cap: 4 },
  { id: "legs", noun: "legs", one: "leg", cap: 4 },
  { id: "horns", noun: "horns", one: "horn", cap: 4 },
  { id: "spots", noun: "spots", one: "spot", cap: 6 }
];

export const SHAPES = ["circle", "square", "triangle", "rectangle", "oval", "hexagon", "heart", "star"];
export const COLORS = ["teal", "pink", "purple", "orange", "yellow", "green", "blue", "red"];
export const FEELINGS = ["happy", "silly", "proud", "surprised", "sleepy", "sad"];
export const STEPS = ["shape", "color", ...PARTS.map((p) => p.id), "feeling", "name"];

export const STARTER = ["L", "T", "C", "O"];

/** Letters he writes already: any right first try in Chalk Trail's saved record, plus the starters. */
export function letterPool(chalkState) {
  const shown = Object.entries(chalkState?.letters || {})
    .filter(([, rec]) => (rec.first || []).some(Boolean))
    .map(([L]) => L);
  return [...new Set([...STARTER, ...shown])].sort();
}

/** Next letter to ask: never the last one, and the one written least in this monster first. */
export function nextLetter(pool, counts = {}, last = "", rng = Math.random) {
  const options = pool.length > 1 ? pool.filter((L) => L !== last) : pool;
  const fewest = Math.min(...options.map((L) => counts[L] || 0));
  const low = options.filter((L) => (counts[L] || 0) === fewest);
  return low[Math.floor(rng() * low.length)];
}

export const canMoveOn = (n) => n >= 1;
export const partFull = (part, n) => n >= part.cap;
