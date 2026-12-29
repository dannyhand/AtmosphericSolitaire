// Eight Off: FreeCell with twice the cells, half of them taken at the start. Cards go down in one suit here, and only a
// king can go to an empty column.
import * as K from './kit.js';
import { inSuit } from './kit.js';
import { rate as rateLike, rulesLike } from './freecell.js';

export { moveCards, scoreMove, finishPlan, allFound as isWon, suitsDone as news } from './kit.js';
export { settle, stage } from './freecell.js';
export const id = 'eight-off';
export const kin = 'freecell'; // whose place it shares in the picker, and whose texts it has where it has none of its own
// what Help tells about it, in this order (js/i18n/ has the texts, and its name)
export const how = ['goal', 'columns', 'cells', 'together', 'empty', 'noDeck', 'back', 'points', 'tip'];
export const par = 200; // a win in fewer moves than this earns a point for each one saved
export const ghosts = 'suits'; // what shows on an empty foundation: its ace's ghost
/** The cards it's played with. */
export const pack = K.oneDeck;

/** A game just dealt from `deck`: six cards in each of eight columns, face up, and the last four in cells. */
export function newState(deck, option = null, daily = null) {
  const S = K.undealt(id, deck, option, daily);
  K.dealColumns(S, Array(8).fill(6));
  S.cell = K.places(8, (i) => (i < 4 ? [S.stock[3 - i]] : []));
  S.stock = [];
  S.found = K.empties(4);
  return S;
}

// ---------------- the rules ----------------
// (FreeCell's, but in suit, and with only kings for an empty column)
export const { room, cardsAt, whyNotPick, legal, autoTarget, moves } = rulesLike(inSuit, true);

// ---------------- for hints, easy deals and the solver ----------------
/** How far a position is from being won, to try the nearest ones first: the lower the better. */
export const rate = (S) => rateLike(S, inSuit);
// Its own deals, for when the solver has none to give (js/games/jobs.js): easy ones, as seeds for the shuffle, from
// tools/Claude/spare-deals.mjs.
export const spares = [4, 9, 15, 16, 17, 18, 19, 21, 24, 35, 36, 37];

// ---------------- where the piles lie ----------------
/** How big the board is at least: [wide, high], in points. */
export const size = { tall: [365, 480], wide: [526, 340] };
/** Where everything goes (see kit.js): the foundations over the cells, and those over the columns, or at the sides. */
export function layout(space) {
  const y = K.firstRow(space);
  const [width] = size[space.wide ? 'wide' : 'tall'];
  const bottom = space.high - space.below;
  if (space.wide) {
    const start = 3 + (space.left ? K.CW : 92) + 12; // of the columns, between the two sides
    const cells = space.left ? width - 95 : 3;
    return {
      width,
      bottom,
      tab: K.places(8, (i) => ({ x: start + i * 45, y })),
      cell: K.places(8, (i) => ({ x: cells + (i >> 2) * 48, y: y + (i % 4) * 67 })),
      found: K.places(4, (i) => ({ x: space.left ? 3 : width - 3 - K.CW, y: y + i * 67 })),
    };
  }
  const row = K.CH + 8;
  return {
    width,
    bottom,
    tab: K.places(8, (i) => ({ x: K.col(i), y: y + 2 * row + 4 })),
    fan: { up: 20, down: 20 },
    cell: K.places(8, (i) => ({ x: K.col(i), y: y + row })),
    found: K.places(4, (i) => ({ x: K.col(i + 2), y })),
  };
}
