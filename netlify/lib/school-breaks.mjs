// School breaks: days with no Learning Land block (vacation, birthdays, holidays, sick days).
// The family tells Joyce in Slack ("no school Dec 21 to Jan 1", "Gabi's sick today"), and
// on those days:
//   - Today with Joyce shows a no-school board (the free games and a move card, nothing required),
//     and no cold check is pinned.
//   - Weekday-morning notes and the game-gap check are skipped when every child is off.
//   - The Friday AdaptedMind reminder is skipped when Max is off all week.
//   - Friday's report is skipped when every child was off all week (the next report still covers
//     everything since the last one), and otherwise names the break days so a quiet week isn't
//     read as a struggle.
// Breaks live in one Blobs document. `kids` empty means everyone.

import { randomUUID } from "node:crypto";
import { KIDS } from "./kids.mjs";

const BREAKS_KEY = "joyce/breaks.json";
const KEEP_DAYS = 60;
const MAX_LENGTH_DAYS = 92;
const DAY_MS = 24 * 60 * 60 * 1000;

export const BREAK_KINDS = {
  vacation: "vacation",
  holiday: "holiday",
  birthday: "birthday",
  sick: "sick day",
  other: "day off"
};

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const clip = (s, n) => String(s ?? "").trim().slice(0, n);

/** A real calendar date in YYYY-MM-DD, or null. */
export function cleanDate(value) {
  const s = String(value ?? "").trim();
  if (!ISO.test(s)) return null;
  const [y, m, d] = s.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? s : null;
}

const toUTC = (date) => {
  const [y, m, d] = date.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};
export const addDays = (date, n) => new Date(toUTC(date) + n * DAY_MS).toISOString().slice(0, 10);
const dayCount = (start, end) => Math.round((toUTC(end) - toUTC(start)) / DAY_MS) + 1;
const weekdayOf = (date) => new Date(toUTC(date)).getUTCDay();
export const isWeekend = (date) => [0, 6].includes(weekdayOf(date));

const validKids = (ids) => [...new Set((Array.isArray(ids) ? ids : []).map((id) => String(id).toLowerCase()).filter((id) => KIDS.some((k) => k.id === id)))];

/**
 * Turn what Joyce understood into a break, or { error } saying what's missing.
 * `today` is the family's local date. A break that ended in the last week is kept (it tells
 * Friday's report why a day was quiet); older ones are refused.
 */
export function cleanBreak(raw, { today, from = "" } = {}) {
  const start = cleanDate(raw?.start);
  const end = cleanDate(raw?.end || raw?.start);
  if (!start || !end) return { error: "Which days? Give me a date or a range, like \"tomorrow\" or \"Dec 21 to Jan 1\"." };
  if (end < start) return { error: "That range ends before it starts. Which days did you mean?" };
  if (dayCount(start, end) > MAX_LENGTH_DAYS) return { error: `That's longer than ${MAX_LENGTH_DAYS} days. Give me a shorter break, or a few of them.` };
  if (today && end < addDays(today, -7)) return { error: "Those days are too far back to change anything now." };
  const kind = raw?.kind in BREAK_KINDS ? raw.kind : "other";
  return {
    break: {
      id: `break-${randomUUID().slice(0, 8)}`,
      start,
      end,
      kids: validKids(raw?.kids),
      kind,
      reason: clip(raw?.reason, 80),
      from: clip(from, 40),
      setAt: new Date().toISOString()
    }
  };
}

export async function loadBreaks(store) {
  const list = (await store.get(BREAKS_KEY, { type: "json" })) || [];
  return Array.isArray(list) ? list.filter((b) => cleanDate(b?.start) && cleanDate(b?.end)) : [];
}

export async function saveBreaks(store, breaks, today) {
  const cutoff = today ? addDays(today, -KEEP_DAYS) : "";
  const kept = breaks.filter((b) => b.end >= cutoff).sort((a, b) => a.start.localeCompare(b.start));
  await store.setJSON(BREAKS_KEY, kept);
  return kept;
}

const covers = (b, kidId) => !b.kids?.length || b.kids.includes(kidId);

/** The break that makes `date` a no-school day for this child, or null. */
export function breakOn(breaks, date, kidId) {
  return breaks.find((b) => b.start <= date && date <= b.end && covers(b, kidId)) || null;
}

/** True when every child is on a break that day. */
export function everyoneOff(breaks, date) {
  return KIDS.every((k) => breakOn(breaks, date, k.id));
}

/** Monday to Friday of the week holding `date`. */
export function schoolWeek(date) {
  const monday = addDays(date, -((weekdayOf(date) + 6) % 7));
  return [0, 1, 2, 3, 4].map((i) => addDays(monday, i));
}

/** True when this child (or, with no child, everyone) has every school day of that week off. */
export function weekOff(breaks, date, kidId) {
  return schoolWeek(date).every((day) => (kidId ? breakOn(breaks, day, kidId) : everyoneOff(breaks, day)));
}

/**
 * Take days back out of the calendar (school is on after all). Without kids, those days come
 * off every break; with kids, only those children come off. Returns how many breaks changed.
 */
export function cancelDays(breaks, { start, end, kids = [] }) {
  const from = cleanDate(start);
  const to = cleanDate(end || start);
  if (!from || !to || to < from) return { breaks, changed: 0 };
  const who = validKids(kids);
  const out = [];
  let changed = 0;
  for (const b of breaks) {
    if (b.end < from || b.start > to) {
      out.push(b);
      continue;
    }
    // The children this break keeps for the cancelled days.
    const everyone = KIDS.map((k) => k.id);
    const holders = b.kids?.length ? b.kids : everyone;
    const staying = who.length ? holders.filter((id) => !who.includes(id)) : [];
    if (who.length && staying.length === holders.length) {
      out.push(b);
      continue;
    }
    changed += 1;
    if (b.start < from) out.push({ ...b, id: `${b.id}-a`, end: addDays(from, -1) });
    if (staying.length) {
      out.push({ ...b, id: `${b.id}-k`, start: b.start < from ? from : b.start, end: b.end > to ? to : b.end, kids: staying.length === everyone.length ? [] : staying });
    }
    if (b.end > to) out.push({ ...b, id: `${b.id}-b`, start: addDays(to, 1) });
  }
  return { breaks: out, changed };
}

// ---------------------------------------------------------------- words for Slack and the report

const fmt = (date, opts) => new Date(toUTC(date) + 12 * 60 * 60 * 1000).toLocaleDateString("en-US", { timeZone: "UTC", ...opts });
export const dayLabel = (date) => fmt(date, { weekday: "short", month: "short", day: "numeric" });

export function rangeLabel(b) {
  return b.start === b.end ? dayLabel(b.start) : `${dayLabel(b.start)} through ${dayLabel(b.end)}`;
}

export function whoLabel(b) {
  if (!b.kids?.length) return "everyone";
  const names = b.kids.map((id) => KIDS.find((k) => k.id === id)?.name).filter(Boolean);
  return names.length < 3 ? names.join(" and ") : `${names.slice(0, -1).join(", ")}, and ${names.at(-1)}`;
}

export function breakLine(b) {
  const why = b.reason || BREAK_KINDS[b.kind] || "day off";
  return `${rangeLabel(b)}: ${whoLabel(b)} (${why})`;
}

/** Breaks that end today or later, soonest first. */
export function upcoming(breaks, today) {
  return breaks.filter((b) => b.end >= today).sort((a, b) => a.start.localeCompare(b.start));
}

export function listText(breaks, today) {
  const next = upcoming(breaks, today);
  if (!next.length) return "No school breaks on the calendar. Tell me like \"no school Dec 21 to Jan 1\" or \"Gabi's sick today.\"";
  return `*School breaks*\n${next.map((b) => `• ${breakLine(b)}`).join("\n")}`;
}

/** What a newly added break changes, in one Slack message. */
export function addedText(b) {
  const what = `${b.kind === "sick" ? "Feel better!" : "Enjoy!"} Today with Joyce will say no school on ${b.start === b.end ? "that day" : "those days"}`;
  const allOff = !b.kids?.length;
  const extras = allOff ? ", and I'll skip the morning notes on those days" : "";
  const weekNote = allOff ? " If a whole week is off, I'll skip that Friday's report and catch it all up in the next one." : "";
  return `:palm_tree: Got it: no school ${rangeLabel(b)} for ${whoLabel(b)}${b.reason ? ` (${b.reason})` : ""}. ${what}${extras}.${weekNote} Tell me if plans change.`;
}

/** Break days inside a report window, for the report write-up. Empty when there were none. */
export function breakDaysBetween(breaks, startDate, endDate) {
  const out = [];
  for (let day = startDate; day <= endDate; day = addDays(day, 1)) {
    if (isWeekend(day)) continue;
    const off = KIDS.filter((k) => breakOn(breaks, day, k.id));
    if (!off.length) continue;
    const reason = breakOn(breaks, day, off[0].id);
    out.push({ date: day, kids: off.map((k) => k.id), reason: reason.reason || BREAK_KINDS[reason.kind] });
  }
  return out;
}

export function breakNote(days) {
  if (!days.length) return "";
  const lines = days.map((d) => {
    const names = d.kids.length === KIDS.length ? "everyone" : d.kids.map((id) => KIDS.find((k) => k.id === id)?.name).join(", ");
    return `- ${dayLabel(d.date)}: no school for ${names} (${d.reason})`;
  });
  return `School breaks this week (planned days off, not missed work; don't treat less practice on these days as a concern, and don't mention it as a problem):\n${lines.join("\n")}`;
}
