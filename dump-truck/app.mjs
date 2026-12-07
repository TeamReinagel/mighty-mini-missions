// Essential skill: problem-solving-2 (Seeking support). When he isn't sure how many rocks are in
// the truck, he taps Count with me and Joyce counts them with him, one rock at a time.
// Academic skill: counting objects to 5, then to 10 (Joyce steps connor-count-5 and connor-count-10).
// He taps the pile to load one rock at a time, then taps Go. Rocks past the order still land and
// nothing says the running count, so counting the rocks he can see is the work.
import { el, load, save, word } from "../play/stage.mjs";
import { mountSteps, makeMemory } from "../play/steps.mjs";
import { soundContext, bump } from "../play/bump.mjs";
import { SKIN } from "./skin.mjs";
import { LEVELS, MOST, nextLoad, verdict, lines } from "./count.mjs";

const GAME = "dump-truck";
const BAGS = `${GAME}-bags`;
const memory = makeMemory();
let last = null;

const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// One short everyday sound per event: a rock lands with a low clunk, a rock comes back out with
// a light tick, and the truck leaves with two horn beeps. A miss is the shared soft bump.
function tone(freq, { type = "triangle", at = 0, length = 0.08, volume = 0.06 } = {}) {
  try {
    const ctx = soundContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    osc.connect(gain);
    gain.connect(ctx.destination);
    const start = ctx.currentTime + at;
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + length);
    osc.start(start);
    osc.stop(start + length + 0.02);
  } catch { /* a quiet tablet is fine */ }
}
const clunk = () => tone(150, { length: 0.11, volume: 0.09 });
const tick = () => tone(520, { type: "sine", length: 0.05, volume: 0.04 });
const honk = () => { tone(392, { type: "square", length: 0.09, volume: 0.035 }); tone(392, { type: "square", at: 0.14, length: 0.09, volume: 0.035 }); };

function button(className, text, label) {
  const node = el("button", className, text);
  node.type = "button";
  if (label) node.setAttribute("aria-label", label);
  return node;
}

function takeLoad(level, rng) {
  const bags = load(BAGS) || {};
  const again = memory.due();
  const { count, bag } = nextLoad(level, bags[level.id], rng, { again, last });
  if (again == null) save(BAGS, { ...bags, [level.id]: bag });
  last = count;
  return { count, again };
}

mountSteps({
  root: document.querySelector("#app"),
  game: GAME,
  skin: SKIN,
  levels: LEVELS,
  async play({ rng, board, ui, level }) {
    const { count, again } = takeLoad(level, rng);
    const yard = el("div", "yard");
    const truckBox = el("div", "truck");
    yard.append(truckBox);
    const pile = button("pile", null, "Load a rock");
    pile.append(SKIN.pile());
    const back = button("level back", "Put back", "Take a rock out");
    const go = button("go play", "Go!", "Send the truck");
    const controls = el("div", "row controls");
    controls.append(pile, back, go);
    board.append(yard, controls);

    let loaded = 0;
    let clean = true;
    let settled = false;
    let busy = false;
    const draw = (opts = {}) => truckBox.replaceChildren(SKIN.truck(loaded, count, opts));
    const sync = () => {
      pile.disabled = settled || busy || loaded >= MOST;
      back.disabled = settled || busy || loaded === 0;
      go.disabled = settled || busy;
    };
    draw();
    sync();
    const prompt = lines.prompt(count);
    ui.speak(prompt);
    // For the browser checks in tools: how many rocks this truck needs.
    window.__answer = () => String(count);

    return new Promise((resolve) => {
      pile.addEventListener("click", () => {
        if (pile.disabled) return;
        loaded += 1;
        clunk();
        draw({ fresh: reduced() ? -1 : loaded - 1 });
        sync();
        if (loaded >= MOST) ui.speak(lines.full);
      });

      back.addEventListener("click", () => {
        if (back.disabled) return;
        loaded -= 1;
        tick();
        draw();
        sync();
      });

      ui.setHint(async () => {
        if (settled || busy) return;
        clean = false;
        busy = true;
        sync();
        const made = loaded;
        for (let i = 1; i <= made; i += 1) {
          draw({ counted: i });
          await Promise.all([ui.speak(word(i)), wait(450)]);
        }
        await ui.speak(lines.counted(made, count));
        busy = false;
        sync();
      });

      go.addEventListener("click", async () => {
        if (go.disabled) return;
        // An empty truck is not an answer. It just hears the order again.
        if (loaded === 0) {
          ui.speak(lines.empty(count));
          return;
        }
        const why = verdict(loaded, count);
        if (why !== "exact") {
          clean = false;
          bump(false);
          if (!reduced()) {
            truckBox.classList.remove("bad");
            void truckBox.offsetWidth;
            truckBox.classList.add("bad");
          }
          // The rocks stay so he can count them, add one, or put one back.
          ui.speak(lines.miss(why, count));
          return;
        }
        settled = true;
        sync();
        ui.setHint(null);
        honk();
        if (!reduced()) truckBox.classList.add("drive");
        await wait(reduced() ? 150 : 420);
        memory.done(count, clean, count === again);
        resolve({ clean, item: `${count} ${count === 1 ? "rock" : "rocks"}`, piece: count, said: lines.right(count) });
      });
    });
  }
});
