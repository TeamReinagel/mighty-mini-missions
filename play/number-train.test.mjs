import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import vm from "node:vm";
import { RULES, LINES, ENGINES, lineById, isOpen, nextLine, isEased, prizes, enginesOwned, nextTarget, setRound, judge, evidence } from "../number-train/rules.mjs";
import { SKIN } from "../number-train/skin.mjs";
import { evidenceFor } from "../netlify/lib/classroom.mjs";

// A seeded generator, so the dealing tests repeat.
function fresh(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test("lines open in order, and every line has its look and its prize art", () => {
  assert.equal(isOpen({ done: {} }, "meadow"), true);
  assert.equal(isOpen({ done: {} }, "farm"), false);
  assert.equal(isOpen({ done: { meadow: true } }, "farm"), true);
  assert.equal(isOpen({ done: {} }, "nowhere"), false);
  assert.equal(nextLine({ done: { meadow: true } }).id, "farm");
  const files = [SKIN.car, SKIN.block, SKIN.puff, SKIN.go, SKIN.shed];
  for (const line of LINES) {
    files.push(SKIN.lines[line.id].bg, (SKIN.engines[line.prize] || SKIN.treasures[line.prize]).art);
    for (const n of line.focus) assert.ok(line.pool.includes(n), `${line.id} ${n}`);
  }
  for (const file of files) assert.ok(fs.existsSync(new URL(`../number-train/${file}`, import.meta.url)), file);
});

test("a round has one right car, no repeats, and only the line's numbers", () => {
  const rng = fresh(5);
  for (const line of LINES) {
    for (const eased of [false, true]) {
      const past = [];
      for (let i = 0; i < 300; i += 1) {
        const round = setRound(rng, line, past, { eased });
        assert.equal(round.choices.length, eased ? 2 : line.choices);
        assert.equal(new Set(round.choices).size, round.choices.length);
        assert.equal(round.choices.filter((n) => n === round.target).length, 1);
        for (const n of round.choices) assert.ok(line.pool.includes(n));
        assert.notEqual(round.target, past.at(-1)?.target, "same number twice in a row");
        past.push({ target: round.target, missed: rng() < 0.3 });
      }
    }
  }
});

test("a run through line five calls each of 1 to 5", () => {
  for (let seed = 1; seed < 40; seed += 1) {
    const rng = fresh(seed), line = lineById("candy"), past = [];
    for (let i = 0; i < line.cars; i += 1) past.push({ target: nextTarget(rng, line, past), missed: false });
    assert.deepEqual(past.map((p) => p.target).sort(), [1, 2, 3, 4, 5]);
  }
});

test("a missed number comes back after one other number", () => {
  const past = [{ target: 4, missed: true }, { target: 2, missed: false }];
  assert.equal(nextTarget(fresh(3), lineById("candy"), past), 4);
});

test("a wrong car costs a heart, except on the guided line", () => {
  assert.deepEqual(judge(lineById("farm"), { target: 2 }, 2), { right: true, heart: false });
  assert.deepEqual(judge(lineById("farm"), { target: 2 }, 3), { right: false, heart: true });
  assert.deepEqual(judge(lineById("meadow"), { target: 2 }, 1), { right: false, heart: false });
});

test("matching the ticket is practice only; dots count, and a hint is not a first try", () => {
  const rng = fresh(9);
  assert.equal(setRound(rng, lineById("meadow"), []).ticket, "numeral");
  assert.equal(setRound(rng, lineById("farm"), []).ticket, "dots");
  assert.equal(setRound(rng, lineById("farm"), [], { eased: true }).ticket, "numeral");
  assert.equal(evidence({ ticket: "numeral" }, true, false), null);
  assert.equal(evidence({ ticket: "dots" }, true, false), true);
  assert.equal(evidence({ ticket: "dots" }, true, true), false);
  assert.equal(evidence({ ticket: "dots" }, false, false), false);
});

test("a line eases after two reloads, and engines come from the lines won", () => {
  assert.equal(isEased({ reloads: { farm: RULES.easeAfter - 1 } }, "farm"), false);
  assert.equal(isEased({ reloads: { farm: RULES.easeAfter } }, "farm"), true);
  assert.deepEqual(enginesOwned({}), ["red"]);
  assert.deepEqual(enginesOwned({ done: { meadow: true } }), ["red", "blue"]);
  const all = { done: Object.fromEntries(LINES.map((l) => [l.id, true])) };
  assert.deepEqual(enginesOwned(all), ENGINES);
  assert.deepEqual(prizes(all).slice(-2), ["star", "whistle"]);
});

test("it is on Ethan's home screen, and one line fills Joyce's card for him", () => {
  const window = {};
  vm.runInNewContext(fs.readFileSync(new URL("../games.js", import.meta.url), "utf8"), { window });
  const game = window.MIGHTY_GAMES.find((g) => g.id === "number-train");
  const ethan = { id: "ethan", stage: "toddler", practicing: ["colors-shapes"] };
  assert.equal(window.gameOpen(ethan, game, {}), true);
  assert.equal(window.gameHome(ethan, game), true);
  const need = evidenceFor("ethan", "number-train").need;
  for (const line of LINES) assert.ok(line.cars >= need, line.id);
});
