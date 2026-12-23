// Lined paper a child writes on, on the screen. Used by My Writing (/writing-pad/) and by Joyce's
// writing card (classroom.js). The three papers match the printed ones in ./index.html: a solid top
// line, a dashed middle line, a solid bottom line, and room under each row for tails (g, j, p, q, y).
//
// A page keeps the size it was made at, in screen pixels, and is scaled to fit wherever it is shown,
// so turning the tablet never moves the writing off its lines.

export const PAPERS = {
  big: { label: "Big boxes", row: 180, box: 150 },
  small: { label: "Small boxes", row: 118, box: 110 },
  lines: { label: "Lines", row: 78, box: 0 }
};
const TAIL = 0.42; // space under a row, as a share of its height
const MARGIN = 14;

export const COLORS = ["#2b2a33", "#2f6fde", "#d6423b", "#23854b", "#7c4fd0"];

/** Where the rows and boxes go on a page this big. `boxes` asks for at least that many in a row;
 *  `rows` makes an exact number of rows (the page is then as tall as they need). */
export function ruling(paper, w, h, { boxes = 0, rows = 0 } = {}) {
  const spec = PAPERS[paper] || PAPERS.lines;
  const left = MARGIN, right = w - MARGIN, wide = right - left;
  let row = spec.row, count = 0;
  if (spec.box) {
    count = Math.max(boxes, 2, Math.round(wide / spec.box));
    row = Math.min(row, (wide / count) * (spec.row / spec.box));
  }
  // Rows may shrink a little when that fits one more on the page.
  const fit = rows || Math.max(1, Math.floor((h - MARGIN * 2) / (row * (1 + TAIL) * 0.86)));
  if (!rows) row = Math.min(row, (h - MARGIN * 2) / fit / (1 + TAIL));
  const step = row * (1 + TAIL);
  const height = rows ? rows * step + MARGIN * 2 : h;
  // Leftover space is shared out between the rows, so the page fills the screen.
  const gap = (height - MARGIN * 2) / fit;
  const tops = Array.from({ length: fit }, (_, i) => MARGIN + i * gap);
  return { left, right, row, tops, boxW: count ? wide / count : 0, boxes: count, height };
}

export function newPage({ paper = "lines", w, h = 0, boxes = 0, rows = 0, title = "" }) {
  const rule = ruling(paper, w, h, { boxes, rows });
  const now = Date.now();
  return {
    id: `${now.toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    paper, w: Math.round(w), h: Math.round(rule.height), boxes, rows, title, strokes: [], made: now, saved: now
  };
}

/** Has the child written anything that is still there to see? */
export const hasInk = (page) => Boolean(page?.strokes.some((s) => !s.erase));

export function drawLines(c, page) {
  const r = ruling(page.paper, page.w, page.h, page);
  c.save();
  c.fillStyle = "#fffefb";
  c.fillRect(0, 0, page.w, page.h);
  for (const top of r.tops) {
    c.setLineDash([]);
    c.lineWidth = 2;
    c.strokeStyle = "#6f86b8";
    c.beginPath();
    for (const y of [top, top + r.row]) { c.moveTo(r.left, y); c.lineTo(r.right, y); }
    for (let i = 0; i <= r.boxes && r.boxes; i += 1) { const x = r.left + i * r.boxW; c.moveTo(x, top); c.lineTo(x, top + r.row); }
    c.stroke();
    c.strokeStyle = "#9fb4d8";
    c.setLineDash([9, 8]);
    c.beginPath(); c.moveTo(r.left, top + r.row / 2); c.lineTo(r.right, top + r.row / 2); c.stroke();
  }
  c.restore();
}

const penWidth = (page) => Math.max(4, Math.min(9, ruling(page.paper, page.w, page.h, page).row / 20));

// Smooth curve through the midpoints. `from` lets a live stroke draw only its new part.
function drawStroke(c, s, width, from = 0) {
  const p = s.p, n = p.length / 2;
  c.globalCompositeOperation = s.erase ? "destination-out" : "source-over";
  c.strokeStyle = s.erase ? "#000" : s.color;
  c.lineWidth = s.erase ? width * 6 : width;
  c.lineCap = c.lineJoin = "round";
  const mid = (i) => [(p[i * 2 - 2] + p[i * 2]) / 2, (p[i * 2 - 1] + p[i * 2 + 1]) / 2];
  c.beginPath();
  if (n === 1) { c.moveTo(p[0], p[1]); c.lineTo(p[0] + 0.1, p[1] + 0.1); }
  else {
    const start = Math.max(1, from);
    c.moveTo(...(start === 1 ? [p[0], p[1]] : mid(start - 1)));
    for (let i = start; i < n; i += 1) c.quadraticCurveTo(p[i * 2 - 2], p[i * 2 - 1], ...mid(i));
    if (!s.live) c.lineTo(p[n * 2 - 2], p[n * 2 - 1]);
  }
  c.stroke();
  c.globalCompositeOperation = "source-over";
}

/** A still picture of a page, for My pages and for "look at your letters". */
export function pageImage(page, width) {
  const k = width / page.w;
  const sheet = document.createElement("canvas"), ink = document.createElement("canvas");
  for (const cv of [sheet, ink]) { cv.width = Math.round(page.w * k); cv.height = Math.round(page.h * k); cv.getContext("2d").scale(k, k); }
  drawLines(sheet.getContext("2d"), page);
  const pen = penWidth(page);
  for (const s of page.strokes) drawStroke(ink.getContext("2d"), s, pen);
  const c = sheet.getContext("2d");
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(ink, 0, 0);
  sheet.className = "pad-picture";
  return sheet;
}

/**
 * Puts a writable page inside `host`. A stylus writes and a resting palm is ignored once a pen has
 * been seen; a finger works when there is no pen. `onChange(page)` runs after each stroke.
 */
export function createPad(host, { onChange = () => {} } = {}) {
  const box = document.createElement("div");
  const lines = document.createElement("canvas"), ink = document.createElement("canvas");
  box.className = "pad-sheet";
  Object.assign(box.style, { position: "relative", touchAction: "none", userSelect: "none", webkitUserSelect: "none", webkitTouchCallout: "none" });
  for (const cv of [lines, ink]) { Object.assign(cv.style, { position: "absolute", inset: "0", width: "100%", height: "100%", touchAction: "none" }); box.append(cv); }
  ink.setAttribute("role", "img");
  ink.setAttribute("aria-label", "Writing paper");
  host.append(box);

  const pad = {
    page: null, tool: "pencil", color: COLORS[0], el: box,
    load(page) { live = null; pad.page = page; pad.fit(); },
    fit() {
      const page = pad.page;
      if (!page) return;
      const wide = host.clientWidth, tall = host.dataset.fit === "width" ? Infinity : host.clientHeight;
      if (!wide || !tall) return;
      scale = Math.min(wide / page.w, tall / page.h);
      box.style.width = `${page.w * scale}px`;
      box.style.height = `${page.h * scale}px`;
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      for (const cv of [lines, ink]) {
        cv.width = Math.round(page.w * scale * dpr);
        cv.height = Math.round(page.h * scale * dpr);
        cv.getContext("2d").setTransform(cv.width / page.w, 0, 0, cv.height / page.h, 0, 0);
      }
      drawLines(lines.getContext("2d"), page);
      redraw();
    },
    undo() {
      if (!pad.page?.strokes.length) return;
      live = null;
      pad.page.strokes.pop();
      redraw();
      onChange(pad.page);
    },
    destroy() { watcher.disconnect(); box.remove(); }
  };
  let scale = 1, live = null, penSeen = false;

  function redraw() {
    const c = ink.getContext("2d");
    c.clearRect(0, 0, pad.page.w, pad.page.h);
    const width = penWidth(pad.page);
    for (const s of pad.page.strokes) drawStroke(c, s, width);
  }
  const round = (v) => Math.round(v * 10) / 10;
  function add(e) {
    const r = ink.getBoundingClientRect(), p = live.stroke.p;
    const x = round(((e.clientX - r.left) / r.width) * pad.page.w), y = round(((e.clientY - r.top) / r.height) * pad.page.h);
    if (p.length && Math.hypot(x - p[p.length - 2], y - p[p.length - 1]) < 1.2) return;
    p.push(x, y);
  }
  function show(from) { drawStroke(ink.getContext("2d"), live.stroke, penWidth(pad.page), from); }

  ink.addEventListener("pointerdown", (e) => {
    if (!pad.page || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.preventDefault();
    if (e.pointerType === "pen") {
      penSeen = true;
      // The palm often lands just before the pen: take its mark back.
      if (live && live.type === "touch") { live = null; redraw(); }
    }
    if (live || (penSeen && e.pointerType === "touch")) return;
    try { ink.setPointerCapture(e.pointerId); } catch { /* the pointer already left */ }
    const erase = pad.tool === "eraser" || (e.pointerType === "pen" && (e.buttons & 32) !== 0);
    live = { id: e.pointerId, type: e.pointerType, stroke: { ...(erase ? { erase: true } : { color: pad.color }), p: [], live: true } };
    add(e);
    show(0);
  });
  ink.addEventListener("pointermove", (e) => {
    if (live?.id !== e.pointerId) return;
    const from = live.stroke.p.length / 2;
    const batch = e.getCoalescedEvents?.() || [];
    for (const one of batch.length ? batch : [e]) add(one);
    if (live.stroke.p.length / 2 > from) show(from);
  });
  const end = (e) => {
    if (live?.id !== e.pointerId) return;
    const { stroke } = live;
    delete stroke.live;
    drawStroke(ink.getContext("2d"), stroke, penWidth(pad.page), stroke.p.length / 2 - 1);
    live = null;
    // Rubbing a page with nothing on it isn't worth an undo step.
    if (stroke.erase && !hasInk(pad.page)) return;
    pad.page.strokes.push(stroke);
    onChange(pad.page);
  };
  ink.addEventListener("pointerup", end);
  ink.addEventListener("pointercancel", end);
  // Older iPads scroll or zoom the page under a stylus without this.
  for (const type of ["touchstart", "touchmove"]) box.addEventListener(type, (e) => e.preventDefault(), { passive: false });
  box.addEventListener("contextmenu", (e) => e.preventDefault());

  const watcher = new ResizeObserver(() => { if (!live) pad.fit(); });
  watcher.observe(host);
  return pad;
}

const icon = (name) => new URL(`../shared/ui-icons/${name}.jpg`, import.meta.url).href;

/** Pencil colors, eraser, and undo. */
export function padTools(pad) {
  const bar = document.createElement("div");
  bar.className = "pad-tools";
  const pick = [];
  const mark = () => pick.forEach(({ node, on }) => { const yes = on(); node.classList.toggle("on", yes); node.setAttribute("aria-pressed", String(yes)); });
  const button = (label, className) => {
    const node = document.createElement("button");
    node.type = "button";
    node.className = `pad-tool ${className}`;
    node.setAttribute("aria-label", label);
    node.title = label;
    bar.append(node);
    return node;
  };
  const picture = (node, name) => { const img = new Image(); img.src = icon(name); img.alt = ""; img.draggable = false; node.append(img); };
  ["Black", "Blue", "Red", "Green", "Purple"].forEach((name, i) => {
    const node = button(`${name} pencil`, "pad-color");
    node.style.setProperty("--ink", COLORS[i]);
    node.addEventListener("click", () => { pad.tool = "pencil"; pad.color = COLORS[i]; mark(); });
    pick.push({ node, on: () => pad.tool === "pencil" && pad.color === COLORS[i] });
  });
  const eraser = button("Eraser", "pad-pic");
  picture(eraser, "erase");
  eraser.addEventListener("click", () => { pad.tool = "eraser"; mark(); });
  pick.push({ node: eraser, on: () => pad.tool === "eraser" });
  const undo = button("Undo", "pad-pic");
  picture(undo, "back");
  undo.addEventListener("click", () => pad.undo());
  mark();
  return bar;
}
