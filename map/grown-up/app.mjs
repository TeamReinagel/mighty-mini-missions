// Grown-up marks on a child's Set Free mountain. Tick what you have seen your child do; Save sends
// the changes to /api/map. Placement fills reading and math; this page is how Writing, On my own,
// and the discoveries (science, places, art and music, home and life) get filled.

import { LEVELS, MILESTONES, SET_FREE, STRANDS } from "../../families/map/skill-map.mjs";

const params = new URLSearchParams(location.search);
const KID = params.get("kid") || "";
const NAMES = { max: "Max", gabi: "Gabi", connor: "Connor", ethan: "Ethan" };
const KINDS = [
  ["learner", "On my own"],
  ["skill", "Reading, writing, and math"],
  ["knowledge", "Discoveries: noticed, never quizzed"]
];

const app = document.getElementById("app");
let view = LEVELS.some((l) => l.id === params.get("level")) ? params.get("level") : "K";
let marks = {};
const changes = {};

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

async function api(body) {
  const res = await fetch("/api/map", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kid: KID, ...body }) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "That didn't save. Try again.");
  return data;
}

function isOn(id) {
  if (id in changes) return changes[id];
  return marks[id]?.state === "met";
}

function row(m) {
  const placed = marks[m.id]?.state === "placed" && !(m.id in changes);
  const box = el("input", { type: "checkbox", checked: isOn(m.id), on: { change: (e) => { changes[m.id] = e.target.checked; render(); } } });
  return el("li", {},
    el("label", {}, box, " ", m.text,
      placed ? el("small", { class: "muted" }, " (from the starting-point check)") : null,
      SET_FREE.includes(m.id) ? el("small", { class: "muted" }, " · finish line") : null));
}

function render() {
  const pending = Object.keys(changes).length;
  const tabs = el("div", { class: "tabs", role: "tablist" },
    LEVELS.map((l) => el("button", { type: "button", role: "tab", "aria-selected": String(view === l.id), on: { click: () => { view = l.id; render(); } } }, l.name)));
  const body = [];
  for (const [kind, title] of KINDS) {
    body.push(el("p", { class: "kind" }, title));
    for (const strand of STRANDS.filter((s) => s.kind === kind)) {
      const list = MILESTONES.filter((m) => m.level === view && m.strand === strand.id);
      if (list.length) body.push(el("div", { class: "strand" }, el("h3", {}, strand.name), el("ul", { class: "marks" }, list.map(row))));
    }
  }
  app.replaceChildren(
    el("p", { class: "eyebrow" }, "For the grown-up"),
    el("h1", {}, `Mark ${NAMES[KID] || "your child"}'s mountain`),
    el("p", { class: "lede" }, "Tick what you have seen your child do on their own. Reading and math can also come from the starting-point check. Ticks light stops on the mountain; a new one gets a small celebration on their cards."),
    el("div", { class: "cta" },
      el("a", { class: "btn quiet", href: `../placement/?kid=${encodeURIComponent(KID)}` }, "Run the starting-point check"),
      el("a", { class: "btn quiet", href: `../?kid=${encodeURIComponent(KID)}` }, "See the mountain")),
    tabs,
    ...body,
    el("div", { class: "cta save-bar" },
      el("button", { class: "btn", type: "button", disabled: !pending, on: { click: saveNow } }, pending ? `Save ${pending} change${pending === 1 ? "" : "s"}` : "Saved"),
      el("span", { class: "muted", id: "status" }, ""))
  );
}

async function saveNow() {
  const status = document.getElementById("status");
  try {
    const data = await api({ action: "mark", changes });
    marks = data.marks || {};
    for (const key of Object.keys(changes)) delete changes[key];
    render();
  } catch (err) {
    status.textContent = err.message;
  }
}

function gate() {
  const a = 6 + Math.floor(Math.random() * 4);
  const b = 5 + Math.floor(Math.random() * 4);
  const input = el("input", { type: "number", inputmode: "numeric", "aria-label": "Answer", style: "font-size:1.4rem;width:6em;padding:8px" });
  const go = () => { if (Number(input.value) === a + b) start(); else input.value = ""; };
  app.replaceChildren(
    el("p", { class: "eyebrow" }, "For the grown-up"),
    el("h1", {}, `What is ${a} + ${b}?`),
    el("div", { class: "cta" }, input, el("button", { class: "btn", type: "button", on: { click: go } }, "Open")));
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
  input.focus();
}

async function start() {
  if (!NAMES[KID]) {
    app.replaceChildren(el("h1", {}, "Whose mountain?"),
      el("div", { class: "cta" }, Object.entries(NAMES).map(([id, name]) => el("a", { class: "btn quiet", href: `?kid=${id}` }, name))));
    return;
  }
  app.replaceChildren(el("p", { class: "lede" }, "Loading the map..."));
  try {
    const data = await api({ action: "get" });
    marks = data.marks || {};
    render();
  } catch (err) {
    app.replaceChildren(el("p", { class: "lede" }, err.message));
  }
}

if (sessionStorage.getItem("mmm.grownup") === "1" || params.get("from") === "check") start();
else {
  const original = start;
  start = async () => { sessionStorage.setItem("mmm.grownup", "1"); await original(); };
  gate();
}
