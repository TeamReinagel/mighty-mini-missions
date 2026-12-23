// My Writing: lined paper to write anything on, without printing. Free writing, not a game: nothing
// is checked and nothing is scored. Pages save by themselves on this device, one stack per child.
import { PAPERS, createPad, hasInk, newPage, padTools, pageImage } from "../writing-paper/pad.mjs";
import { keepsPages, listPages, removePage, savePage } from "../writing-paper/pages.mjs";

const app = document.querySelector("#app");
const kid = window.MightyProgress.currentKid();
const fromCards = window.MightyProgress.fromJoyce?.() || false;
// The paper each child starts on. After that it opens on whatever paper they used last.
const FIRST_PAPER = { max: "lines", gabi: "small", connor: "big", ethan: "big" };
const PAPER_KEY = `mighty-writing:paper:${kid.id}`;
const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key, value) => { try { localStorage.setItem(key, value); } catch { /* storage blocked */ } };

let paper = PAPERS[read(PAPER_KEY)] ? read(PAPER_KEY) : FIRST_PAPER[kid.id] || "lines";
let pad = null;
let saving = null;
const logged = new Set();

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}
function pill(tag, icon, label) {
  const node = el(tag, "pill");
  const img = el("img");
  img.src = `../shared/ui-icons/${icon}.jpg`;
  img.alt = "";
  img.draggable = false;
  node.setAttribute("aria-label", label);
  node.append(img, el("span", "word", label));
  if (tag === "button") node.type = "button";
  return node;
}

// ---------- saving ----------
function saveNow() {
  clearTimeout(saving);
  saving = null;
  const page = pad?.page;
  if (!page) return Promise.resolve();
  // An empty page isn't kept, and neither is one undone back to nothing.
  const job = hasInk(page) ? savePage(kid.id, page) : removePage(page.id);
  return job.catch((err) => console.error("Saving the page failed:", err));
}
function changed(page) {
  clearTimeout(saving);
  saving = setTimeout(saveNow, 500);
  // One practice entry a page, once there's real writing on it.
  if (page.strokes.length >= 5 && !logged.has(page.id) && page.made > Date.now() - 864e5) {
    logged.add(page.id);
    window.MightyProgress.log({ game: "writing-pad", skill: "Free writing", item: PAPERS[page.paper].label, correct: null });
  }
}
addEventListener("pagehide", saveNow);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") saveNow(); });

// ---------- the paper ----------
// A small, bold picture of each paper: the real lines would be too faint at this size.
function paperPicture(id) {
  const cv = el("canvas");
  cv.width = 180; cv.height = 126;
  const c = cv.getContext("2d");
  c.fillStyle = "#fffefb"; c.fillRect(0, 0, 180, 126);
  const [rows, tall, boxes] = { big: [1, 90, 2], small: [2, 42, 4], lines: [3, 26, 0] }[id];
  const gap = (126 - rows * tall) / (rows + 1);
  for (let i = 0; i < rows; i += 1) {
    const top = gap + i * (tall + gap);
    c.setLineDash([]); c.strokeStyle = "#5672b3"; c.lineWidth = 5;
    c.beginPath();
    for (const y of [top, top + tall]) { c.moveTo(12, y); c.lineTo(168, y); }
    for (let k = 0; k <= boxes && boxes; k += 1) { c.moveTo(12 + (k * 156) / boxes, top); c.lineTo(12 + (k * 156) / boxes, top + tall); }
    c.stroke();
    c.setLineDash([10, 8]); c.strokeStyle = "#8fa9d6"; c.lineWidth = 3;
    c.beginPath(); c.moveTo(12, top + tall / 2); c.lineTo(168, top + tall / 2); c.stroke();
  }
  return cv;
}

function showDesk(page = null) {
  pad?.destroy();
  const desk = el("section", "desk");
  const bar = el("div", "bar");
  const back = pill("a", "back", "Back");
  back.href = fromCards ? `../classroom/?kid=${encodeURIComponent(kid.id)}` : `../?games=${encodeURIComponent(kid.id)}`;

  const picker = el("div", "group");
  picker.setAttribute("role", "group");
  picker.setAttribute("aria-label", "Kind of paper");
  const picks = Object.entries(PAPERS).map(([id, spec]) => {
    const node = el("button", "paper-pick");
    node.type = "button";
    node.title = spec.label;
    node.setAttribute("aria-label", spec.label);
    node.append(paperPicture(id));
    node.addEventListener("click", () => { paper = id; write(PAPER_KEY, id); fresh(); });
    picker.append(node);
    return { id, node };
  });

  const right = el("div", "group");
  const add = pill("button", "write", "New page");
  add.addEventListener("click", fresh);
  const mine = pill("button", "lesson", "My pages");
  mine.addEventListener("click", async () => { await saveNow(); showPages(); });
  right.append(add, mine);
  bar.append(back, picker, right);

  const space = el("div", "sheet-space");
  desk.append(bar, space);
  app.replaceChildren(desk);
  pad = createPad(space, { onChange: changed });
  desk.append(padTools(pad));

  function put(next) {
    pad.load(next);
    picks.forEach(({ id, node }) => { node.classList.toggle("on", id === next.paper); node.setAttribute("aria-pressed", String(id === next.paper)); });
  }
  // A clean sheet cut to fit this screen. What was on the last one is already saved.
  function fresh() {
    if (pad.page) saveNow();
    const style = getComputedStyle(space);
    put(newPage({ paper, w: space.clientWidth - 8, h: space.clientHeight - parseFloat(style.paddingBottom) - 4 }));
  }
  if (page) put(page); else fresh();
  // A blank sheet is re-cut when the tablet turns; a sheet with writing on it is only scaled.
  refit = () => { if (pad.page && !pad.page.strokes.length) fresh(); };
}
let refit = () => {};
let turning = null;
addEventListener("resize", () => { clearTimeout(turning); turning = setTimeout(() => refit(), 150); });

// ---------- my pages ----------
const day = (t) => new Date(t).toDateString();
function when(t) {
  if (day(t) === day(Date.now())) return "Today";
  if (day(t) === day(Date.now() - 864e5)) return "Yesterday";
  return new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

async function showPages() {
  refit = () => {};
  pad?.destroy();
  pad = null;
  const root = el("section", "pages");
  const back = pill("button", "back", "Back to my paper");
  back.addEventListener("click", () => showDesk());
  root.append(back, el("h1", "", `${kid.id === "unknown" ? "My" : `${kid.name}'s`} pages`));
  app.replaceChildren(root);
  let pages = [];
  try { pages = await listPages(kid.id); } catch (err) { console.error("Reading pages failed:", err); }
  if (!(await keepsPages())) root.append(el("p", "note", "These pages go away when you leave."));
  if (!pages.length) { root.append(el("p", "note", "No pages yet. Go write one!")); return; }
  const grid = el("div", "page-grid");
  for (const page of pages) {
    const card = el("article", "page-card");
    const open = el("button", "page-open");
    open.type = "button";
    const name = page.title ? `${page.title} · ${when(page.saved)}` : when(page.saved);
    open.setAttribute("aria-label", `Open page: ${name}`);
    open.append(pageImage(page, 480));
    open.addEventListener("click", () => showDesk(page));
    const toss = el("button", "toss", "Throw away");
    toss.type = "button";
    let calm = null;
    toss.addEventListener("click", async () => {
      if (!toss.classList.contains("sure")) {
        toss.classList.add("sure");
        toss.textContent = "Really?";
        calm = setTimeout(() => { toss.classList.remove("sure"); toss.textContent = "Throw away"; }, 4000);
        return;
      }
      clearTimeout(calm);
      await removePage(page.id);
      card.remove();
    });
    const foot = el("div", "page-foot");
    foot.append(el("span", "page-when", name), toss);
    card.append(open, foot);
    grid.append(card);
  }
  root.append(grid);
}

// Pick up today's page where it was left; otherwise start a clean one.
listPages(kid.id).catch(() => []).then((pages) => {
  const last = pages[0];
  showDesk(last && !last.title && day(last.saved) === day(Date.now()) ? last : null);
});
