// Kitty Cupcake Party — a Quest card game for comparing groups (nb-PK-5, then nb-K-5). Muffin the
// kitty plays cupcake cards against a friendly rival in each room of a dollhouse to get Queen
// Purrline's birthday party ready. Rules in rules.mjs, look and words in skin.mjs.
//
// Essential skill step: listening-1 (Focusing). Every round opens with a spoken rule, "more" or, from
// the Garden on, sometimes "fewer", so she listens before she plays.

import { say, quiet, practice, stepParam, load, save, el } from "../play/kit.mjs";
import { RULES, ROOMS, isOpen, nextRoom, isEased, handSize, draw, deal, setRound, judge } from "./rules.mjs";
import { SKIN } from "./skin.mjs";

const GAME = "kitty-party";
const SKILL = "More and fewer";
const STEP = stepParam();
const app = document.getElementById("app");

const blank = () => ({ done: {}, clean: {}, restarts: {}, gold: 0, seenStory: false, bigHand: false });
let state = { ...blank(), ...(load(GAME) || {}) };
const persist = () => { try { save(GAME, state); } catch {} };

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
music.preload = "none";
music.volume = SKIN.musicVolume;
let musicReady = false;
function startMusic() {
  if (state.musicOff || !SKIN.music) return;
  if (!musicReady) { music.src = SKIN.music; musicReady = true; }
  music.play().catch(() => {});
}
document.addEventListener("pointerdown", startMusic, { once: true, capture: true });
document.addEventListener("visibilitychange", () => (document.hidden ? music.pause() : musicReady && startMusic()));

const rng = Math.random;
const img = (src, cls = "") => { const i = el("img", cls); i.src = src; i.alt = ""; i.draggable = false; return i; };
const setBg = (src) => document.body.style.setProperty("--bg", src ? `url("${src}")` : "none");

// Cupcakes on a card: 1-5 as dice patterns, 6-10 as a row of five and the rest.
const DICE = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8] };
function cupcakeCard(n, cls = "") {
  const c = el("div", `card ${cls}`);
  c.dataset.n = n;
  const pips = el("div", "pips " + (n <= 5 ? "dice" : "frame"));
  const cells = n <= 5 ? 9 : 10;
  for (let i = 0; i < cells; i += 1) {
    const on = n <= 5 ? DICE[n].includes(i) : i < n;
    const p = el("span", "p");
    if (on) p.append(img(SKIN.treat));
    pips.append(p);
  }
  c.append(pips);
  c.setAttribute("aria-label", `${n} ${SKIN.treatName}`);
  return c;
}

// ---------- story, rooms, party ----------
function showStory(i = 0) {
  if (i >= SKIN.story.length) { state.seenStory = true; persist(); return showMap(); }
  setBg(SKIN.party);
  const beat = SKIN.story[i];
  const scene = el("div", "scene");
  const art = el("div", "story-art");
  for (const src of beat.art) art.append(img(src));
  const next = el("button", "okbtn", i === SKIN.story.length - 1 ? "Let's play!" : "Next");
  next.onclick = () => { sound("tap"); showStory(i + 1); };
  scene.append(art, el("p", "line", beat.line), next);
  app.replaceChildren(scene);
  say(beat.line);
}

function showMap() {
  quiet();
  setBg(SKIN.party);
  const head = el("header", "map-head");
  head.append(img(SKIN.me.art, "me"), el("h1", "", SKIN.title));
  const grid = el("div", "rooms");
  const up = nextRoom(state);
  for (const r of ROOMS) {
    const skin = SKIN.rooms[r.id];
    const open = isOpen(state, r.id);
    const b = el("button", "roomcard" + (state.done[r.id] ? " done" : "") + (up?.id === r.id ? " next" : "") + (open ? "" : " locked"));
    b.style.setProperty("--room", `url("${skin.bg}")`);
    b.append(img(open ? skin.face : SKIN.me.art, "who"), el("span", "nm", skin.name));
    if (state.done[r.id]) b.append(img(skin.deco, "deco"));
    if (open) b.onclick = () => { sound("tap"); playRoom(r); };
    else b.disabled = true;
    grid.append(b);
  }
  const party = el("button", "roomcard party");
  party.style.setProperty("--room", `url("${SKIN.party}")`);
  party.append(img(SKIN.cake, "who"), el("span", "nm", "The party"));
  party.onclick = () => { sound("tap"); showParty(); };
  grid.append(party);
  app.replaceChildren(head, grid);
  say(up ? SKIN.lines.mapNext(SKIN.rooms[up.id]) : SKIN.lines.mapAll);
}

function showParty() {
  setBg(SKIN.party);
  const scene = el("div", "scene party-scene");
  const decos = el("div", "decos");
  for (const r of ROOMS) if (state.done[r.id]) decos.append(img(SKIN.rooms[r.id].deco));
  const guests = el("div", "guests");
  const faces = [SKIN.me.art, ...ROOMS.filter((r) => state.done[r.id]).map((r) => SKIN.rooms[r.id].face)];
  for (const f of faces) {
    const k = el("button", "guest");
    k.append(img(f));
    k.onclick = () => { k.classList.remove("dance"); void k.offsetWidth; k.classList.add("dance"); sound("dance"); };
    guests.append(k);
  }
  const left = ROOMS.filter((r) => !state.done[r.id]).length;
  const line = left ? SKIN.lines.partySome(left) : SKIN.lines.partyAll;
  const gold = el("div", "gold-count");
  if (state.gold) gold.append(img(SKIN.gold), el("span", "", `× ${state.gold}`));
  const back = el("button", "okbtn", "Back to the rooms");
  back.onclick = () => { sound("tap"); showMap(); };
  scene.append(decos, guests, gold, el("p", "line", line), back);
  app.replaceChildren(scene);
  say(line);
}

// ---------- one room: a card match ----------
function playRoom(r) {
  const skin = SKIN.rooms[r.id];
  const eased = isEased(state, r.id);
  const st = { hearts: RULES.hearts, hints: RULES.hints, wins: 0, hand: deal(rng, r, handSize(state, r)), queue: [] };
  setBg(skin.bg);

  const bar = el("div", "bar");
  const home = el("button", "iconbtn home"); home.setAttribute("aria-label", "Rooms"); home.onclick = () => { sound("tap"); showMap(); };
  const name = el("span", "room-name", skin.name);
  const hearts = el("span", "hearts");
  const hint = el("button", "iconbtn hint"); hint.setAttribute("aria-label", "Line them up");
  const again = el("button", "iconbtn again"); again.setAttribute("aria-label", "Hear it again");
  const tray = el("span", "tray");
  bar.append(home, name, hearts, hint, again, tray);

  const table = el("div", "table");
  const top = el("div", "top"), middle = el("div", "middle"), handRow = el("div", "hand");
  const rival = el("div", "rival");
  rival.append(img(skin.face, "face"), el("span", "rival-name", skin.rival));
  const bubble = el("div", "bubble");
  top.append(rival, bubble);
  table.append(top, middle, handRow);
  app.replaceChildren(bar, table);
  const talk = (text) => { bubble.textContent = text; say(text); };

  function drawBar() {
    hearts.replaceChildren(...(r.guided ? [] : Array.from({ length: RULES.hearts }, (_, i) => el("span", i < st.hearts ? "heart" : "heart gone"))));
    hint.disabled = st.hints <= 0 || r.guided;
    tray.replaceChildren(...Array.from({ length: r.wins }, (_, i) => { const s = img(SKIN.treat, i < st.wins ? "slot on" : "slot"); return s; }));
  }

  function renderHand(fresh = -1) {
    handRow.replaceChildren(...st.hand.map((n, i) => {
      const c = cupcakeCard(n, i === fresh ? "new" : "");
      c.setAttribute("role", "button");
      c.tabIndex = 0;
      c.onclick = () => play(i, c);
      return c;
    }));
  }

  let round = null;
  function startRound(fresh = -1) {
    drawBar();
    const set = setRound(rng, r, st.hand, { eased, queue: st.queue });
    st.hand = set.hand;
    if (r.peek) while (st.queue.length < r.peek) st.queue.push(draw(rng, r));
    round = { ...set, first: true, helped: false, busy: false };

    const rule = el("div", "rule " + (round.nap ? "fewer" : "more"));
    rule.append(img(round.nap ? SKIN.fewer : SKIN.more), el("span", "", round.nap ? "fewer" : "more"));
    middle.replaceChildren(rule, cupcakeCard(round.rival, "rivalcard"));
    if (r.peek) {
      const up = el("div", "upnext");
      up.append(el("span", "", "Next"));
      const mini = el("div", "mini");
      for (const n of st.queue.slice(0, r.peek)) mini.append(cupcakeCard(n, "small"));
      up.append(mini);
      middle.append(up);
    }
    sound("flip");
    const line = round.nap ? SKIN.lines.fewer(skin.rival) : r.guided ? SKIN.lines.guided : SKIN.lines.more(skin.rival);
    talk(line);
    again.onclick = () => { sound("tap"); say(line, { force: true }); };
    renderHand(fresh);
    if (r.guided) handRow.children[st.hand.indexOf(round.best)]?.classList.add("glow");

    hint.onclick = () => {
      if (st.hints <= 0 || round.busy) return;
      st.hints -= 1; drawBar(); sound("tap");
      round.helped = true;
      lineUp([{ face: skin.face, n: round.rival }, ...st.hand.map((n) => ({ face: SKIN.me.art, n }))],
        round.nap ? SKIN.lines.hintFewer : SKIN.lines.hintMore, () => {});
    };
  }

  function play(i, node) {
    if (!round || round.busy) return;
    sound("tap");
    const card = st.hand[i];
    const result = judge(r, round, st.hand, card);
    node.classList.add("played");

    if (round.first && !r.guided) {
      const kind = result.outcome === "save" ? "save" : round.nap ? "fewer" : "more";
      practice({ game: GAME, skill: SKILL, step: STEP, item: `${kind} ${round.rival} vs ${card}`, correct: round.helped ? false : result.outcome !== "miss" && (result.outcome !== "save" || result.gold) });
    }
    round.first = false;

    if (result.outcome === "save") {
      round.busy = true;
      setTimeout(() => {
        if (result.gold) { goldSprinkle(node); talk(SKIN.lines.smartSave); }
        else { sound("miss"); talk(`${skin.lose} ${SKIN.lines.badSave}`); }
        setTimeout(() => nextCard(i), 2200);
      }, 250);
      return;
    }

    if (result.outcome === "win") {
      round.busy = true;
      setTimeout(() => {
        sound("win");
        st.wins += 1; drawBar();
        if (result.gold) { goldSprinkle(node); talk(`${skin.win} ${SKIN.lines.justEnough(round.nap)}`); }
        else talk(skin.win);
        setTimeout(() => (st.wins >= r.wins ? finish() : nextCard(i)), result.gold ? 2300 : 1100);
      }, 250);
      return;
    }

    // A card that doesn't win while another would: a heart, then the cupcakes lined up in pairs.
    sound("miss");
    if (result.heart) { st.hearts -= 1; drawBar(); }
    const why = result.same ? SKIN.lines.same(card, round.nap) : round.nap ? SKIN.lines.missFewer : SKIN.lines.missMore(skin.rival);
    setTimeout(() => lineUp([{ face: skin.face, n: round.rival }, { face: SKIN.me.art, n: card }], why, () => {
      node.classList.remove("played");
      if (st.hearts <= 0) return restart();
      node.classList.add("gone");
    }), 250);
  }

  function goldSprinkle(node) {
    state.gold += 1; persist();
    sound("gold");
    node.append(img(SKIN.gold, "gold"));
  }

  function nextCard(i) {
    st.hand[i] = draw(rng, r);
    startRound(i);
  }

  function restart() {
    state.restarts[r.id] = (state.restarts[r.id] || 0) + 1; persist();
    talk(SKIN.lines.outOfHearts);
    setTimeout(() => playRoom(r), 1800);
  }

  function finish() {
    const clean = (state.restarts[r.id] || 0) === 0;
    state.done[r.id] = true;
    if (clean) state.clean[r.id] = true;
    if (r.boss && clean) state.bigHand = true;   // a clean Ballroom win opens the 5-card hand
    state.restarts[r.id] = 0;
    persist();
    sound("win");
    middle.replaceChildren(img(skin.deco, "won-deco"));
    const ok = el("button", "okbtn", r.boss ? "Go to the party!" : "Back to the rooms");
    ok.onclick = () => { sound("tap"); r.boss ? showParty() : showMap(); };
    handRow.replaceChildren(ok);
    talk(skin.bye);
  }

  drawBar();
  renderHand();
  talk(skin.hi);
  setTimeout(() => startRound(), 2600);
}

// The rival's cupcakes and hers in rows, matched in pairs, so the extras show.
function lineUp(rows, line, done) {
  const veil = el("div", "compare"), sheet = el("div", "sheet");
  const width = Math.max(...rows.map((x) => x.n));
  const target = rows[0].n;
  rows.forEach((row, ri) => {
    const line = el("div", "row");
    line.append(img(row.face, "row-face"));
    for (let i = 0; i < width; i += 1) {
      const extra = ri === 0 ? rows.length === 2 && i >= rows[1].n && i < row.n : i >= target && i < row.n;
      const cell = el("span", "cell" + (i < row.n ? "" : " empty") + (extra ? " extra" : ""));
      cell.append(img(SKIN.treat));
      cell.style.animationDelay = `${i * 60 + ri * 50}ms`;
      line.append(cell);
    }
    sheet.append(line);
  });
  const ok = el("button", "okbtn", "OK");
  ok.onclick = () => { sound("tap"); veil.remove(); done(); };
  sheet.append(el("p", "say", line), ok);
  veil.append(sheet);
  document.body.append(veil);
  say(line);
}

state.seenStory ? showMap() : showStory();
