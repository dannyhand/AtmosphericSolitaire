// Canfield: four short columns, and a pile of 13 cards to use up. The foundations begin with whatever rank the first card has
// that's dealt to them, and go on from the king to the ace.
import * as K from './kit.js';
import { rankOf, suitOf, fitsRound } from './kit.js';
import { rulesLike } from './double-klondike.js';

export { moveDrawn as moveCards, scoreMove, allFound as isWon, suitsDone as news } from './kit.js';
export const id = 'canfield';
// what Help tells about it, in this order (js/i18n/ has the texts, and its name)
export const how = ['goal', 'columns', 'pile', 'empty', 'deck', 'back', 'points', 'tip'];
// for the table (table.js)
export const ghosts = 'suits'; // what shows on an empty foundation: the ghost of the card it begins with
export const again = true; // the deck can be gone through again
export const late = true; // the cards are dealt face down, and the top ones turned over at the end
export const tightest = 6; // how far apart the cards of a very long column still are, in points
/** The cards it's played with. */
export const pack = K.oneDeck;

const COLUMNS = 4;
const PILE = 4; // the pile of 13 is kept as one more column, from which only the last card can be used

/** A game just dealt from `deck`: a card for the foundations, one for each column, and 13 for the pile. */
export function newState(deck, option = null, daily = null) {
  const S = K.undealt(id, deck, option, daily);
  const first = S.stock.pop();
  K.dealColumns(S, [1, 1, 1, 1, 13], [0, 0, 0, 0, 12]);
  S.found = K.places(4, (i) => (i === suitOf(first) ? [first] : []));
  return Object.assign(S, { fan: 0, base: rankOf(first) }); // (base: the rank that the foundations begin with)
}

// ---------------- the rules ----------------
// (Double Klondike's, but a king goes on an ace too, and any card to an empty column. The deck turns over three at a time)
export const { cardsAt, legal, autoTarget, whyNotDraw, ways, moves } = rulesLike(fitsRound, {
  columns: COLUMNS,
  around: 3,
});
/** Turn over the next three cards of the deck, or put them all back when it's empty. times: do that so many times. */
export const drawCards = (S, times) => K.goRound(S, 3, times);
/** What follows from a move by itself: the last card of the pile goes to an empty column, and the next one is turned up. */
export function settle(S) {
  for (let i = 0; i < COLUMNS; i++)
    if (!S.tab[i].length && S.tab[PILE].length) K.moveCards(S, K.endOf(S, PILE), { pile: 'tab', i });
  return { turned: K.turnUp(S), gone: [] };
}
/** The moves that finish the game by themselves, or null when it can't yet. */
export const finishPlan = (S) => (S.tab[PILE].length ? null : K.finishPlan(S, drawCards));
/** How many of the drawn cards lie side by side. */
export const sideBySide = (S) => Math.min(Math.max(S.fan, 1), 3, S.waste.length);

// ---------------- for hints, easy deals and the solver ----------------
/** How far a position is from being won, to try the nearest ones first: the lower the better. */
export const rate = (S) => 3 * S.tab[PILE].length + S.stock.length + S.waste.length;
/** Which part of the game this is: how many cards are still to go. The solver works on all of them in turn. */
export const stage = (S) => S.found.reduce((n, f) => n - f.length, 52);
// Its own deals, for when the solver has none to give (js/games/jobs.js): easy ones, as seeds for the shuffle, from
// tools/Claude/spare-deals.mjs.
export const spares = [3, 8, 16, 18, 19, 77, 82, 87, 108, 119, 125, 127];

// ---------------- where the piles lie ----------------
/** How big the board is at least: [wide, high], in points. */
export const size = { tall: [320, 480], wide: [484, 320] };
/** Where everything goes (see kit.js): the columns under the foundations and the pile under the deck, or between the two. */
export function layout(space) {
  const { wide, left } = space;
  const [width] = size[wide ? 'wide' : 'tall'];
  const bottom = space.high - space.below;
  const y = K.firstRow(space);
  if (wide) {
    const found = left ? width - 95 : 3;
    const deck = left ? 3 : width - 3 - K.CW;
    const start = left ? 175 : 125; // of the columns
    return {
      width,
      bottom,
      tab: [
        ...K.places(COLUMNS, (i) => ({ x: start + i * 48, y })),
        { x: left ? 81 : width - 81 - K.CW, y, bare: true }, // (the pile, where nothing can be put)
      ],
      found: K.places(4, (f) => ({ x: found + (f % 2) * 48, y: y + (f >> 1) * (K.CH + 8) })),
      stock: { x: deck, y },
      waste: (p) => ({ x: deck, y: y + K.CH + 10 + p * 18 }), // under the deck
    };
  }
  const under = y + K.CH + 14;
  return {
    width,
    bottom,
    tab: [
      ...K.places(COLUMNS, (i) => ({ x: K.col(left ? i + 3 : i), y: under })),
      { x: K.col(left ? 0 : 6), y: under, bare: true }, // (the pile, where nothing can be put)
    ],
    fan: { up: 20, down: 7 },
    found: K.places(4, (f) => ({ x: K.col(left ? f + 3 : f), y })),
    stock: { x: K.col(left ? 0 : 6), y },
    waste: (p, n) => ({ x: left ? K.col(1) + p * 13 : K.col(5) - (n - 1 - p) * 13, y }), // beside the deck
  };
}
