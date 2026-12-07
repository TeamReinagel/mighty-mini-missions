// The look and words of Dump Truck. The rules (which loads, how a load is judged, what a miss
// says) live in count.mjs and app.mjs. A second skin replaces only this file.
// This one: a yellow dump truck at a dirt yard. Rocks land in the bed in rows of five, and every
// load he gets right fills a hole in the road at the top.

const NS = "http://www.w3.org/2000/svg";
const ROCK_FILL = ["#9a9ca3", "#a8968a", "#868b94", "#b0a79c"];
// Three rock outlines around (0, 0), about 52 across, so neighbors read as separate rocks.
const ROCK_PATH = [
  "M-24 6 C-26 -10 -14 -22 2 -22 C16 -22 26 -12 25 2 C24 16 12 22 -2 22 C-16 22 -23 16 -24 6Z",
  "M-22 10 C-27 -4 -18 -20 -4 -22 C10 -24 24 -16 25 -2 C26 12 16 21 2 22 C-10 23 -19 19 -22 10Z",
  "M-25 2 C-24 -14 -10 -21 4 -21 C18 -21 26 -8 24 6 C22 18 10 23 -4 22 C-18 21 -26 14 -25 2Z"
];

function svg(tag, attrs = {}, text) {
  const node = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  if (text != null) node.textContent = text;
  return node;
}

/** One rock as an SVG group at (x, y). Shape and color come from its place, so a redraw matches. */
export function rock(i, x, y, scale = 1) {
  const g = svg("g", { class: "rock", transform: `translate(${x} ${y}) rotate(${[-8, 6, -3, 10, -12][i % 5]}) scale(${scale})` });
  g.append(
    svg("path", { d: ROCK_PATH[i % 3], fill: ROCK_FILL[(i * 7) % 4], stroke: "#4b4e57", "stroke-width": 3, "stroke-linejoin": "round" }),
    svg("path", { d: "M-12 -10 C-6 -15 4 -16 10 -12", fill: "none", stroke: "rgba(255,255,255,.55)", "stroke-width": 4, "stroke-linecap": "round" }),
    svg("path", { d: "M4 6 L10 12", stroke: "rgba(60,60,70,.45)", "stroke-width": 2.5, "stroke-linecap": "round" })
  );
  return g;
}

// Where rock i sits in the bed: rows of five, the bottom row first.
const COLS = [74, 130, 186, 242, 298];
export function rockSpot(i) {
  return [COLS[i % 5] + (Math.floor(i / 5) % 2 ? 6 : 0), 170 - Math.floor(i / 5) * 42];
}

export const SKIN = {
  title: "Dump Truck",
  background: "./assets/bg.svg",
  prize: "./assets/icon.svg",

  say: {
    right: ["Beep beep! Hole filled.", "Dump! The hole is filled.", "Rumble rumble. Filled!", "Another hole filled!"],
    kept: ["You got it. Hole filled.", "There it goes. Hole filled."],
    roundDone: "The road is all fixed!",
    nextOpen: "Bigger loads are ready.",
    hintLabel: "Count with me"
  },

  /** The road at the top, with one hole for each load in the round. */
  goal(total) {
    const wrap = document.createElement("div");
    wrap.className = "goal road-goal";
    const pic = svg("svg", { viewBox: "0 0 360 96", role: "img", "aria-label": `A road with ${total} holes` });
    pic.append(
      svg("rect", { x: 0, y: 22, width: 360, height: 56, rx: 10, fill: "#5d6470" }),
      svg("path", { d: "M8 50 H352", stroke: "#ffd23f", "stroke-width": 4, "stroke-dasharray": "18 14" })
    );
    const at = Array.from({ length: total }, (_, i) => 30 + (300 * i) / Math.max(1, total - 1));
    at.forEach((x, index) => {
      const g = svg("g", { class: "hole", "data-index": index });
      g.append(svg("ellipse", { class: "pit", cx: x, cy: 50, rx: 22, ry: 15, fill: "#3a2a1f", stroke: "#2a1d14", "stroke-width": 2 }));
      pic.append(g);
    });
    wrap.append(pic);
    wrap._spots = at;
    return wrap;
  },

  fill(goal, index, _piece, { still } = {}) {
    const g = goal.querySelector(`.hole[data-index="${index}"]`);
    if (!g) return;
    const x = goal._spots[index];
    g.replaceChildren(
      svg("ellipse", { cx: x, cy: 50, rx: 24, ry: 16, fill: "#9a9ca3", stroke: "#4b4e57", "stroke-width": 2 }),
      ...[[-10, -4], [2, -7], [11, 1], [-4, 6], [8, 8]].map(([dx, dy]) => svg("circle", { cx: x + dx, cy: 50 + dy, r: 3.2, fill: "#6d7079" }))
    );
    g.style.transformOrigin = `${x}px 50px`;
    if (!still) g.classList.add("fresh");
  },

  /** The truck, facing right, with `loaded` rocks in the bed and the order's number on its sign. */
  truck(loaded, need, { fresh = -1, counted = 0 } = {}) {
    const pic = svg("svg", { viewBox: "0 0 520 300", class: "truck-pic", role: "img", "aria-label": "The dump truck" });
    pic.append(
      svg("ellipse", { cx: 260, cy: 284, rx: 240, ry: 12, fill: "rgba(40,30,20,.25)" }),
      // Bed: a back wall the rocks sit in front of.
      svg("path", { d: "M26 104 L340 104 L332 214 L40 214 Z", fill: "#d99600", stroke: "#8a5d00", "stroke-width": 5, "stroke-linejoin": "round" })
    );
    for (let i = 0; i < loaded; i += 1) {
      const [x, y] = rockSpot(i);
      const g = rock(i, x, y);
      if (i === fresh) g.classList.add("fresh");
      if (i < counted) {
        g.classList.add("counted");
        g.append(svg("circle", { cx: 0, cy: 0, r: 14, fill: "#fff", stroke: "#241c33", "stroke-width": 2.5 }), svg("text", { x: 0, y: 7, "text-anchor": "middle", "font-size": 20, "font-weight": 900, fill: "#241c33" }, String(i + 1)));
      }
      pic.append(g);
    }
    pic.append(
      // Front of the bed, low, so the whole bottom row shows.
      svg("path", { d: "M30 196 L338 196 L333 232 L39 232 Z", fill: "#f6b400", stroke: "#8a5d00", "stroke-width": 5, "stroke-linejoin": "round" }),
      svg("path", { d: "M70 213 H300", stroke: "#c98a00", "stroke-width": 5, "stroke-linecap": "round" }),
      // Frame and cab.
      svg("rect", { x: 22, y: 224, width: 470, height: 22, rx: 8, fill: "#3b3f47" }),
      svg("path", { d: "M352 236 L352 128 Q352 112 368 112 L430 112 Q446 112 456 130 L488 182 Q494 192 494 204 L494 236 Z", fill: "#f6b400", stroke: "#8a5d00", "stroke-width": 5, "stroke-linejoin": "round" }),
      svg("path", { d: "M372 130 L428 130 Q436 130 441 138 L466 180 L372 180 Z", fill: "#bfe6ff", stroke: "#5a6a7a", "stroke-width": 4, "stroke-linejoin": "round" }),
      svg("rect", { x: 482, y: 204, width: 22, height: 14, rx: 4, fill: "#ffe8a3", stroke: "#8a5d00", "stroke-width": 3 })
    );
    for (const cx of [104, 250, 424]) {
      pic.append(
        svg("circle", { cx, cy: 250, r: 34, fill: "#2b2d33" }),
        svg("circle", { cx, cy: 250, r: 15, fill: "#c9ccd3", stroke: "#2b2d33", "stroke-width": 3 })
      );
    }
    // The order card on a pole over the cab: what the truck needs stays in the picture.
    pic.append(
      svg("rect", { x: 406, y: 84, width: 6, height: 30, fill: "#3b3f47" }),
      svg("rect", { class: "order", x: 366, y: 6, width: 86, height: 82, rx: 16, fill: "#ffffff", stroke: "#241c33", "stroke-width": 4 }),
      svg("text", { x: 409, y: need >= 10 ? 66 : 70, "text-anchor": "middle", "font-size": need >= 10 ? 50 : 64, "font-weight": 900, fill: "#241c33" }, String(need))
    );
    return pic;
  },

  /** The rock pile he taps to load one rock. */
  pile() {
    const pic = svg("svg", { viewBox: "0 0 150 110", class: "pile-pic", "aria-hidden": "true" });
    pic.append(svg("ellipse", { cx: 75, cy: 100, rx: 70, ry: 9, fill: "rgba(40,30,20,.3)" }));
    [[28, 84], [70, 88], [114, 84], [48, 54], [94, 56], [72, 26]].forEach(([x, y], i) => pic.append(rock(i + 1, x, y, 0.92)));
    return pic;
  }
};
