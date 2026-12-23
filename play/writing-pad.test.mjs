import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import vm from "node:vm";
import { PAPERS, hasInk, newPage, ruling } from "../writing-paper/pad.mjs";
import { WRITE_SIZES, WRITE_WORDS } from "../netlify/lib/handwriting.mjs";
import { PREWRITE_STAGES } from "../netlify/lib/prewriting.mjs";

const SCREENS = [[340, 560], [760, 980], [1080, 620], [700, 280]];

test("there is on-screen paper for every size Joyce asks for", () => {
  for (const { id } of WRITE_SIZES) assert.ok(PAPERS[id], id);
});

test("rows stay on the page, in order, with room for tails", () => {
  for (const paper of Object.keys(PAPERS)) for (const [w, h] of SCREENS) {
    const r = ruling(paper, w, h);
    assert.ok(r.tops.length >= 1);
    r.tops.forEach((top, i) => {
      const next = r.tops[i + 1] ?? h;
      if (r.tops.length > 1) assert.ok(next - (top + r.row) >= r.row * 0.35, `${paper} ${w}x${h}`);
      assert.ok(top + r.row <= h || r.tops.length === 1);
    });
  }
});

test("paper narrows from big boxes to small boxes to lines", () => {
  const row = (paper) => ruling(paper, 1000, 900).row;
  assert.ok(row("big") > row("small") && row("small") > row("lines"));
});

test("every word, and Connor's name, gets one box a letter", () => {
  const words = [...WRITE_WORDS, ...PREWRITE_STAGES.map((s) => s.word).filter(Boolean)];
  for (const word of words) for (const paper of ["big", "small"]) {
    const page = newPage({ paper, w: 320, rows: 2, boxes: word.length });
    const r = ruling(page.paper, page.w, page.h, page);
    assert.ok(r.boxes >= word.length, word);
    assert.equal(r.tops.length, 2);
  }
});

test("a page with only eraser marks is still empty", () => {
  const page = newPage({ paper: "lines", w: 500, h: 500 });
  assert.equal(hasInk(page), false);
  page.strokes.push({ erase: true, p: [1, 1] });
  assert.equal(hasInk(page), false);
  page.strokes.push({ color: "#000", p: [1, 1] });
  assert.equal(hasInk(page), true);
});

test("My Writing is on every child's home screen", () => {
  const window = {};
  vm.runInNewContext(fs.readFileSync(new URL("../games.js", import.meta.url), "utf8"), { window });
  const game = window.MIGHTY_GAMES.find((g) => g.id === "writing-pad");
  for (const id of ["max", "gabi", "connor", "ethan"]) {
    assert.equal(window.gameOpen({ id }, game, {}), true);
    assert.equal(window.gameHome({ id, practicing: [] }, game), true);
  }
});
