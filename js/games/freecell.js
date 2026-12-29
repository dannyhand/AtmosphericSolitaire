// FreeCell: every card lies face up from the start, and four cells hold one card each. Its rules are in a form that Eight
// Off uses too.
import * as K from './kit.js';
import { top, rankOf, mayFound, fits } from './kit.js';

export { moveCards, scoreMove, finishPlan, allFound as isWon, suitsDone as news } from './kit.js';
export const id = 'freecell';
// what Help tells about it, in this order (js/i18n/ has the texts, and its name)
export const how = ['goal', 'columns', 'cells', 'together', 'empty', 'noDeck', 'back', 'points', 'tip'];
export const par = 200; // a win in fewer moves than this earns a point for each one saved
export const ghosts = 'suits'; // what shows on an empty foundation: its ace's ghost
/** The cards it's played with. */
export const pack = K.oneDeck;

/** A game just dealt from `deck`: all 52 in eight columns, face up. */
export function newState(deck, option = null, daily = null) {
  const S = K.undealt(id, deck, option, daily);
  K.dealColumns(S, [7, 7, 7, 7, 6, 6, 6, 6]);
  S.cell = K.empties(4);
  S.found = K.empties(4);
  return S;
}

// ---------------- the rules ----------------
/**
 * The rules of a game like this one. lies: how cards lie on each other in the columns (fits or inSuit in kit.js). kings: can only
 * they go to an empty column? They have `moves` for the solver too.
 */
export function rulesLike(lies, kings = false) {
  /** Where the run at the end of column i starts: its last cards that lie in order. */
  const runStart = (S, i) => K.runStart(S, i, lies);
  /**
   * How many cards can move together now: one more than there are empty cells, and twice as many for each empty column, if
   * any card can stop over there. toEmpty: into an empty column, which is no help itself then.
   */
  const room = (S, toEmpty) => {
    const cells = S.cell.filter((c) => !c.length).length;
    const columns = kings ? 0 : S.tab.filter((t) => !t.length).length - (toEmpty ? 1 : 0);
    return (cells + 1) * 2 ** columns;
  };
  /** The cards that move together from src: the end of a column, when there's room for that, or a pile's top card. */
  const cardsAt = (S, src) => {
    const pile = K.pileAt(S, src);
    if (src.pile !== 'tab' || !pile.length) return pile.slice(-1);
    const cards = pile.slice(src.j);
    return src.j >= runStart(S, src.i) && cards.length <= room(S, false) ? cards : [];
  };
  /** Why the cards from place j of a column on can't be picked up, to tell the player, if it isn't plain to see. */
  const whyNotPick = (S, { pile, i, j }) =>
    pile === 'tab' && j >= runStart(S, i) ? ['say.canMove', { n: room(S, false) }] : null;
  /** May the cards at src go to dst? */
  const legal = (S, src, dst) => {
    const cards = cardsAt(S, src);
    if (!cards.length || K.samePlace(src, dst)) return false;
    if (dst.pile === 'found') return mayFound(S, cards, dst.i);
    if (dst.pile === 'cell') return cards.length === 1 && !S.cell[dst.i].length;
    if (dst.pile !== 'tab') return false;
    const t = S.tab[dst.i];
    if (t.length) return lies(cards[0], top(t));
    return cards.length <= room(S, true) && (!kings || rankOf(cards[0]) === 13);
  };
  /**
   * Where the cards at src go by themselves when they're tapped, or null: a foundation first, then onto
   * a card, then a cell for one card, and an empty column last, as that's worth the most.
   */
  const autoTarget = (S, src) => {
    const cards = cardsAt(S, src);
    if (!cards.length) return null;
    if (src.pile !== 'found' && cards.length === 1 && K.canFound(S, cards[0]))
      return { pile: 'found', i: K.foundFor(S, cards[0]) };
    const columns = K.columnsAfter(S, src.pile === 'tab' ? src.i : -1).map((i) => ({ pile: 'tab', i }));
    const onto = columns.find((dst) => S.tab[dst.i].length && legal(S, src, dst));
    if (onto || src.pile === 'found') return onto ?? null;
    const cell = { pile: 'cell', i: S.cell.findIndex((c) => !c.length) };
    if (src.pile === 'tab' && cards.length === 1 && cell.i >= 0) return cell;
    // (not from one empty column to another)
    if (src.pile === 'tab' && src.j === 0) return null;
    return columns.find((dst) => !S.tab[dst.i].length && legal(S, src, dst)) ?? null;
  };
  /** The moves worth trying, the most promising first: { src, dst }. */
  const moves = (S) => {
    const home = K.toFoundations(S, lies);
    if (home.length === 1 && K.isSpare(S, top(K.pileAt(S, home[0].src)), lies)) return home;
    const onto = [];
    const away = [];
    const empty = K.emptyColumn(S);
    const cell = S.cell.findIndex((c) => !c.length);
    const most = room(S, false);
    const mostToEmpty = empty < 0 ? 0 : room(S, true);
    // can a card start an empty column?
    const starts = (c) => empty >= 0 && (!kings || rankOf(c) === 13);
    S.tab.forEach((t, i) => {
      if (!t.length) return;
      const start = runStart(S, i);
      S.tab.forEach((u, k) => {
        if (k === i || !u.length) return;
        // the one card of the run that could lie there
        const j = t.length - (rankOf(top(u)) - rankOf(top(t)));
        if (j < start || j >= t.length || t.length - j > most || !lies(t[j], top(u))) return;
        onto.push({ src: { pile: 'tab', i, j }, dst: { pile: 'tab', i: k } });
      });
      for (let j = Math.max(start, t.length - mostToEmpty, 1); j < t.length; j++)
        if (starts(t[j])) away.push({ src: { pile: 'tab', i, j }, dst: { pile: 'tab', i: empty } });
      if (cell >= 0) away.push({ src: K.endOf(S, i), dst: { pile: 'cell', i: cell } });
    });
    S.cell.forEach(([c], i) => {
      if (c === undefined) return;
      const src = { pile: 'cell', i };
      S.tab.forEach((u, k) => u.length && lies(c, top(u)) && onto.push({ src, dst: { pile: 'tab', i: k } }));
      if (starts(c)) away.push({ src, dst: { pile: 'tab', i: empty } });
    });
    return [...home, ...onto, ...away];
  };
  return { room, cardsAt, whyNotPick, legal, autoTarget, moves };
}
// (its own: red on black and black on red, and any card can go to an empty column)
export const { room, cardsAt, whyNotPick, legal, autoTarget, moves } = rulesLike(fits);
/** What follows from a move by itself: nothing. */
export const settle = () => ({ turned: [], gone: [] });

// ---------------- for hints, easy deals and the solver ----------------
/** How far a position is from being won, to try the nearest ones first: the lower the better. */
export function rate(S, lies = fits) {
  const far = K.disorder(S, lies);
  const used = S.cell.filter((c) => c.length).length;
  return far + used + 0.3 * used * used;
}
/** Which part of the game this is: how many cards are done. The solver works on all of them in turn. */
export const stage = (S) => S.found.reduce((n, f) => n + f.length, 0);
// Its own deals, for when the solver has none to give (js/games/jobs.js): easy ones, as seeds for the shuffle, from
// tools/Claude/spare-deals.mjs.
export const spares = [4, 11, 17, 18, 19, 26, 30, 32, 33, 35, 39, 41];

// ---------------- where the piles lie ----------------
/** How big the board is at least: [wide, high], in points. */
export const size = { tall: [365, 480], wide: [478, 340] };
/** Where everything goes (see kit.js): the cells on one side and the foundations on the other. */
export function layout(space) {
  const y = K.firstRow(space);
  const [width] = size[space.wide ? 'wide' : 'tall'];
  const bottom = space.high - space.below;
  const [cells, found] = space.left ? [4, 0] : [0, 4]; // which of them come first
  if (space.wide) {
    // the side that comes first, or the other one
    const x = (first) => (first ? width - 3 - K.CW : 3);
    return {
      width,
      bottom,
      tab: K.places(8, (i) => ({ x: 59 + i * 45, y })),
      cell: K.places(4, (i) => ({ x: x(cells), y: y + i * 67 })),
      found: K.places(4, (i) => ({ x: x(found), y: y + i * 67 })),
    };
  }
  return {
    width,
    bottom,
    tab: K.places(8, (i) => ({ x: K.col(i), y: y + K.CH + 12 })),
    fan: { up: 20, down: 8 },
    cell: K.places(4, (i) => ({ x: K.col(cells + i), y })),
    found: K.places(4, (i) => ({ x: K.col(found + i), y })),
  };
}
