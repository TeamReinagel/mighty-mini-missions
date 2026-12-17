// Where each child starts on the Set Free Map. Claude estimated these from Joyce's records (her Friday
// reports and parent-teacher conferences through Dec 11, the starting checks in baselines.mjs, and
// Stephanie's notes in #homeschool). Stephanie confirmed or corrected each one on 2026-12-17.
//
// `levels` sets the trail's starting grade: every line below it counts as done ("placed").
// `met` lists lines already done at or above that grade. A start is applied once, on a child's
// first look at the mountain, and never lowers a mark. Change anything later on /map/grown-up/.

export const STARTS = {
  max: {
    date: "2026-12-17",
    levels: { reading: "2", writing: "K", math: "2", own: "K" },
    met: [
      // Reading, about a quarter of 2nd grade (Stephanie). Contractions and compound words are confirmed by Joyce.
      "rf-2-1", "rf-2-3", "rf-2-5", "rc-2-2",
      // Writing, Kindergarten: dictates stories; reads well beyond K, so the K spelling lines are met.
      // Still to do: spaces between words and writing his own sentence. Ready to speed up (Stephanie).
      "wr-K-1", "wr-K-2", "wr-K-3", "wr-K-4", "wr-K-7", "sl-K-1", "sl-K-2", "sl-K-3",
      // Math, 2nd grade with 1st done: trading tens (confirmed), counting coins, bar graphs.
      // AdaptedMind shows about 10% of 2nd grade; he shows more in real life, which Stephanie marks.
      "nb-2-6", "ms-2-4", "ms-2-5"
    ]
  },
  gabi: {
    date: "2026-12-17",
    // Solid on all CVC words. Writes most letters with an occasional reminder, not always in the right
    // stroke order. More and fewer is fine in real life; the sheep game just doesn't hold her.
    levels: { reading: "K", writing: "K", math: "K", own: "PK" },
    met: ["rf-K-1", "rf-K-2", "rf-K-3", "rf-K-4", "rf-K-5", "rf-K-6", "rf-K-7"]
  },
  connor: {
    date: "2026-12-17",
    // Knows most letter names, great with his name. Good pencil grip and straight lines on big block
    // paper. Recognizing numbers needs more practice.
    levels: { reading: "PK", writing: "PK", math: "PK", own: "PK" },
    met: [
      "rf-PK-1", "rf-PK-3", "rf-PK-6", "rc-PK-1", "rc-PK-3",
      "wr-PK-1", "wr-PK-2", "sl-PK-1", "sl-PK-2",
      "nb-PK-1", "nb-PK-2", "nb-PK-3", "nb-PK-5", "ms-PK-1", "ms-PK-4", "ge-PK-1", "ge-PK-2",
      "ln-PK-4"
    ]
  },
  ethan: {
    date: "2026-12-17",
    levels: { reading: "PK", writing: "PK", math: "PK", own: "PK" },
    met: []
  }
};
