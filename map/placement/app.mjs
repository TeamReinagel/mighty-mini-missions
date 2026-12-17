// The starting-point check: a grown-up sets it up, the child answers, the grown-up reads the result.
//
// Privacy by design: no name is asked, nothing is sent anywhere, and the only thing kept is the
// result on this device (localStorage), which the grown-up can clear.
//
// Child screens follow the game rules in AGENTS.md: one job on the screen, big targets, the same
// short answer to every tap, no score, no right-or-wrong signal during a cold check, and
// "I don't know yet" is always available.

// Family copy of families/placement/app.mjs: the same check, run for one child (?kid=), and the
// result is also saved to that child's Set Free mountain through /api/map.

import { answer, createSession, finished, question, result } from "../../families/placement/engine.mjs";
import { MATH_LADDER } from "../../families/placement/ladder-math.mjs";
import { READING_LADDER } from "../../families/placement/ladder-reading.mjs";
import { level as levelInfo, milestone } from "../../families/map/skill-map.mjs";

const KID = new URLSearchParams(location.search).get("kid") || "";
const KID_AGES = { max: 6, gabi: 4, connor: 3, ethan: 2 };
const STORE = `mmm.placement.v1.${KID}`;
const SUBJECTS = {
  math: { name: "Math", ladder: MATH_LADDER },
  reading: { name: "Reading", ladder: READING_LADDER }
};

const app = document.getElementById("app");
const top = document.getElementById("top");
const setup = { age: KID_AGES[KID] ?? null, subjects: ["reading", "math"], voice: "speechSynthesis" in window };
let run = null; // { queue: [subject ids], at, state, found: {} }

// ---- small DOM helper ----

function el(tag, props = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key === "class") node.className = value;
    else if (key === "on") for (const [name, fn] of Object.entries(value)) node.addEventListener(name, fn);
    else if (value !== false && value != null) node.setAttribute(key, value === true ? "" : value);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) node.append(kid);
  return node;
}

function show(...nodes) {
  app.replaceChildren(...nodes);
  window.scrollTo(0, 0);
}

// ---- voice ----

function hush() {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}

/** Speak lines in order. A line may carry `mark`, called when that line starts. */
function speak(lines) {
  if (!setup.voice || !("speechSynthesis" in window)) return;
  hush();
  for (const line of lines) {
    if (!line.text) continue;
    const u = new SpeechSynthesisUtterance(line.text);
    u.rate = 0.9;
    u.lang = "en-US";
    if (line.mark) u.onstart = line.mark;
    if (line.unmark) u.onend = line.unmark;
    window.speechSynthesis.speak(u);
  }
}

// ---- screens ----

function welcome() {
  top.hidden = false;
  const saved = load();
  const ages = [3, 4, 5, 6, 7, 8, 9, 10];
  const ageRow = el("div", { class: "pick", role: "group", "aria-label": "Child's age" },
    ages.map((age) =>
      el("button", { type: "button", "aria-pressed": String(setup.age === age), on: { click: () => { setup.age = age; welcome(); } } }, age === 10 ? "10+" : String(age))
    )
  );
  const subjectRow = el("div", { class: "pick", role: "group", "aria-label": "What to check" },
    [["reading,math", "Reading and math"], ["reading", "Reading only"], ["math", "Math only"]].map(([value, label]) =>
      el("button", { type: "button", "aria-pressed": String(setup.subjects.join(",") === value), on: { click: () => { setup.subjects = value.split(","); welcome(); } } }, label)
    )
  );
  const voiceRow = el("div", { class: "pick", role: "group", "aria-label": "Who reads the questions" },
    el("button", { type: "button", "aria-pressed": String(setup.voice), disabled: !("speechSynthesis" in window), on: { click: () => { setup.voice = true; welcome(); } } }, "The tablet reads aloud"),
    el("button", { type: "button", "aria-pressed": String(!setup.voice), on: { click: () => { setup.voice = false; welcome(); } } }, "I'll read aloud")
  );

  show(
    el("div", { class: "narrow" },
      el("p", { class: "eyebrow" }, "For the grown-up"),
      el("h1", {}, "Find your child's starting point"),
      el("p", { class: "lede" }, "About five minutes for each subject. Your child taps answers, and you get a plain list of what they showed today and where to begin."),
      el("ul", { class: "ticks" },
        el("li", {}, "The result goes on your child's mountain. Nothing else leaves this tablet."),
        el("li", {}, "Sit beside your child, but let them answer alone. Please don't hint."),
        el("li", {}, "\"I don't know yet\" is a good answer. It helps find the right start."),
        el("li", {}, "It gets harder until it finds the edge. Missing some is expected.")
      ),
      el("h3", { style: "margin-top:26px" }, "How old is your child?"),
      ageRow,
      el("h3", {}, "What should we check?"),
      subjectRow,
      el("h3", {}, "Who reads the questions?"),
      voiceRow,
      el("div", { class: "cta" },
        el("button", { class: "btn", type: "button", disabled: setup.age === null, on: { click: handOff } }, "Start"),
        saved ? el("button", { class: "btn quiet", type: "button", on: { click: () => report(saved) } }, "See the last result") : null
      ),
      el("p", { class: "fine", style: "margin-top:18px" }, "This is a starting point, not a grade, a diagnosis, or a test of how smoothly a child reads aloud. A few minutes of tapping can be wrong. You know your child better than it does.")
    )
  );
}

function handOff() {
  run = { queue: setup.subjects.slice(), at: 0, found: {}, state: null };
  top.hidden = true;
  show(
    el("div", { class: "ask" },
      el("p", { class: "done-big", "aria-hidden": "true" }, "👋"),
      el("p", { class: "prompt" }, "Hand the tablet to your child."),
      el("div", { class: "under" }, el("button", { class: "btn", type: "button", on: { click: startSubject } }, "I'm ready"))
    )
  );
}

function startSubject() {
  const id = run.queue[run.at];
  run.state = createSession({ ladder: SUBJECTS[id].ladder, age: setup.age });
  ask();
}

function ask() {
  const now = question(run.state);
  const { item } = now;
  const pictures = item.choices.some((c) => c.say);
  const groups = item.choices.some((c) => c.label.includes("\n") || [...c.label].length > 6 && /\p{Extended_Pictographic}/u.test(c.label));
  const wordy = item.choices.some((c) => c.label.length > 12) && !groups;
  let locked = false;

  const buttons = item.choices.map((c, index) =>
    el("button", { type: "button", "aria-label": c.say || c.label.replace(/\n/g, " "), on: { click: () => pick(index) } }, c.label)
  );

  function pick(index) {
    if (locked) return;
    locked = true;
    hush();
    if (index !== null) buttons[index].classList.add("picked");
    const outcome = answer(run.state, index);
    // The same short pause after every answer, right or not. Then on to the next one.
    window.setTimeout(() => (outcome.done ? endSubject() : ask()), index === null ? 120 : 320);
  }

  function say() {
    if (!item.say) return;
    const lines = [{ text: item.say }];
    if (pictures) {
      item.choices.forEach((c, index) => {
        lines.push({ text: c.say, mark: () => buttons[index].classList.add("said"), unmark: () => buttons[index].classList.remove("said") });
      });
    }
    speak(lines);
  }

  const grownUpReads = !setup.voice && item.say
    ? el("p", { class: "grownup-line" }, el("strong", {}, "Grown-up, read aloud: "), item.say, pictures ? ` (${item.choices.map((c) => c.say).join(", ")})` : "")
    : null;

  show(
    el("div", { class: "ask" },
      item.read ? el("p", { class: "fine" }, "Read this by yourself.") : null,
      item.read ? el("div", { class: "reading" }, item.read) : null,
      el("p", { class: "prompt" }, item.text),
      item.art ? el("div", { class: "art", "aria-hidden": "true" }, item.art) : null,
      el("div", { class: `choices${wordy ? " words" : ""}${groups ? " groups" : ""}` }, buttons),
      el("div", { class: "under" },
        item.say && setup.voice ? el("button", { class: "btn quiet small", type: "button", on: { click: say } }, "Hear it again") : null,
        el("button", { class: "btn quiet small", type: "button", on: { click: () => pick(null) } }, "I don't know yet")
      ),
      grownUpReads
    )
  );
  say();
}

function endSubject() {
  const id = run.queue[run.at];
  run.found[id] = result(run.state);
  run.at += 1;
  hush();
  if (run.at < run.queue.length) {
    const next = SUBJECTS[run.queue[run.at]].name.toLowerCase();
    speak([{ text: `Nice work. Stand up and wiggle. Then we will do some ${next}.` }]);
    show(
      el("div", { class: "ask" },
        el("p", { class: "done-big", "aria-hidden": "true" }, "🙆"),
        el("p", { class: "prompt" }, `Stand up and wiggle! Then some ${next}.`),
        el("div", { class: "under" }, el("button", { class: "btn", type: "button", on: { click: startSubject } }, "I'm ready"))
      )
    );
    return;
  }
  speak([{ text: "All done. Thank you. Give the tablet back to your grown-up, and go play." }]);
  const saved = { date: new Date().toISOString().slice(0, 10), age: setup.age, found: run.found };
  save(saved);
  saveToMountain(run.found);
  show(
    el("div", { class: "ask" },
      el("p", { class: "done-big", "aria-hidden": "true" }, "🎉"),
      el("p", { class: "prompt" }, "All done. Thank you! Give the tablet back, and go play."),
      el("div", { class: "under" }, el("button", { class: "btn quiet", type: "button", on: { click: () => { hush(); report(saved); } } }, "Grown-up: see what we found"))
    )
  );
}

function levelName(id) {
  return levelInfo(id)?.name || id;
}

function subjectCard(id, found) {
  const name = SUBJECTS[id].name;
  const list = (items) => el("ul", { class: "ticks" }, items.map((it) => el("li", {}, it.can)));
  const startText = found.top
    ? `Passed the hardest ${name.toLowerCase()} questions here. This check tops out at grade 5.`
    : found.start.can;
  const next = found.start ? found.start.evidence.map(milestone).filter(Boolean) : [];

  return el("div", { class: "card found" },
    el("h2", {}, name),
    el("div", { class: "card start" },
      el("span", { class: "tag" }, found.top ? "Beyond this check" : `Start in ${levelName(found.level)}`),
      el("h3", { style: "margin-top:10px" }, found.top ? "Ready for more" : "Begin here"),
      el("p", { style: "margin:0" }, startText),
      next.length ? el("p", { class: "fine", style: "margin:10px 0 0" }, "On the map: ", next.map((m) => m.text).join("; "), ".") : null
    ),
    found.showed.length ? el("div", {}, el("h3", { style: "margin-top:20px" }, "Showed today"), list(found.showed)) : null,
    found.notYet.length ? el("div", {}, el("h3", { style: "margin-top:20px" }, "Not yet"), list(found.notYet)) : null,
    found.below ? el("p", { class: "fine" }, "Nothing was passed this time. That can mean the very beginning is the right start, or that today was not the day. Try again another morning.") : null,
    !found.settled ? el("p", { class: "fine" }, "The check stopped before it was sure, so this start leans easy on purpose.") : null,
    el("p", { class: "fine", style: "margin-bottom:0" }, `${found.asked} questions. Only first answers counted.`)
  );
}

function report(saved) {
  top.hidden = false;
  const ids = Object.keys(saved.found);
  const lowest = ids.map((id) => saved.found[id].level).sort((a, b) => ["PK", "K", "1", "2", "3", "4", "5"].indexOf(a) - ["PK", "K", "1", "2", "3", "4", "5"].indexOf(b))[0];
  show(
    el("div", {},
      el("p", { class: "eyebrow" }, `Checked ${saved.date} · age ${saved.age >= 10 ? "10+" : saved.age}`),
      el("h1", {}, "Your child's starting point"),
      el("p", { class: "lede" }, "What they showed today, what is not there yet, and where to begin. A child is often at different places in reading and math. That is normal."),
      el("div", { class: "grid two", style: "margin-top:18px" }, ids.map((id) => subjectCard(id, saved.found[id]))),
      el("div", { class: "cta no-print" },
        el("a", { class: "btn", href: `../grown-up/?kid=${encodeURIComponent(KID)}&level=${encodeURIComponent(lowest)}` }, "Mark the rest of the map"),
        el("a", { class: "btn quiet", href: `../?kid=${encodeURIComponent(KID)}` }, "See the mountain"),
        el("button", { class: "btn quiet", type: "button", on: { click: () => window.print() } }, "Print"),
        el("button", { class: "btn quiet", type: "button", on: { click: () => { run = null; welcome(); } } }, "Check again"),
        el("button", { class: "btn quiet", type: "button", on: { click: () => { clear(); welcome(); } } }, "Clear this result")
      ),
      el("p", { class: "fine", style: "margin-top:22px" }, "How this works: each step asks up to four questions. Three right on the first try passes the step, and two not-right stops it. A child who only guesses passes a step about 1 time in 20. The result is saved to your child's mountain and kept on this device. It does not measure reading aloud, writing, or anything a child knows but could not show by tapping today.")
    )
  );
}

// ---- the child's mountain ----

function evidenceFor(id, found) {
  const ladder = SUBJECTS[id].ladder;
  return found.showed.flatMap((shown) => ladder.find((rung) => rung.id === shown.id)?.evidence || []);
}

async function saveToMountain(found) {
  if (!KID) return;
  for (const [subject, f] of Object.entries(found)) {
    try {
      await fetch("/api/map", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "placement", kid: KID, subject, level: f.top ? "5" : f.level, evidence: evidenceFor(subject, f) })
      });
    } catch {
      // The result still shows here; a grown-up can run the check again later.
    }
  }
}

// ---- storage (this device only) ----

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || "null");
    return saved && saved.found ? saved : null;
  } catch {
    return null;
  }
}

function save(saved) {
  try { localStorage.setItem(STORE, JSON.stringify(saved)); } catch { /* private mode: show the result anyway */ }
}

function clear() {
  try { localStorage.removeItem(STORE); } catch { /* nothing to clear */ }
}

welcome();
