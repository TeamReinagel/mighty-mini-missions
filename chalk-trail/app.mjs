// Chalk Trail — a Quest for writing capital letters, built for KR-Read-7 ("Writes many letters;
// letter reversal is acceptable"). Pip the puppy crosses a trail; each stone is a letter he writes
// on the chalkboard with a stylus or finger. The rules live in rules.mjs, the letter checker in
// letters.mjs, the letters in packs.mjs and the look and words in skin.mjs.
//
// Essential skill step: adapting-3 (Persisting: "I keep going when faced with challenges"),
// practiced right after a heart is lost: the right letter draws over his own and he writes it again.

import { say, quiet, practice, log, kid, stepParam, load, save, markReady } from "../play/kit.mjs";
import { letterName } from "../play/letter-names.mjs";
import { SHAPES, judge } from "./letters.mjs";
import { SKILL, MILESTONE, WORLDS } from "./packs.mjs";
import {
  RULES, LEVELS, isOpen, strength, stonesFor, gateQueue, modeFor, isEased,
  startingHearts, startingHints, levelForStep, reportStep, worldForStep
} from "./rules.mjs";
import { SKIN } from "./skin.mjs";

const GAME = "chalk-trail";
const STEP = stepParam();

// ---------- saved progress (per child, through the shared kit) ----------
const blank = () => ({ done: {}, restarts: {}, treats: 0, letters: {}, gates: [], seenHello: false });
let state = { ...blank(), ...(load(GAME) || {}) };
const persist = () => { try { save(GAME, state); } catch {} };
const strengthOf = (L) => strength(state.letters[L]?.first);

// ---------- logging ----------
function record(level, item, { correct, help }) {
  const rec = (state.letters[item] ||= { first: [], help: 0 });
  if (help) {
    rec.help += 1;
    // A letter written after a hint isn't a first try: it goes to the progress log as "with help"
    // and not to Joyce's step.
    log({ game: GAME, skill: SKILL, item, correct: null, extra: { help: true, level: level.id } });
  } else {
    rec.first.push(correct ? 1 : 0);
    if (rec.first.length > 12) rec.first = rec.first.slice(-12);
    practice({ game: GAME, skill: SKILL, step: reportStep(level, STEP), item, correct });
  }
  persist();
}

// ---------- sound and music ----------
let audio;
function sound(name) {
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    const now = audio.currentTime;
    for (const n of SKIN.sounds[name] || []) {
      const at = now + (n.at || 0);
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = n.type; o.frequency.setValueAtTime(n.f, at);
      if (n.to) o.frequency.exponentialRampToValueAtTime(n.to, at + n.t);
      g.gain.setValueAtTime(n.v, at);
      g.gain.exponentialRampToValueAtTime(0.001, at + n.t);
      o.connect(g); g.connect(audio.destination);
      o.start(at); o.stop(at + n.t + 0.02);
    }
  } catch { /* a quiet tablet is fine */ }
}

const music = new Audio();
music.loop = true;
music.preload = "auto";
music.volume = SKIN.musicVolume;
let musicSrcSet = false;
function startMusic() {
  if (state.musicOff) return;
  if (!musicSrcSet) { music.src = SKIN.music; musicSrcSet = true; }
  music.play().catch(() => {});
}
document.addEventListener("pointerdown", startMusic, { once: true, capture: true });
document.addEventListener("visibilitychange", () => (document.hidden ? music.pause() : run && startMusic()));

const nameOf = (L) => letterName(L);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const $ = (s) => document.querySelector(s);
function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

// A painted picture; if it can't load, its stand-in from the skin keeps the game going.
function pic(src, cls = "") {
  const img = el("img", "pic " + cls);
  img.src = src; img.alt = ""; img.draggable = false;
  img.onerror = () => {
    const stand = SKIN.fallback[src.split("/").pop()];
    if (stand) img.replaceWith(el("span", "pic stand " + cls, stand));
  };
  return img;
}
// A button with a shared icon and its short label (shared/UI-ICONS.md).
function iconButton(icon, label, cls = "") {
  const b = el("button", "with-icon " + cls);
  b.type = "button";
  const wrap = el("span", "btn-icon"); wrap.setAttribute("aria-hidden", "true");
  wrap.append(pic(icon));
  b.append(wrap, el("span", "btn-label", label));
  return b;
}

// ---------- letter pictures (SVG, from the same strokes the checker uses) ----------
function bounds(strokes) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  strokes.flat().forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });
  return { x0, y0, x1, y1 };
}
function letterSVG(L, cls = "") {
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
const slate = {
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

// ---------- screens ----------
const app = () => $("#app");
let run = null;

function opened(i) {
  if (isOpen(i, state.done) || state.unlockAll) return true;
  // A Joyce card opens its world even if an earlier world's trails aren't all walked.
  const forced = levelForStep(STEP, state.done);
  return forced >= 0 && i <= forced && LEVELS[i].world === LEVELS[forced].world;
}

function showMap() {
  run = null;
  quiet();
  document.body.dataset.world = "map";
  const root = app(); root.replaceChildren();
  const map = el("div", "map");
  const head = el("div", "maphead");
  const home = el("a", "homelink", "Home"); home.href = "../";
  const pup = el("div", "pup"); pup.append(pic(SKIN.hero));
  const shelf = el("div", "goals");
  for (const w of WORLDS) {
    const g = pic(SKIN.worlds[w.id].goal, "goal-item" + (state.gates.includes(w.id) ? " got" : ""));
    shelf.append(g);
  }
  const treats = el("div", "treats"); treats.append(pic(SKIN.treat, "treat"), el("span", "", String(state.treats)));
  head.append(home, pup, shelf, treats);
  map.append(head);
  const next = Math.max(0, LEVELS.findIndex((l, i) => opened(i) && !state.done[l.id]));
  const rows = [["guided", [0]], ...WORLDS.map((w) => [w.id, LEVELS.map((l, i) => (l.world === w.id ? i : -1)).filter((i) => i >= 0)])];
  for (const [wid, idxs] of rows) {
    const row = el("div", "maprow");
    row.style.backgroundImage = `linear-gradient(90deg, rgba(255,255,255,.55), rgba(255,255,255,.1)), url("${SKIN.worlds[wid].bg}")`;
    row.append(pic(SKIN.worlds[wid].goal, "rowgoal"));
    for (const i of idxs) {
      const L = LEVELS[i];
      const b = el("button", "node " + L.kind);
      b.type = "button";
      b.disabled = !opened(i);
      if (state.done[L.id]) b.classList.add("done");
      if (i === next) b.classList.add("next");
      if (L.kind === "gate") b.append(pic(SKIN.gatekeeper, "owlnode"));
      else b.append(el("span", "", state.done[L.id] ? "★" : b.disabled ? "" : L.kind === "guided" ? "✎" : String(idxs.indexOf(i) + 1)));
      b.setAttribute("aria-label", `${L.kind === "gate" ? "Gate" : "Trail"} ${L.id}`);
      b.onclick = () => { sound("tap"); start(i); };
      row.append(b);
    }
    map.append(row);
  }
  const gear = el("button", "grownup", "⚙︎");
  gear.type = "button";
  gear.setAttribute("aria-label", "Grown-ups: press and hold");
  let hold;
  gear.onpointerdown = () => { hold = setTimeout(grownUp, 900); };
  gear.onpointerup = gear.onpointerleave = () => clearTimeout(hold);
  map.append(gear);
  root.append(map);
  if (!state.seenHello) { say(SKIN.lines.hello); state.seenHello = true; persist(); }
}

function start(i) {
  const L = LEVELS[i];
  const eased = isEased(L.id, state.restarts);
  run = {
    i, level: L, eased, pos: 0, step: 0,
    hearts: startingHearts(L), hints: startingHints(L, eased),
    goal: L.kind === "guided" ? RULES.guidedHops : RULES.hops,
    target: null, firstTry: true, helped: false, phase: "choose", last: "", busy: false
  };
  if (L.kind === "gate") { run.queue = gateQueue(L); run.goal = run.queue.length; run.given = []; }
  buildPlay();
  startMusic();
  if (L.kind === "gate") { say(SKIN.lines.gateHello); const me = run; setTimeout(() => run === me && nextGate(), 2600); }
  else nextChoice();
}

function buildPlay() {
  const L = run.level, W = SKIN.worlds[L.world];
  document.body.dataset.world = L.world;
  const root = app(); root.replaceChildren();
  const play = el("div", "play");
  const world = el("section", "world");
  world.style.backgroundImage = `url("${W.bg}")`;
  world.style.backgroundColor = W.ground;
  const top = el("div", "top");
  const back = iconButton(SKIN.icons.back, "Map", "small"); back.onclick = () => { sound("tap"); showMap(); };
  const hearts = el("div", "hearts"); hearts.id = "hearts";
  const hint = iconButton(SKIN.icons.help, "Help", "small hint"); hint.id = "hint"; hint.onclick = useHint;
  top.append(back, hearts, hint);
  const path = el("div", "path"); path.id = "path";
  for (let k = 0; k <= run.goal; k++) {
    const tile = el("div", "tile" + (k === run.goal ? " goal" : ""));
    if (k === run.goal) tile.append(pic(L.kind === "gate" ? SKIN.gatekeeper : W.goal, "goalpic"));
    path.append(tile);
  }
  const hero = el("div", "hero"); hero.id = "hero"; hero.append(pic(SKIN.hero)); path.append(hero);
  const fork = el("div", "fork"); fork.id = "fork";
  world.append(top, path, fork);

  const board = el("section", "board");
  const canvas = el("canvas", "slate"); canvas.id = "slate";
  canvas.setAttribute("aria-label", "Chalkboard: write the letter here");
  const corner = el("div", "corner"); corner.id = "corner";
  const tools = el("div", "tools");
  const erase = el("button", "toolbtn erase"); erase.type = "button"; erase.setAttribute("aria-label", "Wipe the board");
  erase.append(pic(SKIN.erase));
  erase.onclick = () => { if (slate.enabled) { slate.clear(); restoreModel(); updateDone(); sound("tap"); } };
  const ear = iconButton(SKIN.icons.listen, "Hear it", "toolbtn ear"); ear.onclick = () => run && prompt(true);
  const done = iconButton(SKIN.icons.done, "Done", "toolbtn done"); done.id = "done"; done.onclick = submit;
  tools.append(erase, ear, done);
  const debug = el("div", "debug"); debug.id = "debug"; debug.hidden = !state.debug;
  board.append(canvas, corner, tools, debug);
  play.append(world, board);
  root.append(play);
  slate.mount(canvas);
  slate.onInk = updateDone;
  requestAnimationFrame(() => { slate.resize(); placeHero(true); });
  drawStatus(); setWriting(false);
}

function drawStatus() {
  const h = $("#hearts"); if (!h) return;
  h.replaceChildren();
  if (run.hearts !== Infinity) for (let k = 0; k < RULES.hearts; k++) h.append(pic(SKIN.heart, k < run.hearts ? "heart" : "heart gone"));
  const hint = $("#hint");
  hint.querySelector(".pips")?.remove();
  hint.append(el("span", "pips", "•".repeat(Math.max(0, run.hints))));
  hint.disabled = run.hints <= 0 || run.phase !== "write";
  hint.style.visibility = run.level.kind === "guided" ? "hidden" : "visible";
}
function placeHero(instant) {
  const hero = $("#hero"), tiles = document.querySelectorAll("#path .tile");
  if (!hero || !tiles.length) return;
  const t = tiles[Math.min(run.pos, tiles.length - 1)];
  hero.style.transition = instant ? "none" : "";
  hero.style.left = `${t.offsetLeft + t.offsetWidth / 2}px`;
  tiles.forEach((tile, k) => tile.classList.toggle("lit", k <= run.pos && k < run.goal));
}
window.addEventListener("resize", () => run && placeHero(true));

function setWriting(on) {
  slate.enabled = on;
  $(".board")?.classList.toggle("off", !on);
  updateDone();
}
function updateDone() { const d = $("#done"); if (d) d.disabled = !slate.enabled || !slate.ink.length; }

// ---------- choosing a stone ----------
function nextChoice() {
  if (!run) return;
  run.phase = "choose"; run.target = null;
  slate.clear(); setWriting(false); $("#corner").replaceChildren(); drawStatus();
  const fork = $("#fork"); fork.replaceChildren();
  const choices = stonesFor(run.level, { step: run.step, last: run.last, strengthOf });
  for (const c of choices) {
    const b = el("button", "stone" + (c.gold ? " gold" : ""));
    b.type = "button";
    b.setAttribute("aria-label", `${c.gold ? "Gold stone" : "Stone"} ${c.letter}`);
    b.append(pic(c.gold ? SKIN.goldStone : SKIN.stone, "rock"), letterSVG(c.letter), el("span", "pays", c.gold ? "●●" : "●"));
    b.onclick = () => choose(c, b);
    fork.append(b);
  }
  say(choices.length > 1 ? SKIN.lines.pickTwo : SKIN.lines.pickOne);
}

function choose(c, button) {
  if (run.phase !== "choose") return;
  sound("tap");
  run.phase = "write"; run.target = c.letter; run.gold = c.gold; run.firstTry = true; run.helped = false;
  document.querySelectorAll(".stone").forEach((s) => s.classList.add(s === button ? "picked" : "gone"));
  const mode = modeFor(run.level, run.eased);
  if (mode === "memory" || mode === "peek") setTimeout(() => button.classList.add("flipped"), mode === "peek" ? RULES.peekMs : 450);
  beginWriting();
}

async function beginWriting() {
  const L = run.target, mode = modeFor(run.level, run.eased);
  slate.clear(); drawStatus();
  const corner = $("#corner"); corner.replaceChildren();
  if (mode === "copy") corner.append(letterSVG(L, "small"));
  if (mode === "trace") {
    setWriting(false);
    say(SKIN.lines.trace(nameOf(L)));
    slate.showModel(L, "dots");
    await slate.animate(L);
    if (!run) return;
    if (run.step === 0) say(SKIN.lines.done);
  } else if (mode === "peek") {
    slate.showModel(L, "faint");
    prompt();
    const me = run;
    setTimeout(() => { if (run === me && run.target === L && !slate.ink.length) { slate.layers = []; slate.draw(); } }, RULES.peekMs);
  } else prompt();
  setWriting(true);
}
function restoreModel() { if (run?.phase === "write" && modeFor(run.level, run.eased) === "trace") slate.showModel(run.target, "dots"); }

function prompt(force = false) {
  if (!run?.target) return;
  const n = nameOf(run.target), mode = modeFor(run.level, run.eased);
  const line = run.level.kind === "gate" ? SKIN.lines.gateAsk(n) : mode === "trace" ? SKIN.lines.trace(n) : SKIN.lines.write(n);
  say(line, { force });
}

async function useHint() {
  if (!run || run.phase !== "write" || run.hints <= 0 || run.busy) return;
  run.hints -= 1; if (run.firstTry) run.helped = true;
  drawStatus(); sound("tap");
  const ink = slate.ink; slate.ink = []; setWriting(false);
  await slate.animate(run.target, { msPerStroke: 800 });
  if (!run) return;
  slate.ink = ink; setWriting(true); slate.draw();
}

// ---------- checking a letter ----------
async function submit() {
  if (!run || run.phase !== "write" || !slate.ink.length || run.busy) return;
  if (slate.inkAmount() < 0.35) { sound("tap"); prompt(true); return; } // too little to judge: nothing happens
  run.busy = true;
  const L = run.target, mode = modeFor(run.level, run.eased);
  const verdict = judge(slate.ink, L, { eased: run.eased || mode === "trace" });
  const dbg = $("#debug");
  if (dbg && state.debug) dbg.textContent = `${verdict.ok ? "✓" : "✗"} ${L}  ${verdict.ranked?.map(([l, d]) => `${l} ${d.toFixed(1)}`).join("  ")}${verdict.scribble ? "  (too much ink)" : ""}`;
  if (run.level.kind !== "guided" && run.firstTry) record(run.level, L, { correct: verdict.ok, help: run.helped });
  run.firstTry = false;
  setWriting(false);
  if (verdict.ok) await good(); else await miss(L);
  if (run) run.busy = false;
}

async function good() {
  sound("good");
  slate.inkColor = "#ffe27a"; slate.draw();
  say(pick(SKIN.lines.good), { force: true });
  await wait(380);
  slate.inkColor = null;
  if (run.level.kind === "gate") return gateGood();
  if (run.gold) { state.treats += 1; persist(); sound("treat"); }
  run.last = run.target; run.step += 1;
  run.pos = Math.min(run.goal, run.pos + (run.gold ? 2 : 1));
  sound("hop"); placeHero(false);
  await wait(420);
  if (run.pos >= run.goal) return finish();
  nextChoice();
}

async function miss(L) {
  sound("miss");
  if (run.hearts !== Infinity) {
    run.hearts -= 1; drawStatus();
    const h = $("#hearts"); h.classList.add("bump"); setTimeout(() => h?.classList.remove("bump"), 400);
  }
  // His letter stays, faded; the right one draws over it.
  slate.inkColor = "rgba(255,253,244,.35)"; slate.draw();
  say(SKIN.lines.missLook(nameOf(L)), { force: true });
  await slate.animate(L, { msPerStroke: 750 });
  if (!run) return;
  slate.inkColor = null;
  if (run.hearts <= 0) {
    say(SKIN.lines.noHearts);
    state.restarts[run.level.id] = (state.restarts[run.level.id] || 0) + 1; persist();
    await wait(1800);
    if (run) start(run.i);
    return;
  }
  slate.clear(); restoreModel();
  if (modeFor(run.level, run.eased) === "copy") $("#corner").replaceChildren(letterSVG(L, "small"));
  setWriting(true);
  prompt();
}

// ---------- the gate ----------
function nextGate() {
  if (!run) return;
  run.phase = "write"; run.target = run.queue[0]; run.firstTry = true; run.helped = false; run.gold = false;
  const fork = $("#fork"); fork.replaceChildren();
  const owl = el("div", "owl"); owl.append(pic(SKIN.gatekeeper));
  const bubble = iconButton(SKIN.icons.listen, "Hear it", "bubble"); bubble.onclick = () => prompt(true);
  const bag = el("div", "bag"); bag.id = "bag";
  run.given.forEach((g) => bag.append(letterSVG(g, "tiny")));
  fork.append(bubble, owl, bag);
  beginWriting();
}
async function gateGood() {
  run.given.push(run.target);
  run.queue.shift();
  run.pos += 1; sound("hop"); placeHero(false);
  $("#bag")?.append(letterSVG(run.target, "tiny"));
  await wait(420);
  if (!run.queue.length) return finish();
  nextGate();
}

// ---------- end of a level: a natural place to stop ----------
async function finish() {
  const L = run.level;
  state.done[L.id] = true;
  if (L.kind === "gate" && !state.gates.includes(L.world)) {
    state.gates.push(L.world);
    markReady(`chalk-${L.world}`);
  }
  state.restarts[L.id] = 0;
  persist();
  sound("win");
  setWriting(false);
  const over = el("div", "over");
  const card = el("div", "card");
  if (L.kind === "gate") {
    say(SKIN.lines.gateOpen);
    const owl = el("div", "big"); owl.append(pic(SKIN.gatekeeper), pic(SKIN.worlds[L.world].goal));
    card.append(owl);
    const shelf = el("div", "shelf");
    L.letters.forEach((x) => shelf.append(letterSVG(x, "tiny")));
    card.append(shelf);
  } else {
    say(SKIN.lines.trailDone);
    const big = el("div", "big"); big.append(pic(SKIN.hero), pic(SKIN.worlds[L.world].goal));
    card.append(big);
  }
  const row = el("div", "row");
  const toMap = iconButton(SKIN.icons.back, "Map", "bigbtn"); toMap.onclick = () => { sound("tap"); showMap(); };
  row.append(toMap);
  if (run.i + 1 < LEVELS.length && opened(run.i + 1)) {
    const nx = iconButton(SKIN.icons.play, "Next", "bigbtn go");
    const i = run.i + 1;
    nx.onclick = () => { sound("tap"); start(i); };
    row.append(nx);
  }
  card.append(row);
  over.append(card);
  app().append(over);
}

// ---------- grown-up view (press and hold the gear on the map) ----------
function grownUp() {
  const over = el("div", "over");
  const card = el("div", "card adult");
  card.append(el("h2", "", "Grown-up view"));
  const won = WORLDS.filter((w) => state.gates.includes(w.id)).length;
  card.append(el("p", "", `${kid().name}: ${won} of ${WORLDS.length} owl gates won. Joyce counts ${MILESTONE.id} (“${MILESTONE.text}”) as shown when the first three worlds' steps are learned. Below: each letter's last five first tries (✓ right, · not yet), and letters written after a hint.`));
  const tbl = el("div", "tbl");
  for (const L of Object.keys(SHAPES)) {
    const r = state.letters[L];
    const cell = el("div", "cellL");
    cell.append(el("b", "", L), el("span", "", r ? ` ${r.first.slice(-5).map((x) => (x ? "✓" : "·")).join("") || "—"}${r.help ? `  +${r.help} help` : ""}` : " —"));
    tbl.append(cell);
  }
  card.append(tbl);
  const opts = el("div", "opts");
  const toggle = (label, key, after) => {
    const lab = el("label", ""); const cb = el("input"); cb.type = "checkbox"; cb.checked = Boolean(state[key]);
    cb.onchange = () => { state[key] = cb.checked; persist(); after?.(); };
    lab.append(cb, document.createTextNode(" " + label));
    opts.append(lab);
  };
  toggle("Show the letter checker's guesses on the board", "debug");
  toggle("Music off", "musicOff", () => (state.musicOff ? music.pause() : startMusic()));
  toggle("Open every level (for testing)", "unlockAll");
  card.append(opts);
  const row = el("div", "row");
  const reset = el("button", "smallbtn", "Reset this child's trail"); reset.type = "button";
  reset.onclick = () => { if (reset.dataset.sure) { state = blank(); persist(); over.remove(); showMap(); } else { reset.dataset.sure = 1; reset.textContent = "Tap again to reset"; } };
  const close = el("button", "smallbtn", "Close"); close.type = "button"; close.onclick = () => { over.remove(); showMap(); };
  row.append(reset, close);
  card.append(row);
  over.append(card);
  app().append(over);
}

// Opened from a Joyce card: straight to that world's next level. Otherwise, the map.
const forced = levelForStep(STEP, state.done);
if (forced >= 0) start(forced); else showMap();
window.CHALK = { LEVELS, RULES, slate, start, showMap, submit, get run() { return run; }, get state() { return state; }, worldForStep };
