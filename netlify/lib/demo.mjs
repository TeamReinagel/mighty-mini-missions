// Demo mode (Stephanie, 2026-12-19): show a grown-up the next school day's board without touching
// the children's real progress. Settings → Demo on the home screen saves a demo id on the device,
// and every /api/classroom call from that device carries it as `demo`.
//
// In a demo:
//   - The day is the next school day after today (Saturday → Monday), at mid-morning, so the
//     morning board shows rather than Club Hour.
//   - Reads fall through to the real store, so the board is the one Joyce has planned for that day.
//   - Every write goes under demo/<id>/ instead: mastery, the day's pinned board, done cards,
//     progress events, and cached audio. Friday's report and the real board never see them.
//     Turning Demo on again makes a new id, which starts a fresh demo.
//   - School breaks are hidden, so a planned day off still shows real cards.
//   - Slack cheers are off.

import { localDate, weekdayIndex } from "./classroom.mjs";

const BREAKS_KEY = "joyce/breaks.json";
const DEMO_ID = /^[a-z0-9-]{8,40}$/;
const SLACK_KEYS = ["JOYCE_CHEER_CHANNEL", "SLACK_BOT_TOKEN", "SLACK_WEBHOOK_URL"];

export function demoId(body = {}) {
  const id = String(body.demo || "").toLowerCase();
  return DEMO_ID.test(id) ? id : "";
}

/** The next Monday–Friday after today's date (YYYY-MM-DD) in the family's time zone. */
export function nextSchoolDay(env = {}, now = new Date()) {
  const [y, m, d] = localDate(env, now).split("-").map(Number);
  for (let add = 1; add <= 7; add += 1) {
    const date = new Date(Date.UTC(y, m - 1, d + add)).toISOString().slice(0, 10);
    const weekday = weekdayIndex(date);
    if (weekday >= 1 && weekday <= 5) return date;
  }
  return localDate(env, now);
}

/** A copy-on-write view of a Blobs store: reads see demo writes first, then the real store. */
export function demoStore(store, id) {
  const pre = `demo/${id}/`;
  return {
    async get(key, opts) {
      if (key === BREAKS_KEY) return null;
      const mine = await store.get(pre + key, opts);
      if (mine !== null && mine !== undefined) return mine;
      return store.get(key, opts);
    },
    set: (key, value, opts) => store.set(pre + key, value, opts),
    setJSON: (key, value, opts) => store.setJSON(pre + key, value, opts),
    async delete(key) {
      if (typeof store.delete === "function") await store.delete(pre + key);
    },
    async list(options = {}) {
      const prefix = options.prefix || "";
      const [real, mine] = await Promise.all([store.list({ ...options, prefix }), store.list({ ...options, prefix: pre + prefix })]);
      const keys = new Set((real?.blobs || []).map((blob) => blob.key).filter((key) => !key.startsWith("demo/")));
      for (const blob of mine?.blobs || []) keys.add(blob.key.slice(pre.length));
      return { blobs: [...keys].map((key) => ({ key })), directories: [] };
    }
  };
}

/** What /api/classroom runs with for a demo call, or null for a normal one. */
export function demoContext({ store, env = {}, body = {}, now = new Date() }) {
  const id = demoId(body);
  if (!id) return null;
  const quiet = { ...env };
  for (const key of SLACK_KEYS) delete quiet[key];
  const date = nextSchoolDay(env, now);
  // 16:00 UTC is mid-morning in U.S. time zones: after midnight, well before Club Hour.
  return { id, date, store: demoStore(store, id), env: quiet, now: new Date(`${date}T16:00:00Z`) };
}
