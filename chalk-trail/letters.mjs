// Chalk Trail's letter checker: capital-letter shapes and a point-cloud matcher.
// Pure module (no DOM), used by the game, its tests, and tools/tune.mjs.
// Coordinates: x right, y down, letters about 0–80 wide and 0–100 tall.
// Each letter has one or more variants; each variant is a list of strokes in the order a hand
// draws them (used for the model animation; the matcher ignores order and direction).
function arc(cx, cy, rx, ry, a0, a1, n = 24) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = ((a0 + (a1 - a0) * (i / n)) * Math.PI) / 180;
    pts.push([cx + rx * Math.cos(a), cy - ry * Math.sin(a)]);
  }
  return pts;
}
const cat = (...parts) => parts.flat();

export const SHAPES = {
  A: [[[[35, 0], [0, 100]], [[35, 0], [70, 100]], [[14, 62], [56, 62]]]],
  B: [[[[0, 0], [0, 100]], cat([[0, 0]], arc(0, 25, 45, 25, 90, -90), [[0, 50]]), cat(arc(0, 75, 55, 25, 90, -90))]],
  C: [[arc(42, 50, 42, 50, 45, 315)]],
  D: [[[[0, 0], [0, 100]], arc(0, 50, 65, 50, 90, -90)]],
  E: [[[[0, 0], [0, 100]], [[0, 0], [55, 0]], [[0, 50], [45, 50]], [[0, 100], [55, 100]]]],
  F: [[[[0, 0], [0, 100]], [[0, 0], [55, 0]], [[0, 50], [45, 50]]]],
  G: [[cat(arc(42, 50, 42, 50, 45, 360)), [[84, 55], [48, 55]]], [cat(arc(42, 50, 42, 50, 45, 360), [[84, 100]])]],
  H: [[[[0, 0], [0, 100]], [[60, 0], [60, 100]], [[0, 50], [60, 50]]]],
  I: [[[[30, 0], [30, 100]]], [[[30, 0], [30, 100]], [[0, 0], [60, 0]], [[0, 100], [60, 100]]]],
  J: [[cat([[55, 0]], arc(28, 72, 27, 28, 360, 180))], [[[20, 0], [80, 0]], cat([[55, 0]], arc(28, 72, 27, 28, 360, 180))]],
  K: [[[[0, 0], [0, 100]], [[60, 0], [0, 55]], [[16, 42], [60, 100]]], [[[0, 0], [0, 100]], [[60, 0], [0, 50], [60, 100]]]],
  L: [[[[0, 0], [0, 100], [55, 100]]]],
  M: [[[[0, 100], [0, 0], [38, 65], [76, 0], [76, 100]]], [[[0, 100], [12, 0], [38, 70], [64, 0], [76, 100]]]],
  N: [[[[0, 100], [0, 0], [60, 100], [60, 0]]]],
  O: [[arc(42, 50, 42, 50, 90, 450)]],
  P: [[[[0, 0], [0, 100]], cat([[0, 0]], arc(0, 27, 50, 27, 90, -90))]],
  Q: [[arc(42, 50, 42, 50, 90, 450), [[50, 70], [88, 106]]]],
  R: [[[[0, 0], [0, 100]], cat([[0, 0]], arc(0, 27, 50, 27, 90, -90)), [[14, 54], [60, 100]]]],
  S: [[cat(arc(32, 25, 32, 25, 20, 270, 18), arc(32, 75, 32, 25, 90, -160, 18))]],
  T: [[[[0, 0], [64, 0]], [[32, 0], [32, 100]]]],
  U: [[cat([[0, 0]], arc(32, 64, 32, 36, 180, 360), [[64, 0]])]],
  V: [[[[0, 0], [36, 100], [72, 0]]]],
  W: [[[[0, 0], [20, 100], [42, 25], [64, 100], [84, 0]]]],
  X: [[[[0, 0], [64, 100]], [[64, 0], [0, 100]]]],
  Y: [[[[0, 0], [32, 50]], [[64, 0], [32, 50]], [[32, 50], [32, 100]]], [[[0, 0], [32, 50]], [[64, 0], [0, 100]]]],
  Z: [[[[0, 0], [64, 0], [0, 100], [64, 100]]]]
};

// ---------- $P point-cloud matcher (Vatavu, Anthony & Wobbrock 2012) ----------
const N = 40;

function toPoints(strokes) {
  const pts = [];
  strokes.forEach((s, id) => s.forEach(([x, y]) => pts.push({ x, y, id })));
  return pts;
}
function pathLen(pts) {
  let d = 0;
  for (let i = 1; i < pts.length; i++) if (pts[i].id === pts[i - 1].id) d += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  return d;
}
function resample(input, n) {
  const pts = input.map((p) => ({ ...p }));
  const I = pathLen(pts) / (n - 1);
  if (!I) return Array.from({ length: n }, () => ({ ...pts[0] }));
  let D = 0;
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    if (pts[i].id !== pts[i - 1].id) continue;
    const d = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    if (D + d >= I) {
      const t = (I - D) / d;
      const q = { x: pts[i - 1].x + t * (pts[i].x - pts[i - 1].x), y: pts[i - 1].y + t * (pts[i].y - pts[i - 1].y), id: pts[i].id };
      out.push(q);
      pts.splice(i, 0, q);
      D = 0;
    } else D += d;
  }
  while (out.length < n) out.push({ ...pts[pts.length - 1] });
  return out.slice(0, n);
}
function normalize(pts) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of pts) { minX = Math.min(minX, p.x); minY = Math.min(minY, p.y); maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y); }
  const size = Math.max(maxX - minX, maxY - minY) || 1;
  let cx = 0, cy = 0;
  const scaled = pts.map((p) => ({ x: (p.x - minX) / size, y: (p.y - minY) / size, id: p.id }));
  scaled.forEach((p) => { cx += p.x; cy += p.y; });
  cx /= scaled.length; cy /= scaled.length;
  return scaled.map((p) => ({ x: p.x - cx, y: p.y - cy, id: p.id }));
}
function cloud(strokes) {
  return normalize(resample(toPoints(strokes), N));
}
// How much ink for the letter's size: total stroke length over the larger box side.
function inkRatio(strokes) {
  const pts = toPoints(strokes);
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of pts) { minX = Math.min(minX, p.x); minY = Math.min(minY, p.y); maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y); }
  return pathLen(pts) / (Math.max(maxX - minX, maxY - minY) || 1);
}
function cloudDistance(a, b, start) {
  const matched = new Array(a.length).fill(false);
  let sum = 0, i = start;
  do {
    let min = Infinity, idx = -1;
    for (let j = 0; j < b.length; j++) {
      if (matched[j]) continue;
      const d = Math.hypot(a[i].x - b[j].x, a[i].y - b[j].y);
      if (d < min) { min = d; idx = j; }
    }
    matched[idx] = true;
    const weight = 1 - ((i - start + a.length) % a.length) / a.length;
    sum += weight * min;
    i = (i + 1) % a.length;
  } while (i !== start);
  return sum;
}
function greedy(a, b) {
  const step = Math.floor(Math.sqrt(a.length));
  let min = Infinity;
  for (let i = 0; i < a.length; i += step) min = Math.min(min, cloudDistance(a, b, i), cloudDistance(b, a, i));
  return min;
}

export const mirror = (strokes) => strokes.map((s) => s.map(([x, y]) => [-x, y]));

// Built once: every variant, plus a mirrored copy (a reversed letter still counts).
const TEMPLATES = [];
for (const [letter, variants] of Object.entries(SHAPES)) {
  for (const v of variants) {
    TEMPLATES.push({ letter, mirrored: false, cloud: cloud(v), ink: inkRatio(v) });
    TEMPLATES.push({ letter, mirrored: true, cloud: cloud(mirror(v)), ink: inkRatio(v) });
  }
}

// Tuned in tune.mjs on kid-like synthetic letters. `ease` loosens both limits a little.
export const LIMITS = { most: 15, margin: 1.2, ease: 1.2, ink: 2.1 };

// ink: array of strokes, each an array of [x, y]. Returns the verdict and what it was close to.
export function judge(ink, target, { eased = false } = {}) {
  const strokes = ink.filter((s) => s.length > 0).map((s) => (s.length === 1 ? [s[0], [s[0][0] + 0.5, s[0][1] + 0.5]] : s));
  const pts = strokes.flat();
  if (!pts.length) return { ok: false, empty: true };
  const c = cloud(strokes);
  const best = {};
  for (const t of TEMPLATES) {
    if (t.mirrored && t.letter !== target) continue; // only the asked-for letter may be backwards
    const d = greedy(c, t.cloud);
    if (!(t.letter in best) || d < best[t.letter]) best[t.letter] = d;
  }
  const mine = best[target];
  let other = Infinity, otherLetter = "";
  for (const [l, d] of Object.entries(best)) if (l !== target && d < other) { other = d; otherLetter = l; }
  const k = eased ? LIMITS.ease : 1;
  const most = Math.max(...TEMPLATES.filter((t) => t.letter === target).map((t) => t.ink));
  const scribble = inkRatio(strokes) > most * LIMITS.ink;
  const ok = !scribble && mine <= LIMITS.most * k && mine <= other * LIMITS.margin * k;
  const ranked = Object.entries(best).sort((a, b) => a[1] - b[1]).slice(0, 4);
  return { ok, mine, other, otherLetter, ranked, scribble };
}


// Free writing (no letter asked): the closest letter, if the ink passes for it.
export function readLetter(ink) {
  const first = judge(ink, "O");
  if (first.empty || !first.ranked?.length) return null;
  const guess = first.ranked[0][0];
  const check = guess === "O" ? first : judge(ink, guess);
  return check.ok ? guess : null;
}
