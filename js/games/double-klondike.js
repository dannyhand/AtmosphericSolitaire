// Double Klondike: Klondike with two decks, so nine columns and eight foundations. The deck turns over one card at a time,
// and goes through as often as one likes, so nearly every deal can be won. Its rules are in a form that others with
// foundations and a deck use too: Canfield and Forty Thieves.
import * as K from './kit.js';
import { top, rankOf, canFound, mayFound, fits } from './kit.js';

export { scoreMove } from '../rules.js';
export { moveDrawn as moveCards, allFound as isWon, suitsDone as news } from './kit.js';
export const id = 'double-klondike';
export const kin = 'klondike'; // whose place it shares in the picker (js/game-picker.js)
// what Help tells about it, in this order (js/i18n/ has the texts, and its name)
export const how = ['goal', 'columns', 'empty', 'hidden', 'deck', 'back', 'points', 'tip'];
// for the table (table.js)
export const ghosts = 'suits'; // what shows on an empty foundation: its ace's ghost
export const again = true; // the deck can be gone through again
export const late = true; // the cards are dealt face down, and the top ones turned over at the end
/** The cards it's played with. */
export const pack = () => K.cardsOf([0, 1, 2, 3], 2);

const COLUMNS = 9;
/** A game just dealt from `deck`: one to nine cards in a column, with the last of each face up. */
export function newState(deck, option = null, daily = null) {
  const S = K.undealt(id, deck, option, daily);
  const hidden = K.places(COLUMNS, (i) => i);
  K.dealColumns(
    S,
    hidden.map((n) => n + 1),
    hidden
  );
  S.found = K.empties(8);
  return Object.assign(S, { fan: 0 });
}

// ---------------- the rules ----------------
/**
 * The rules of a game like this one, in which cards that lie in order move together, however many. lies: how they lie on
 * each other in the columns (see kit.js). kings: can only they go to an empty column? columns: how many there are to put
 * cards in. around: how many cards the deck turns over at a time, if it goes round. They have `ways` for the solver too.
 */
export function rulesLike(lies, { kings = false, columns = 99, around = 0 } = {}) {
  /** Where the cards start that can move together from column i. */
  const startOf = (S, i) => K.runStart(S, i, lies);
  /** The cards that move together from src: the end of a column, as far as it's in order, or the top card of another pile. */
  const cardsAt = (S, src) => {
    const pile = K.pileAt(S, src);
    if (src.pile !== 'tab') return pile.slice(-1);
    return src.j >= startOf(S, src.i) ? pile.slice(src.j) : [];
  };
  /** May the cards at src go to dst? */
  const legal = (S, src, dst) => {
    const cards = cardsAt(S, src);
    if (!cards.length || K.samePlace(src, dst)) return false;
    // (not from one foundation to the other of its suit)
    if (dst.pile === 'found') return src.pile !== 'found' && mayFound(S, cards, dst.i);
    if (dst.pile !== 'tab' || dst.i >= columns) return false;
    const t = S.tab[dst.i];
    return t.length ? lies(cards[0], top(t)) : !kings || rankOf(cards[0]) === 13;
  };
  /** Where the cards at src go by themselves when they're tapped, or null: a foundation first, then a column. */
  const autoTarget = (S, src) => {
    const cards = cardsAt(S, src);
    if (src.pile !== 'found' && cards.length === 1 && canFound(S, cards[0]))
      return { pile: 'found', i: K.foundFor(S, cards[0]) };
    const goals = K.columnsAfter(S, src.pile === 'tab' ? src.i : -1)
      .map((i) => ({ pile: 'tab', i }))
      .filter((dst) => legal(S, src, dst));
    // (what has a column to itself stays there, and what's done stays on its foundation)
    const stays = src.pile === 'found' || (src.pile === 'tab' && src.j === 0);
    return goals.find((dst) => S.tab[dst.i].length) ?? (stays ? null : goals[0]) ?? null;
  };
  /**
   * The moves worth trying, the most promising first: { src, dst }. Those with a card that's still in a deck that goes round
   * have `draws` too: how often it has to be used first.
   */
  const ways = (S) => {
    const several = around > 1; // (does the deck turn over several cards at a time? See toFoundations)
    const home = K.toFoundations(S, lies, several);
    if (home.length === 1 && !(several && home[0].src.pile === 'waste'))
      if (K.isSpare(S, top(K.pileAt(S, home[0].src)), lies)) return home;
    const good = []; // turns up a hidden card, or empties a column
    const rest = [];
    const empty = K.emptyColumn(S);
    // to any column that takes card c. way: the rest of the move. from: the column it's in. settled: does it have one to itself?
    const toColumns = (list, c, way, from = -1, settled = false) => {
      for (let i = 0; i < S.tab.length && i < columns; i++)
        if (i !== from && S.tab[i].length && lies(c, top(S.tab[i])))
          list.push({ ...way, dst: { pile: 'tab', i } });
      if (empty >= 0 && empty < columns && !settled && (!kings || rankOf(c) === 13))
        list.push({ ...way, dst: { pile: 'tab', i: empty } });
    };
    S.tab.forEach((t, i) => {
      const start = t.length ? startOf(S, i) : 0;
      for (let j = start; j < t.length; j++) {
        // (a part of those that move together only does to free the card under it)
        if (j > start && !canFound(S, t[j - 1])) continue;
        toColumns(j === S.down[i] ? good : rest, t[j], { src: { pile: 'tab', i, j } }, i, j === 0);
      }
    });
    good.sort((a, b) => S.down[b.src.i] - S.down[a.src.i]);
    const src = { pile: 'waste', i: 0 };
    for (const [c, draws] of around ? K.comingUp(S, around) : S.waste.slice(-1).map((c) => [c, 0])) {
      const way = draws ? { draws, src } : { src };
      if (draws && canFound(S, c)) home.push({ ...way, dst: { pile: 'found', i: K.foundFor(S, c) } });
      toColumns(rest, c, way);
    }
    return [...home, ...good, ...rest];
  };
  /** The same one by one, as a player makes them: without the cards that are still in the deck, but with using it. */
  const moves = (S) => [...ways(S).filter((move) => !move.draws), ...(whyNotDraw(S) ? [] : [{ draw: true }])];
  /** Why the deck can't be used now, to tell the player, or null when it can. */
  const whyNotDraw = (S) => (S.stock.length || (around && S.waste.length) ? null : ['say.deckEmpty']);
  return { cardsAt, legal, autoTarget, whyNotDraw, ways, moves };
}
// (its own: red on black and black on red, and only a king can go to an empty column)
export const { cardsAt, legal, autoTarget, whyNotDraw, ways, moves } = rulesLike(fits, {
  kings: true,
  around: 1,
});
/** Turn over the next card of the deck, or put them all back when it's empty. times: do that so many times. */
export const drawCards = (S, times) => K.goRound(S, 1, times);
/** What follows from a move by itself: hidden cards that lie on top now are turned up. */
export const settle = (S) => ({ turned: K.turnUp(S), gone: [] });
/** The moves that finish the game by themselves, or null when it can't yet. */
export const finishPlan = (S) => K.finishPlan(S, drawCards);

// ---------------- for hints, easy deals and the solver ----------------
export const anywhere = true; // the solver needn't mind how far through its deck a game is: every card of it comes up again
/** What else makes a difference between positions, for keyOf: the cards that are still in the deck, in their order. */
export const also = (S) => [...S.waste, ...S.stock.slice().reverse()].map(K.faceOf);
/** How many cards aren't on their foundation yet. */
const left = (S) => S.found.reduce((n, f) => n - f.length, S.deck.length);
/** How far a position is from being won, to try the nearest ones first: the lower the better. */
export const rate = (S) =>
  2 * left(S) + 4 * S.down.reduce((a, b) => a + b, 0) + S.stock.length + S.waste.length;
/** Which part of the game this is: how many cards are left, in fours. The solver works on all of them in turn. */
export const stage = (S) => left(S) >> 2;
// Its own deals, for when the solver has none to give (js/games/jobs.js): easy ones, as seeds for the shuffle, from
// tools/Claude/spare-deals.mjs.
export const spares = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

// ---------------- where the piles lie ----------------
/** How big the board is at least: [wide, high], in points. */
export const size = { tall: [410, 480], wide: [574, 340] };
/** Where everything goes (see kit.js): the foundations in two rows above the columns with the deck beside them, or at the sides. */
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
      tab: K.places(COLUMNS, (i) => ({ x: start + i * 45, y })),
      // (the two of a suit side by side)
      found: K.places(8, (f) => ({ x: found + (f >> 2) * 48, y: y + (f % 4) * 67 })),
      stock: { x: deck, y },
      waste: { x: deck, y: y + K.CH + 10 }, // under the deck
    };
  }
  const row = K.CH + 8;
  return {
    width,
    bottom,
    tab: K.places(COLUMNS, (i) => ({ x: K.col(i), y: y + 2 * row + 4 })),
    // (the two of a suit one above the other)
    found: K.places(8, (f) => ({ x: K.col((left ? 5 : 0) + (f % 4)), y: y + (f >> 2) * row })),
    stock: { x: K.col(left ? 0 : 8), y },
    waste: { x: K.col(left ? 1 : 7), y }, // beside the deck
  };
}
