// FreeCell: every card lies face up from the start, and four cells hold one card each.
import * as K from './kit.js';
import { top, suitOf, rankOf, canFound, fits } from './kit.js';

export { moveCards, scoreMove, finishPlan, allFound as isWon, suitsDone as news } from './kit.js';
export const id = 'freecell';
export const name = 'FreeCell';
export const about = 'Nothing is hidden: plan ahead';
export const intro = 'Every card lies face up from the start. So it’s all planning, with hardly any luck.';
export const how = [
  [
    'Goal',
    'Build the four foundations up from ace to king, each in its own suit. They’re the places with a faint ace.',
  ],
  ['Columns', 'Cards go down one by one, red on black and black on red.'],
  ['Cells', 'The four places without an ace. Each holds one card, for as long as you like.'],
  [
    'Moving together',
    'Cards that lie in order can move together if there’s room: five while all the cells are empty, fewer with each one that’s taken, and twice as many with an empty column.',
  ],
  ['Empty columns', 'Any card can go there.'],
  ['No deck', 'All the cards are on the table from the start.'],
  ['Taking back', 'The top card of a foundation can go back to a column, if it helps you there.'],
  [
    'Points',
    '10 for each card on a foundation. Taking one back costs 15. When you win, each move under 200 earns one more.',
  ],
  ['Tip', 'Look for the aces and twos first, and keep the cells free for as long as you can.'],
];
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
/** Where the run at the end of column i starts: its last cards that go down one by one, red and black in turn. */
export function runStart(S, i) {
  const t = S.tab[i];
  let j = t.length - 1;
  while (j > 0 && fits(t[j], t[j - 1])) j--;
  return j;
}
/**
 * How many cards can move together now: one more than there are empty cells, and twice as many for
 * each empty column. toEmpty: into an empty column, which is no help itself then.
 */
export function room(S, toEmpty) {
  const cells = S.cell.filter((c) => !c.length).length;
  const columns = S.tab.filter((t) => !t.length).length - (toEmpty ? 1 : 0);
  return (cells + 1) * 2 ** columns;
}
/** The cards that move together from src: the end of a column, when there's room for that, or a pile's top card. */
export function cardsAt(S, src) {
  const pile = K.pileAt(S, src);
  if (src.pile !== 'tab' || !pile.length) return pile.slice(-1);
  const cards = pile.slice(src.j);
  return src.j >= runStart(S, src.i) && cards.length <= room(S, false) ? cards : [];
}
/** Why the cards from place j of a column on can't be picked up, to tell the player, if it isn't plain to see. */
export function whyNotPick(S, { pile, i, j }) {
  if (pile !== 'tab' || j < runStart(S, i)) return null;
  const most = room(S, false);
  return most === 1 ? 'Only one card can move now' : `Only ${most} cards can move together now`;
}
/** May the cards at src go to dst? */
export function legal(S, src, dst) {
  const cards = cardsAt(S, src);
  if (!cards.length || K.samePlace(src, dst)) return false;
  if (dst.pile === 'found') return cards.length === 1 && dst.i === suitOf(cards[0]) && canFound(S, cards[0]);
  if (dst.pile === 'cell') return cards.length === 1 && !S.cell[dst.i].length;
  if (dst.pile !== 'tab') return false;
  const t = S.tab[dst.i];
  return t.length ? fits(cards[0], top(t)) : cards.length <= room(S, true);
}

/**
 * Where the cards at src go by themselves when they're tapped, or null: a foundation first, then onto
 * a card, then a cell for one card, and an empty column last, as that's worth the most.
 */
export function autoTarget(S, src) {
  const cards = cardsAt(S, src);
  if (!cards.length) return null;
  const found = { pile: 'found', i: suitOf(cards[0]) };
  if (src.pile !== 'found' && legal(S, src, found)) return found;
  const columns = K.columnsAfter(S, src.pile === 'tab' ? src.i : -1).map((i) => ({ pile: 'tab', i }));
  const onto = columns.find((dst) => S.tab[dst.i].length && legal(S, src, dst));
  if (onto || src.pile === 'found') return onto ?? null;
  const cell = { pile: 'cell', i: S.cell.findIndex((c) => !c.length) };
  if (src.pile === 'tab' && cards.length === 1 && cell.i >= 0) return cell;
  // (not from one empty column to another)
  if (src.pile === 'tab' && src.j === 0) return null;
  return columns.find((dst) => !S.tab[dst.i].length && legal(S, src, dst)) ?? null;
}
/** What follows from a move by itself: nothing. */
export const settle = () => ({ turned: [], gone: [] });

// ---------------- for hints, easy deals and the solver ----------------
/** The moves worth trying, the most promising first: { src, dst }. */
export function moves(S) {
  const home = K.toFoundations(S);
  if (home.length === 1 && K.isSpare(S, top(K.pileAt(S, home[0].src)))) return home;
  const onto = [];
  const away = [];
  const empty = K.emptyColumn(S);
  const cell = S.cell.findIndex((c) => !c.length);
  const most = room(S, false);
  const mostToEmpty = empty < 0 ? 0 : room(S, true);
  S.tab.forEach((t, i) => {
    if (!t.length) return;
    const start = runStart(S, i);
    S.tab.forEach((u, k) => {
      if (k === i || !u.length) return;
      // the one card of the run that could lie there
      const j = t.length - (rankOf(top(u)) - rankOf(top(t)));
      if (j < start || j >= t.length || t.length - j > most || !fits(t[j], top(u))) return;
      onto.push({ src: { pile: 'tab', i, j }, dst: { pile: 'tab', i: k } });
    });
    for (let j = Math.max(start, t.length - mostToEmpty, 1); j < t.length; j++)
      away.push({ src: { pile: 'tab', i, j }, dst: { pile: 'tab', i: empty } });
    if (cell >= 0) away.push({ src: K.endOf(S, i), dst: { pile: 'cell', i: cell } });
  });
  S.cell.forEach(([c], i) => {
    if (c === undefined) return;
    const src = { pile: 'cell', i };
    S.tab.forEach((u, k) => u.length && fits(c, top(u)) && onto.push({ src, dst: { pile: 'tab', i: k } }));
    if (empty >= 0) away.push({ src, dst: { pile: 'tab', i: empty } });
  });
  return [...home, ...onto, ...away];
}
/** How far a position is from being won, to try the nearest ones first: the lower the better. */
export function rate(S) {
  let far = K.disorder(S);
  const used = S.cell.filter((c) => c.length).length;
  return far + used + 0.3 * used * used;
}
/** Which part of the game this is: how many cards are done. The solver works on all of them in turn. */
export const stage = (S) => S.found.reduce((n, f) => n + f.length, 0);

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
