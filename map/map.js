// A child's Set Free mountain: four trails (Reading, Writing, Math, On my own) climb through the
// levels, Pre-K at the base to grade 5, each to its finish-line flag. The summit is set free.
// Marks come from /api/map (placement checks and a grown-up's ticks). The page never quizzes.

import { LEVELS, MILESTONES, SET_FREE } from "../families/map/skill-map.mjs";

const KIDS = {
  max: { name: "Max", picture: "../avatars/max.jpg" },
  gabi: { name: "Gabi", picture: "../avatars/gabi.jpg" },
  connor: { name: "Connor", picture: "../avatars/connor.jpg" },
  ethan: { name: "Ethan", picture: "../avatars/ethan.jpg" }
};
const ICONS = {
  reading: "../shared/map/lark.png",
  writing: "../shared/ui-icons/write.jpg",
  math: "../shared/map/count-120.jpg",
  own: "../clubs/img/explorers.webp"
};
const FIND_ICONS = { sc: "../clubs/img/bugs.webp", hg: "../clubs/img/world.webp", ar: "../clubs/img/painting.webp", lf: "../clubs/img/chef.webp" };

// The scene is drawn on a 1280 x 800 canvas. Each level is a band of height on the mountain.
const BANDS = { PK: [780, 700], K: [700, 620], 1: [620, 540], 2: [540, 455], 3: [455, 370], 4: [370, 285], 5: [285, 205] };
const FLAG_Y = 205;
const PATHS = {
  reading: "M 330 810 C 330 730, 420 690, 440 630 S 500 520, 540 460 S 610 300, 640 98",
  writing: "M 560 810 C 540 740, 590 690, 575 630 S 610 520, 600 460 S 635 300, 643 98",
  math: "M 770 810 C 790 740, 730 690, 745 630 S 700 520, 700 460 S 660 300, 648 98",
  own: "M 990 810 C 1000 730, 890 690, 870 630 S 800 520, 760 460 S 680 300, 652 98"
};
const CHIP_X = { reading: 330, writing: 560, math: 770, own: 990 };
const CHIP_X_TALL = { reading: 420, writing: 560, math: 720, own: 865 };
const FINISH_AT = { reading: [470, 172], writing: [520, 132], math: [790, 132], own: [830, 172] };

const params = new URLSearchParams(location.search);
function storedKid() {
  try { return JSON.parse(localStorage.getItem("mighty-mini-missions:profiles") || "{}").activeProfileId || ""; } catch { return ""; }
}
const kidId = params.get("kid") || storedKid();
const kid = KIDS[kidId];
const canvas = document.getElementById("canvas");
const trailBox = document.getElementById("trail");
let view = null;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function svg(tag, attrs) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
}

function fit() {
  const tall = innerHeight > innerWidth;
  document.body.classList.toggle("tall", tall);
  const s = Math.min(innerWidth / (tall ? 720 : 880), innerHeight / 800);
  canvas.style.transform = `scale(${s})`;
  canvas.style.left = `${(innerWidth - 1280 * s) / 2}px`;
  canvas.style.top = `${innerHeight - 800 * s}px`;
}

function say(text) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 0.95;
  speechSynthesis.speak(u);
}

const levelName = (id) => (id === "PK" ? "Pre-K" : id === "K" ? "K" : ["", "1st", "2nd", "3rd", "4th", "5th"][Number(id)]);

/** The point on a trail at height y. */
function pointAt(path, y) {
  const length = path.getTotalLength();
  let best = 0;
  let gap = Infinity;
  for (let s = 0; s <= length; s += 2) {
    const p = path.getPointAtLength(s);
    if (Math.abs(p.y - y) < gap) { gap = Math.abs(p.y - y); best = s; }
  }
  return path.getPointAtLength(best);
}

function place(node, x, y) {
  node.style.left = `${x}px`;
  node.style.top = `${y}px`;
  return node;
}

function draw() {
  canvas.replaceChildren();
  const bg = el("img", "bg");
  bg.src = "../shared/map/mountain.jpg";
  bg.alt = "";
  canvas.append(bg);

  const scene = svg("svg", { viewBox: "0 0 1280 800" });
  const lines = {};
  for (const trail of view.trails) {
    const d = PATHS[trail.id];
    scene.append(svg("path", { d, class: "trail-line", stroke: "#fffaf0", "stroke-width": 20, opacity: 0.95 }));
    lines[trail.id] = svg("path", { d, class: "trail-line", stroke: trail.color, "stroke-width": 8 });
    scene.append(lines[trail.id]);
  }
  for (const trail of view.trails) {
    const hit = svg("path", { d: PATHS[trail.id], class: "trail-hit" });
    hit.addEventListener("click", () => openTrail(trail.id));
    scene.append(hit);
  }
  canvas.append(scene);

  const current = new Set(view.trails.filter((t) => t.marked).map((t) => t.level));
  for (const level of LEVELS) {
    const [bottom, top] = BANDS[level.id];
    const band = el("span", current.has(level.id) ? "band cur" : "band", levelName(level.id));
    canvas.append(place(band, innerHeight > innerWidth ? 352 : 226, (bottom + top) / 2));
  }

  const summit = el("span", view.setFree ? "summit free" : "summit", view.setFree ? "⛰ Set free!" : "⛰ Set free");
  canvas.append(summit);

  for (const trail of view.trails) {
    const path = lines[trail.id];
    const flagPoint = pointAt(path, FLAG_Y);
    const flag = el("span", trail.free ? "flag free" : "flag");
    flag.style.setProperty("--col", trail.color);
    flag.append(el("i"));
    canvas.append(place(flag, flagPoint.x, flagPoint.y));
    const [fx, fy] = FINISH_AT[trail.id];
    const finish = el("span", "finish", trail.finish);
    finish.style.setProperty("--col", trail.color);
    canvas.append(place(finish, fx, fy));

    if (trail.marked) {
      const [bottom, top] = BANDS[trail.level];
      const y = trail.free ? FLAG_Y + 10 : bottom - (trail.total ? trail.met / trail.total : 0) * (bottom - top);
      const p = pointAt(path, y);
      const marker = el("span", "marker");
      marker.style.setProperty("--col", trail.color);
      const face = el("img");
      face.src = kid.picture;
      face.alt = "";
      marker.append(face, el("span", "", trail.free ? "Flag!" : `${levelName(trail.level)} · ${trail.met} of ${trail.total}`));
      canvas.append(place(marker, p.x, p.y));
    }

    const chip = el("button", "trail-chip");
    chip.type = "button";
    chip.style.setProperty("--col", trail.color);
    const icon = el("img");
    icon.src = ICONS[trail.id];
    icon.alt = "";
    chip.append(icon, el("span", "", trail.name));
    chip.addEventListener("click", () => openTrail(trail.id));
    canvas.append(place(chip, (innerHeight > innerWidth ? CHIP_X_TALL : CHIP_X)[trail.id], 742));
  }

  const finds = document.getElementById("finds");
  finds.replaceChildren();
  for (const find of view.discoveries) {
    const box = el("span", "find");
    const icon = el("img");
    icon.src = FIND_ICONS[find.id];
    icon.alt = "";
    box.append(icon, el("span", "", `${find.name}\n${find.found} found`));
    finds.append(box);
  }
  fit();
}

// ---- one trail, up close ----

function openTrail(trailId, levelId) {
  const trail = view.trails.find((t) => t.id === trailId);
  const level = levelId || trail.level;
  const lines = MILESTONES.filter((m) => m.level === level && trail.strands.includes(m.strand));
  const lit = (id) => ["met", "placed"].includes(view.marks[id]?.state);
  const metHere = lines.filter((m) => lit(m.id)).length;
  trailBox.style.setProperty("--col", trail.color);

  const back = el("a", "chip", "");
  back.href = "#";
  const backIcon = el("img");
  backIcon.src = "../shared/ui-icons/back.jpg";
  backIcon.alt = "";
  back.append(backIcon, "Mountain");
  back.addEventListener("click", (e) => { e.preventDefault(); closeTrail(); });
  const name = el("span", "chip");
  const icon = el("img");
  icon.src = ICONS[trail.id];
  icon.alt = "";
  name.style.border = `3px solid ${trail.color}`;
  name.append(icon, `${trail.name} trail`);
  const count = el("span", "count");
  const strong = el("b", "", String(metHere));
  count.append(strong, ` of ${lines.length} lit`);
  const top = el("div", "tv-top");
  top.append(back, name, count);

  const levels = el("div", "levels");
  const order = LEVELS.map((l) => l.id);
  for (const id of order) {
    const b = el("button", order.indexOf(id) < order.indexOf(trail.level) ? "done" : id === trail.level ? "cur" : "", levelName(id));
    b.type = "button";
    b.setAttribute("aria-pressed", String(id === level));
    b.addEventListener("click", () => openTrail(trailId, id));
    levels.append(b);
  }

  const stops = el("div", "stops");
  const perRow = innerWidth > innerHeight ? 5 : 3;
  for (let i = 0; i < lines.length; i += perRow) {
    const row = el("div", "row");
    lines.slice(i, i + perRow).forEach((m, k) => {
      const stop = el("button", lit(m.id) ? "stop lit" : "stop");
      stop.type = "button";
      const disc = el("span", "disc", String(i + k + 1));
      if (view.marks[m.id]?.state === "met") disc.append(el("span", "star", "★"));
      stop.append(disc, el("span", "label", m.text));
      stop.addEventListener("click", () => showLine(m.text));
      row.append(stop);
    });
    stops.append(row);
  }
  const gateLevel = order[order.indexOf(level) + 1];
  const gate = el("div", "gate-stop");
  const gateImg = el("img");
  gateImg.src = "../shared/map/grade-gate.jpg";
  gateImg.alt = "";
  const finishLine = level === "5" && lines.some((m) => SET_FREE.includes(m.id));
  gate.append(gateImg, el("span", "", finishLine ? `Flag: ${trail.finish}` : `${levelName(gateLevel)} gate`));

  trailBox.replaceChildren(top, levels, stops, gate);
  trailBox.hidden = false;
  trailBox.scrollTop = 0;
}

function showLine(text) {
  say(text);
  document.querySelector(".said")?.remove();
  const bubble = el("p", "said", text);
  trailBox.append(bubble);
  setTimeout(() => bubble.remove(), 6000);
}

function closeTrail() {
  trailBox.hidden = true;
  trailBox.replaceChildren();
}

// ---- start ----

async function start() {
  let wasTall = innerHeight > innerWidth;
  addEventListener("resize", () => {
    fit();
    if (view && wasTall !== innerHeight > innerWidth) { wasTall = !wasTall; draw(); }
  });
  if (!kid) {
    document.body.append(el("p", "note", "Pick who is playing on the home screen first."));
    return;
  }
  document.title = `${kid.name}'s mountain`;
  document.getElementById("cards-link").href = `../classroom/?kid=${encodeURIComponent(kidId)}`;
  document.getElementById("grown-link").href = `./grown-up/?kid=${encodeURIComponent(kidId)}`;
  const who = document.getElementById("who");
  const face = el("img");
  face.src = kid.picture;
  face.alt = "";
  const whoText = el("span", "", kid.name);
  whoText.append(el("span", "long", "'s mountain"));
  who.append(face, whoText);
  const lock = document.getElementById("private");
  lock.append("🔒", el("span", "long", ` Just for ${kid.name}`));
  try {
    const res = await fetch("/api/map", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "get", kid: kidId }) });
    if (!res.ok) throw new Error();
    view = await res.json();
    draw();
    if (params.get("trail")) openTrail(params.get("trail"));
  } catch {
    document.body.append(el("p", "note", "The mountain couldn't load. Try again in a minute."));
  }
}

start();
