// Essential skill: planning-3 (Working carefully). She plants a full bed of ten with
// one tap, then plants the extras and taps the watering can when the beds match the card.
// The counting voice and the marked pots fade as she gets it (see STEPS in beds.mjs).
import { runRounds } from "../play/set.mjs";
import { openGame, chime, shake, record, el, load, save, fresh, word } from "../play/stage.mjs";
import { STEPS, afterTen, bedFirst, gardenRemind, moveStep, nearby, plantedLine, shape, splitBeds, startLine, tenAnd, tenMiss } from "./beds.mjs";

const GAME = "flower-beds";
const rng = fresh();
const ui = openGame(document.querySelector("#app"), { title: "Flower Beds", background: "assets/bg.jpg" });
ui.scene.classList.add("garden-scene");
const state = load(GAME) || { stars: {}, open: ["beds"], prizes: [] };
const forced = new URLSearchParams(location.search).get("beds");
if (STEPS.includes(forced)) state.ladder = { step: forced, wins: 0, misses: 0 };
if (!STEPS.includes(state.ladder?.step)) state.ladder = { step: "show", wins: 0, misses: 0 };

function picture(src, className) {
  const img = document.createElement("img");
  img.src = src;
  img.alt = "";
  if (className) img.className = className;
  return img;
}

function piece(filled) {
  return picture(filled ? "assets/flower.png" : "assets/pot.png", filled ? "bloom" : "");
}

function bed(filled, start, { next, tap, goal = 0, fresh }) {
  const box = el(tap ? "button" : "div", ["bed", filled === 10 ? "full" : "", tap ? "tap" : ""].filter(Boolean).join(" "));
  if (tap) {
    box.type = "button";
    box.setAttribute("aria-label", "Plant a full bed of ten");
  } else {
    box.setAttribute("aria-label", start === 0 ? "first bed" : "second bed");
  }
  for (let i = 0; i < 10; i += 1) {
    const index = start + i;
    const planted = i < filled;
    const isNext = next && i === filled;
    const marks = ["pot", planted ? "filled" : isNext ? "next" : "wait", !planted && i < goal ? "goal" : "", fresh.includes(index) ? "fresh" : ""];
    const spot = el(isNext ? "button" : "div", marks.filter(Boolean).join(" "));
    if (isNext) {
      spot.type = "button";
      spot.setAttribute("aria-label", "Plant the next flower");
    }
    spot.append(piece(planted));
    box.append(spot);
  }
  return box;
}

/** Display only: every pot fills one by one, as before. Used for the garden choices. */
function view(count, { layout = "stack" } = {}) {
  const { first, second } = splitBeds(count);
  const garden = el("div", layout === "row" ? "garden row-beds" : "garden stack-beds");
  garden.append(bed(first, 0, { fresh: [] }), bed(second, 10, { fresh: [] }));
  return garden;
}

/** Planting: the first bed is one tap; the second bed is one tap per flower. */
function plot(made, { live, goal, fresh }) {
  const garden = el("div", "garden stack-beds");
  garden.append(bed(made >= 10 ? 10 : 0, 0, { tap: live && made < 10, fresh }));
  garden.append(bed(Math.max(0, made - 10), 10, { next: live && made >= 10 && made < 20, goal, fresh }));
  return garden;
}

function wateringCan() {
  const button = el("button", "can");
  button.type = "button";
  button.setAttribute("aria-label", "Watering can");
  button.append(picture("assets/can.png"), el("span", "cap", ""));
  return button;
}

function askHint(onHint) {
  const hint = el("button", "hint");
  hint.type = "button";
  hint.setAttribute("aria-label", "Count with me");
  hint.append(picture("assets/glass.png"));
  hint.addEventListener("click", onHint);
  return hint;
}

function orderSize() {
  return 10 + Math.floor(rng() * 11);
}

function prefersStill() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const TEN = Array.from({ length: 10 }, (_, i) => i);

async function plant(count, step) {
  ui.scene.replaceChildren();
  const stage = el("div", "gardens");
  const done = wateringCan();
  const back = el("button", "level", "Put back");
  back.type = "button";
  const row = el("div", "row tools");
  const say = word;
  const goal = step === "show" ? count - 10 : 0;
  let made = 0;
  let clean = true;
  let settled = false;
  let reviewing = false;
  const paint = (fresh = []) => {
    stage.replaceChildren(plot(made, { live: !reviewing, goal: reviewing || made < 10 ? 0 : goal, fresh }));
    back.disabled = reviewing || made === 0;
    done.setAttribute("aria-label", reviewing ? "Try again" : "Watering can");
    done.querySelector(".cap").textContent = reviewing ? "Try again" : "";
  };
  const hint = askHint(() => {
    if (settled) return;
    clean = false;
    ui.speak(made < 10 ? startLine(count, say) : `${tenAnd(count, say)} ${step === "own" ? gardenRemind(count, say) : ""}`.trim());
  });
  row.append(hint, back, done);
  ui.scene.append(el("p", "big-num", String(count)), stage, row);
  paint();
  ui.speak(startLine(count, say));
  await new Promise((resolve) => {
    stage.addEventListener("click", (event) => {
      if (settled || reviewing) return;
      if (made < 10 && event.target.closest(".bed.tap")) {
        made = 10;
        chime(true);
        paint(TEN);
        ui.speak(afterTen(step, count, say));
        return;
      }
      if (made < 10 || made >= 20 || !event.target.closest(".pot.next")) return;
      made += 1;
      chime(true);
      paint([made - 1]);
      const line = plantedLine(step, made, count, say);
      if (line) ui.speak(line);
    });
    back.addEventListener("click", () => {
      if (settled || reviewing || made === 0) return;
      made = made === 10 ? 0 : made - 1;
      paint();
    });
    done.addEventListener("click", () => {
      if (settled) return;
      if (reviewing) {
        reviewing = false;
        made = 10;
        paint();
        ui.speak(afterTen(step, count, say));
        return;
      }
      if (made === 0) {
        chime(false);
        ui.speak(bedFirst(count, say));
        return;
      }
      const verdict = made < count ? "short" : made > count ? "over" : "exact";
      if (verdict === "exact") {
        settled = true;
        chime(true);
        ui.speak(tenAnd(count, say));
        resolve();
        return;
      }
      clean = false;
      reviewing = true;
      paint();
      if (!prefersStill()) shake(stage);
      chime(false);
      ui.speak(tenMiss(step, verdict, count, say));
    });
  });
  return clean;
}

async function choose(count) {
  ui.scene.replaceChildren();
  const options = nearby(count).sort(() => rng() - 0.5);
  const column = el("div", "choices");
  let hinted = false;
  let settled = false;
  const hint = askHint(() => {
    if (settled) return;
    hinted = true;
    ui.speak(`A full bed is ten. ${shape(count, word)}`);
  });
  ui.scene.append(el("p", "big-num", String(count)), column, hint);
  ui.speak(`The card says ${word(count)}. Tap that garden.`);
  let clean = true;
  await new Promise((resolve) => {
    for (const choice of options) {
      const button = el("button", "garden-choice");
      button.type = "button";
      button.setAttribute("aria-label", `${choice} flowers`);
      button.append(view(choice, { layout: "row" }));
      button.addEventListener("click", () => {
        if (settled) return;
        if (choice !== count) {
          clean = false;
          button.classList.add("tried");
          shake(button);
          chime(false);
          ui.speak(`That garden has ${word(choice)}. ${shape(choice, word)}`);
          return;
        }
        settled = true;
        chime(true);
        ui.speak(`${word(count)}. ${shape(count, word)}`);
        resolve();
      });
      column.append(button);
    }
  });
  return clean && !hinted;
}

async function round() {
  const count = orderSize();
  const step = state.ladder.step;
  const planted = await plant(count, step);
  const chosen = await choose(count);
  const clean = planted && chosen;
  record(state, {
    game: GAME,
    level: step,
    flag: step === "own" ? "count-20" : undefined,
    clean,
    prize: clean ? { id: `flower-${(state.prizes || []).length}`, src: "assets/flower.png", alt: "flower" } : null,
    skill: "Counting",
    item: `${count} flowers (${step})`
  });
  state.ladder = moveStep(state.ladder, clean);
  ui.stars(state.stars?.[state.ladder.step]?.streak || 0);
  ui.prizes(state.prizes);
  ui.speak(clean ? "A flower for the shelf." : "The beds are still open.");
  save(GAME, state);
}

ui.stars(state.stars?.[state.ladder.step]?.streak || 0);
runRounds({ ui, game: GAME, play: round });
