// TriPeaks: three peaks of cards to clear, one step up or down at a time.
import * as K from './kit.js';
import { top } from './kit.js';

export { moveCards, clearTable as isWon } from './kit.js';
export const id = 'tripeaks';
export const name = 'TriPeaks';
export const about = 'Clear three peaks, step by step';
export const intro =
  'Quick and easygoing. Three peaks to clear in long chains, one step up or down at a time.';
export const how = [
  ['Goal', 'Clear the three peaks: all of their cards go to the pile beside the deck.'],
  [
    'Moving',
    'Tap a card that nothing lies on. It goes to the pile if it’s one higher or one lower than the top card there. Suits don’t matter, and aces and kings go on each other.',
  ],
  ['Hidden cards', 'They turn up as soon as nothing lies on them.'],
  ['The deck', 'Nothing fits? Tap the deck for a new card on the pile. It goes through only once.'],
  [
    'Points',
    '10 for a card, 15 for the next, then 20, and so on, until you use the deck. So long chains count the most. A hidden card that turns up earns 5, and the top of a peak 50.',
  ],
  ['Tip', 'When two cards fit, take the one that turns up another.'],
];
// for the table (table.js) and the game (play.js)
export const late = true; // the cards are dealt face down, and the last row turned over at the end
export const bare = true; // nothing shows where a card was
export const ends = true; // when there are no moves left, it says so
export const sure = true; // `moves` has every move there is, so the solver knows when a game can't be won any more
/** The cards it's played with. */
export const pack = K.oneDeck;

// The 28 places, from the peaks down: rows of 3, 6, 9 and 10.
const PLACES = 28;
const BOTTOM = 18; // the first place of the last row
const ROWS = [0, 3, 9, BOTTOM]; // the first place of each row
/** Which row a place is in: 0 (the peaks) to 3. */
const rowOf = (i) => ROWS.findLastIndex((first) => i >= first);
/** The two places whose cards lie on place i, or none in the last row. */
const over = (i) => {
  const k = i - ROWS[rowOf(i)];
  const first = [3 + 2 * k, 9 + k + (k >> 1), 18 + k][rowOf(i)];
  return first ? [first, first + 1] : [];
};
const OVER = K.places(PLACES, over);

/** A game just dealt from `deck`: the peaks, with only the last row face up, and one card to start the pile. */
export function newState(deck, option = null, daily = null) {
  const S = K.undealt(id, deck, option, daily);
  K.dealColumns(
    S,
    K.places(PLACES, () => 1),
    K.places(PLACES, (i) => (i < BOTTOM ? 1 : 0))
  );
  K.turnNext(S);
  return S;
}

// ---------------- the rules ----------------
/** Is there a card at place i with nothing on it? */
const free = (S, i) => S.tab[i].length > 0 && OVER[i].every((k) => !S.tab[k].length);
/** The card that can be picked up at src, in a list, or none. */
export const cardsAt = (S, src) => (src.pile === 'tab' && free(S, src.i) ? S.tab[src.i] : []);
/** May the card at src go to dst? Only to the pile, one step up or down. */
export const legal = (S, src, dst) =>
  dst.pile === 'waste' && cardsAt(S, src).some((c) => K.nextTo(c, top(S.waste)));
/** Where the card at src goes by itself when it's tapped: the pile, or null. */
export const autoTarget = (S, src) => (legal(S, src, { pile: 'waste' }) ? { pile: 'waste' } : null);

/** Why the deck can't be used now, to tell the player, or null when it can. */
export const whyNotDraw = (S) => (S.stock.length ? null : 'No cards left in the deck');
/** Put the next card of the deck on the pile. */
export function drawCards(S) {
  K.turnNext(S);
  S.streak = 0;
}
/** What follows from a move by itself: hidden cards with nothing on them now are turned up. */
export function settle(S) {
  const turned = [];
  S.down.forEach((hidden, i) => {
    if (!hidden || !free(S, i)) return;
    S.down[i] = 0;
    turned.push(S.tab[i][0]);
  });
  return { turned, gone: [] };
}
/** Score a move: see scoreStreak in kit.js, and 50 for the top of a peak. */
export function scoreMove(S, src, dst, card, turned) {
  K.scoreStreak(S, turned);
  if (src.i < 3) S.score += 50;
}
/** What to say about a peak that has just been cleared. before: the game as it was before the move. */
export function news(S, before) {
  const peaks = [0, 1, 2].filter((i) => S.tab[i].length).length;
  if (!peaks || !before.tab.some((t, i) => i < 3 && t.length && !S.tab[i].length)) return [];
  return [peaks === 1 ? 'One peak to go' : 'Two peaks to go'];
}

// ---------------- for hints, easy deals and the solver ----------------
/** The moves worth trying, the most promising first: { src, dst }, or { draw: true } for the deck. */
export function moves(S) {
  // how many hidden cards would be turned up without card i
  const frees = (i) =>
    S.down.filter((hidden, k) => hidden && OVER[k].every((o) => o === i || !S.tab[o].length)).length;
  const all = K.places(PLACES, (i) => ({ src: K.endOf(S, i), dst: { pile: 'waste' } }))
    .filter(({ src }) => legal(S, src, { pile: 'waste' }))
    .sort((a, b) => frees(b.src.i) - frees(a.src.i));
  return S.stock.length ? [...all, { draw: true }] : all;
}
/** How far a position is from being won, to try the nearest ones first: the lower the better. */
export const rate = (S) => S.tab.reduce((n, t, i) => n + t.length + S.down[i], 0);
/** Which part of the game this is: how many cards the deck has left. The solver works on all of them in turn. */
export const stage = (S) => S.stock.length;
/** What else makes a difference to a position: the rank on the pile. */
export const also = (S) => [K.rankOf(top(S.waste))];

// ---------------- where the piles lie ----------------
/** How big the board is at least: [wide, high], in points. */
export const size = { tall: [455, 480], wide: [461, 320] };
/** Where everything goes (see kit.js): the peaks, with the deck spread out below them and the pile beside it. */
export function layout(space) {
  const [width] = size[space.wide ? 'wide' : 'tall'];
  const step = space.wide ? 34 : 42; // from one row to the next
  const gap = space.wide ? 14 : 34; // between the peaks and the deck
  const y = K.lowerRow(space, 3 * step + gap + 2 * K.CH);
  const left = (width - 450) / 2;
  // how many cards from the left a place is
  const across = (i) => {
    const row = rowOf(i);
    const k = i - ROWS[row];
    return [1.5 + 3 * k, 1 + k + (k >> 1), 0.5 + k, k][row];
  };
  return {
    width,
    bottom: space.high - space.below,
    tab: K.places(PLACES, (i) => ({ x: left + across(i) * 45, y: y + rowOf(i) * step, z: i })),
    ...K.deckAndPile(space, width, y + 3 * step + K.CH + gap, { cards: 23, apart: 4 }),
  };
}
