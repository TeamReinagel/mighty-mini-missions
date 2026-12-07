/** Two beds of ten. The first fills before the second starts. */
export function splitBeds(count) {
  const n = Math.max(0, Math.min(20, count));
  return { first: Math.min(10, n), second: Math.max(0, n - 10) };
}

/** The two nearest amounts, so the gardens differ by one pot. */
export function nearby(count) {
  const picks = [count - 1, count + 1, count - 2, count + 2]
    .filter((n) => n >= 1 && n <= 20 && n !== count);
  return [count, picks[0], picks[1]];
}

/** The card stays the thing to count. These lines never say how many flowers are already planted. */
export function gardenPrompt(count, say) {
  return `The card says ${say(count)}. A full bed holds ten. Count the flowers, then tap the watering can.`;
}

export function gardenMiss(verdict, count, say) {
  const why = verdict === "short" ? "Not enough" : "Too many";
  return `${why}. Count the flowers, then tap Try again. A full bed holds ten. The card says ${say(count)}.`;
}

export function gardenEmpty(count, say) {
  return `The beds are empty. The card says ${say(count)}. A full bed holds ten. Count as you plant.`;
}

export function gardenRemind(count, say) {
  return `Count the flowers. A full bed holds ten. The card says ${say(count)}.`;
}

/** What the beds show, in words. `say` turns a number into a spoken word. */
export function shape(count, say = (n) => String(n)) {
  const n = Math.max(0, Math.min(20, count));
  if (n === 20) return "Both beds are full.";
  if (n === 10) return "This bed is full.";
  if (n > 10) return `One full bed and ${say(n - 10)} more.`;
  if (n === 0) return "Both beds are empty.";
  return `${say(n)} in the first bed.`;
}

/*
 * Ten and some more. The first bed is planted with one tap, so ten is one thing
 * she never has to count. Three steps hand the counting over to her:
 *   show      the extra pots are marked and each new flower says its number.
 *   count-on  each new flower says its number. She stops when it matches the card.
 *   own       no marks, no counting voice. She counts the extras herself.
 */
export const STEPS = ["show", "count-on", "own"];

/** Three clean rounds in a row move her up a step. Two rough rounds in a row move her back one. */
export function moveStep(progress, clean) {
  const at = Math.max(0, STEPS.indexOf(progress?.step));
  const wins = clean ? (progress?.wins || 0) + 1 : 0;
  const misses = clean ? 0 : (progress?.misses || 0) + 1;
  if (wins >= 3 && at < STEPS.length - 1) return { step: STEPS[at + 1], wins: 0, misses: 0 };
  if (misses >= 2 && at > 0) return { step: STEPS[at - 1], wins: 0, misses: 0 };
  return { step: STEPS[at], wins, misses };
}

/** "Fourteen is ten and four more." */
export function tenAnd(count, say) {
  if (count >= 20) return `${cap(say(20))} is two full beds.`;
  if (count === 10) return `${cap(say(10))} is one full bed.`;
  return `${cap(say(count))} is ten and ${say(count - 10)} more.`;
}

export function startLine(count, say) {
  return `The card says ${say(count)}. Tap the first bed. It holds ten.`;
}

/** What she hears once the first bed is full. */
export function afterTen(step, count, say) {
  if (count === 10) return `${cap(say(10))}. The card says ${say(10)}. Tap the watering can.`;
  if (step === "show") return `${cap(say(10))}. ${tenAnd(count, say)} Plant ${say(count - 10)} more.`;
  if (step === "count-on") return `${cap(say(10))}. Count on to ${say(count)}, then tap the watering can.`;
  return gardenPrompt(count, say);
}

/** What she hears as each extra flower goes in. The own step stays quiet. */
export function plantedLine(step, made, count, say) {
  if (step === "own") return "";
  if (step === "show" && made === count) return `${cap(say(made))}. That matches the card. Tap the watering can.`;
  return `${cap(say(made))}.`;
}

export function tenMiss(step, verdict, count, say) {
  if (step === "own") return gardenMiss(verdict, count, say);
  const why = verdict === "short" ? "Not enough" : "Too many";
  return `${why}. ${tenAnd(count, say)} Tap Try again.`;
}

export function bedFirst(count, say) {
  return `Tap the first bed first. It holds ten. The card says ${say(count)}.`;
}

function cap(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
