import assert from "node:assert/strict";
import test from "node:test";
import { RULES, ROOMS, room, isOpen, nextRoom, handSize, deal, setRound, judge, winners } from "../kitty-party/rules.mjs";
import { SKIN } from "../kitty-party/skin.mjs";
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

test("rooms open in order and every room has its skin", () => {
  assert.equal(isOpen({ done: {} }, "kitchen"), true);
  assert.equal(isOpen({ done: {} }, "craft"), false);
  assert.equal(isOpen({ done: { kitchen: true } }, "craft"), true);
  assert.equal(nextRoom({ done: { kitchen: true } }).id, "craft");
  for (const r of ROOMS) assert.ok(SKIN.rooms[r.id]?.rival, r.id);
});

test("the hand is 3 cards, then 4; 5 only after a clean Ballroom; easing drops one", () => {
  assert.equal(handSize({}, room("kitchen")), 3);
  assert.equal(handSize({}, room("garden")), 4);
  assert.equal(handSize({}, room("ballroom")), 4);
  assert.equal(handSize({ bigHand: true }, room("ballroom")), 5);
  assert.equal(handSize({ restarts: { garden: RULES.easeAfter } }, room("garden")), 3);
  for (const r of ROOMS) assert.ok(r.hand <= 4, "4 is the ceiling");
});

test("rooms that must leave a winning card always do; cards stay in range", () => {
  const rng = fresh(7);
  for (const r of ROOMS) {
    for (let i = 0; i < 400; i += 1) {
      const set = setRound(rng, r, deal(rng, r, r.hand));
      for (const c of [...set.hand, set.rival]) assert.ok(c >= 1 && c <= r.max, `${r.id} ${c}`);
      if (r.guided || r.cant === 0 || set.nap) assert.ok(set.canWin, `${r.id} round with no winner`);
      if (r.nap === 0) assert.equal(set.nap, false);
      assert.equal(set.canWin, winners(set.hand, set.rival, set.nap).length > 0);
    }
  }
});

test("eased rooms never deal a round she can't win", () => {
  const rng = fresh(11);
  const r = room("music");
  for (let i = 0; i < 400; i += 1) assert.ok(setRound(rng, r, deal(rng, r, 3), { eased: true }).canWin);
});

test("judging: more wins, the smallest winner is just enough, a needless miss costs a heart", () => {
  const r = room("craft");
  const round = { rival: 3, nap: false, canWin: true, best: 4 };
  assert.deepEqual(judge(r, round, [1, 4, 6], 4), { outcome: "win", gold: true, heart: false });
  assert.deepEqual(judge(r, round, [1, 4, 6], 6), { outcome: "win", gold: false, heart: false });
  assert.equal(judge(r, round, [1, 4, 6], 1).heart, true);
  assert.equal(judge(r, round, [3, 4], 3).same, true);
  assert.equal(judge(r, { ...round, best: 4 }, [1, 4], 4).gold, false, "only one winner: no just-enough sprinkle");
});

test("nap rounds flip it: fewer wins, and the largest winner is just enough", () => {
  const r = room("garden");
  const round = { rival: 6, nap: true, canWin: true, best: 5 };
  assert.equal(judge(r, round, [2, 5, 8], 5).gold, true);
  assert.equal(judge(r, round, [2, 5, 8], 2).outcome, "win");
  assert.equal(judge(r, round, [2, 5, 8], 8).outcome, "miss");
});

test("a round she can't win never costs a heart; giving the smallest earns a sprinkle", () => {
  const r = room("music");
  const round = { rival: 9, nap: false, canWin: false, best: null };
  assert.deepEqual(judge(r, round, [2, 5, 7], 2), { outcome: "save", gold: true, heart: false });
  assert.deepEqual(judge(r, round, [2, 5, 7], 7), { outcome: "save", gold: false, heart: false });
});

test("the guided Kitchen never costs a heart or gives sprinkles", () => {
  const r = room("kitchen");
  const round = { rival: 2, nap: false, canWin: true, best: 3 };
  assert.equal(judge(r, round, [1, 3, 5], 1).heart, false);
  assert.equal(judge(r, round, [1, 3, 5], 3).gold, false);
});
