// The math placement ladder, counting through grade 5. Easiest rung first.
// Each rung: id, level, what passing shows (`can`), the map milestones it is evidence for, and
// items(rng) returning at least four fresh questions. Every question is spoken, so reading never
// decides a math placement.

import { choice, int, sample, shuffle } from "./engine.mjs";

const THINGS = [
  { one: "apple", many: "apples", art: "🍎" },
  { one: "star", many: "stars", art: "⭐" },
  { one: "fish", many: "fish", art: "🐟" },
  { one: "flower", many: "flowers", art: "🌼" },
  { one: "car", many: "cars", art: "🚗" },
  { one: "ball", many: "balls", art: "⚽" }
];

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
const word = (n) => WORDS[n] ?? String(n);

/** n pictures in rows of five, so a group of ten reads as two rows. */
function group(art, n) {
  const rows = [];
  for (let i = 0; i < n; i += 5) rows.push(Array.from({ length: Math.min(5, n - i) }, () => art).join(""));
  return rows.join("\n");
}

/** Distinct whole numbers near `n`, never negative and never `n` itself. */
function near(rng, n, extra = []) {
  const pool = [...extra, n + 1, n - 1, n + 2, n - 2, n + 10, n - 10, n + 3].filter((x) => x >= 0 && x !== n);
  return [...new Set(pool)].map(String);
}

function distinct(rng, count, make) {
  const out = [];
  const seen = new Set();
  let guard = 0;
  while (out.length < count && guard < 200) {
    guard += 1;
    const made = make();
    if (seen.has(made.key)) continue;
    seen.add(made.key);
    out.push(made.item);
  }
  return out;
}

function countRung(min, max) {
  return (rng) =>
    distinct(rng, 4, () => {
      const n = int(rng, min, max);
      const thing = THINGS[int(rng, 0, THINGS.length - 1)];
      return {
        key: n,
        item: choice(rng, {
          say: `How many ${thing.many}?`,
          art: group(thing.art, n),
          correct: String(n),
          wrong: shuffle(rng, [n + 1, n - 1, n + 2, n - 2].filter((x) => x > 0).map(String))
        })
      };
    });
}

function fixed(pool) {
  return (rng) => shuffle(rng, pool).slice(0, 4).map((q) => choice(rng, q));
}

export const MATH_LADDER = [
  {
    id: "count-5",
    level: "PK",
    can: "Counts up to 5 things",
    evidence: ["nb-PK-2", "nb-PK-3"],
    items: countRung(2, 5)
  },
  {
    id: "count-10",
    level: "PK",
    can: "Counts up to 10 things",
    evidence: ["nb-PK-1", "nb-PK-3"],
    items: countRung(6, 10)
  },
  {
    id: "most",
    level: "PK",
    can: "Tells which group has the most",
    evidence: ["nb-PK-5"],
    items: (rng) =>
      distinct(rng, 4, () => {
        const thing = THINGS[int(rng, 0, THINGS.length - 1)];
        const big = int(rng, 6, 9);
        const [a, b, c] = [big, big - int(rng, 2, 3), int(rng, 1, 2)];
        return {
          key: `${a}-${b}-${c}`,
          item: choice(rng, {
            say: `Which group has the most ${thing.many}?`,
            correct: { label: group(thing.art, a), say: "this group" },
            wrong: [
              { label: group(thing.art, b), say: "this group" },
              { label: group(thing.art, c), say: "this group" }
            ]
          })
        };
      })
  },
  {
    id: "count-20",
    level: "K",
    can: "Counts up to 20 things",
    evidence: ["nb-K-2"],
    items: countRung(11, 20)
  },
  {
    id: "biggest-20",
    level: "K",
    can: "Picks the biggest of several numbers to 20",
    evidence: ["nb-K-4", "nb-K-5"],
    items: (rng) =>
      distinct(rng, 4, () => {
        const picks = sample(rng, Array.from({ length: 21 }, (_, i) => i), 4).sort((a, b) => b - a);
        return {
          key: picks.join("-"),
          item: choice(rng, { say: "Which number is the biggest?", correct: String(picks[0]), wrong: picks.slice(1).map(String) })
        };
      })
  },
  {
    id: "add-5",
    level: "K",
    can: "Adds within 5 with pictures",
    evidence: ["op-K-1"],
    items: (rng) =>
      distinct(rng, 4, () => {
        const a = int(rng, 1, 4);
        const b = int(rng, 1, 5 - a);
        const thing = THINGS[int(rng, 0, THINGS.length - 1)];
        return {
          key: `${a}+${b}`,
          item: choice(rng, {
            say: `${word(a)} and ${word(b)} more. How many ${thing.many} altogether?`,
            art: `${thing.art.repeat(a)}  +  ${thing.art.repeat(b)}`,
            correct: String(a + b),
            wrong: shuffle(rng, [a + b + 1, a + b - 1, a + b + 2, a].filter((x) => x > 0).map(String))
          })
        };
      })
  },
  {
    id: "add-sub-10",
    level: "K",
    can: "Adds and subtracts within 10",
    evidence: ["op-K-2", "op-1-1"],
    items: (rng) =>
      distinct(rng, 4, () => {
        const plus = rng() < 0.5;
        const a = plus ? int(rng, 2, 7) : int(rng, 5, 10);
        const b = plus ? int(rng, 2, 10 - a) : int(rng, 2, a - 1);
        const ans = plus ? a + b : a - b;
        return {
          key: `${a}${plus ? "+" : "-"}${b}`,
          item: choice(rng, {
            say: plus ? `${word(a)} plus ${word(b)}.` : `${word(a)} take away ${word(b)}.`,
            art: plus ? `${a} + ${b}` : `${a} − ${b}`,
            correct: String(ans),
            wrong: near(rng, ans, [plus ? a - b : a + b])
          })
        };
      })
  },
  {
    id: "add-sub-20",
    level: "1",
    can: "Adds and subtracts within 20, across ten",
    evidence: ["op-1-2"],
    items: (rng) =>
      distinct(rng, 4, () => {
        const plus = rng() < 0.5;
        const a = plus ? int(rng, 6, 9) : int(rng, 11, 17);
        const b = plus ? int(rng, 11 - a + 1, 9) : int(rng, a - 9, 9);
        const ans = plus ? a + b : a - b;
        return {
          key: `${a}${plus ? "+" : "-"}${b}`,
          item: choice(rng, {
            say: plus ? `${word(a)} plus ${word(b)}.` : `${word(a)} take away ${word(b)}.`,
            art: plus ? `${a} + ${b}` : `${a} − ${b}`,
            correct: String(ans),
            wrong: near(rng, ans)
          })
        };
      })
  },
  {
    id: "tens-ones",
    level: "1",
    can: "Reads a two-digit number as tens and ones",
    evidence: ["nb-1-2"],
    items: (rng) =>
      distinct(rng, 4, () => {
        const t = int(rng, 2, 9);
        let o = int(rng, 1, 9);
        if (o === t) o = (o % 9) + 1;
        return {
          key: `${t}${o}`,
          item: choice(rng, {
            say: `Which number is ${t} tens and ${o} ones?`,
            art: `${t} tens  ${o} ones`,
            correct: String(t * 10 + o),
            wrong: [String(o * 10 + t), String(t + o), String(t * 100 + o), String(t * 10 + o + 10)]
          })
        };
      })
  },
  {
    id: "ten-more",
    level: "1",
    can: "Finds 10 more and 10 less without counting",
    evidence: ["nb-1-4"],
    items: (rng) =>
      distinct(rng, 4, () => {
        const more = rng() < 0.5;
        const n = int(rng, 21, 88);
        const ans = more ? n + 10 : n - 10;
        return {
          key: `${n}${more}`,
          item: choice(rng, {
            say: `What is ten ${more ? "more" : "less"} than ${n}?`,
            art: `10 ${more ? "more" : "less"} than ${n}`,
            correct: String(ans),
            wrong: [String(more ? n + 1 : n - 1), String(more ? n - 10 : n + 10), String(more ? n + 100 : n - 1 - 10), String(n)]
          })
        };
      })
  },
  {
    id: "add-sub-100",
    level: "2",
    can: "Adds and subtracts two-digit numbers with trading",
    evidence: ["op-2-2"],
    items: (rng) =>
      distinct(rng, 4, () => {
        const plus = rng() < 0.5;
        let a;
        let b;
        if (plus) {
          a = int(rng, 2, 5) * 10 + int(rng, 5, 9);
          b = int(rng, 1, 3) * 10 + int(rng, 11 - (a % 10), 9);
        } else {
          a = int(rng, 5, 9) * 10 + int(rng, 1, 5);
          b = int(rng, 1, 3) * 10 + int(rng, (a % 10) + 1, 9);
        }
        const ans = plus ? a + b : a - b;
        const slip = plus ? ans - 10 : ans + 10; // forgot the trade
        return {
          key: `${a}${plus ? "+" : "-"}${b}`,
          item: choice(rng, {
            say: plus ? `${a} plus ${b}.` : `${a} minus ${b}.`,
            art: plus ? `${a} + ${b}` : `${a} − ${b}`,
            correct: String(ans),
            wrong: [String(slip), String(ans + 1), String(ans - 1), String(ans + 2)]
          })
        };
      })
  },
  {
    id: "hundreds",
    level: "2",
    can: "Reads three-digit numbers as hundreds, tens, and ones",
    evidence: ["nb-2-1", "nb-2-2"],
    items: (rng) =>
      distinct(rng, 4, () => {
        const [h, t, o] = sample(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9], 3);
        return {
          key: `${h}${t}${o}`,
          item: choice(rng, {
            say: `Which number is ${h} hundreds, ${t} tens, and ${o} ones?`,
            art: `${h} hundreds  ${t} tens  ${o} ones`,
            correct: `${h}${t}${o}`,
            wrong: [`${h}${o}${t}`, `${t}${h}${o}`, `${h}0${t}${o}`, `${o}${t}${h}`]
          })
        };
      })
  },
  {
    id: "coins",
    level: "2",
    can: "Counts a mix of coins",
    evidence: ["ms-2-4"],
    items: (rng) =>
      distinct(rng, 4, () => {
        const q = int(rng, 0, 2);
        const d = int(rng, 1, 3);
        const n = int(rng, 0, 2);
        const p = int(rng, 1, 4);
        const total = q * 25 + d * 10 + n * 5 + p;
        const part = (count, one, many) => (count ? `${count} ${count === 1 ? one : many}` : "");
        const said = [part(q, "quarter", "quarters"), part(d, "dime", "dimes"), part(n, "nickel", "nickels"), part(p, "penny", "pennies")].filter(Boolean);
        return {
          key: `${q}-${d}-${n}-${p}`,
          item: choice(rng, {
            say: `How many cents is ${said.join(", ")}?`,
            art: said.join("\n"),
            correct: `${total}¢`,
            wrong: [`${q + d + n + p}¢`, `${total + 5}¢`, `${total - 10 > 0 ? total - 10 : total + 10}¢`, `${total + 1}¢`]
          })
        };
      })
  },
  {
    id: "times",
    level: "3",
    can: "Knows multiplication facts",
    evidence: ["op-3-2"],
    items: (rng) =>
      distinct(rng, 4, () => {
        const a = int(rng, 3, 9);
        const b = int(rng, 4, 9);
        const ans = a * b;
        return {
          key: [a, b].sort().join("x"),
          item: choice(rng, {
            say: `${a} times ${b}.`,
            art: `${a} × ${b}`,
            correct: String(ans),
            wrong: [String(ans + a), String(ans - b), String(a + b), String(ans + 1)]
          })
        };
      })
  },
  {
    id: "divide",
    level: "3",
    can: "Knows division facts",
    evidence: ["op-3-3"],
    items: (rng) =>
      distinct(rng, 4, () => {
        const a = int(rng, 3, 9);
        const b = int(rng, 3, 9);
        return {
          key: `${a * b}/${a}`,
          item: choice(rng, {
            say: `${a * b} divided by ${a}.`,
            art: `${a * b} ÷ ${a}`,
            correct: String(b),
            wrong: [String(b + 1), String(b - 1), String(a * b - a), String(b + 2)]
          })
        };
      })
  },
  {
    id: "fractions-3",
    level: "3",
    can: "Compares simple fractions and finds equal ones",
    evidence: ["fr-3-3", "fr-3-4"],
    items: fixed([
      { say: "Which fraction is the largest?", correct: "1/2", wrong: ["1/3", "1/6", "1/8"] },
      { say: "Which fraction is the smallest?", correct: "1/8", wrong: ["1/2", "1/4", "1/3"] },
      { say: "Which fraction is equal to one half?", correct: "2/4", wrong: ["1/4", "2/3", "3/4"] },
      { say: "Which fraction is the largest?", correct: "3/4", wrong: ["1/4", "2/4", "0/4"] },
      { say: "A pizza is cut into 8 equal slices. You eat 3. What fraction did you eat?", correct: "3/8", wrong: ["8/3", "3/5", "5/8"] },
      { say: "Which fraction is equal to one whole?", correct: "4/4", wrong: ["1/4", "4/1", "3/4"] }
    ])
  },
  {
    id: "times-big",
    level: "4",
    can: "Multiplies a two-digit number by a one-digit number",
    evidence: ["op-4-2"],
    items: (rng) =>
      distinct(rng, 4, () => {
        const a = int(rng, 2, 8) * 10 + int(rng, 3, 9);
        const b = int(rng, 3, 8);
        const ans = a * b;
        const noCarry = Math.floor(a / 10) * b * 10 + ((a % 10) * b) % 10; // dropped the carried tens
        return {
          key: `${a}x${b}`,
          item: choice(rng, {
            say: `${a} times ${b}.`,
            art: `${a} × ${b}`,
            correct: String(ans),
            wrong: [String(noCarry), String(ans + 10), String(ans - b), String(ans + b)]
          })
        };
      })
  },
  {
    id: "fractions-4",
    level: "4",
    can: "Finds equal fractions and adds fractions with the same bottom number",
    evidence: ["fr-4-1", "fr-4-3"],
    items: fixed([
      { say: "Which fraction is equal to three fourths?", art: "3/4 = ?", correct: "6/8", wrong: ["3/8", "4/3", "6/4"] },
      { say: "Two eighths plus three eighths.", art: "2/8 + 3/8", correct: "5/8", wrong: ["5/16", "6/8", "1/8"] },
      { say: "Which fraction is equal to two thirds?", art: "2/3 = ?", correct: "4/6", wrong: ["2/6", "3/2", "4/3"] },
      { say: "Seven tenths minus four tenths.", art: "7/10 − 4/10", correct: "3/10", wrong: ["3/100", "11/10", "3/20"] },
      { say: "Which is larger than one half?", correct: "5/8", wrong: ["3/8", "2/6", "4/10"] },
      { say: "Three times one fifth.", art: "3 × 1/5", correct: "3/5", wrong: ["3/15", "1/15", "4/5"] }
    ])
  },
  {
    id: "decimals-4",
    level: "4",
    can: "Compares decimals to hundredths",
    evidence: ["fr-4-5", "fr-4-6"],
    items: fixed([
      { say: "Which number is the largest?", correct: "0.3", wrong: ["0.25", "0.09", "0.19"] },
      { say: "Which number is the smallest?", correct: "0.07", wrong: ["0.7", "0.17", "0.1"] },
      { say: "Which decimal is the same as seven tenths?", correct: "0.7", wrong: ["0.07", "7.0", "0.007"] },
      { say: "Which decimal is the same as twenty-five hundredths?", correct: "0.25", wrong: ["2.5", "0.025", "25.0"] },
      { say: "Which number is the largest?", correct: "1.2", wrong: ["1.09", "0.99", "1.19"] },
      { say: "Which is the same as one half?", correct: "0.5", wrong: ["0.2", "1.2", "0.05"] }
    ])
  },
  {
    id: "long-divide",
    level: "4",
    can: "Divides a three-digit number by a one-digit number",
    evidence: ["op-4-3"],
    items: (rng) =>
      distinct(rng, 4, () => {
        const b = int(rng, 3, 8);
        const q = int(rng, 23, 98);
        return {
          key: `${b * q}/${b}`,
          item: choice(rng, {
            say: `${b * q} divided by ${b}.`,
            art: `${b * q} ÷ ${b}`,
            correct: String(q),
            wrong: [String(q + 10), String(q - 1), String(q + 1), String(q - 10 > 0 ? q - 10 : q + 20)]
          })
        };
      })
  },
  {
    id: "fractions-5",
    level: "5",
    can: "Adds and subtracts fractions with different bottom numbers",
    evidence: ["fr-5-1"],
    items: fixed([
      { say: "One half plus one third.", art: "1/2 + 1/3", correct: "5/6", wrong: ["2/5", "1/5", "2/6"] },
      { say: "One fourth plus three eighths.", art: "1/4 + 3/8", correct: "5/8", wrong: ["4/12", "4/8", "3/32"] },
      { say: "Two thirds minus one sixth.", art: "2/3 − 1/6", correct: "1/2", wrong: ["1/3", "1/6", "3/9"] },
      { say: "Three fourths minus one half.", art: "3/4 − 1/2", correct: "1/4", wrong: ["2/2", "1/2", "2/4"] },
      { say: "One half times one fourth.", art: "1/2 × 1/4", correct: "1/8", wrong: ["2/4", "1/6", "2/6"] },
      { say: "One third plus one sixth.", art: "1/3 + 1/6", correct: "1/2", wrong: ["2/9", "1/9", "2/6"] }
    ])
  },
  {
    id: "decimals-5",
    level: "5",
    can: "Adds, subtracts, and multiplies decimals",
    evidence: ["op-5-3"],
    items: fixed([
      { say: "3.6 plus 1.75.", art: "3.6 + 1.75", correct: "5.35", wrong: ["4.81", "2.11", "5.11"] },
      { say: "0.4 times 0.3.", art: "0.4 × 0.3", correct: "0.12", wrong: ["1.2", "0.7", "12"] },
      { say: "6 minus 2.45.", art: "6 − 2.45", correct: "3.55", wrong: ["4.55", "3.45", "2.39"] },
      { say: "2.5 times 4.", art: "2.5 × 4", correct: "10", wrong: ["8.5", "100", "6.5"] },
      { say: "4.8 divided by 4.", art: "4.8 ÷ 4", correct: "1.2", wrong: ["12", "0.12", "1.02"] },
      { say: "0.75 plus 0.5.", art: "0.75 + 0.5", correct: "1.25", wrong: ["0.80", "0.125", "1.3"] }
    ])
  },
  {
    id: "order-volume",
    level: "5",
    can: "Uses the order of operations and finds volume",
    evidence: ["op-5-4", "ms-5-2"],
    items: fixed([
      { say: "Three plus four times two.", art: "3 + 4 × 2", correct: "11", wrong: ["14", "9", "24"] },
      { say: "Eight minus two, in parentheses, times five.", art: "(8 − 2) × 5", correct: "30", wrong: ["−2", "38", "20"] },
      { say: "A box is 3 long, 4 wide, and 5 tall. What is its volume?", art: "3 × 4 × 5 box", correct: "60", wrong: ["12", "47", "35"] },
      { say: "Twenty minus twelve divided by four.", art: "20 − 12 ÷ 4", correct: "17", wrong: ["2", "5", "8"] },
      { say: "Two times, in parentheses, six plus three.", art: "2 × (6 + 3)", correct: "18", wrong: ["15", "11", "36"] },
      { say: "A box holds 2 layers. Each layer has 6 rows of 5 cubes. How many cubes?", art: "2 layers of 6 × 5", correct: "60", wrong: ["30", "13", "17"] }
    ])
  }
];
