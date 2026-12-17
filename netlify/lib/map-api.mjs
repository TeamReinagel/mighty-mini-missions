// /api/map: each child's marks on the Set Free Map, kept in the "progress" blob store.
//
//   { action: "get", kid }                                   -> the mountain, marks, and newly lit lines
//   { action: "placement", kid, subject, level, evidence }  -> save a placement check
//   { action: "mark", kid, changes: { lineId: true|false } } -> a grown-up's marks
//   { action: "seen", kid, ids }                             -> lines the child has been shown in a pop-up

import { KIDS } from "./kids.mjs";
import { STARTS } from "./map-starts.mjs";
import { applyMarks, applyPlacement, applyStart, emptyMap, litIds, mountain, newlyLit } from "./set-free.mjs";

const key = (kid) => `map/${kid}.json`;
const seenKey = (kid) => `map/${kid}-seen.json`;

export async function handleMap({ store, body = {}, now = new Date() }) {
  const kid = String(body.kid || "");
  if (!KIDS.some((k) => k.id === kid)) return { status: 400, body: { error: "Pick a child first." } };
  const action = String(body.action || "get");
  const at = now.toISOString();
  let map = { ...emptyMap(), ...((await store.get(key(kid), { type: "json" })) || {}) };
  // The confirmed starting point goes on before anything else, and before the pop-up baseline.
  if (!map.start && STARTS[kid]) {
    map = applyStart(map, STARTS[kid], at);
    await store.setJSON(key(kid), map);
  }
  const seenSaved = await store.get(seenKey(kid), { type: "json" });

  if (action === "get") {
    // The first look sets the baseline quietly, so old marks never arrive as a burst of pop-ups.
    let seen = seenSaved?.ids;
    if (!Array.isArray(seen)) {
      seen = litIds(map);
      await store.setJSON(seenKey(kid), { ids: seen });
    }
    return { status: 200, body: { kid, ...mountain(map), marks: map.marks, fresh: newlyLit(map, seen) } };
  }

  if (action === "seen") {
    const ids = new Set([...(seenSaved?.ids || litIds(map)), ...(Array.isArray(body.ids) ? body.ids.map(String) : [])]);
    await store.setJSON(seenKey(kid), { ids: [...ids] });
    return { status: 200, body: { ok: true } };
  }

  let next;
  try {
    if (action === "placement") {
      next = applyPlacement(map, {
        subject: String(body.subject || ""),
        level: String(body.level || ""),
        evidence: Array.isArray(body.evidence) ? body.evidence.map(String) : [],
        at
      });
    } else if (action === "mark") {
      next = applyMarks(map, body.changes && typeof body.changes === "object" ? body.changes : {}, at);
    } else {
      return { status: 400, body: { error: "Unknown action." } };
    }
  } catch (err) {
    return { status: 400, body: { error: err.message } };
  }
  await store.setJSON(key(kid), next);
  return { status: 200, body: { kid, ...mountain(next), marks: next.marks } };
}
