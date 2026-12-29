// Yukon: like Klondike without a deck, but any card that's face up can be picked up,
// along with whatever lies on it. Its rules are in a form that Russian Solitaire uses too.
import * as K from './kit.js';
import { top, rankOf, canFound, mayFound, fits } from './kit.js';

export { moveCards, scoreMove, finishPlan, allFound as isWon, suitsDone as news } from './kit.js';
export const id = 'yukon';
// what Help tells about it, in this order (js/i18n/ has the texts, and its name)
export const how = ['goal', 'moving', 'columns', 'empty', 'hidden', 'noDeck', 'back', 'points', 'tip'];
export const par = 200; // a win in fewer moves than this earns a point for each one saved
export const ghosts = 'suits'; // what shows on an empty foundation: its ace's ghost
/** The cards it's played with. */
export const pack = K.oneDeck;

/** A game just dealt from `deck`: one card in the first column, and five face up on the hidden ones in the others. */
export function newState(deck, option = null, daily = null, game = id) {
  const S = K.undealt(game, deck, option, daily);
  K.dealColumns(S, [1, 6, 7, 8, 9, 10, 11], [0, 1, 2, 3, 4, 5, 6]);
  S.found = K.empties(4);
  return S;
}

// ---------------- the rules ----------------
/**
 * The rules of a game like this one. lies: how cards lie on each other in the columns (fits or inSuit in kit.js). They have
 * `moves` for the solver too.
 */
export function rulesLike(lies) {
  /** The cards that move together from src: one that's face up and all that lie on it, or a foundation's top card. */
  const cardsAt = (S, src) => {
    if (src.pile === 'found') return S.found[src.i].slice(-1);
    return src.j >= S.down[src.i] ? S.tab[src.i].slice(src.j) : [];
  };
  /** May the cards at src go to dst? */
  const legal = (S, src, dst) => {
    const cards = cardsAt(S, src);
    if (!cards.length || K.samePlace(src, dst)) return false;
    if (dst.pile === 'found') return mayFound(S, cards, dst.i);
    if (dst.pile !== 'tab') return false;
    const t = S.tab[dst.i];
    return t.length ? lies(cards[0], top(t)) : rankOf(cards[0]) === 13;
  };
  /** Where the cards at src go by themselves when they're tapped, or null: a foundation first, then a column. */
  const autoTarget = (S, src) => {
    const cards = cardsAt(S, src);
    if (!cards.length) return null;
    if (src.pile !== 'found' && cards.length === 1 && canFound(S, cards[0]))
      return { pile: 'found', i: K.foundFor(S, cards[0]) };
    const columns = K.columnsAfter(S, src.pile === 'tab' ? src.i : -1).map((i) => ({ pile: 'tab', i }));
    return (
      columns.find((dst) => S.tab[dst.i].length && legal(S, src, dst)) ??
      // (a king that has a column to itself stays there, and one that's done stays on its foundation)
      (src.pile !== 'tab' || src.j === 0
        ? null
        : columns.find((dst) => !S.tab[dst.i].length && legal(S, src, dst))) ??
      null
    );
  };
  /** The moves worth trying, the most promising first: { src, dst }. */
  const moves = (S) => {
    const home = K.toFoundations(S, lies);
    if (home.length === 1 && K.isSpare(S, top(K.pileAt(S, home[0].src)), lies)) return home;
    const good = []; // turns up a hidden card, or empties a column
    const rest = [];
    const empty = K.emptyColumn(S);
    S.tab.forEach((t, i) => {
      for (let j = S.down[i]; j < t.length; j++) {
        // (a card that lies well already only moves to free the one under it)
        if (j > S.down[i] && lies(t[j], t[j - 1]) && !canFound(S, t[j - 1])) continue;
        const src = { pile: 'tab', i, j };
        const list = j === S.down[i] ? good : rest;
        S.tab.forEach((u, k) => {
          if (k !== i && u.length && lies(t[j], top(u))) list.push({ src, dst: { pile: 'tab', i: k } });
        });
        if (empty >= 0 && j > 0 && rankOf(t[j]) === 13) list.push({ src, dst: { pile: 'tab', i: empty } });
      }
    });
    // (those with the most hidden cards under them first)
    good.sort((a, b) => S.down[b.src.i] - S.down[a.src.i]);
    return [...home, ...good, ...rest];
  };
  return { cardsAt, legal, autoTarget, moves };
}
// (its own: red on black, and black on red)
export const { cardsAt, legal, autoTarget, moves } = rulesLike(fits);
/** What follows from a move by itself: hidden cards that lie on top now are turned up. */
export const settle = (S) => ({ turned: K.turnUp(S), gone: [] });

// ---------------- for hints, easy deals and the solver ----------------
/** How far a position is from being won, to try the nearest ones first: the lower the better. */
export const rate = K.disorder;
/** Which part of the game this is: how many cards are done. The solver works on all of them in turn. */
export const stage = (S) => S.found.reduce((n, f) => n + f.length, 0);
// Its own deals, for when the solver has none to give (js/games/jobs.js): easy ones, as seeds for the shuffle, from
// tools/Claude/spare-deals.mjs.
export const spares = [4, 8, 13, 14, 15, 16, 17, 21, 23, 26, 33, 34];

// ---------------- where the piles lie ----------------
/** How big the board is at least: [wide, high], in points. */
export const size = { tall: [320, 480], wide: [432, 360] };
/** Where everything goes (see kit.js): the foundations above the columns, or beside them. */
export function layout(space) {
  const y = K.firstRow(space);
  const [width] = size[space.wide ? 'wide' : 'tall'];
  const bottom = space.high - space.below;
  if (space.wide)
    return {
      width,
      bottom,
      tab: K.places(7, (i) => ({ x: 59 + i * 45, y })),
      found: K.places(4, (i) => ({ x: space.left ? width - 3 - K.CW : 3, y: y + i * 67 })),
    };
  return {
    width,
    bottom,
    tab: K.places(7, (i) => ({ x: K.col(i), y: y + K.CH + 12 })),
    found: K.places(4, (i) => ({ x: K.col(i + 1.5), y })),
  };
}
