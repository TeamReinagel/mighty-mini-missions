// Saving game answers for /api/progress. Each sync is one blob, events/<UTC day>/<received ms>-<id>.
// Joyce's card check (playedSince in classroom.mjs) reads the received time from the key.
import { demoContext } from "./demo.mjs";

export const MAX_EVENTS = 500;
const clip = (v, n) => (v == null ? "" : String(v).slice(0, n));

export function clean(e, now) {
  if (!e || typeof e !== "object" || !e.game || !e.skill) return null;
  const t = Date.parse(e.t);
  const extraJson = e.extra && typeof e.extra === "object" ? JSON.stringify(e.extra) : "";
  const extra = extraJson && extraJson.length <= 1000 ? JSON.parse(extraJson) : undefined;
  return {
    id: clip(e.id, 64) || crypto.randomUUID(),
    // Tablet clocks can drift; fall back to the server time for anything implausible.
    t: Number.isFinite(t) && t <= now + 60_000 && t > now - 90 * 864e5 ? new Date(t).toISOString() : new Date(now).toISOString(),
    kid: clip(e.kid, 64) || "unknown",
    kidName: clip(e.kidName, 64),
    game: clip(e.game, 40),
    skill: clip(e.skill, 120),
    item: clip(e.item, 160),
    correct: typeof e.correct === "boolean" ? e.correct : null,
    extra
  };
}

/**
 * Save one sync. With a demo id (Settings → Demo), the answers go to that demo's sandbox and are
 * filed on the demo clock, so the demo board's "I'm done" check finds them and nothing real changes.
 */
export async function saveEvents({ store, env = {}, body = {}, now = Date.now() }) {
  const demo = demoContext({ store, env, body, now: new Date(now) });
  const at = demo ? demo.now.getTime() : now;
  const events = (Array.isArray(body?.events) ? body.events : [])
    .slice(0, MAX_EVENTS)
    .map((e) => {
      try {
        const cleaned = clean(e, now);
        return cleaned && demo ? { ...cleaned, t: new Date(at).toISOString() } : cleaned;
      } catch {
        return null;
      }
    })
    .filter(Boolean);
  if (!events.length) return { saved: 0 };
  const day = new Date(at).toISOString().slice(0, 10);
  const key = `events/${day}/${at}-${crypto.randomUUID()}`;
  await (demo ? demo.store : store).setJSON(key, events);
  return { saved: events.length, key, demo: Boolean(demo) };
}
