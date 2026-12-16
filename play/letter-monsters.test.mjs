// Letter Monster Maker: which letters it asks, how parts fill, and free-written name letters.
import assert from "node:assert/strict";
import test from "node:test";
import { rngFrom } from "./rounds.mjs";
import { PARTS, STEPS, STARTER, letterPool, nextLetter, canMoveOn, partFull } from "../letter-monsters/rules.mjs";
import { SHAPES, readLetter } from "../chalk-trail/letters.mjs";
import { SKIN } from "../letter-monsters/skin.mjs";

test("letters come from Chalk Trail's right first tries, plus the starters", () => {
  assert.deepEqual(letterPool(null), [...STARTER].sort());
  const chalk = { letters: { H: { first: [0, 1] }, Q: { first: [0, 0] }, E: { first: [1] } } };
  assert.deepEqual(letterPool(chalk), ["C", "E", "H", "L", "O", "T"]);
});

test("the next letter is never the last one and the least-written comes first", () => {
  const pool = ["C", "L", "O", "T"];
  for (let s = 0; s < 100; s += 1) {
    const L = nextLetter(pool, { C: 2, L: 1, O: 1 }, "T", rngFrom(s + 3));
    assert.notEqual(L, "T");
    assert.ok(["L", "O"].includes(L));
  }
  assert.equal(nextLetter(["L"], {}, "L"), "L"); // one letter: it may repeat
});

test("every part needs one letter to move on and stops at its cap; every letter has names", () => {
  assert.deepEqual(STEPS.slice(2, 8), PARTS.map((p) => p.id));
  for (const part of PARTS) {
    assert.ok(!canMoveOn(0) && canMoveOn(1));
    assert.ok(!partFull(part, part.cap - 1) && partFull(part, part.cap));
  }
  for (const L of Object.keys(SHAPES)) assert.ok(SKIN.names[L]?.length >= 2, L);
});

test("a name letter can be any letter he writes clearly", () => {
  for (const L of Object.keys(SHAPES)) {
    const ink = SHAPES[L][0].map((s) => s.map(([x, y]) => [x * 1.05 + 2, y * 0.97 + 1]));
    assert.equal(readLetter(ink), L, L);
  }
  assert.equal(readLetter([]), null);
});
