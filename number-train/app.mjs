// Number Train — a Quest for knowing numerals by sight (nb-PK-6, then 1-10). The engine calls a
// number, the child taps the waiting car that wears it, and the train grows until it can leave.
// Rules in rules.mjs, look and words in skin.mjs.
//
// Essential skill step: listening-1 (Focusing). Each round opens with a spoken number while the cars
// wait, so he listens before he taps.

import { say, quiet, afterLine, practice, log, stepParam, load, save, markReady, el } from "../play/kit.mjs";
import { RULES, LINES, START_ENGINE, isOpen, nextLine, isEased, prizes, enginesOwned, setRound, judge, evidence } from "./rules.mjs";
import { SKIN } from "./skin.mjs";

const GAME = "number-train";
const SKILL = "Identifies numbers 1-10";
const STEP = stepParam();
const IDLE_MS = 9000;
const app = document.getElementById("app");
const rng = Math.random;

let state = { done: {}, reloads: {}, engine: START_ENGINE, ...(load(GAME) || {}) };
const persist = () => { try { save(GAME, state); } catch { /* storage full or blocked */ } };
const engine = () => SKIN.engines[state.engine] || SKIN.engines[START_ENGINE];

let audio;
function sound(name) {
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume().catch(() => {});
    for (const n of SKIN.sounds[name] || []) {
      const at = audio.currentTime + (n.at || 0);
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

const img = (src, cls = "") => { const i = el("img", cls); i.src = src; i.alt = ""; i.draggable = false; return i; };
const setBg = (src) => document.body.style.setProperty("--bg", `url("${src}")`);
const btn = (cls, label, onTap) => {
  const b = el("button", cls);
  b.type = "button";
  b.setAttribute("aria-label", label);
  b.onclick = onTap;
  return b;
};

// Leaving a screen ends its timers: anything waiting checks that its screen is still the one showing.
let screen = 0;
let idle = 0;
function newScreen() { clearTimeout(idle); quiet(); screen += 1; return screen; }

// Amounts as dots: 1-5 like dice, 6-10 as a row of five and the rest.
const DICE = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8] };
function dots(n) {
  const box = el("span", "dots " + (n <= 5 ? "dice" : "frame"));
  for (let i = 0; i < (n <= 5 ? 9 : 10); i += 1) box.append(el("i", (n <= 5 ? DICE[n].includes(i) : i < n) ? "on" : ""));
  return box;
}

function carWith(n, cls = "") {
  const c = el("span", `car ${cls}`);
  const block = el("span", "block");
  if (n != null) block.append(img(SKIN.block), el("b", n > 9 ? "wide" : "", String(n)));
  c.append(block, img(SKIN.car, "bed"));
  return c;
}

// ---------- the engine shed and the lines ----------
function showMap() {
  const here = newScreen();
  setBg(SKIN.shed);
  const up = nextLine(state);
  const head = el("header", "map-head");
  const home = el("a", "iconbtn back");
  home.href = "../";
  home.setAttribute("aria-label", "Home");
  head.append(home, el("h1", "", SKIN.title));

  const grid = el("div", "lines");
  for (const line of LINES) {
    const skin = SKIN.lines[line.id];
    const open = isOpen(state, line.id);
    const card = btn("linecard" + (up?.id === line.id ? " next" : "") + (state.done[line.id] ? " done" : ""), skin.name, () => { sound("toot"); playLine(line); });
    card.disabled = !open;
    card.style.setProperty("--line", `url("${skin.bg}")`);
    const prize = SKIN.engines[line.prize] || SKIN.treasures[line.prize];
    card.append(img(prize.art, "prize"), el("span", "nm", skin.name));
    grid.append(card);
  }

  const shed = el("div", "shed");
  for (const id of enginesOwned(state)) {
    const e = SKIN.engines[id];
    const b = btn("shed-engine" + (id === state.engine ? " on" : ""), e.name, () => {
      state.engine = id; persist(); sound("toot");
      shed.querySelectorAll(".on").forEach((x) => x.classList.remove("on"));
      b.classList.add("on");
      say(SKIN.say.pickEngine(e));
    });
    b.append(img(e.art));
    shed.append(b);
  }
  for (const id of prizes(state).filter((p) => SKIN.treasures[p])) {
    const b = btn("shed-engine treasure", SKIN.treasures[id].name, () => sound("toot"));
    b.append(img(SKIN.treasures[id].art));
    shed.append(b);
  }
  app.replaceChildren(head, grid, shed);
  say(up ? SKIN.say.map(SKIN.lines[up.id]) : SKIN.say.mapAll);
  return here;
}

// ---------- one line: fill the train ----------
function playLine(line) {
  const here = newScreen();
  const live = () => here === screen;
  const eased = !line.guided && isEased(state, line.id);
  const run = { hearts: RULES.hearts, hints: RULES.hints, past: [], coupled: 0 };
  let round = null;
  setBg(SKIN.lines[line.id].bg);

  const bar = el("div", "bar");
  const back = btn("iconbtn back", "Trains", () => { sound("tap"); showMap(); });
  const hearts = el("span", "hearts");
  const hint = btn("iconbtn hint", "Show the dots", showHint);
  const again = btn("iconbtn again", "Hear it again", () => round && say(round.line, { force: true }));
  bar.append(back, hearts, hint, again);

  const ticket = el("div", "ticket");
  const yard = el("div", "yard");
  const train = el("div", "train");
  train.style.setProperty("--n", line.cars);
  const slots = Array.from({ length: line.cars }, () => carWith(null, "empty"));
  const puller = btn("engine", engine().name, () => sound("toot"));
  puller.append(img(engine().art));
  // Cars couple from the engine back, so the slot next to the engine fills first.
  train.append(...[...slots].reverse(), puller);
  app.replaceChildren(bar, ticket, yard, train);

  function drawBar() {
    hearts.replaceChildren(...(line.guided ? [] : Array.from({ length: RULES.hearts }, (_, i) => el("span", i < run.hearts ? "heart" : "heart gone"))));
    hint.hidden = Boolean(line.guided);
    hint.disabled = run.hints <= 0 || !round || round.helped || round.over;
  }

  function armIdle() {
    clearTimeout(idle);
    idle = setTimeout(() => { if (live() && round && !round.over) say(round.line); }, IDLE_MS);
  }

  function ask() {
    if (!live()) return;
    round = { ...setRound(rng, line, run.past, { eased }), first: true, missed: false, helped: false, over: false };
    round.line = line.guided ? SKIN.say.guided(round.target) : SKIN.say.find(round.target);
    ticket.replaceChildren(round.ticket === "numeral" ? el("b", "", String(round.target)) : dots(round.target));
    ticket.setAttribute("aria-label", `Number ${round.target}`);
    yard.replaceChildren(...round.choices.map((n) => {
      const b = btn("waiting" + (line.guided && n === round.target ? " glow" : ""), `Car ${n}`, () => tap(n, b));
      b.dataset.n = n;
      b.append(carWith(n));
      return b;
    }));
    drawBar();
    say(round.line);
    armIdle();
  }

  function record(n, right) {
    if (!round.first) return;
    round.first = false;
    const correct = evidence(round, right, round.helped);
    const item = right ? String(round.target) : `${round.target} (tapped ${n})`;
    if (correct === null) log({ game: GAME, skill: SKILL, item: `matching ${round.target}`, correct: null });
    else practice({ game: GAME, skill: SKILL, step: STEP, item, correct });
  }

  function tap(n, node) {
    if (!live() || round.over || node.disabled) return;
    armIdle();
    const result = judge(line, round, n);
    record(n, result.right);
    if (result.right) return couple(n, node);

    round.missed = true;
    node.disabled = true;
    node.classList.add("rolled");
    sound("miss");
    if (result.heart) run.hearts -= 1;
    if (run.hearts <= 0) return reload();
    round.line = SKIN.say.miss(n, round.target);
    drawBar();
    say(round.line);
    round.line = SKIN.say.find(round.target);
  }

  // The car he tapped travels to its place behind the engine.
  async function couple(n, node) {
    round.over = true;
    clearTimeout(idle);
    drawBar();
    const slot = slots[run.coupled];
    const from = node.querySelector(".car").getBoundingClientRect();
    slot.replaceWith(slots[run.coupled] = carWith(n, "coupled"));
    const mine = slots[run.coupled];
    const to = mine.getBoundingClientRect();
    node.classList.add("taken");
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      mine.animate([
        { transformOrigin: "0 0", transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})` },
        { transformOrigin: "0 0", transform: "none" }
      ], { duration: 380, easing: "cubic-bezier(.3,.7,.3,1)" });
    }
    sound("couple");
    run.coupled += 1;
    run.past.push({ target: round.target, missed: round.missed });
    say(SKIN.say.right(n));
    await afterLine(700);
    if (!live()) return;
    if (run.coupled >= line.cars) return leave();
    ask();
  }

  function showHint() {
    if (!round || round.over || round.helped || run.hints <= 0) return;
    run.hints -= 1;
    round.helped = true;
    sound("tap");
    yard.querySelectorAll(".waiting").forEach((b) => b.append(dots(Number(b.dataset.n))));
    drawBar();
    say(SKIN.say.hint(round.target));
    armIdle();
  }

  async function reload() {
    round.over = true;
    clearTimeout(idle);
    drawBar();
    state.reloads[line.id] = (state.reloads[line.id] || 0) + 1;
    persist();
    say(SKIN.say.reload);
    await afterLine(1600);
    if (live()) playLine(line);
  }

  async function leave() {
    ticket.replaceChildren();
    ticket.classList.add("off");
    yard.replaceChildren();
    const isNew = !state.done[line.id];
    state.done[line.id] = true;
    state.reloads[line.id] = 0;
    if (line.flag) markReady(line.flag);
    persist();
    sound("toot");
    say(SKIN.say.leaving);
    train.classList.add("leaving");
    await afterLine(1500);
    if (live()) showWin(line, isNew);
  }

  drawBar();
  say(SKIN.say.hi(engine()));
  afterLine(900).then(ask);
}

function showWin(line, isNew) {
  newScreen();
  const eng = SKIN.engines[line.prize];
  const prize = isNew ? eng || SKIN.treasures[line.prize] : engine();
  if (isNew && eng) { state.engine = line.prize; persist(); }
  const scene = el("div", "win");
  const show = btn("won", prize.name, () => {
    sound("toot");
    const puff = img(SKIN.puff, "puff");
    show.append(puff);
    setTimeout(() => puff.remove(), 900);
  });
  show.append(img(prize.art, "won-art"));
  const joyce = window.MightyProgress?.joyceButton?.({ className: "joyce" });
  const go = btn("go", "More trains", () => { sound("tap"); showMap(); });
  go.append(img(SKIN.go));
  scene.append(show, go);
  if (joyce) scene.append(joyce);
  app.replaceChildren(scene);
  window.MightyProgress?.flush?.();
  say(!isNew ? SKIN.say.wonAgain : eng ? SKIN.say.wonEngine(eng) : SKIN.say.wonTreasure(prize));
}

showMap();
