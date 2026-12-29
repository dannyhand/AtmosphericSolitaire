// Black Hole: 17 fans of three cards, all face up, around the ace of spades. Everything goes into the hole that it lies in,
// one step up or down at a time.
import * as K from './kit.js';
import { top, rankOf } from './kit.js';

export { moveCards, clearTable as isWon } from './kit.js';
export const id = 'black-hole';
// what Help tells about it, in this order (js/i18n/ has the texts, and its name)
export const how = ['goal', 'moving', 'noDeck', 'points', 'tip'];
export const bare = true; // nothing shows where a fan was
export const ends = true; // when there are no moves left, it says so
export const sure = true; // `moves` has every move there is, so the solver knows when a game can't be won any more
/** The cards it's played with. */
export const pack = K.oneDeck;
const HOLE = 26; // the ace of spades

/** A game just dealt from `deck`: the ace of spades in the hole, and the others in 17 fans of three. */
export function newState(deck, option = null, daily = null) {
  const S = K.undealt(id, deck, option, daily);
  S.stock = S.stock.filter((c) => c !== HOLE);
  K.dealColumns(S, Array(17).fill(3));
  S.waste = [HOLE];
  return S;
}

// ---------------- the rules ----------------
/** The card that can be picked up at src, in a list, or none: only the last one of a fan. */
export const cardsAt = (S, { pile, i, j }) =>
  pile === 'tab' && j === S.tab[i].length - 1 ? S.tab[i].slice(j) : [];
/** May the card at src go to dst? Only into the hole, one step up or down. */
export const legal = (S, src, dst) =>
  dst.pile === 'waste' && cardsAt(S, src).some((c) => K.nextTo(c, top(S.waste)));
/** Where the card at src goes by itself when it's tapped: the hole, or null. */
export const autoTarget = (S, src) => (legal(S, src, { pile: 'waste' }) ? { pile: 'waste' } : null);
/** What follows from a move by itself: nothing. */
export const settle = () => ({ turned: [], gone: [] });
/** Score a move: 10 for every card. (There's no deck to end a chain, so chains wouldn't count for anything.) */
export const scoreMove = (S) => (S.score += 10);

// ---------------- for hints, easy deals and the solver ----------------
/** The moves worth trying, the most promising first: { src, dst }. */
export const moves = (S) =>
  S.tab
    .map((_, i) => ({ src: K.endOf(S, i), dst: { pile: 'waste' } }))
    .filter(({ src }) => legal(S, src, { pile: 'waste' }));
/**
 * How far a position is from being won, to try the nearest ones first: the lower the better. It's good when there are about
 * as many cards left of each rank as of the next one, as they take turns, when no fan stays high, and when the last cards
 * of the fans are of many different ranks.
 */
export function rate(S) {
  const left = Array(13).fill(0); // how many cards of each rank
  let high = 0;
  for (const t of S.tab) {
    for (const c of t) left[rankOf(c) - 1]++;
    high += t.length * t.length;
  }
  const uneven = left.reduce((n, many, r) => n + Math.abs(many - left[(r + 1) % 13]), 0);
  const ranks = new Set(S.tab.filter((t) => t.length).map((t) => rankOf(top(t)))).size;
  return 2 * uneven + 0.5 * high - 1.5 * ranks;
}
/** Which part of the game this is: how many cards are left. The solver works on all of them in turn. */
export const stage = (S) => 52 - S.waste.length;
/** What else makes a difference to a position: the rank in the hole. */
export const also = (S) => [rankOf(top(S.waste))];
// Its own deals, for when the solver has none to give (js/games/jobs.js): easy ones, as seeds for the shuffle, from
// tools/Claude/spare-deals.mjs.
export const spares = [1, 27, 35, 41, 46, 58, 59, 80, 93, 96, 98, 114];

// ---------------- where the piles lie ----------------
/** How big the board is at least: [wide, high], in points. */
export const size = { tall: [320, 480], wide: [520, 280] };
/** Where everything goes (see kit.js): the fans all around the hole. */
export function layout(space) {
  const [width] = size[space.wide ? 'wide' : 'tall'];
  const bottom = space.high - space.below;
  const middle = (width - K.CW) / 2;
  const step = space.wide ? 18 : 20; // from one card of a fan to the next
  const fan = K.CH + 2 * step; // how high one is
  const rows = space.wide ? 2 : 4;
  const y = K.firstRow(space);
  // from one row to the next: with some air between them, if there's room for that
  const row = fan + Math.min(space.wide ? 16 : 26, Math.max(4, (bottom - y - rows * fan) / (rows - 1)));
  const start = y + Math.max(0, bottom - y - (rows - 1) * row - fan) * 0.4;
  // a row of fans, i of them from the middle, with so much room between one and the next
  const at = (across, i, r) => ({ x: middle + across * i, y: start + r * row });
  const tab = space.wide
    ? [
        ...[0, 1].flatMap((r) => [-4, -3, -2, -1, 1, 2, 3, 4].map((i) => at(48, i + Math.sign(i) * 0.4, r))),
        at(48, 0, 1),
      ]
    : [
        ...[-2, -1, 0, 1, 2].map((i) => at(67, i, 0)),
        ...[1, 2].flatMap((r) => [-2, -1, 1, 2].map((i) => at(67, i, r))),
        ...[-1.5, -0.5, 0.5, 1.5].map((i) => at(67, i, 3)),
      ];
  const hole = { x: middle, y: start + step + (space.wide ? 0 : row * 1.5) };
  return { width, bottom, tab, fan: { up: step, down: step }, waste: hole, hole };
}
