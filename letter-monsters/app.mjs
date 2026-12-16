// Letter Monster Maker — a Maker that reinforces writing capital letters (KR-Read-7). It runs on
// Monster Maker's engine (the monster drawings in ../monster-maker/monster.js) and Chalk Trail's
// chalkboard and letter checker. Every eye, tooth, arm, leg, horn and spot is a letter he writes;
// the monster's name starts with a letter he picks and writes. Rules: rules.mjs. Words: skin.mjs.
//
// Essential skill step: creativity-1 (Imagining: "I imagine different things"), practiced when he
// decides his monster's shape, color, feeling and how many of each part it gets.

import { say, quiet, practice, load, save } from "../play/kit.mjs";
import { letterName } from "../play/letter-names.mjs";
import { judge, readLetter } from "../chalk-trail/letters.mjs";
import { createSlate, letterSVG } from "../chalk-trail/slate.mjs";
import { PARTS, SHAPES, COLORS, FEELINGS, STEPS, letterPool, nextLetter, canMoveOn, partFull } from "./rules.mjs";
import { SKIN } from "./skin.mjs";

const GAME = "letter-monsters";
const SKILL = "Writing letters";
const { renderMonster, renderShape, renderIcon, COLORS: MM_COLORS } = window.MM;

let state = { monsters: [], ...(load(GAME) || {}) };
const persist = () => { try { save(GAME, state); } catch {} };
const pool = () => letterPool(load("chalk-trail"));

const $ = (s) => document.querySelector(s);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
function iconButton(icon, label, cls = "") {
  const b = el("button", "with-icon " + cls); b.type = "button";
  const wrap = el("span", "btn-icon"); wrap.setAttribute("aria-hidden", "true");
  const img = el("img"); img.src = icon; img.alt = ""; img.draggable = false; wrap.append(img);
  b.append(wrap, el("span", "btn-label", label));
  return b;
}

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
      g.gain.setValueAtTime(n.v, at); g.gain.exponentialRampToValueAtTime(0.001, at + n.t);
      o.connect(g); g.connect(audio.destination); o.start(at); o.stop(at + n.t + 0.02);
    }
  } catch { /* a quiet tablet is fine */ }
}

// ---------- home and gallery ----------
const app = () => $("#app");
let spec = null, stepIndex = 0, build = null;
const slate = createSlate();

function home() {
  quiet(); spec = null;
  document.body.dataset.screen = "home";
  const root = app(); root.replaceChildren();
  const page = el("div", "home");
  page.style.backgroundImage = `url("${SKIN.bgHome}")`;
  const back = el("a", "homelink", "Home"); back.href = "../";
  const card = el("div", "home-card");
  const mascot = el("img", "mascot"); mascot.src = SKIN.mascot; mascot.alt = "";
  card.append(mascot, el("h1", "title", SKIN.title));
  const go = iconButton(SKIN.icons.play, "Build a monster!", "big");
  go.onclick = () => { sound("tap"); startBuild(); };
  card.append(go);
  page.append(back, card);
  if (state.monsters.length) {
    const shelf = el("div", "gallery");
    for (const m of state.monsters.slice(0, 12)) {
      const b = el("button", "gal"); b.type = "button";
      b.innerHTML = renderMonster(m, { shadow: false });
      b.append(el("span", "galname", m.name));
      b.onclick = () => meet(m, false);
      shelf.append(b);
    }
    page.append(shelf);
  }
  root.append(page);
  if (!state.seenHello) { say(SKIN.lines.hello); state.seenHello = true; persist(); }
}

// ---------- building ----------
function startBuild() {
  spec = {
    id: `lm${Date.now().toString(36)}`, seed: Math.floor(Math.random() * 1e9),
    shape: null, color: "purple", eyes: 0, teeth: 0, arms: 0, legs: 0, horns: 0, spots: 0,
    emotion: "happy", name: "", letters: {}
  };
  stepIndex = 0;
  build = { last: "", counts: {} };
  layout();
  runStep();
}

function layout() {
  document.body.dataset.screen = "build";
  const root = app(); root.replaceChildren();
  const page = el("div", "build");
  const stage = el("section", "stage"); stage.style.backgroundImage = `url("${SKIN.bgWorkshop}")`;
  const top = el("div", "top");
  const back = iconButton(SKIN.icons.back, "Home", "small"); back.onclick = () => { sound("tap"); home(); };
  const steps = el("div", "steps"); steps.id = "steps";
  const ear = iconButton(SKIN.icons.listen, "Hear it", "small"); ear.onclick = () => repeat();
  top.append(back, steps, ear);
  const monster = el("div", "monster"); monster.id = "monster";
  stage.append(top, monster);
  const panel = el("section", "panel"); panel.id = "panel";
  page.append(stage, panel);
  root.append(page);
}

function drawMonster(pop) {
  const box = $("#monster"); if (!box) return;
  if (!spec.shape) { box.replaceChildren(); const m = el("img", "mascot-stage"); m.src = SKIN.mascot; m.alt = ""; box.append(m); return; }
  box.innerHTML = renderMonster(spec, { pop });
}
function drawSteps() {
  const row = $("#steps"); if (!row) return;
  row.innerHTML = STEPS.map((s, i) => {
    const icon = PARTS.some((p) => p.id === s) ? renderIcon(s, spec.color)
      : s === "shape" ? renderShape(spec.shape || "triangle", spec.color)
      : s === "color" ? `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="14" fill="${(MM_COLORS.find((c) => c.id === spec.color) || MM_COLORS[0]).fill}" stroke="#3b2a4a" stroke-width="3"/></svg>`
      : s === "feeling" ? `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="14" fill="#ffd84d" stroke="#3b2a4a" stroke-width="3"/><circle cx="15" cy="17" r="2" fill="#3b2a4a"/><circle cx="25" cy="17" r="2" fill="#3b2a4a"/><path d="M13 24 Q20 30 27 24" fill="none" stroke="#3b2a4a" stroke-width="2.5"/></svg>`
      : `<svg viewBox="0 0 40 40"><rect x="7" y="11" width="26" height="18" rx="5" fill="#fffaf0" stroke="#3b2a4a" stroke-width="3"/></svg>`;
    return `<span class="dot${i < stepIndex ? " done" : i === stepIndex ? " now" : ""}">${icon}</span>`;
  }).join("");
}

let repeat = () => {};
function runStep() {
  drawMonster(); drawSteps();
  const step = STEPS[stepIndex];
  if (!step) return finish();
  if (step === "shape") return choiceStep(SHAPES, (s) => renderShape(s, spec.color), (s) => { spec.shape = s; }, SKIN.lines.shape);
  if (step === "color") return choiceStep(COLORS, (c) => `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="${MM_COLORS.find((x) => x.id === c).fill}" stroke="#3b2a4a" stroke-width="3"/></svg>`, (c) => { spec.color = c; }, SKIN.lines.color);
  if (step === "feeling") return choiceStep(FEELINGS, (f) => renderMonster({ ...spec, emotion: f, eyes: Math.max(2, spec.eyes), arms: 0, legs: 0, horns: 0, spots: 0, teeth: 0 }, { shadow: false }), (f) => { spec.emotion = f; }, SKIN.lines.feeling, (f) => SKIN.feelings[f]);
  if (step === "name") return nameStep();
  return partStep(PARTS.find((p) => p.id === step));
}
function nextStep() { stepIndex += 1; runStep(); }

// A free pick: shape, color or feeling. The pick shows on the monster at once.
function choiceStep(options, draw, apply, line, label) {
  const panel = $("#panel"); panel.replaceChildren();
  panel.className = "panel choices";
  for (const o of options) {
    const b = el("button", "choice"); b.type = "button";
    b.innerHTML = draw(o);
    b.setAttribute("aria-label", label ? label(o) : o);
    b.onclick = async () => {
      sound("tap"); apply(o); drawMonster(); drawSteps();
      if (label) say(label(o), { force: true });
      b.classList.add("picked");
      await wait(450);
      nextStep();
    };
    panel.append(b);
  }
  repeat = () => say(line, { force: true });
  say(line);
}

// ---------- a part: every letter he writes right adds one ----------
function writingPanel() {
  const panel = $("#panel"); panel.replaceChildren(); panel.className = "panel writing";
  const head = el("div", "parthead"); head.id = "parthead";
  const card = el("div", "lettercard"); card.id = "lettercard";
  const board = el("div", "board");
  const canvas = el("canvas", "slate"); canvas.id = "slate";
  canvas.setAttribute("aria-label", "Chalkboard: write the letter here");
  const tools = el("div", "tools");
  const erase = el("button", "toolbtn erase", "Wipe"); erase.type = "button";
  erase.onclick = () => { if (slate.enabled) { slate.clear(); update(); sound("tap"); } };
  const done = iconButton(SKIN.icons.done, "Done", "toolbtn done"); done.id = "done";
  const next = iconButton(SKIN.icons.next, "Next", "toolbtn next"); next.id = "next";
  tools.append(erase, next, done);
  board.append(canvas, tools);
  panel.append(head, card, board);
  slate.mount(canvas);
  slate.onInk = update;
  requestAnimationFrame(() => slate.resize());
  return { done, next };
}
// A puff of chalk dust over the letter he just wrote, as it turns into a part (~450 ms).
function poof() {
  const board = $(".board"); if (!board || !slate.ink.length) return;
  const pts = slate.ink.flat();
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const size = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * 1.3;
  const img = el("img", "poof"); img.src = SKIN.poof; img.alt = "";
  img.style.cssText = `left:${cx - size / 2}px;top:${cy - size / 2}px;width:${size}px;height:${size}px`;
  board.append(img);
  setTimeout(() => img.remove(), 500);
}
function update() {
  const d = $("#done"); if (d) d.disabled = !slate.enabled || !slate.ink.length;
}
function setWriting(on) { slate.enabled = on; $(".board")?.classList.toggle("off", !on); update(); }

function partStep(part) {
  const { done, next } = writingPanel();
  const head = $("#parthead");
  head.innerHTML = renderIcon(part.id, spec.color);
  const count = el("span", "count", ""); count.id = "count"; head.append(count);
  let target = "", firstTry = true, busy = false;
  const n = () => spec[part.id];

  const showNext = () => { next.hidden = !canMoveOn(n()); count.textContent = n() ? `× ${n()}` : ""; };
  const ask = (first) => {
    target = nextLetter(pool(), build.counts, build.last);
    firstTry = true;
    const card = $("#lettercard"); card.replaceChildren(letterSVG(target, "big"));
    slate.clear(); setWriting(true); showNext();
    say(first ? SKIN.lines.part(part.noun, letterName(target)) : SKIN.lines.again(letterName(target)));
  };
  repeat = () => target && say(SKIN.lines.again(letterName(target)), { force: true });
  next.onclick = () => { if (!busy && canMoveOn(n())) { sound("tap"); nextStep(); } };
  done.onclick = async () => {
    if (busy || !slate.ink.length) return;
    if (slate.inkAmount() < 0.35) { sound("tap"); repeat(); return; } // too little to judge yet
    busy = true; setWriting(false);
    const verdict = judge(slate.ink, target);
    if (firstTry) practice({ game: GAME, skill: SKILL, item: target, correct: verdict.ok });
    firstTry = false;
    if (verdict.ok) {
      // The letter turns into a part: it glows, then the part pops onto the monster.
      slate.inkColor = "#ffe27a"; slate.draw(); sound("pop"); poof();
      spec[part.id] += 1;
      spec.letters[target] = (spec.letters[target] || 0) + 1;
      build.counts[target] = (build.counts[target] || 0) + 1;
      build.last = target;
      drawMonster({ part: part.id, from: spec[part.id] - 1 });
      say(SKIN.lines.got(part.one, spec[part.id]), { force: true });
      await wait(650);
      slate.inkColor = null;
      if (partFull(part, n())) { say(SKIN.lines.full(part.noun)); await wait(1400); busy = false; return nextStep(); }
      busy = false;
      ask(false);
      if (n() === 1) setTimeout(() => say(SKIN.lines.more(part.noun)), 1600);
    } else {
      // A miss is cheap: his letter fades, the right one draws over it, and he writes it again.
      sound("miss");
      slate.inkColor = "rgba(255,253,244,.35)"; slate.draw();
      say(SKIN.lines.miss(letterName(target)), { force: true });
      await slate.animate(target, { msPerStroke: 750 });
      slate.inkColor = null; slate.clear();
      busy = false; setWriting(true);
    }
  };
  ask(true);
}

// ---------- the name: any letter he knows ----------
function nameStep() {
  const { done, next } = writingPanel();
  next.hidden = true;
  $("#parthead").replaceChildren(el("span", "nametag", spec.name || "?"));
  $("#lettercard").replaceChildren();
  let busy = false;
  repeat = () => say(SKIN.lines.name, { force: true });
  setWriting(true);
  say(SKIN.lines.name);
  done.onclick = async () => {
    if (busy || !slate.ink.length) return;
    if (slate.inkAmount() < 0.35) { sound("tap"); repeat(); return; }
    busy = true; setWriting(false);
    const L = readLetter(slate.ink);
    if (!L) {
      sound("miss"); say(SKIN.lines.nameMiss, { force: true });
      await wait(900); slate.clear(); busy = false; setWriting(true); return;
    }
    slate.inkColor = "#ffe27a"; slate.draw(); sound("pop");
    const used = new Set(state.monsters.map((m) => m.name));
    const options = SKIN.names[L] || [L];
    spec.name = options.find((x) => !used.has(x)) || pick(options);
    spec.initial = L;
    $("#parthead").replaceChildren(el("span", "nametag", spec.name));
    say(SKIN.lines.named(spec.name), { force: true });
    await wait(1600);
    slate.inkColor = null;
    nextStep();
  };
}

// ---------- done ----------
function finish() {
  state.monsters.unshift(spec);
  state.monsters = state.monsters.slice(0, 40);
  persist();
  sound("done");
  meet(spec, true);
}

function meet(m, fresh) {
  quiet();
  document.body.dataset.screen = "meet";
  const root = app(); root.replaceChildren();
  const page = el("div", "meet"); page.style.backgroundImage = `url("${SKIN.bgWorkshop}")`;
  const big = el("div", "meetmonster"); big.innerHTML = renderMonster(m);
  const side = el("div", "meetside");
  side.append(el("h2", "", m.name));
  const used = el("div", "usedletters");
  Object.entries(m.letters || {}).forEach(([L, k]) => { for (let i = 0; i < Math.min(k, 3); i += 1) used.append(letterSVG(L, "tiny")); });
  side.append(used);
  const row = el("div", "row");
  const again = iconButton(SKIN.icons.play, "Build another", "big"); again.onclick = () => { sound("tap"); startBuild(); };
  const back = iconButton(SKIN.icons.back, "My monsters", ""); back.onclick = () => { sound("tap"); home(); };
  row.append(again, back);
  side.append(row);
  page.append(big, side);
  root.append(page);
  if (fresh) say(SKIN.lines.meet(m.name));
}

home();
window.LETTER_MONSTERS = { get spec() { return spec; }, get stepIndex() { return stepIndex; }, slate, startBuild, nextStep };
