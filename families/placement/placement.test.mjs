import test from "node:test";
import assert from "node:assert/strict";

import { MAX_RUNGS, answer, createSession, finished, levelForAge, question, result, seeded, startIndex } from "./engine.mjs";
import { MATH_LADDER } from "./ladder-math.mjs";
import { READING_LADDER } from "./ladder-reading.mjs";
import { LEVELS, MILESTONES, SET_FREE, STRANDS, milestone } from "../map/skill-map.mjs";

const LADDERS = { math: MATH_LADDER, reading: READING_LADDER };
const ORDER = LEVELS.map((l) => l.id);

/** Play a whole placement. `knows(rungIndex)` says whether this child can do that rung. */
function play(ladder, age, knows, seed = 7) {
  const rng = seeded(seed);
  const state = createSession({ ladder, age, rng });
  let guard = 0;
  while (!finished(state)) {
    guard += 1;
    assert.ok(guard < 100, "a placement must end");
    const { rung, item } = question(state);
    const index = ladder.indexOf(rung);
    answer(state, knows(index, rng) ? item.answer : null);
  }
  return { state, found: result(state) };
}

test("the map has unique ids and every level of every skill strand has something in it", () => {
  const ids = MILESTONES.map((m) => m.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(MILESTONES.length > 350, `expected a full map, found ${MILESTONES.length}`);
  for (const strand of STRANDS) {
    for (const level of LEVELS) {
      const count = MILESTONES.filter((m) => m.strand === strand.id && m.level === level.id).length;
      assert.ok(count > 0, `${strand.id} has nothing at ${level.id}`);
    }
  }
  for (const m of MILESTONES) assert.ok(m.text.length > 8 && !m.text.endsWith("."), `tidy text: ${m.id}`);
});

test("set free is the grade 5 line of the skill strands plus learning on your own", () => {
  assert.ok(SET_FREE.length > 30);
  for (const id of SET_FREE) assert.equal(milestone(id).level, "5");
  assert.ok(SET_FREE.some((id) => id.startsWith("ln-")));
  assert.ok(!SET_FREE.some((id) => id.startsWith("sc-")), "knowledge strands are exposure, not a gate");
});

for (const [name, ladder] of Object.entries(LADDERS)) {
  test(`${name}: rungs run easiest to hardest and point at real milestones`, () => {
    const ids = ladder.map((r) => r.id);
    assert.equal(new Set(ids).size, ids.length);
    let last = 0;
    for (const rung of ladder) {
      const at = ORDER.indexOf(rung.level);
      assert.ok(at >= last, `${rung.id} is out of order`);
      last = at;
      assert.ok(rung.can && !rung.can.endsWith("."));
      assert.ok(rung.evidence.length > 0);
      for (const id of rung.evidence) assert.ok(milestone(id), `${rung.id} points at a missing milestone ${id}`);
    }
    for (const level of ORDER) assert.ok(ladder.some((r) => r.level === level), `${name} has no rung at ${level}`);
  });

  test(`${name}: every rung makes four sound questions, many times over`, () => {
    for (let seed = 1; seed <= 60; seed += 1) {
      const rng = seeded(seed);
      for (const rung of ladder) {
        const items = rung.items(rng);
        assert.ok(items.length >= 4, `${rung.id} made ${items.length} questions`);
        for (const item of items) {
          const labels = item.choices.map((c) => c.label);
          assert.ok(labels.length >= 3, `${rung.id} needs three or more choices, has ${labels.length}`);
          assert.equal(new Set(labels).size, labels.length, `${rung.id} repeated a choice: ${labels.join(" | ")}`);
          assert.ok(item.answer >= 0 && item.answer < labels.length, `${rung.id} lost its answer`);
          assert.ok(item.text || item.say, `${rung.id} has nothing to ask`);
          for (const label of labels) assert.ok(label && !/NaN|undefined/.test(label), `${rung.id} bad choice ${label}`);
        }
      }
    }
  });

  test(`${name}: a child who can do rungs 0..k is placed to start at k+1`, () => {
    for (const age of [3, 5, 7, 10]) {
      for (let k = -1; k < ladder.length; k += 1) {
        const { found, state } = play(ladder, age, (index) => index <= k);
        assert.ok(state.visited.length <= MAX_RUNGS);
        if (found.settled) {
          const expected = k + 1 < ladder.length ? ladder[k + 1].id : null;
          assert.equal(found.start ? found.start.id : null, expected, `age ${age}, knows through ${k}`);
        } else {
          // The cap stopped the search: the start must never be above what the child can do.
          const startAt = found.start ? ladder.findIndex((r) => r.id === found.start.id) : ladder.length;
          assert.ok(startAt <= k + 1, `age ${age}, knows through ${k}: placed too high`);
        }
        assert.equal(found.top, k === ladder.length - 1 && found.settled);
        assert.equal(found.below, found.showed.length === 0);
      }
    }
  });

  test(`${name}: a placement near the child's age takes few questions`, () => {
    for (const age of [4, 6, 8, 10]) {
      const usual = startIndex(ladder, age);
      const { found } = play(ladder, age, (index) => index <= usual);
      assert.ok(found.asked <= 22, `age ${age} took ${found.asked} questions`);
    }
  });

  test(`${name}: guessing almost never lifts a child two rungs`, () => {
    let lifted = 0;
    const runs = 300;
    for (let seed = 1; seed <= runs; seed += 1) {
      const rng = seeded(seed * 13);
      const state = createSession({ ladder, age: 6, rng });
      while (!finished(state)) {
        const { item } = question(state);
        answer(state, Math.floor(rng() * item.choices.length));
      }
      const found = result(state);
      const startAt = found.start ? ladder.findIndex((r) => r.id === found.start.id) : ladder.length;
      // The first rung tried at age 6 is the fourth. One lucky rung (about 1 in 20) lifts a child
      // a single step. Two lucky rungs in a row should almost never happen.
      if (startAt > 5) lifted += 1;
    }
    assert.ok(lifted / runs < 0.02, `guessing placed ${lifted} of ${runs} children two or more rungs up`);
  });
}

test("ages map to the usual level and the start sits one level below it", () => {
  assert.equal(levelForAge(3), "PK");
  assert.equal(levelForAge(5), "K");
  assert.equal(levelForAge(8), "3");
  assert.equal(levelForAge(12), "5");
  assert.equal(MATH_LADDER[startIndex(MATH_LADDER, 3)].level, "PK");
  assert.equal(MATH_LADDER[startIndex(MATH_LADDER, 6)].level, "K");
  assert.equal(READING_LADDER[startIndex(READING_LADDER, 9)].level, "3");
});

test("only the first answer counts, and 'I don't know yet' is not a pass", () => {
  const state = createSession({ ladder: MATH_LADDER, age: 5, rng: seeded(3) });
  const first = question(state);
  const outcome = answer(state, null);
  assert.equal(outcome.right, false);
  const second = question(state);
  assert.notEqual(second.item, first.item, "the question moves on after one answer");
  answer(state, null);
  assert.equal(state.visited.length, 1);
  assert.equal(state.visited[0].passed, false);
});

test("a finished placement refuses more answers", () => {
  const { state } = play(MATH_LADDER, 4, () => false);
  assert.throws(() => answer(state, 0), /finished/);
});
