import assert from "node:assert/strict";
import test from "node:test";
import { MILESTONES, SET_FREE as MAP_SET_FREE } from "../../families/map/skill-map.mjs";
import { READING_LADDER } from "../../families/placement/ladder-reading.mjs";
import { MATH_LADDER } from "../../families/placement/ladder-math.mjs";
import {
  SET_FREE, TRAILS, applyMarks, applyPlacement, applyStart, emptyMap, isSetFree, mountain, newlyLit, trailOf, trailStatus
} from "./set-free.mjs";
import { handleMap } from "./map-api.mjs";
import { STARTS } from "./map-starts.mjs";

function memoryStore() {
  const data = new Map();
  return {
    async get(k, opts) { const v = data.get(k); return v == null ? null : opts?.type === "json" ? JSON.parse(v) : v; },
    async setJSON(k, v) { data.set(k, JSON.stringify(v)); },
    data
  };
}

test("set free is the map's one definition: grade 5 skill lines plus learning on your own", () => {
  assert.deepEqual(SET_FREE, MAP_SET_FREE);
  for (const id of SET_FREE) assert.ok(trailOf(id), `${id} sits on a trail`);
  const strands = new Set(SET_FREE.map((id) => id.split("-")[0]));
  for (const knowledge of ["sc", "hg", "ar", "lf"]) assert.ok(!strands.has(knowledge));
});

test("every skill strand and learning on your own belongs to exactly one of the four trails", () => {
  const seen = TRAILS.flatMap((t) => t.strands);
  assert.equal(new Set(seen).size, seen.length);
  assert.deepEqual([...seen].sort(), ["fr", "ge", "ln", "ms", "nb", "op", "rc", "rf", "sl", "wr"]);
});

test("an empty map stands every trail at pre-K, unmarked and not free", () => {
  const view = mountain(emptyMap());
  for (const trail of view.trails) {
    assert.equal(trail.level, "PK");
    assert.equal(trail.met, 0);
    assert.equal(trail.marked, false);
    assert.equal(trail.free, false);
  }
  assert.equal(view.setFree, false);
});

test("placement fills the levels below as placed and the passed rungs as met", () => {
  const map = applyPlacement(emptyMap(), { subject: "reading", level: "1", evidence: ["rf-K-7", "rf-1-1", "nb-1-1"], at: "t" });
  const status = trailStatus(map, "reading");
  assert.equal(status.level, "1");
  assert.equal(map.marks["rf-K-3"].state, "placed");
  assert.equal(map.marks["rf-1-1"].state, "met");
  assert.equal(map.marks["nb-1-1"], undefined, "math evidence is ignored on a reading placement");
  assert.equal(trailStatus(map, "math").marked, false);
  assert.equal(map.placement.reading.level, "1");
});

test("a placement never lowers a line a grown-up already marked", () => {
  let map = applyMarks(emptyMap(), { "rf-PK-1": true }, "a");
  map = applyPlacement(map, { subject: "reading", level: "K", at: "b" });
  assert.equal(map.marks["rf-PK-1"].state, "met");
  assert.equal(map.marks["rf-PK-1"].by, "grown-up");
});

test("grown-up marks light lines and can clear them", () => {
  let map = applyMarks(emptyMap(), { "wr-K-1": true, "sc-K-1": true, "nope-1": true }, "a");
  assert.equal(map.marks["wr-K-1"].state, "met");
  assert.equal(map.marks["nope-1"], undefined);
  map = applyMarks(map, { "wr-K-1": false }, "b");
  assert.equal(map.marks["wr-K-1"], undefined);
  assert.equal(mountain(map).discoveries.find((d) => d.id === "sc").found, 1);
});

test("the flag needs every grade 5 line met, not placed", () => {
  const all = Object.fromEntries(MILESTONES.filter((m) => m.strand === "ln").map((m) => [m.id, true]));
  const map = applyMarks(emptyMap(), all, "a");
  assert.equal(trailStatus(map, "own").free, true);
  assert.equal(isSetFree(map), false);
  const everything = applyMarks(emptyMap(), Object.fromEntries(SET_FREE.map((id) => [id, true])), "a");
  assert.equal(isSetFree(everything), true);
});

test("newly lit lines skip placed lines, knowledge lines, and lines already seen", () => {
  let map = applyPlacement(emptyMap(), { subject: "math", level: "1", evidence: ["nb-K-1"], at: "1" });
  map = applyMarks(map, { "sc-K-1": true, "wr-K-2": true }, "2");
  assert.deepEqual(newlyLit(map, []), ["wr-K-2", "nb-K-1"]);
  assert.deepEqual(newlyLit(map, ["wr-K-2"]), ["nb-K-1"]);
});

test("every placement rung's evidence points at a real line on the matching trail", () => {
  for (const rung of READING_LADDER) for (const id of rung.evidence || []) assert.equal(trailOf(id), "reading", `${rung.id} ${id}`);
  for (const rung of MATH_LADDER) for (const id of rung.evidence || []) assert.equal(trailOf(id), "math", `${rung.id} ${id}`);
});

test("the map API keeps marks per child and sets a quiet baseline on the first look", async () => {
  const store = memoryStore();
  assert.equal((await handleMap({ store, body: { action: "get", kid: "nobody" } })).status, 400);
  await handleMap({ store, body: { action: "mark", kid: "max", changes: { "wr-K-1": true } } });
  const first = await handleMap({ store, body: { action: "get", kid: "max" } });
  assert.deepEqual(first.body.fresh, [], "marks made before the first look are not a pop-up");
  await handleMap({ store, body: { action: "placement", kid: "max", subject: "math", level: "1", evidence: ["nb-K-1"] } });
  const second = await handleMap({ store, body: { action: "get", kid: "max" } });
  assert.deepEqual(second.body.fresh, ["nb-K-1"]);
  await handleMap({ store, body: { action: "seen", kid: "max", ids: ["nb-K-1"] } });
  const third = await handleMap({ store, body: { action: "get", kid: "max" } });
  assert.deepEqual(third.body.fresh, []);
  assert.equal((await handleMap({ store, body: { action: "get", kid: "ethan" } })).body.trails[0].marked, false);
  const bad = await handleMap({ store, body: { action: "placement", kid: "max", subject: "science", level: "1" } });
  assert.equal(bad.status, 400);
});

test("each child's confirmed start names real lines and lands on the grade Stephanie confirmed", () => {
  for (const [kid, start] of Object.entries(STARTS)) {
    for (const id of start.met) assert.ok(trailOf(id), `${kid}: ${id} is a line on a trail`);
    const trails = mountain(applyStart(emptyMap(), start, "t")).trails;
    for (const trail of trails) assert.equal(trail.level, start.levels[trail.id], `${kid} ${trail.id}`);
  }
});

test("a start goes on once, quietly, and never lowers a mark", async () => {
  const store = memoryStore();
  await handleMap({ store, body: { action: "mark", kid: "connor", changes: { "nb-PK-6": true } } });
  const first = await handleMap({ store, body: { action: "get", kid: "connor" } });
  assert.deepEqual(first.body.fresh, [], "the starting point is not a burst of pop-ups");
  assert.equal(first.body.marks["nb-PK-6"].by, "grown-up");
  assert.equal(first.body.marks["rf-PK-6"].state, "met");
  await handleMap({ store, body: { action: "mark", kid: "connor", changes: { "rf-PK-6": false } } });
  const again = await handleMap({ store, body: { action: "get", kid: "connor" } });
  assert.equal(again.body.marks["rf-PK-6"], undefined, "a cleared line stays cleared; the start is not reapplied");
  const kept = applyStart({ ...emptyMap(), marks: { "wr-K-1": { state: "met", by: "grown-up", at: "x" } } }, STARTS.max, "t");
  assert.equal(kept.marks["wr-K-1"].by, "grown-up");
});
