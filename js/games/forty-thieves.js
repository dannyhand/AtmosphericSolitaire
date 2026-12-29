// Forty Thieves: two decks, ten columns of four cards, face up, and eight foundations. The deck goes through only once. It's a
// relaxed version: cards that lie in order move together, however many, where usually only as many do as could go one by one.
import * as K from './kit.js';
import { rankOf, inSuit } from './kit.js';
import { rulesLike } from './double-klondike.js';

export { moveCards, scoreMove, finishPlan, allFound as isWon, suitsDone as news } from './kit.js';
export const id = 'forty-thieves';
// what Help tells about it, in this order (js/i18n/ has the texts, and its name)
export const how = ['goal', 'columns', 'empty', 'deck', 'back', 'points', 'tip'];
export const par = 300; // a win in fewer moves than this earns a point for each one saved
export const ghosts = 'suits'; // what shows on an empty foundation: its ace's ghost
/** The cards it's played with. */
export const pack = () => K.cardsOf([0, 1, 2, 3], 2);

/** A game just dealt from `deck`: ten columns of four cards. */
export function newState(deck, option = null, daily = null) {
  const S = K.undealt(id, deck, option, daily);
  K.dealColumns(S, Array(10).fill(4));
  S.found = K.empties(8);
  return S;
}

// ---------------- the rules ----------------
// (Double Klondike's, but in suit, any card can go to an empty column, and the deck doesn't go round)
export const { cardsAt, legal, autoTarget, whyNotDraw, moves } = rulesLike(inSuit);
/** Turn over the next card of the deck. */
export const drawCards = K.turnNext;
/** What follows from a move by itself: nothing. */
export const settle = () => ({ turned: [], gone: [] });

// ---------------- for hints, easy deals and the solver ----------------
/** How many cards of a pile lie on one that's needed sooner. */
function inTheWay(pile) {
  let n = 0;
  let lowest = 14; // of the cards so far
  for (const c of pile) {
    if (rankOf(c) > lowest) n++;
    else lowest = rankOf(c);
  }
  return n;
}
/**
 * How far a position is from being won, to try the nearest ones first: the lower the better. (The numbers were found by
 * trying many on a few hundred deals. What's in the pile beside the deck counts more, as only its top card can be used.)
 */
export function rate(S) {
  let far = 1.5 * S.waste.length + 3 * inTheWay(S.waste);
  for (const f of S.found) far -= 2.5 * f.length;
  for (const t of S.tab) {
    if (!t.length) far -= 3;
    far += inTheWay(t);
    for (let j = 1; j < t.length; j++) if (!inSuit(t[j], t[j - 1])) far += 1.5;
  }
  return far;
}
/** What else makes a difference between positions, for keyOf: the drawn cards. */
export const also = (S) => S.waste.map(K.faceOf);
/** Which part of the game this is: how many cards the deck has left, in eights. The solver works on all of them in turn. */
export const stage = (S) => Math.ceil(S.stock.length / 8);
// Its own deals, for when the solver has none to give (js/games/jobs.js): easy ones, as seeds for the shuffle, from
// tools/Claude/spare-deals.mjs.
export const spares = [9, 48, 56, 60, 67, 76, 88, 89, 91, 120, 153, 169];

// ---------------- where the piles lie ----------------
/** How big the board is at least: [wide, high], in points. */
export const size = { tall: [455, 480], wide: [616, 340] };
/** Where everything goes (see kit.js): the foundations and the deck above the columns, or at the sides. */
export function layout(space) {
  const { wide, left } = space;
  const [width] = size[wide ? 'wide' : 'tall'];
  const bottom = space.high - space.below;
  const y = K.firstRow(space);
  if (wide) {
    const start = 3 + (left ? K.CW : 92) + 12; // of the columns, between the two sides
    const found = left ? width - 95 : 3;
    const deck = left ? 3 : width - 3 - K.CW;
    return {
      width,
      bottom,
      tab: K.places(10, (i) => ({ x: start + i * 45, y })),
      // (the two of a suit side by side)
      found: K.places(8, (f) => ({ x: found + (f >> 2) * 48, y: y + (f % 4) * 67 })),
      stock: { x: deck, y },
      waste: { x: deck, y: y + K.CH + 10 }, // under the deck
    };
  }
  return {
    width,
    bottom,
    tab: K.places(10, (i) => ({ x: K.col(i), y: y + K.CH + 12 })),
    fan: { up: 25, down: 25 },
    found: K.places(8, (f) => ({ x: K.col(left ? f + 2 : f), y })),
    stock: { x: K.col(left ? 0 : 9), y },
    waste: { x: K.col(left ? 1 : 8), y }, // beside the deck
  };
}
