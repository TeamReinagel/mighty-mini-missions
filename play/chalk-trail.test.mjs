// Pip's Chalk Trail (KR-Read-7): its Joyce steps, its Quest rules, and its letter checker.
import assert from "node:assert/strict";
import test from "node:test";
import { rngFrom } from "./rounds.mjs";
import { ROUND_LENGTH } from "./round-length.mjs";
import { evidenceFor, milestonesFromSteps, stepById, stepGame } from "../netlify/lib/classroom.mjs";
import { coverage } from "../netlify/lib/milestone-gaps.mjs";
import { SKILL, WORLDS, GUIDED } from "../chalk-trail/packs.mjs";
import { LEVELS, RULES, gateQueue, isEased, isOpen, levelForStep, modeFor, reportStep, startingHints, stonesFor, strength } from "../chalk-trail/rules.mjs";
import { SHAPES, judge, mirror } from "../chalk-trail/letters.mjs";

const LEARNED = { graded: 6, correct: 6, recent: [true, true, true, true, true, true], mastered: true };

test("each world is a Joyce step on Connor's path that opens Chalk Trail and counts toward the card", () => {
  assert.equal(evidenceFor("connor", "chalk-trail").game, "chalk-trail");
  assert.equal(evidenceFor("connor", "chalk-trail").need, ROUND_LENGTH["chalk-trail"]);
  for (const world of WORLDS) {
    const def = stepById("connor", world.step);
    assert.ok(def, world.step);
    assert.equal(stepGame(def)?.id, "chalk-trail");
    assert.equal(def.skill, SKILL);
    assert.deepEqual(def.letters, world.letters);
  }
  // Every capital letter is in exactly one world.
  assert.deepEqual(WORLDS.flatMap((w) => w.letters).sort(), Object.keys(SHAPES).sort());
});

test("KR-Read-7 closes when the first three worlds are learned, and the gap check sees a game", () => {
  const three = Object.fromEntries(WORLDS.slice(0, 3).map((w) => [w.step, LEARNED]));
  assert.ok(milestonesFromSteps("connor", { steps: three }).includes("KR-Read-7"));
  const two = Object.fromEntries(WORLDS.slice(0, 2).map((w) => [w.step, LEARNED]));
  assert.ok(!milestonesFromSteps("connor", { steps: two }).includes("KR-Read-7"));
  const found = coverage("connor", "KR-Read-7");
  assert.equal(found.kind, "game");
  assert.deepEqual(found.games, ["Pip's Chalk Trail"]);
});

test("levels: a guided trail, then three trails and a gate per world, opening in order", () => {
  assert.equal(LEVELS.length, 1 + WORLDS.length * 4);
  assert.deepEqual(LEVELS[0].letters, GUIDED);
  assert.ok(isOpen(0, {}));
  assert.ok(!isOpen(1, {}));
  assert.ok(isOpen(1, { guided: true }));
  assert.deepEqual(LEVELS.filter((l) => l.world === "sticks").map((l) => modeFor(l, false)), ["copy", "peek", "memory", "name"]);
  assert.equal(modeFor(LEVELS[3], true), "copy"); // the easing floor brings the letter back
  assert.ok(!isEased("sticks-3", { "sticks-3": 1 }));
  assert.ok(isEased("sticks-3", { "sticks-3": 2 }));
  assert.equal(startingHints(LEVELS[1], false), RULES.hints);
  assert.equal(startingHints(LEVELS[1], true), RULES.hints + 1);
});

test("stones: a plain letter he writes well and a gold letter he writes least, never the last one", () => {
  const level = LEVELS.find((l) => l.id === "curves-1");
  const firsts = { C: [1, 1, 1, 1], O: [1, 1, 1, 0], Q: [0, 0], G: [] };
  const strengthOf = (L) => strength(firsts[L]);
  for (let s = 0; s < 200; s += 1) {
    const rng = rngFrom(17 + s * 31);
    const pair = stonesFor(level, { strengthOf, rng, last: "C" });
    assert.equal(pair.length, 2);
    const plain = pair.find((p) => !p.gold), gold = pair.find((p) => p.gold);
    assert.notEqual(plain.letter, gold.letter);
    assert.ok(![plain.letter, gold.letter].includes("C"));
    assert.ok(["O", "Q"].includes(plain.letter), plain.letter); // the best of what he has tried
    assert.equal(gold.letter, "G"); // the first untried letter in pack order
  }
  // Guided: one stone for two steps, then a pair.
  assert.equal(stonesFor(LEVELS[0], { step: 0 }).length, 1);
  assert.equal(stonesFor(LEVELS[0], { step: 2 }).length, 2);
});

test("the gate asks six different letters: the world's own first, topped up from earlier worlds", () => {
  for (const level of LEVELS.filter((l) => l.kind === "gate")) {
    const q = gateQueue(level, rngFrom(5));
    assert.equal(q.length, RULES.gateAsks);
    assert.equal(new Set(q).size, q.length);
    const own = q.filter((x) => level.letters.includes(x)).length;
    assert.equal(own, Math.min(level.letters.length, RULES.gateAsks));
  }
});

test("a Joyce card opens its world's next level and reports only that world's answers", () => {
  assert.equal(levelForStep("connor-write-2", {}), 0); // the guided trail comes first
  const done = { guided: true, "curves-1": true };
  assert.equal(LEVELS[levelForStep("connor-write-2", done)].id, "curves-2");
  assert.equal(levelForStep("nope", done), -1);
  const curves = LEVELS.find((l) => l.id === "curves-gate");
  assert.equal(reportStep(curves, "connor-write-2"), "connor-write-2");
  assert.equal(reportStep(curves, "connor-write-1"), "");
  assert.equal(reportStep(LEVELS[0], "connor-write-1"), "");
});

// A steady but wobbly hand: each stroke densified, nudged and a little skewed.
function wobbly(strokes, k = 1) {
  return strokes.map((s, n) => {
    const out = [];
    for (let i = 1; i < s.length; i += 1) {
      const [x0, y0] = s[i - 1], [x1, y1] = s[i];
      const steps = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 4));
      for (let j = 0; j < steps; j += 1) {
        const t = j / steps, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
        out.push([x * 1.08 + y * 0.06 * k + 3 * k * Math.sin(out.length / 4 + n), y * 0.95 + 3 * k * Math.cos(out.length / 5)]);
      }
    }
    out.push(s.at(-1));
    return out;
  });
}

test("the checker takes a wobbly letter and a backwards one, and turns down a different letter", () => {
  for (const L of Object.keys(SHAPES)) {
    assert.ok(judge(wobbly(SHAPES[L][0]), L).ok, `wobbly ${L}`);
    assert.ok(judge(wobbly(mirror(SHAPES[L][0])), L).ok, `backwards ${L}`);
  }
  for (const [wrote, asked] of [["O", "T"], ["L", "M"], ["X", "O"], ["H", "S"], ["A", "C"], ["E", "V"]]) {
    assert.ok(!judge(wobbly(SHAPES[wrote][0]), asked).ok, `${wrote} for ${asked}`);
  }
  assert.ok(judge([], "T").empty);
});
