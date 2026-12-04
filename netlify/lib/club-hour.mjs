// Club Hour (Stephanie, 2026-12-03): 3:15–4:15 on school days, a second board after Learning Land.
// Each child does three doses: 20 minutes of their music club, then their art club, then their
// Discover (science) or People & Places (social) club, about 15 minutes each. Kids pick clubs in
// the Club Catalogue (/clubs/); the picks live in the child's classroom state as `clubs`.
// Each art and Discover/People session is the next activity in that club's list
// (clubs/club-sessions.mjs), pinned for the day so the card doesn't change once it's on the board.

import { SHELVES, SLOTS, clubById } from "../../clubs/clubs-data.mjs";
import { SESSIONS } from "../../clubs/club-sessions.mjs";

export const CLUB_KIDS = new Set(["max", "gabi", "connor"]);
// Music Time is one family class: every child who picked it gets the same card, and finishing it
// on one tablet finishes it for the classmates too.
export const MUSIC_CLASS_CLUB = "music-time";
export const inMusicClass = (state) => state?.clubs?.music?.club === MUSIC_CLASS_CLUB;
const isMusicClassCard = (cardId) => String(cardId || "").endsWith(`:club:music:${MUSIC_CLASS_CLUB}`);
export { isMusicClassCard };

function joinNames(names) {
  return names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0] || "";
}
const MINUTES = { music: 20, art: 15, more: 15 };
const PART_TITLES = { music: "Music", art: "Art", more: "Discover or People & Places" };
// The board turns into Club Hour at 3:00, after rest time, so kids can start a little early.
const CLUB_HOUR_START = 15;
const CATALOGUE = "../clubs/";

function localParts(env = {}, now = new Date()) {
  const tz = env.REPORT_TIMEZONE || "America/Chicago";
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: tz, weekday: "short", hour: "numeric", hourCycle: "h23" })
      .formatToParts(now).map((p) => [p.type, p.value])
  );
  return { weekday: parts.weekday, hour: Number(parts.hour) };
}

// `hour` comes from the board link: ?hour=clubs opens Club Hour early, ?hour=learning keeps the
// morning board. Otherwise Club Hour is school days from 3pm.
export function clubHourNow({ env, now = new Date(), kidId, hour }) {
  if (!CLUB_KIDS.has(kidId)) return false;
  if (hour === "clubs") return true;
  if (hour === "learning") return false;
  const local = localParts(env, now);
  return !["Sat", "Sun"].includes(local.weekday) && local.hour >= CLUB_HOUR_START;
}

export const isClubCard = (cardId) => /:club:/.test(String(cardId || ""));

function slotFor(shelfId) {
  return SLOTS.find((slot) => slot.shelves.includes(shelfId)) || null;
}

// A kept pick from the catalogue. Changing a slot's club starts that club from its first session.
export function setClubPick(state, { slot, shelf, club }, now = new Date()) {
  const def = clubById(String(club || ""));
  const slotDef = SLOTS.find((entry) => entry.id === slot);
  if (!def || !slotDef || def.shelf !== shelf || !slotDef.shelves.includes(shelf)) return false;
  const clubs = { ...(state.clubs || {}) };
  const before = clubs[slot];
  if (before?.club === def.id) return true;
  clubs[slot] = { shelf, club: def.id, since: now.toISOString(), sessions: 0 };
  state.clubs = clubs;
  return true;
}

export function clubPicks(state) {
  const out = {};
  for (const slot of SLOTS) {
    const pick = state.clubs?.[slot.id];
    if (pick) out[slot.id] = { shelf: pick.shelf, club: pick.club, title: clubById(pick.club)?.title || pick.club };
  }
  return out;
}

// Picks made before Joyce kept them (the morning of 2026-12-03) are only in the progress log.
export async function picksFromLog(store, kidId, days) {
  const found = [];
  for (const day of days) {
    const { blobs = [] } = (await store.list({ prefix: `events/${day}/` })) || {};
    for (const { key } of blobs) {
      const events = await store.get(key, { type: "json" });
      for (const event of Array.isArray(events) ? events : []) {
        if (event?.kid === kidId && event.game === "clubs" && clubById(event.item)) found.push(event);
      }
    }
  }
  found.sort((a, b) => String(a.t).localeCompare(String(b.t)));
  const picks = {};
  for (const event of found) {
    const def = clubById(event.item);
    const slot = slotFor(def.shelf);
    if (slot) picks[slot.id] = { shelf: def.shelf, club: def.id, since: event.t, sessions: 0 };
  }
  return picks;
}

// Fix today's session for each club. Returns true when state changed.
export function pinClubSessions(state, date) {
  let changed = false;
  const clubs = { ...(state.clubs || {}) };
  for (const slot of SLOTS) {
    const pick = clubs[slot.id];
    if (!pick || pick.pin?.date === date) continue;
    const list = SESSIONS[pick.club] || [];
    const sessions = pick.sessions || 0;
    const index = !list.length ? 0 : pick.club === MUSIC_CLASS_CLUB ? Math.min(sessions, list.length - 1) : sessions % list.length;
    clubs[slot.id] = { ...pick, pin: { date, index } };
    changed = true;
  }
  if (changed) state.clubs = clubs;
  return changed;
}

// The class's sessions go in order and stay on the last one (the premiere) once it's reached.
function musicClassCard(date, slot, club, pick, classmates) {
  const list = SESSIONS[MUSIC_CLASS_CLUB];
  const index = Math.min(pick.pin?.date === date ? pick.pin.index : pick.sessions || 0, list.length - 1);
  const session = list[index];
  const friends = joinNames(classmates);
  return {
    id: `${date}:club:${slot.id}:${club.id}`,
    kind: "club",
    part: slot.id,
    slot: slot.id,
    clubId: club.id,
    shared: true,
    classmates,
    title: `Music Time ${index + 1} of ${list.length}: ${session.title}`,
    picture: `${CATALOGUE}img/${club.id}.webp`,
    say: friends
      ? `It's Music Time class with ${friends}! Go to the music circle. When class is over, tap I'm done.`
      : session.say,
    need: session.need,
    minutes: MINUTES[slot.id]
  };
}

function clubCard(kidId, date, slot, pick, classmates = []) {
  const club = clubById(pick.club);
  if (club.id === MUSIC_CLASS_CLUB && slot.id === "music") return musicClassCard(date, slot, club, pick, classmates);
  const list = SESSIONS[pick.club] || [];
  const session = list[pick.pin?.date === date ? pick.pin.index : (pick.sessions || 0) % (list.length || 1)] || list[0];
  const music = slot.id === "music";
  return {
    id: `${date}:club:${slot.id}:${club.id}`,
    kind: "club",
    part: slot.id,
    slot: slot.id,
    clubId: club.id,
    title: music ? club.title : `${club.title}: ${session.title}`,
    picture: `${CATALOGUE}img/${club.id}.webp`,
    say: session.say,
    need: session.need,
    minutes: MINUTES[slot.id]
  };
}

function chooseCard(date) {
  return {
    id: `${date}:club:choose`,
    kind: "game",
    gameId: "clubs",
    part: "choose",
    title: "Choose clubs",
    href: CATALOGUE,
    say: "Pick your clubs first: one music club, one art club, and one more. Then come back and tap I'm done.",
    goal: "Pick three clubs, then come back"
  };
}

function markDone(cards, state, date) {
  const day = state.days?.[date] || {};
  const done = new Set(day.done || []);
  const skipped = new Set(day.skipped || []);
  return cards.map((card) => ({
    ...card,
    done: done.has(card.id) || skipped.has(card.id),
    eased: false,
    skipped: skipped.has(card.id),
    skipNote: day.skipNotes?.[card.id]?.note || "",
    opened: Boolean(day.opened?.[card.id])
  }));
}

export function buildClubDay({ kidId, kid, date, weekday, state, classmates = [] }) {
  const missing = SLOTS.filter((slot) => !state.clubs?.[slot.id]);
  let cards = missing.length ? [chooseCard(date)] : [];
  for (const slot of SLOTS) {
    const pick = state.clubs?.[slot.id];
    if (pick && clubById(pick.club)) cards.push(clubCard(kidId, date, slot, pick, classmates));
  }
  cards = cards.map((card) => (card.kind === "game" ? { ...card, href: `${card.href}?kid=${encodeURIComponent(kidId)}&from=joyce` } : card));
  cards = markDone(cards, state, date);
  const order = ["choose", ...SLOTS.map((slot) => slot.id)];
  const parts = order
    .filter((id) => cards.some((card) => card.part === id))
    .map((id) => ({ id, title: id === "choose" ? "Choose clubs" : PART_TITLES[id], done: cards.filter((card) => card.part === id).every((card) => card.done) }));
  // Picking clubs alone doesn't finish Club Hour; the clubs appear once all three are picked.
  const complete = !missing.length && parts.length > 0 && parts.every((part) => part.done);
  const dose = { parts, complete };
  const names = cards.filter((card) => card.kind === "club").map((card) => clubById(card.clubId)?.title.toLowerCase());
  const list = names.length > 1 ? `${names.slice(0, -1).join(", ")}, and ${names.at(-1)}` : names[0] || "";
  return {
    kid: kidId,
    name: kid.name,
    color: kid.color,
    picture: kid.picture,
    date,
    weekday,
    rhythm: "clubs",
    session: "clubs",
    greeting: complete
      ? `Club Hour is done, ${kid.name}.`
      : missing.length
        ? `Hi ${kid.name}. It's Club Hour! Pick your clubs first.`
        : `Hi ${kid.name}. It's Club Hour! ${list[0].toUpperCase()}${list.slice(1)}.`,
    doneLine: `Club Hour is done, ${kid.name}! Go play.`,
    cards,
    dose,
    free: [],
    liveMinutesLeft: 0
  };
}

// A club card the child finished counts as one session of that club, once per day.
export function countClubSession(state, cardId, date) {
  const match = String(cardId).match(/:club:(music|art|more):([a-z-]+)$/);
  if (!match) return;
  const [, slot, club] = match;
  const pick = state.clubs?.[slot];
  if (!pick || pick.club !== club || pick.counted === date) return;
  state.clubs = { ...state.clubs, [slot]: { ...pick, sessions: (pick.sessions || 0) + 1, counted: date } };
}

export { SHELVES };
