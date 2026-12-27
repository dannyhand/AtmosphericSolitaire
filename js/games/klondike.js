// Klondike as one of the games in this folder. Its rules are the ones in js/rules.js and its solver
// is js/solver.js, both just as they are: this only puts them in the same form as the others.
import * as Rules from '../rules.js';
import * as K from './kit.js';
import { solveJob } from '../solver-jobs.js';

export { cardsAt, legal, autoTarget, isWon, finishPlan, scoreMove } from '../rules.js';
export { suitsDone as news } from './kit.js';
export const id = 'klondike';
export const name = 'Klondike';
export const about = 'The classic';
export const intro =
  'The classic that most people just call Solitaire. A bit of luck, and a bit of planning.';
export const how = [
  [
    'Goal',
    'Build the four foundations up from ace to king, each in its own suit. They’re the places with a faint ace.',
  ],
  [
    'Columns',
    'Cards go down one by one, red on black and black on red. Cards that lie in order can move together.',
  ],
  ['Empty columns', 'Only a king can go there, alone or with the cards on it.'],
  ['Hidden cards', 'They turn up as soon as nothing lies on them.'],
  [
    'The deck',
    'Tap it to turn over the next cards. You can use the top one. When the deck is empty, tap its place to go through it again, as often as you like.',
  ],
  [
    'Draw 1 or Draw 3',
    'That’s how many cards the deck turns over at a time. Draw 1 is easier. You choose it under Games.',
  ],
  ['Taking back', 'The top card of a foundation can go back to a column, if it helps you there.'],
  [
    'Points',
    '10 for each card on a foundation, 5 for each hidden card that turns up, and 5 for a card of the deck that you place in a column. Taking a card back from a foundation costs 15.',
  ],
  ['Tip', 'Turn up hidden cards first. And don’t empty a column until you have a king for it.'],
];
export const option = {
  setting: 'draw',
  name: 'Cards to draw',
  first: 3,
  values: { 1: 'Draw 1', 3: 'Draw 3' },
};
// for the table (table.js)
export const ghosts = 'suits'; // what shows on an empty foundation: its ace's ghost
export const again = true; // the deck can be gone through again
export const late = true; // the cards are dealt face down, and the top ones turned over at the end
export const lift = false; // cards on their way don't go over the others: they never did here
/** The cards it's played with. */
export const pack = K.oneDeck;

/** A game just dealt from `deck`: see newState in js/rules.js. */
export const newState = (deck, draw = option.first, daily = null) => ({
  ...Rules.newState(deck, draw, daily),
  game: id,
  option: draw,
  down: [], // (see hidden)
  cell: [],
});
/** How many cards of column i are hidden. (js/rules.js says of each card whether it's face up.) */
export const hidden = (S, i) => S.tab[i].filter((c) => !S.up[c]).length;

/** Give a game piles of its own. js/rules.js changes them, and copies of the game may share them (see kit.js). */
function detach(S) {
  for (const pile of ['stock', 'waste', 'up']) S[pile] = S[pile].slice();
  for (const piles of ['tab', 'found']) S[piles] = S[piles].map((p) => p.slice());
}
/** Move the cards at src to dst, without asking whether they may. */
export function moveCards(S, src, dst) {
  detach(S);
  Rules.moveCards(S, src, dst);
}
/** Turn over the next one or three cards of the deck, or put them all back when it's empty. */
export function drawCards(S) {
  detach(S);
  Rules.drawCards(S);
}
/** Why the deck can't be used now, to tell the player, or null when it can. */
export const whyNotDraw = (S) => (S.stock.length || S.waste.length ? null : 'No cards left in the deck');
/** What follows from a move by itself: hidden cards that lie on top now are turned up. */
export const settle = (S) => ({ turned: Rules.turnUp(S), gone: [] });

// ---------------- hints and deals ----------------
/** The moves that make sense, without looking further: to a foundation, then to a column, then the deck. */
export function moves(S) {
  const from = S.waste.length ? [{ pile: 'waste', i: 0 }] : [];
  S.tab.forEach((t, i) => {
    const j = t.findIndex((c) => S.up[c]);
    if (j < 0) return;
    from.push({ pile: 'tab', i, j });
    if (t.length - 1 > j) from.push({ pile: 'tab', i, j: t.length - 1 });
  });
  const all = from.map((src) => ({ src, dst: Rules.autoTarget(S, src) })).filter(({ dst }) => dst);
  // (moving part of a column to another one uncovers nothing)
  const idle = ({ src, dst }) =>
    dst.pile === 'tab' && src.pile === 'tab' && src.j > 0 && S.up[S.tab[src.i][src.j - 1]];
  const home = all.filter(({ dst }) => dst.pile === 'found');
  const rest = all.filter((move) => move.dst.pile === 'tab' && !idle(move));
  return [...home, ...rest, ...(whyNotDraw(S) ? [] : [{ draw: true }])];
}
/** What js/games/jobs.js asks its own solver for. */
export const jobs = {
  /** A random deck that can be won. */
  winnable: (draw) => solveJob('winnable', [draw]),
  /** A random deck that's easy to win. */
  easy: (draw) => solveJob('easy', [draw]),
  /** The deck of a date's Daily Deal. */
  daily: (draw, date) => solveJob('daily', [date, draw]),
  /** The first move of a way to win from S, or null. */
  hint(S) {
    const path = solveJob('hint', [
      {
        tab: S.tab,
        down: S.tab.map((_, i) => hidden(S, i)),
        stock: S.stock,
        waste: S.waste,
        found: S.found.map((f) => f.length),
        mode: S.draw,
      },
    ]);
    return path?.length ? fromSolver(S, path[0]) : null;
  },
};
/** One of its solver's moves (undoLog in js/solver.js) in this folder's form. */
function fromSolver(S, m) {
  if (m[0] === 'tf') return { src: K.endOf(S, m[1]), dst: { pile: 'found', i: K.suitOf(m[2]) } };
  if (m[0] === 'tt')
    return { src: { pile: 'tab', i: m[1], j: S.tab[m[1]].length - m[3] }, dst: { pile: 'tab', i: m[2] } };
  // a drawn card: its place counted through the drawn cards, then the deck
  const c = S.waste.concat(S.stock.slice().reverse())[m[1] - 1];
  if (K.top(S.waste) !== c) return { draw: true };
  const dst = m[0] === 'wf' ? { pile: 'found', i: K.suitOf(c) } : { pile: 'tab', i: m[3] };
  return { src: { pile: 'waste', i: 0 }, dst };
}

// ---------------- where the piles lie ----------------
/** How big the board is at least: [wide, high], in points. */
export const size = { tall: [320, 480], wide: [484, 320] };
/** Where everything goes (see `layout` in table.js). */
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
      tab: K.places(7, (i) => ({ x: start + i * 45, y })),
      found: K.places(4, (f) => ({ x: found + (f % 2) * 48, y: y + (f >> 1) * (K.CH + 8) })),
      stock: { x: deck, y },
      waste: (p) => ({ x: deck, y: y + K.CH + 10 + p * 18 }), // under the deck
    };
  }
  return {
    width,
    bottom,
    tab: K.places(7, (i) => ({ x: K.col(i), y: y + K.CH + 12 })),
    found: K.places(4, (f) => ({ x: K.col(left ? f + 3 : f), y })),
    stock: { x: K.col(left ? 0 : 6), y },
    waste: (p, n) => ({ x: left ? K.col(1) + p * 13 : K.col(5) - (n - 1 - p) * 13, y }), // beside the deck
  };
}
/** How many of the drawn cards lie side by side. */
export const sideBySide = (S) => (S.draw === 3 ? Math.min(Math.max(S.fan, 1), 3, S.waste.length) : 1);
