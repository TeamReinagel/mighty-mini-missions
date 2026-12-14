// Content packs: which letters each world uses. Order follows how the letters start
// (straight sticks, then curves from the top, then slanted lines, then bumps on a stick).
// A lowercase pack or a different order is a new list here; the rules don't change.
// Each world is one Joyce step on Connor's path (netlify/lib/classroom.mjs, connor-write-1 to 4).

export const SKILL = "Writing letters";
export const MILESTONE = { id: "KR-Read-7", text: "Writes many letters (letter reversal is acceptable)" };

export const GUIDED = ["L", "T", "C", "O"];

export const WORLDS = [
  { id: "sticks", step: "connor-write-1", letters: ["L", "T", "I", "H", "E", "F"] },
  { id: "curves", step: "connor-write-2", letters: ["C", "O", "Q", "G", "S", "U", "J"] },
  { id: "slides", step: "connor-write-3", letters: ["A", "V", "W", "X", "Y", "Z", "K", "N", "M"] },
  { id: "bumps", step: "connor-write-4", letters: ["D", "P", "B", "R"] }
];
