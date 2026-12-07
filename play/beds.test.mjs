import assert from "node:assert/strict";
import test from "node:test";
import { gardenEmpty, gardenMiss, gardenPrompt, gardenRemind, nearby, shape, splitBeds } from "../flower-beds/beds.mjs";

test("a full bed is ten, and the rest go in the second bed", () => {
  assert.deepEqual(splitBeds(0), { first: 0, second: 0 });
  assert.deepEqual(splitBeds(9), { first: 9, second: 0 });
  assert.deepEqual(splitBeds(10), { first: 10, second: 0 });
  assert.deepEqual(splitBeds(14), { first: 10, second: 4 });
  assert.deepEqual(splitBeds(20), { first: 10, second: 10 });
  assert.deepEqual(splitBeds(25), { first: 10, second: 10 });
});

test("the other gardens are the nearest amounts", () => {
  assert.deepEqual(nearby(14), [14, 13, 15]);
  assert.deepEqual(nearby(10), [10, 9, 11]);
  assert.deepEqual(nearby(20), [20, 19, 18]);
  assert.deepEqual(nearby(1), [1, 2, 3]);
});

test("a miss tells her to count and does not report how many she planted", () => {
  const say = (n) => `«${n}»`;
  for (const verdict of ["short", "over"]) {
    const line = gardenMiss(verdict, 14, say);
    assert.match(line, /«14»/);
    assert.match(line, /Try again/);
    assert.doesNotMatch(line, /«(?!14»)\d+»/);
    assert.doesNotMatch(line, /that'?s enough/i);
  }
  const prompt = gardenPrompt(14, say);
  assert.match(prompt, /Count the flowers/);
  assert.doesNotMatch(prompt, /that'?s enough/i);
  assert.match(gardenEmpty(14, say), /«14»/);
  assert.doesNotMatch(gardenEmpty(14, say), /«0»/);
  assert.doesNotMatch(gardenRemind(14, say), /that'?s enough/i);
  assert.match(gardenRemind(14, say), /«14»/);
});

test("the words name a full bed and the extras", () => {
  const say = (n) => ["zero", "one", "two", "three", "four"][n];
  assert.equal(shape(10, say), "This bed is full.");
  assert.equal(shape(14, say), "One full bed and four more.");
  assert.equal(shape(20, say), "Both beds are full.");
  assert.equal(shape(4, say), "four in the first bed.");
});

import { STEPS, afterTen, moveStep, plantedLine, tenAnd, tenMiss } from "../flower-beds/beds.mjs";

const words = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
const w = (n) => words[n];

test("a teen number is ten and some more", () => {
  assert.equal(tenAnd(12, w), "Twelve is ten and two more.");
  assert.equal(tenAnd(10, w), "Ten is one full bed.");
  assert.equal(tenAnd(20, w), "Twenty is two full beds.");
});

test("three clean rounds move up a step, two rough rounds move back one", () => {
  let p = { step: "show", wins: 0, misses: 0 };
  p = moveStep(p, true); p = moveStep(p, true);
  assert.equal(p.step, "show");
  p = moveStep(p, true);
  assert.equal(p.step, "count-on");
  p = moveStep(p, false);
  assert.equal(p.step, "count-on");
  p = moveStep(p, false);
  assert.equal(p.step, "show");
  assert.equal(moveStep({ step: "show", misses: 5 }, false).step, "show");
  assert.equal(moveStep({ step: "own", wins: 9 }, true).step, "own");
  assert.equal(moveStep(undefined, true).step, STEPS[0]);
});

test("the counting voice fades: show tells her the extras, count-on counts, own stays quiet", () => {
  assert.match(afterTen("show", 14, w), /ten and four more\. Plant four more/);
  assert.match(afterTen("count-on", 14, w), /Count on to fourteen/);
  assert.doesNotMatch(afterTen("count-on", 14, w), /four more/);
  assert.match(afterTen("own", 14, w), /Count the flowers/);
  assert.equal(plantedLine("count-on", 13, 14, w), "Thirteen.");
  assert.doesNotMatch(plantedLine("count-on", 14, 14, w), /matches/);
  assert.match(plantedLine("show", 14, 14, w), /matches the card/);
  assert.equal(plantedLine("own", 13, 14, w), "");
  assert.match(tenMiss("show", "short", 14, w), /ten and four more/);
  assert.doesNotMatch(tenMiss("own", "short", 14, w), /four more/);
});
