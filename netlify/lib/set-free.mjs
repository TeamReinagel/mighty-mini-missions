// The child's view of the Set Free Map: four trails up one mountain, and the marks that fill them.
//
// The map itself (500 "can do" lines, preK to grade 5) is families/map/skill-map.mjs, and its
// SET_FREE list is the one definition of "set free": the grade 5 line of every skill strand plus
// learning on your own. Nothing here invents milestones; it only groups the map's strands into the
// four finish lines and keeps each child's marks.
//
// A mark is one of:
//   placed - assumed from a placement check: a line below the level the child placed at.
//   met    - shown: a placement rung the child passed, or a grown-up who saw it.
// Knowledge strands (science, history, the arts, practical life) are noticed, never quizzed. They
// are counted as discoveries and never gate anything.

import { LEVELS, MILESTONES, SET_FREE, STRANDS, milestone } from "../../families/map/skill-map.mjs";

export { SET_FREE };

export const TRAILS = [
  { id: "reading", name: "Reading", finish: "Reads to learn", strands: ["rf", "rc"], color: "#ff7a59" },
  { id: "writing", name: "Writing", finish: "Writes to be understood", strands: ["wr", "sl"], color: "#f2a93b" },
  { id: "math", name: "Math", finish: "Handles numbers", strands: ["nb", "op", "fr", "ms", "ge"], color: "#4a9bff" },
  { id: "own", name: "On my own", finish: "Learns on their own", strands: ["ln"], color: "#8b6cff" }
];

export const DISCOVERIES = [
  { id: "sc", name: "Science" },
  { id: "hg", name: "Places" },
  { id: "ar", name: "Art & music" },
  { id: "lf", name: "Home & life" }
];

// Placement checks cover two trails; their ladders point at lines in these strands.
export const PLACEMENT_SUBJECTS = { reading: "reading", math: "math" };

const LEVEL_IDS = LEVELS.map((l) => l.id);
const trailOfStrand = new Map(TRAILS.flatMap((t) => t.strands.map((s) => [s, t.id])));

export function emptyMap() {
  return { marks: {}, placement: {}, updated: null };
}

export function trailById(id) {
  return TRAILS.find((t) => t.id === id) || null;
}

export function trailOf(lineId) {
  const line = milestone(lineId);
  return line ? trailOfStrand.get(line.strand) || null : null;
}

const isMet = (map, id) => map.marks[id]?.state === "met" || map.marks[id]?.state === "placed";

/** Lines of one trail at one level, in map order. */
export function trailLines(trailId, levelId) {
  const trail = trailById(trailId);
  if (!trail) return [];
  return MILESTONES.filter((m) => m.level === levelId && trail.strands.includes(m.strand));
}

/**
 * Where a child stands on one trail.
 *   level   - the lowest level that still has a line not yet met (the child's frontier)
 *   met     - lines met at that level; total - lines at that level
 *   marked  - false when nothing on this trail has been marked or placed yet
 *   free    - true when every SET_FREE line on this trail is met (the flag is planted)
 */
export function trailStatus(map, trailId) {
  const trail = trailById(trailId);
  const all = MILESTONES.filter((m) => trail.strands.includes(m.strand));
  const marked = all.some((m) => map.marks[m.id]);
  const finishIds = SET_FREE.filter((id) => trail.strands.includes(milestone(id).strand));
  const free = finishIds.length > 0 && finishIds.every((id) => map.marks[id]?.state === "met");
  let level = LEVEL_IDS[LEVEL_IDS.length - 1];
  for (const id of LEVEL_IDS) {
    if (trailLines(trailId, id).some((m) => !isMet(map, m.id))) { level = id; break; }
  }
  const lines = trailLines(trailId, level);
  const met = lines.filter((m) => isMet(map, m.id)).length;
  return { id: trailId, level, met, total: lines.length, marked, free };
}

export function discoveries(map) {
  return DISCOVERIES.map((d) => ({
    ...d,
    found: MILESTONES.filter((m) => m.strand === d.id && map.marks[m.id]?.state === "met").length
  }));
}

export function isSetFree(map) {
  return SET_FREE.every((id) => map.marks[id]?.state === "met");
}

/** Everything the mountain page needs, in one object. */
export function mountain(map) {
  return {
    trails: TRAILS.map((t) => ({ ...t, ...trailStatus(map, t.id) })),
    discoveries: discoveries(map),
    setFree: isSetFree(map),
    placement: map.placement
  };
}

/**
 * Save a placement check. `level` is where the child should start; `evidence` lists the map lines
 * behind the rungs the child passed. Lines below `level` on that trail become "placed"; evidence
 * lines become "met". A mark that is already "met" is never lowered.
 */
export function applyPlacement(map, { subject, level, evidence = [], at }) {
  const trailId = PLACEMENT_SUBJECTS[subject];
  if (!trailId) throw new Error("Placement covers reading and math.");
  if (!LEVEL_IDS.includes(level)) throw new Error("That level is not on the map.");
  const trail = trailById(trailId);
  const below = LEVEL_IDS.slice(0, LEVEL_IDS.indexOf(level));
  const next = { ...map, marks: { ...map.marks }, placement: { ...map.placement } };
  for (const m of MILESTONES) {
    if (!trail.strands.includes(m.strand) || !below.includes(m.level)) continue;
    if (!next.marks[m.id]) next.marks[m.id] = { state: "placed", by: "placement", at };
  }
  for (const id of evidence) {
    if (trailOf(id) !== trailId) continue;
    next.marks[id] = { state: "met", by: "placement", at };
  }
  next.placement[subject] = { level, at };
  next.updated = at;
  return next;
}

/** A starting point from map-starts.mjs: grades below each trail's level are placed, listed lines met.
 *  Applied once; never lowers an existing mark. */
export function applyStart(map, start, at) {
  const next = { ...map, marks: { ...map.marks }, start: { date: start.date, at } };
  for (const [trailId, level] of Object.entries(start.levels || {})) {
    const trail = trailById(trailId);
    if (!trail || !LEVEL_IDS.includes(level)) continue;
    const below = LEVEL_IDS.slice(0, LEVEL_IDS.indexOf(level));
    for (const m of MILESTONES) {
      if (trail.strands.includes(m.strand) && below.includes(m.level) && !next.marks[m.id]) {
        next.marks[m.id] = { state: "placed", by: "start", at };
      }
    }
  }
  for (const id of start.met || []) {
    if (trailOf(id) && next.marks[id]?.state !== "met") next.marks[id] = { state: "met", by: "start", at };
  }
  next.updated = at;
  return next;
}

/** A grown-up's marks: { lineId: true | false }. True marks a line met; false clears it. */
export function applyMarks(map, changes, at) {
  const next = { ...map, marks: { ...map.marks } };
  for (const [id, yes] of Object.entries(changes || {})) {
    if (!milestone(id)) continue;
    if (yes) next.marks[id] = { state: "met", by: "grown-up", at };
    else delete next.marks[id];
  }
  next.updated = at;
  return next;
}

/** Lines that are met now and were not in `seen`, newest first. These drive the progress pop-up. */
export function newlyLit(map, seen = []) {
  const known = new Set(seen);
  return Object.entries(map.marks)
    .filter(([id, mark]) => mark.state === "met" && !known.has(id) && trailOf(id))
    .sort((a, b) => String(b[1].at || "").localeCompare(String(a[1].at || "")))
    .map(([id]) => id);
}

export function litIds(map) {
  return Object.entries(map.marks).filter(([, mark]) => mark.state === "met").map(([id]) => id);
}

export function strandName(id) {
  return STRANDS.find((s) => s.id === id)?.name || id;
}
