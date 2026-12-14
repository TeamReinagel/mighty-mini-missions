// Generates wobbly, skewed, kid-like versions of each letter and checks how often the
// matcher accepts the right letter and wrongly accepts a different one.
// Run: node chalk-trail/tools/tune.mjs  (about a minute)
import { SHAPES, judge, LIMITS, mirror } from "../letters.mjs";

let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const r = (a, b) => a + (b - a) * rnd();

function densify(stroke, step = 3) {
  const out = [stroke[0]];
  for (let i = 1; i < stroke.length; i++) {
    const [x0, y0] = stroke[i - 1], [x1, y1] = stroke[i];
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / step));
    for (let k = 1; k <= n; k++) out.push([x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n]);
  }
  return out;
}

function kidify(strokes, mess) {
  const sx = r(1 - 0.3 * mess, 1 + 0.3 * mess), sy = r(1 - 0.2 * mess, 1 + 0.2 * mess);
  const shear = r(-0.25, 0.25) * mess, rot = (r(-14, 14) * mess * Math.PI) / 180;
  const ph = r(0, 6), amp = 4 * mess;
  return strokes.map((s) => {
    const off = [r(-7, 7) * mess, r(-7, 7) * mess]; // strokes don't quite meet
    let d = densify(s).map(([x, y], i) => {
      let X = x * sx + y * shear, Y = y * sy;
      const c = Math.cos(rot), si = Math.sin(rot);
      [X, Y] = [X * c - Y * si, X * si + Y * c];
      X += off[0] + amp * Math.sin(i / 5 + ph) + r(-1.5, 1.5) * mess;
      Y += off[1] + amp * Math.cos(i / 6 + ph) + r(-1.5, 1.5) * mess;
      return [X, Y];
    });
    if (rnd() < 0.3) d = d.reverse(); // drawn the other way
    if (rnd() < 0.3 * mess) d = d.slice(0, Math.ceil(d.length * r(0.8, 1))); // stopped short
    return d;
  });
}

const letters = Object.keys(SHAPES);
for (const mess of [0.6, 1.0, 1.4]) {
  let right = 0, rightN = 0, mirOk = 0, mirN = 0, falseAcc = 0, falseN = 0, eRight = 0;
  const missBy = {}, confusions = {};
  for (const L of letters) {
    for (let t = 0; t < 8; t++) {
      const v = SHAPES[L][t % SHAPES[L].length];
      const ink = kidify(v, mess);
      const res = judge(ink, L);
      rightN++; if (res.ok) right++; else missBy[L] = (missBy[L] || 0) + 1;
      if (judge(ink, L, { eased: true }).ok) eRight++;
      if (t < 3) { mirN++; if (judge(kidify(mirror(v), mess), L).ok) mirOk++; }
      // the child wrote L but was asked for another letter
      for (const T of letters) {
        if (T === L || t > 1) continue;
        falseN++;
        if (judge(ink, T).ok) { falseAcc++; const k = `${L}→${T}`; confusions[k] = (confusions[k] || 0) + 1; }
      }
    }
  }
  console.log(`mess ${mess}: right accepted ${(100 * right / rightN).toFixed(1)}%  eased ${(100 * eRight / rightN).toFixed(1)}%  mirrored accepted ${(100 * mirOk / mirN).toFixed(1)}%  wrong letter accepted ${(100 * falseAcc / falseN).toFixed(2)}%`);
  console.log("  misses:", JSON.stringify(missBy));
  console.log("  confusions:", JSON.stringify(Object.entries(confusions).sort((a, b) => b[1] - a[1]).slice(0, 14)));
}
// scribble: random squiggle should be rejected for every letter
let scribOk = 0, scribN = 0;
for (let t = 0; t < 15; t++) {
  const pts = [[50, 50]];
  for (let i = 0; i < 60; i++) pts.push([pts[i][0] + r(-14, 14), pts[i][1] + r(-14, 14)]);
  for (const T of letters) { scribN++; if (judge([pts], T).ok) scribOk++; }
}
console.log(`scribble accepted ${(100 * scribOk / scribN).toFixed(1)}%  limits`, LIMITS);
