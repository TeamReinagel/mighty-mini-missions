// Dump Truck (2026-12-07): Connor's second counting game. It takes turns with Sundae Stand on his
// counting card, one game per school day, and both report to the same Joyce counting steps.
import assert from "node:assert/strict";
import test from "node:test";
import { rngFrom } from "./rounds.mjs";
import { ROUND_LENGTH } from "./round-length.mjs";
import { buildDay, evidenceFor, handleClassroom, memoryStore, stepById, stepGame, stepGames } from "../netlify/lib/classroom.mjs";
import { coverage } from "../netlify/lib/milestone-gaps.mjs";
import { LEVELS, MOST, nextLoad, verdict, lines } from "../dump-truck/count.mjs";

const countingCard = (date, steps = {}) => buildDay({ kidId: "connor", date, state: { steps } }).cards.find((card) => card.part === "math");

test("each level is one of Connor's counting steps, with the same amounts and skill", () => {
  assert.equal(ROUND_LENGTH["dump-truck"], 6);
  assert.equal(evidenceFor("connor", "dump-truck").game, "dump-truck");
  for (const level of LEVELS) {
    for (const id of level.steps) {
      const def = stepById("connor", id);
      assert.ok(def, id);
      assert.equal(level.min, def.min, id);
      assert.equal(level.max, def.max, id);
      assert.equal(level.skill, def.skill, id);
      assert.deepEqual(stepGames(def).map((game) => game.id), ["dump-truck", "snack-count"], id);
    }
  }
  // Without a day, the step's first game; the gap check counts both as covering the goal.
  assert.equal(stepGame(stepById("connor", "connor-count-10")).id, "dump-truck");
  assert.deepEqual(coverage("connor", "KR-Math-3"), { kind: "game", games: ["Dump Truck", "Sundae Stand"] });
});

test("the counting card switches games every school day, across the weekend too", () => {
  const week = ["2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11", "2026-12-14", "2026-12-15"];
  const games = week.map((date) => countingCard(date).gameId);
  assert.deepEqual(games, ["snack-count", "dump-truck", "snack-count", "dump-truck", "snack-count", "dump-truck", "snack-count"]);
  const truck = countingCard("2026-12-08");
  assert.equal(truck.stepId, "connor-count-5");
  assert.equal(truck.title, "Dump Truck: Counting to 5");
  assert.match(truck.href, /^\.\.\/dump-truck\/\?kid=connor&step=connor-count-5&from=joyce$/);
  assert.match(truck.say, /one round of Dump Truck/);
  const ten = countingCard("2026-12-08", { "connor-count-5": { graded: 4, correct: 4, recent: [true, true, true, true], mastered: true } });
  assert.equal(ten.stepId, "connor-count-10");
  assert.equal(ten.gameId, "dump-truck");
});

test("loads come from a shuffled bag: every amount once before any repeats, and a missed load comes back first", () => {
  for (let seed = 1; seed < 200; seed += 1) {
    const rng = rngFrom(seed * 7919);
    for (const level of LEVELS) {
      let bag;
      let last = null;
      const seen = [];
      const size = level.max - level.min + 1;
      for (let i = 0; i < size * 3; i += 1) {
        const next = nextLoad(level, bag, rng, { last });
        assert.notEqual(next.count, last, "no load right after the same load");
        bag = next.bag;
        last = next.count;
        seen.push(next.count);
      }
      for (let start = 0; start < seen.length; start += size) {
        assert.deepEqual([...seen.slice(start, start + size)].sort((a, b) => a - b), Array.from({ length: size }, (_, i) => level.min + i));
      }
    }
  }
  assert.deepEqual(nextLoad(LEVELS[1], [2, 3], rngFrom(1), { again: 7 }), { count: 7, bag: [2, 3] });
  // A bag saved under the other level's amounts is refilled.
  assert.ok(nextLoad(LEVELS[0], [9, 10], rngFrom(1)).count <= 5);
});

test("a load is judged only on Go, and nothing Joyce says gives away how many are in the truck", () => {
  assert.equal(verdict(4, 4), "exact");
  assert.equal(verdict(3, 4), "short");
  assert.equal(verdict(6, 4), "over");
  assert.ok(MOST >= 10 + 3, "there is room for too many");
  assert.equal(lines.miss("short", 4), "Not enough. Count the rocks in the truck. It needs four.");
  assert.equal(lines.miss("over", 1), "Too many. Count the rocks in the truck. It needs one.");
  assert.equal(lines.prompt(1), "This truck needs one rock. Tap the rock pile to load it. Then tap Go.");
  assert.equal(lines.prompt(6), "This truck needs six rocks. Tap the rock pile to load them. Then tap Go.");
  assert.equal(lines.counted(3, 5), "That's three. The truck needs five.");
  assert.equal(lines.right(10), "Ten rocks!");
});

test("Dump Truck answers count toward counting to 10: every amount, 75%, and three days", async () => {
  const store = memoryStore();
  const send = (iso, n, correct = true) => handleClassroom({
    store,
    env: {},
    body: { action: "practice", kid: "connor", step: "connor-count-10", item: `${n} ${n === 1 ? "rock" : "rocks"}`, correct },
    now: new Date(iso)
  });
  let last;
  for (const n of [1, 2, 3, 4]) last = await send("2026-12-08T16:00:00Z", n);
  for (const n of [5, 6, 7, 8]) last = await send("2026-12-10T16:00:00Z", n);
  assert.equal(last.status, 200);
  assert.equal(last.body.mastered, false, "two days and six amounts missing is not enough");
  for (const n of [9, 10, 3, 4]) last = await send("2026-12-14T16:00:00Z", n);
  assert.equal(last.body.mastered, true);
});
