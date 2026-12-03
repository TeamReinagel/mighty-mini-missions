import assert from "node:assert/strict";
import test from "node:test";
import { handleClassroom, memoryStore } from "./classroom.mjs";
import { clubHourNow } from "./club-hour.mjs";
import { SHELVES } from "../../clubs/clubs-data.mjs";
import { SESSIONS } from "../../clubs/club-sessions.mjs";

// 2026-12-04 is a Friday. Chicago is UTC-6 in December.
const at = (hhmm) => new Date(`2026-12-04T${hhmm}:00-06:00`);
const call = (store, body, now = at("15:20")) => handleClassroom({ store, env: {}, body, now });

test("every catalogue club has sessions Joyce can read aloud", () => {
  for (const club of SHELVES.flatMap((shelf) => shelf.clubs)) {
    assert.ok(SESSIONS[club.id]?.length, club.id);
    for (const session of SESSIONS[club.id]) assert.ok(session.title && session.say && session.need, club.id);
  }
});

test("Club Hour starts at 3pm on school days, and the link can override it", () => {
  assert.equal(clubHourNow({ env: {}, now: at("14:59"), kidId: "max" }), false);
  assert.equal(clubHourNow({ env: {}, now: at("15:00"), kidId: "max" }), true);
  assert.equal(clubHourNow({ env: {}, now: new Date("2026-12-05T15:30:00-06:00"), kidId: "max" }), false);
  assert.equal(clubHourNow({ env: {}, now: at("10:00"), kidId: "gabi", hour: "clubs" }), true);
  assert.equal(clubHourNow({ env: {}, now: at("15:30"), kidId: "gabi", hour: "learning" }), false);
  assert.equal(clubHourNow({ env: {}, now: at("15:30"), kidId: "ethan" }), false);
});

test("without picks the Club Hour board asks the child to choose clubs", async () => {
  const store = memoryStore();
  const day = (await call(store, { action: "today", kid: "gabi" })).body;
  assert.equal(day.session, "clubs");
  assert.deepEqual(day.cards.map((card) => card.title), ["Choose clubs"]);
  assert.match(day.cards[0].href, /^\.\.\/clubs\/\?kid=gabi&from=joyce$/);
  const early = await call(store, { action: "card", kid: "gabi", cardId: day.cards[0].id, status: "done" });
  assert.equal(early.body.notYet, true);
});

test("picks become a three-dose board, and each finished card moves its club ahead one session", async () => {
  const store = memoryStore();
  assert.equal((await call(store, { action: "club-pick", kid: "max", slot: "music", shelf: "music", club: "piano" })).status, 200);
  assert.equal((await call(store, { action: "club-pick", kid: "max", slot: "art", shelf: "art", club: "clay" })).status, 200);
  assert.equal((await call(store, { action: "club-pick", kid: "max", slot: "more", shelf: "music", club: "guitar" })).status, 400);
  assert.equal((await call(store, { action: "club-pick", kid: "max", slot: "more", shelf: "discover", club: "space" })).status, 200);
  assert.deepEqual(Object.keys((await call(store, { action: "club-picks", kid: "max" })).body.picks), ["music", "art", "more"]);

  const day = (await call(store, { action: "today", kid: "max" })).body;
  assert.deepEqual(day.dose.parts.map((part) => part.id), ["music", "art", "more"]);
  assert.deepEqual(day.cards.map((card) => card.minutes), [20, 15, 15]);
  assert.equal(day.cards[1].title, `Clay Sculpting: ${SESSIONS.clay[0].title}`);
  assert.equal(day.cards[2].picture, "../clubs/img/space.webp");

  for (const card of day.cards.slice(0, 2)) await call(store, { action: "card", kid: "max", cardId: card.id, status: "done" });
  const last = await call(store, { action: "card", kid: "max", cardId: day.cards[2].id, status: "done" });
  assert.equal(last.body.complete, true);
  assert.equal((await call(store, { action: "today", kid: "max" })).body.dose.complete, true);

  // Monday brings the next session of each club.
  const monday = (await call(store, { action: "today", kid: "max" }, new Date("2026-12-07T15:20:00-06:00"))).body;
  assert.equal(monday.cards[1].title, `Clay Sculpting: ${SESSIONS.clay[1].title}`);
  assert.equal(monday.dose.complete, false);
});

test("before 3pm the board is still Learning Land", async () => {
  const store = memoryStore();
  const day = (await call(store, { action: "today", kid: "max" }, at("09:40"))).body;
  assert.notEqual(day.session, "clubs");
});

test("picks made only in the progress log are picked up for the Club Hour board", async () => {
  const store = memoryStore();
  const event = (item, shelf, t) => ({ kid: "connor", game: "clubs", skill: "Club choice", item, t, extra: { shelf } });
  await store.setJSON("events/2026-12-03/1-a", [event("music-time", "music", "2026-12-03T16:00:00Z"), event("painting", "art", "2026-12-03T16:01:00Z"), event("farm", "people", "2026-12-03T16:02:00Z")]);
  const day = (await call(store, { action: "today", kid: "connor" })).body;
  assert.deepEqual(day.cards.map((card) => card.clubId), ["music-time", "painting", "farm"]);
});
