// Club Catalogue: each child picks one Music club, one Art club, and one more from Discover
// (science) or People & Places (social). A tap says the club's name and selects it; the big
// button keeps it. Each kept pick is logged as game "clubs" (Joyce's Choose clubs card waits
// for three), and the picks stay on this device so the page reopens showing them.
import { SHELVES, SLOTS as SLOT_DEFS } from "./clubs-data.mjs";

{
  const byId = Object.fromEntries(SHELVES.map((shelf) => [shelf.id, shelf]));
  const ICONS = { music: "🎵", art: "🎨", more: "⭐" };
  const SLOTS = SLOT_DEFS.map((slot) => ({ ...slot, icon: ICONS[slot.id] }));
  const kid = (window.MightyProgress?.currentKid?.() || {}).id || new URLSearchParams(location.search).get("kid") || "guest";
  const KEY = `mightyMini.clubs.${kid}`;
  const stage = document.getElementById("stage");
  const slotsEl = document.getElementById("slots");
  let picks = load();
  let lastLine = "";
  let current = null; // { slot, shelf }
  let touched = false; // the child has tapped something since the page opened

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(picks)); } catch { /* storage blocked */ }
  }
  const img = (id) => `img/${id}.webp`;
  const clubOf = (pick) => pick && byId[pick.shelf]?.clubs.find((club) => club.id === pick.club);
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };

  function say(line) {
    lastLine = line;
    if (!("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(line);
    const voice = window.MightyVoice?.pick?.();
    if (voice) u.voice = voice;
    u.rate = 0.95;
    speechSynthesis.speak(u);
  }
  document.getElementById("again").addEventListener("click", () => say(lastLine));

  function picture(id, alt) {
    const image = el("img");
    image.src = img(id);
    image.alt = alt || "";
    image.onerror = () => { image.style.visibility = "hidden"; };
    return image;
  }

  function renderSlots() {
    slotsEl.replaceChildren();
    for (const slot of SLOTS) {
      const pick = picks[slot.id];
      const club = clubOf(pick);
      const button = el("button", `slot${club ? " filled" : ""}${current?.slot === slot.id ? " now" : ""}`);
      button.type = "button";
      button.setAttribute("aria-label", club ? club.title : slot.id);
      if (club) {
        button.style.setProperty("--c", byId[pick.shelf].color);
        button.append(picture(club.id, club.title));
      } else {
        button.textContent = slot.icon;
      }
      button.addEventListener("click", () => openSlot(slot.id));
      slotsEl.append(button);
    }
  }

  function openSlot(slotId) {
    const slot = SLOTS.find((entry) => entry.id === slotId);
    if (slot.shelves.length === 1) return openShelf(slotId, slot.shelves[0]);
    current = { slot: slotId, shelf: null };
    renderSlots();
    stage.replaceChildren();
    stage.append(el("h1", "", "One more club"));
    stage.append(el("p", "hint", "Science or people? Pick one."));
    const row = el("div", "shelves");
    for (const shelfId of slot.shelves) {
      const shelf = byId[shelfId];
      const card = el("button", "shelf");
      card.type = "button";
      card.style.setProperty("--c", shelf.color);
      const pics = el("div", "pics");
      for (const club of shelf.clubs.slice(0, 4)) pics.append(picture(club.id));
      card.append(pics, el("strong", "", shelf.title));
      card.addEventListener("click", () => { touched = true; say(shelf.say); openShelf(slotId, shelfId); });
      row.append(card);
    }
    stage.append(row);
    say("One more club. Discover is science. People and places is about people, history, and our world. Which one?");
  }

  function openShelf(slotId, shelfId) {
    const shelf = byId[shelfId];
    current = { slot: slotId, shelf: shelfId };
    renderSlots();
    stage.replaceChildren();
    const title = el("h1");
    title.style.setProperty("--c", shelf.color);
    title.append(el("span", "dot"), document.createTextNode(shelf.title));
    stage.append(title, el("p", "hint", "Tap a picture to hear it. Then tap the big button."));
    const grid = el("div", "grid");
    let chosen = null;
    const confirm = el("button");
    confirm.id = "confirm";
    confirm.type = "button";
    confirm.hidden = true;
    confirm.style.setProperty("--c", shelf.color);
    const mine = picks[slotId]?.shelf === shelfId ? picks[slotId].club : null;
    for (const club of shelf.clubs) {
      const card = el("button", `club${club.id === mine ? " mine" : ""}`);
      card.type = "button";
      card.style.setProperty("--c", shelf.color);
      card.append(picture(club.id, club.title), el("strong", "", club.title));
      card.addEventListener("click", () => {
        touched = true;
        grid.querySelectorAll(".picked").forEach((node) => node.classList.remove("picked"));
        card.classList.add("picked");
        chosen = club;
        say(`${club.say} Want this one? Tap the big button.`);
        confirm.replaceChildren(picture(club.id), document.createTextNode("This one!"));
        confirm.hidden = false;
      });
      grid.append(card);
    }
    confirm.addEventListener("click", () => chosen && keep(slotId, shelfId, chosen));
    stage.append(grid, confirm);
    say(shelf.say);
  }

  function keep(slotId, shelfId, club) {
    picks[slotId] = { shelf: shelfId, club: club.id };
    save();
    window.MightyProgress?.log({
      game: "clubs",
      skill: `Club choice: ${byId[shelfId].title}`,
      item: club.id,
      correct: null,
      extra: { slot: slotId, shelf: shelfId }
    });
    window.MightyProgress?.flush?.();
    server("club-pick", { slot: slotId, shelf: shelfId, club: club.id }).catch(() => {});
    next();
  }

  // Joyce keeps each child's picks so the Club Hour board (and any tablet) knows them.
  async function server(action, extra = {}) {
    if (kid === "guest") return null;
    const res = await fetch("/api/classroom", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, kid, ...extra })
    });
    if (!res.ok) throw new Error("Joyce couldn't save that.");
    return res.json();
  }

  function next() {
    const open = SLOTS.find((slot) => !picks[slot.id]);
    if (open) return openSlot(open.id);
    finish();
  }

  function finish() {
    current = null;
    renderSlots();
    stage.replaceChildren();
    const box = el("div", "done");
    box.append(el("h1", "", "Your clubs!"));
    const row = el("div", "picks");
    const names = [];
    for (const slot of SLOTS) {
      const pick = picks[slot.id];
      const club = clubOf(pick);
      if (!club) continue;
      names.push(club.title);
      const card = el("button", "pick");
      card.type = "button";
      card.style.setProperty("--c", byId[pick.shelf].color);
      card.append(picture(club.id, club.title), el("strong", "", club.title));
      card.addEventListener("click", () => openSlot(slot.id));
      row.append(card);
    }
    box.append(row);
    const back = window.MightyProgress?.joyceButton?.({ className: "big" });
    if (back) { back.textContent = "Back to Joyce"; box.append(back); }
    box.append(el("p", "hint", "Tap a club to change it."));
    const grown = el("div", "grownup");
    grown.append(el("b", "", "For grown-ups: "), document.createTextNode("Club Hour, 3:15–4:15. "));
    for (const slot of SLOTS) {
      const club = clubOf(picks[slot.id]);
      if (club) grown.append(el("div", "", `${club.title}: ${club.how}`));
    }
    box.append(grown);
    stage.append(box);
    const list = names.length === 3 ? `${names[0]}, ${names[1]}, and ${names[2]}` : names.join(" and ");
    say(`Your clubs are ${list}. Show a grown-up!`);
  }

  function start() {
    renderSlots();
    if (SLOTS.every((slot) => picks[slot.id])) finish();
    else next();
  }

  start();
  server("club-picks").then((data) => {
    const saved = data?.picks || {};
    const changed = SLOTS.some((slot) => saved[slot.id] && saved[slot.id].club !== picks[slot.id]?.club);
    if (!changed || touched) return; // never yank a child out of a choice they are making
    for (const slot of SLOTS) if (saved[slot.id]) picks[slot.id] = { shelf: saved[slot.id].shelf, club: saved[slot.id].club };
    save();
    start();
  }).catch(() => {});
}
