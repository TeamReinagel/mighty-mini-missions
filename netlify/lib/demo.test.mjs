import assert from "node:assert/strict";
import test from "node:test";
import { handleClassroom, memoryStore } from "./classroom.mjs";
import { demoContext, demoId, demoStore, nextSchoolDay } from "./demo.mjs";

const SAT_EVENING = new Date("2026-12-19T18:40:00-07:00"); // Saturday, 7:40pm Central
const ID = "3f2a9c1e-demo-test";

async function keys(store) {
  return (await store.list({ prefix: "" })).blobs.map((blob) => blob.key).sort();
}

test("the demo day is the next school day", () => {
  assert.equal(nextSchoolDay({}, SAT_EVENING), "2026-12-21");
  assert.equal(nextSchoolDay({}, new Date("2026-12-18T10:00:00-06:00")), "2026-12-21"); // Friday
  assert.equal(nextSchoolDay({}, new Date("2026-12-21T10:00:00-06:00")), "2026-12-22"); // Monday
});

test("only a well-formed demo id turns demo mode on", () => {
  assert.equal(demoId({ demo: ID }), ID);
  assert.equal(demoId({}), "");
  assert.equal(demoId({ demo: "../classroom" }), "");
  assert.equal(demoContext({ store: memoryStore(), body: { action: "today" } }), null);
});

test("demo writes stay under demo/, reads fall back to real, breaks are hidden", async () => {
  const real = memoryStore();
  await real.setJSON("classroom/kid/max", { real: true });
  await real.setJSON("joyce/breaks.json", [{ start: "2026-12-21", end: "2026-12-31", kids: [] }]);
  const demo = demoStore(real, ID);
  assert.deepEqual(await demo.get("classroom/kid/max", { type: "json" }), { real: true });
  assert.equal(await demo.get("joyce/breaks.json", { type: "json" }), null);
  await demo.setJSON("classroom/kid/max", { demo: true });
  await demo.setJSON("events/2026-12-21/x", [1]);
  assert.deepEqual(await demo.get("classroom/kid/max", { type: "json" }), { demo: true });
  assert.deepEqual(await real.get("classroom/kid/max", { type: "json" }), { real: true });
  assert.deepEqual((await demo.list({ prefix: "events/2026-12-21/" })).blobs, [{ key: "events/2026-12-21/x" }]);
  assert.deepEqual((await real.list({ prefix: "events/" })).blobs, []);
});

test("a demo board is Monday's planned board and leaves the real store alone", async () => {
  const real = memoryStore();
  // A real break over Monday: the demo still shows Monday's cards.
  await real.setJSON("joyce/breaks.json", [{ id: "b1", start: "2026-12-21", end: "2026-12-31", kids: [], kind: "vacation", reason: "Christmas" }]);
  const before = await keys(real);
  const env = { JOYCE_CHEER_CHANNEL: "C1", SLACK_BOT_TOKEN: "x" };
  const posts = [];
  const fetchImpl = async (url) => { posts.push(String(url)); return new Response("{}"); };
  const body = { action: "today", kid: "max", demo: ID };
  const demo = demoContext({ store: real, env, body, now: SAT_EVENING });
  assert.equal(demo.env.JOYCE_CHEER_CHANNEL, undefined);
  const result = await handleClassroom({ store: demo.store, env: demo.env, fetchImpl, body, now: demo.now });
  assert.equal(result.status, 200);
  assert.equal(result.body.date, "2026-12-21");
  assert.equal(result.body.weekday, "Monday");
  assert.equal(result.body.noSchool, undefined);
  assert.notEqual(result.body.session, "clubs");
  assert.ok(result.body.cards.length > 0);
  const after = await keys(real);
  assert.deepEqual(after.filter((key) => !key.startsWith("demo/")), before);
  assert.ok(after.some((key) => key.startsWith(`demo/${ID}/classroom/kid/max`)));
  assert.deepEqual(posts.filter((url) => url.includes("slack")), []);
});

test("answering and finishing cards in a demo changes only the demo", async () => {
  const real = memoryStore();
  const run = async (body) => {
    const demo = demoContext({ store: real, env: {}, body: { ...body, demo: ID }, now: SAT_EVENING });
    return handleClassroom({ store: demo.store, env: demo.env, fetchImpl: async () => new Response("{}"), body: { ...body, demo: ID }, now: new Date(demo.now.getTime() + 60_000 * (run.n = (run.n || 0) + 1)) });
  };
  for (const kid of ["max", "gabi", "connor", "ethan"]) {
    const day = (await run({ action: "today", kid })).body;
    assert.ok(day.cards.length > 0, kid);
    const lesson = day.cards.find((c) => c.stepId && Array.isArray(c.items) && c.items.length && c.kind !== "check");
    if (lesson) {
      const item = lesson.items[0];
      const answered = await run({ action: "answer", kid, stepId: lesson.stepId, item: item.item, index: 0, prompt: 0, picked: item.answer ?? item.item });
      assert.equal(answered.status, 200, `${kid} answer: ${JSON.stringify(answered.body)}`);
    }
    const check = day.cards.find((c) => c.kind === "check" && c.items?.length);
    if (check) {
      const item = check.items[0];
      const answered = await run({ action: "answer", kid, stepId: check.stepId, item: item.item, index: 0, prompt: 0, picked: item.answer ?? item.item, check: true });
      assert.equal(answered.status, 200, `${kid} check: ${JSON.stringify(answered.body)}`);
    }
    const other = day.cards.find((c) => c.kind === "game" || c.kind === "move" || c.kind === "app");
    if (other) {
      const done = await run({ action: "card", kid, cardId: other.id, status: "done" });
      assert.equal(done.status, 200, `${kid} card: ${JSON.stringify(done.body)}`);
    }
  }
  assert.deepEqual((await keys(real)).filter((key) => !key.startsWith("demo/")), []);
});
