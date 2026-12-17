// Kitty Cupcake Party's rules (GAME_RECIPE §4). No look, words or sounds here (skin.mjs), and no
// DOM, so tests can run them. Decided with Gabi's panel on 2026-12-17
// (homeschool/Gabi Homeschool/panel/memory/decisions.md).
//
// Category: Quest. Role: step (from counting groups to comparing them).
// Milestones: nb-PK-5 "Tells which of two groups has more", then nb-K-5 "Tells which of two numbers
//   to 10 is greater". Cards show 1-5 as dice patterns (nb-K-7, seeing up to 5 at a glance) and
//   6-10 as a row of five and some more.
// Rooms: Kitchen (guided) + Craft room, Garden, Music room + Ballroom (boss). Each is one match.
// The match: the rival turns up one card; the child plays one from her hand. A card with MORE
//   cupcakes wins the round (in a nap round, FEWER wins). A played card is replaced from the deck.
// Hand: 3 cards in the Kitchen and Craft room, 4 after that. 4 is the ceiling until she wins the
//   Ballroom without a restart; then the hand may grow to 5 (bigHand).
// Strategy through the skill:
//   - Just enough: the smallest card that still wins (largest, in a nap round) earns a gold sprinkle
//     and keeps the big cards for later. Only counts when more than one card would win.
//   - Smart save: when no card can win, giving away the smallest card earns a gold sprinkle.
//   - In the Ballroom the Queen shows her next two cards, so a big card can be saved for her big one.
// Hearts: 3 per match. A heart goes only when she plays a card that doesn't win while one in her
//   hand would. A round she can't win never costs a heart. None left restarts the match.
// Hints: 2 per match. A hint lines the rival's cupcakes up against hers in pairs; never costs a heart.
//   A card played after a hint is logged "with help", not as a first try.
// Advance: win `wins` rounds. Easing floor: after 2 restarts of one room, the hand drops a card and
//   every round has a winning card.
// Done: each room win puts its decoration on the party. Joyce credits first tries through
//   practice(); the Ballroom, played without the guided glow, is the milestone check.
// Guided room: the winning card glows, no hearts, nothing logged as evidence.

export const RULES = { hearts: 3, hints: 2, easeAfter: 2 };

export const ROOMS = [
  { id: "kitchen", guided: true, hand: 3, max: 5, wins: 3, cant: 0, nap: 0 },
  { id: "craft", hand: 3, max: 6, wins: 4, cant: 0.15, nap: 0 },
  { id: "garden", hand: 4, max: 8, wins: 4, cant: 0.15, nap: 0.3 },
  { id: "music", hand: 4, max: 10, wins: 5, cant: 0.2, nap: 0.35 },
  { id: "ballroom", boss: true, hand: 4, max: 10, wins: 5, cant: 0.2, nap: 0.35, peek: 2 }
];

export const room = (id) => ROOMS.find((r) => r.id === id) || null;

export function isOpen(state, id) {
  const i = ROOMS.findIndex((r) => r.id === id);
  return i <= 0 || Boolean(state.done?.[ROOMS[i - 1].id]);
}

export function nextRoom(state) {
  return ROOMS.find((r) => !state.done?.[r.id]) || null;
}

export const isEased = (state, id) => (state.restarts?.[id] || 0) >= RULES.easeAfter;

export function handSize(state, r) {
  const big = r.boss && state.bigHand ? 1 : 0;
  return Math.max(2, r.hand + big - (isEased(state, r.id) ? 1 : 0));
}

const between = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
export const draw = (rng, r) => between(rng, 1, r.max);
export const deal = (rng, r, size) => Array.from({ length: size }, () => draw(rng, r));

const beats = (card, rival, nap) => (nap ? card < rival : card > rival);
export const winners = (hand, rival, nap) => hand.filter((c) => beats(c, rival, nap));

/**
 * Set up one round. May replace one card in `hand` so a winning card exists when the room requires it.
 * Returns { rival, nap, canWin, best, hand } — best is the "just enough" card.
 */
export function setRound(rng, r, hand, { eased = false, queue = [] } = {}) {
  const h = [...hand];
  const nap = rng() < r.nap;
  const top = Math.max(...h);
  let rival;
  if (!r.guided && !eased && !nap && rng() < r.cant && top < r.max) {
    rival = between(rng, top + 1, r.max);   // nothing in her hand has more
  } else {
    rival = queue.length ? queue.shift() : draw(rng, r);
    let guard = 0;
    while (!winners(h, rival, nap).length && guard++ < 40) rival = nap ? between(rng, 2, r.max) : between(rng, 1, r.max - 1);
    if (!winners(h, rival, nap).length) {
      const i = between(rng, 0, h.length - 1);
      h[i] = nap ? Math.max(1, rival - between(rng, 1, 2)) : Math.min(r.max, rival + between(rng, 1, 2));
    }
  }
  const win = winners(h, rival, nap);
  const canWin = win.length > 0;
  const best = canWin ? (nap ? Math.max(...win) : Math.min(...win)) : null;
  return { rival, nap, canWin, best, hand: h, queue };
}

/**
 * Judge a played card. Returns { outcome, gold, heart }:
 *   outcome "win"  — the card beats the rival's
 *   outcome "save" — no card could win; gold if it was her smallest
 *   outcome "miss" — a card that doesn't win while another would; costs a heart (not in the guided room)
 */
export function judge(r, round, hand, card) {
  if (!round.canWin) {
    return { outcome: "save", gold: card === Math.min(...hand), heart: false };
  }
  if (beats(card, round.rival, round.nap)) {
    const many = winners(hand, round.rival, round.nap).length > 1;
    return { outcome: "win", gold: !r.guided && many && card === round.best, heart: false };
  }
  return { outcome: "miss", gold: false, heart: !r.guided, same: card === round.rival };
}
