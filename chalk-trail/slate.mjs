// The chalkboard and letter pictures shared by Pip's Chalk Trail and Letter Monster Maker.
// A stylus writes; a resting palm is ignored once a pen has been seen; a finger works without a pen.
// Letters come from letters.mjs, the same strokes the checker matches against.

import { SHAPES } from "./letters.mjs";

// ---------- letter pictures (SVG, from the same strokes the checker uses) ----------
function bounds(strokes) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  strokes.flat().forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });
  return { x0, y0, x1, y1 };
}
export function letterSVG(L, cls = "") {
  const NS = "http://www.w3.org/2000/svg";
  const strokes = SHAPES[L][0], b = bounds(strokes), pad = 14;
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", `${b.x0 - pad} ${b.y0 - pad} ${b.x1 - b.x0 + 2 * pad} ${b.y1 - b.y0 + 2 * pad}`);
  svg.setAttribute("class", "lsvg " + cls);
  svg.setAttribute("aria-label", L);
  for (const s of strokes) {
    const p = document.createElementNS(NS, "polyline");
    p.setAttribute("points", s.map((q) => q.join(",")).join(" "));
    svg.append(p);
  }
  const dot = document.createElementNS(NS, "circle");
  dot.setAttribute("cx", strokes[0][0][0]); dot.setAttribute("cy", strokes[0][0][1]); dot.setAttribute("r", 7);
  dot.setAttribute("class", "start");
  svg.append(dot);
  return svg;
}

// ---------- the slate: stylus first; a finger works when no pen is around ----------
export function createSlate() {
  return {
    canvas: null, ctx: null, ink: [], live: null, penSeen: false, enabled: false, onInk: null, box: null, layers: [], inkColor: null,
    mount(canvas) {
      this.canvas = canvas; this.ctx = canvas.getContext("2d");
      canvas.addEventListener("pointerdown", (e) => this.down(e));
      canvas.addEventListener("pointermove", (e) => this.move(e));
      ["pointerup", "pointercancel", "pointerleave"].forEach((t) => canvas.addEventListener(t, (e) => this.up(e)));
      new ResizeObserver(() => this.resize()).observe(canvas);
    },
    resize() {
      const r = this.canvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      if (!r.width) return;
      this.canvas.width = Math.round(r.width * dpr); this.canvas.height = Math.round(r.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const h = Math.min(r.height * 0.74, r.width * 0.9);
      this.box = { w: r.width, h: r.height, top: (r.height - h) / 2, size: h };
      this.draw();
    },
    // Letter units (0–100 tall) into the writing box.
    place(L) {
      const s = SHAPES[L][0], b = bounds(s), k = this.box.size / 100;
      const ox = this.box.w / 2 - ((b.x0 + b.x1) / 2) * k, oy = this.box.top;
      return s.map((st) => st.map(([x, y]) => [ox + x * k, oy + y * k]));
    },
    point(e) { const r = this.canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; },
    down(e) {
      if (!this.enabled) return;
      if (e.pointerType === "pen") this.penSeen = true;
      if (this.penSeen && e.pointerType === "touch") return; // a resting palm
      if (this.live) return;
      e.preventDefault();
      try { this.canvas.setPointerCapture(e.pointerId); } catch {}
      this.live = { id: e.pointerId, pts: [this.point(e)] };
      this.draw();
    },
    move(e) {
      if (!this.live || e.pointerId !== this.live.id) return;
      let evs = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
      if (!evs || !evs.length) evs = [e];
      for (const ev of evs) this.live.pts.push(this.point(ev));
      this.draw();
    },
    up(e) {
      if (!this.live || e.pointerId !== this.live.id) return;
      if (this.live.pts.length) this.ink.push(this.live.pts);
      this.live = null;
      this.draw();
      this.onInk?.();
    },
    clear() { this.ink = []; this.live = null; this.layers = []; this.draw(); },
    draw() {
      const c = this.ctx, b = this.box;
      if (!c || !b) return;
      c.clearRect(0, 0, b.w, b.h);
      c.lineCap = "round"; c.lineJoin = "round";
      c.strokeStyle = "rgba(255,255,255,.22)"; c.lineWidth = 3; c.setLineDash([]);
      [b.top, b.top + b.size].forEach((y) => { c.beginPath(); c.moveTo(18, y); c.lineTo(b.w - 18, y); c.stroke(); });
      c.setLineDash([12, 14]); c.beginPath(); c.moveTo(18, b.top + b.size / 2); c.lineTo(b.w - 18, b.top + b.size / 2); c.stroke(); c.setLineDash([]);
      for (const layer of this.layers) layer(c);
      const ink = this.live ? [...this.ink, this.live.pts] : this.ink;
      c.strokeStyle = this.inkColor || "#fffdf4"; c.lineWidth = Math.max(9, b.size / 26);
      for (const s of ink) {
        c.beginPath(); c.moveTo(s[0][0], s[0][1]);
        if (s.length === 1) c.lineTo(s[0][0] + 0.1, s[0][1] + 0.1);
        for (const p of s.slice(1)) c.lineTo(p[0], p[1]);
        c.stroke();
      }
    },
    // A still picture under the ink: dotted for tracing, faint for peeking.
    showModel(L, style) {
      const strokes = this.place(L);
      this.layers = [(c) => {
        c.save();
        c.strokeStyle = style === "dots" ? "rgba(255,255,255,.55)" : "rgba(255,255,255,.28)";
        c.lineWidth = this.box.size / (style === "dots" ? 22 : 18);
        if (style === "dots") c.setLineDash([2, this.box.size / 16]);
        for (const s of strokes) { c.beginPath(); c.moveTo(...s[0]); s.slice(1).forEach((p) => c.lineTo(...p)); c.stroke(); }
        c.setLineDash([]);
        c.fillStyle = "#3ddc84";
        c.beginPath(); c.arc(...strokes[0][0], this.box.size / 22, 0, 7); c.fill();
        c.restore();
      }];
      this.draw();
    },
    // The letter drawn stroke by stroke in green, a dot at each start.
    animate(L, { keep = false, msPerStroke = 650 } = {}) {
      const strokes = this.place(L);
      const lens = strokes.map((s) => s.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - s[i][0], p[1] - s[i][1]), 0));
      const prior = this.layers.slice();
      return new Promise((resolve) => {
        const t0 = performance.now();
        const frame = (now) => {
          const t = (now - t0) / msPerStroke;
          const done = Math.min(strokes.length, t);
          this.layers = [...prior, (c) => {
            c.save(); c.strokeStyle = "#3ddc84"; c.lineWidth = this.box.size / 20; c.lineCap = "round"; c.lineJoin = "round";
            strokes.forEach((s, i) => {
              if (i > done) return;
              const want = lens[i] * Math.min(1, done - i);
              c.beginPath(); c.moveTo(...s[0]);
              let run = 0;
              for (let k = 1; k < s.length; k++) {
                const d = Math.hypot(s[k][0] - s[k - 1][0], s[k][1] - s[k - 1][1]);
                if (run + d >= want) { const f = (want - run) / (d || 1); c.lineTo(s[k - 1][0] + (s[k][0] - s[k - 1][0]) * f, s[k - 1][1] + (s[k][1] - s[k - 1][1]) * f); break; }
                c.lineTo(...s[k]); run += d;
              }
              c.stroke();
              c.fillStyle = "#b6ffcf"; c.beginPath(); c.arc(...s[0], this.box.size / 24, 0, 7); c.fill();
            });
            c.restore();
          }];
          this.draw();
          if (t < strokes.length + 0.35) requestAnimationFrame(frame);
          else { if (!keep) this.layers = prior; this.draw(); resolve(); }
        };
        requestAnimationFrame(frame);
      });
    },
    // Total ink against the writing box: a tap or a tiny mark isn't an answer yet.
    inkAmount() {
      let d = 0;
      for (const s of this.ink) for (let i = 1; i < s.length; i++) d += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]);
      return d / (this.box?.size || 1);
    }
  };
}
