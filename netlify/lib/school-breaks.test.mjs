import assert from "node:assert/strict";
import test from "node:test";
import {
  addedText, breakDaysBetween, breakNote, breakOn, cancelDays, cleanBreak, everyoneOff, listText, loadBreaks, saveBreaks, schoolWeek, weekOff
} from "./school-breaks.mjs";
import { buildDay, handleClassroom, memoryStore } from "./classroom.mjs";
import { applyBreak } from "./joyce-brain.mjs";

const TODAY = "2026-12-16"; // a Wednesday
const christmas = { start: "2026-12-21", end: "2027-01-01", kids: [], kind: "holiday", reason: "Christmas break" };

const made = (raw) => {
  const out = cleanBreak(raw, { today: TODAY, from: "Stephanie" });
  assert.ok(out.break, out.error);
  return out.break;
};

test("a break needs real dates in order", () => {
  assert.match(cleanBreak({ start: "next week" }, { today: TODAY }).error, /Which days/);
  assert.match(cleanBreak({ start: "2026-02-30" }, { today: TODAY }).error, /Which days/);
  assert.match(cleanBreak({ start: "2026-12-22", end: "2026-12-21" }, { today: TODAY }).error, /ends before/);
  assert.match(cleanBreak({ start: "2026-11-01", end: "2026-11-02" }, { today: TODAY }).error, /too far back/);
  // Earlier this week still counts, so Friday's report knows why Monday was quiet.
  assert.ok(cleanBreak({ start: "2026-12-14", kids: ["gabi"], kind: "sick" }, { today: TODAY }).break);
  const one = made({ start: "2026-12-18", kids: ["Max", "nobody"], kind: "birthday" });
  assert.equal(one.end, "2026-12-18");
  assert.deepEqual(one.kids, ["max"]);
  assert.equal(made({ start: "2026-12-18", kind: "space trip" }).kind, "other");
});

test("everyone's break and one child's sick day", () => {
  const breaks = [made(christmas), made({ start: TODAY, kids: ["gabi"], kind: "sick", reason: "Gabi sick" })];
  assert.equal(breakOn(breaks, "2026-12-24", "ethan").reason, "Christmas break");
  assert.equal(breakOn(breaks, "2027-01-04", "max"), null);
  assert.equal(breakOn(breaks, TODAY, "gabi").kind, "sick");
  assert.equal(breakOn(breaks, TODAY, "max"), null);
  assert.equal(everyoneOff(breaks, TODAY), false);
  assert.equal(everyoneOff(breaks, "2026-12-28"), true);
  assert.deepEqual(schoolWeek("2026-12-25"), ["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25"]);
  assert.equal(weekOff(breaks, "2026-12-25"), true);
  assert.equal(weekOff(breaks, TODAY), false);
  assert.equal(weekOff(breaks, TODAY, "max"), false);
});

test("school back on trims a break, or takes one child out of it", () => {
  const all = [made(christmas)];
  // School on Dec 28 for everyone splits the break in two.
  let { breaks, changed } = cancelDays(all, { start: "2026-12-28" });
  assert.equal(changed, 1);
  assert.equal(breakOn(breaks, "2026-12-28", "max"), null);
  assert.ok(breakOn(breaks, "2026-12-27", "max"));
  assert.ok(breakOn(breaks, "2026-12-29", "max"));
  // Max does school Dec 22 and 23; everyone else stays off.
  ({ breaks, changed } = cancelDays(all, { start: "2026-12-22", end: "2026-12-23", kids: ["max"] }));
  assert.equal(changed, 1);
  assert.equal(breakOn(breaks, "2026-12-22", "max"), null);
  assert.ok(breakOn(breaks, "2026-12-22", "gabi"));
  assert.ok(breakOn(breaks, "2026-12-24", "max"));
  // A day that was never off changes nothing.
  assert.equal(cancelDays(all, { start: "2027-02-01" }).changed, 0);
});

test("old breaks are dropped when saving", async () => {
  const store = memoryStore();
  await saveBreaks(store, [{ ...made(christmas) }, { id: "old", start: "2026-08-01", end: "2026-08-05", kids: [], kind: "vacation" }], TODAY);
  const kept = await loadBreaks(store);
  assert.deepEqual(kept.map((b) => b.start), ["2026-12-21"]);
});

test("Joyce confirms, lists, and cancels in plain words", async () => {
  const store = memoryStore();
  const said = await applyBreak({ store, today: TODAY, from: "Stephanie", plan: { action: "add", ...christmas } });
  assert.match(said, /no school Mon, Dec 21 through Fri, Jan 1 for everyone \(Christmas break\)/);
  assert.match(said, /skip the morning notes/);
  const sick = await applyBreak({ store, today: TODAY, from: "Silas", plan: { action: "add", start: TODAY, kids: ["gabi"], kind: "sick", reason: "Gabi sick" } });
  assert.match(sick, /Feel better!/);
  assert.match(sick, /for Gabi/);
  assert.doesNotMatch(sick, /morning notes/);
  const list = await applyBreak({ store, today: TODAY, plan: { action: "list" } });
  assert.match(list, /Wed, Dec 16: Gabi \(Gabi sick\)/);
  assert.match(list, /Christmas break/);
  const back = await applyBreak({ store, today: TODAY, plan: { action: "cancel", start: TODAY, kids: ["gabi"] } });
  assert.match(back, /school is back on/);
  assert.equal(breakOn(await loadBreaks(store), TODAY, "gabi"), null);
  assert.match(await applyBreak({ store, today: TODAY, plan: { action: "cancel", start: "2027-03-02" } }), /didn't have those days/);
  assert.match(await applyBreak({ store, today: TODAY, plan: { action: "add", start: "" } }), /Which days/);
  assert.match(listText([], TODAY), /No school breaks/);
  assert.match(addedText(made({ start: "2026-12-18", kids: ["max"], kind: "birthday", reason: "Max's birthday" })), /Max's birthday/);
});

test("a break day on the tablet is a no-school board with nothing required", () => {
  const plan = { breaks: [made(christmas)] };
  const school = buildDay({ kidId: "gabi", date: "2026-12-16" });
  assert.ok(school.dose);
  const off = buildDay({ kidId: "gabi", date: "2026-12-22", plan });
  assert.equal(off.dose, null);
  assert.equal(off.noSchool.kind, "holiday");
  assert.match(off.greeting, /No school today/);
  assert.ok(off.cards.length > 0);
  assert.equal(off.cards.some((card) => card.kind === "lesson" || card.kind === "check"), false);
  const sick = buildDay({ kidId: "max", date: TODAY, plan: { breaks: [made({ start: TODAY, kids: ["max"], kind: "sick" })] } });
  assert.match(sick.greeting, /Rest up, Max/);
  assert.ok(buildDay({ kidId: "gabi", date: TODAY, plan: { breaks: [made({ start: TODAY, kids: ["max"], kind: "sick" })] } }).dose);
});

test("Today with Joyce reads the break calendar", async () => {
  const store = memoryStore();
  await saveBreaks(store, [made({ start: TODAY, kids: ["connor"], kind: "sick", reason: "Connor sick" })], TODAY);
  const now = new Date("2026-12-16T15:00:00Z");
  const connor = await handleClassroom({ store, env: {}, body: { kid: "connor", action: "today" }, now });
  assert.equal(connor.status, 200);
  assert.equal(connor.body.dose, null);
  assert.match(connor.body.greeting, /Rest up, Connor/);
  const gabi = await handleClassroom({ store, env: {}, body: { kid: "gabi", action: "today" }, now });
  assert.ok(gabi.body.dose);
  // The break never lands in the saved plan.
  assert.equal(await store.get("classroom/plan"), null);
});

test("Friday's report hears about break days", () => {
  const breaks = [made({ start: "2026-12-14", kids: ["gabi"], kind: "sick", reason: "Gabi sick" }), made(christmas)];
  const days = breakDaysBetween(breaks, "2026-12-11", "2026-12-18");
  assert.deepEqual(days.map((d) => d.date), ["2026-12-14"]);
  assert.match(breakNote(days), /Mon, Dec 14: no school for Gabi \(Gabi sick\)/);
  assert.match(breakNote(breakDaysBetween(breaks, "2026-12-18", "2026-12-25")), /no school for everyone \(Christmas break\)/);
  assert.equal(breakNote([]), "");
});
