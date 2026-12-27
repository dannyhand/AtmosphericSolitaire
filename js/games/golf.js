// Golf: seven short columns to clear, one step up or down at a time. It's a relaxed version: aces and
// kings go on each other (nextTo in kit.js), which they often don't. Far more deals can be won that way.
import * as K from './kit.js';
import { top } from './kit.js';

export { moveCards, clearTable as isWon } from './kit.js';
export const id = 'golf';
export const name = 'Golf';
export const about = 'Seven short columns, one pile';
export const intro = 'Easy to learn: like TriPeaks, but with seven short columns, and every card in view.';
export const how = [
  ['Goal', 'Clear the seven columns: all of their cards go to the pile beside the deck.'],
  [
    'Moving',
    'Tap the last card of a column. It goes to the pile if it’s one higher or one lower than the top card there. Suits don’t matter, and aces and kings go on each other.',
  ],
  ['The deck', 'Nothing fits? Tap the deck for a new card on the pile. It goes through only once.'],
  [
    'Points',
    '10 for a card, 15 for the next, then 20, and so on, until you use the deck. So long chains count the most.',
  ],
  ['Tip', 'You can see all the cards, so look ahead. A chain can go up, down and up again.'],
];
export const bare = true; // nothing shows where a column was
export const ends = true; // when there are no moves left, it says so
export const sure = true; // `moves` has every move there is, so the solver knows when a game can't be won any more
/** The cards it's played with. */
export const pack = K.oneDeck;

/** A game just dealt from `deck`: seven columns of five, face up, and one card to start the pile. */
export function newState(deck, option = null, daily = null) {
  const S = K.undealt(id, deck, option, daily);
  K.dealColumns(S, [5, 5, 5, 5, 5, 5, 5]);
  K.turnNext(S);
  return S;
}

// ---------------- the rules ----------------
/** The card that can be picked up at src, in a list, or none: only the last one of a column. */
export const cardsAt = (S, { pile, i, j }) =>
  pile === 'tab' && j === S.tab[i].length - 1 ? S.tab[i].slice(j) : [];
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
/** What follows from a move by itself: nothing. */
export const settle = () => ({ turned: [], gone: [] });
/** Score a move: see scoreStreak in kit.js. */
export const scoreMove = (S) => K.scoreStreak(S);
/** What to say about a column that has just been cleared. before: the game as it was before the move. */
export function news(S, before) {
  const left = S.tab.filter((t) => t.length).length;
  const was = before.tab.filter((t) => t.length).length;
  return left && left < was && left < 4 ? [left === 1 ? 'One column to go' : `${left} columns to go`] : [];
}

// ---------------- for hints, easy deals and the solver ----------------
/** The moves worth trying, the most promising first: { src, dst }, or { draw: true } for the deck. */
export function moves(S) {
  const all = S.tab
    .map((_, i) => ({ src: K.endOf(S, i), dst: { pile: 'waste' } }))
    .filter(({ src }) => legal(S, src, { pile: 'waste' }));
  // first the one under which there's another that can follow it, then the longest column
  const follows = ({ src }) =>
    S.tab.some((t, i) => {
      const c = i === src.i ? t[src.j - 1] : top(t);
      return c !== undefined && K.nextTo(c, S.tab[src.i][src.j]);
    });
  all.sort((a, b) => follows(b) - follows(a) || b.src.j - a.src.j);
  return S.stock.length ? [...all, { draw: true }] : all;
}
/** How far a position is from being won, to try the nearest ones first: the lower the better. */
export const rate = (S) => S.tab.reduce((n, t) => n + t.length, 0);
/** Which part of the game this is: how many cards the deck has left. The solver works on all of them in turn. */
export const stage = (S) => S.stock.length;
/** What else makes a difference to a position: the rank on the pile. */
export const also = (S) => [K.rankOf(top(S.waste))];

// ---------------- where the piles lie ----------------
/** How big the board is at least: [wide, high], in points. */
export const size = { tall: [320, 480], wide: [400, 320] };
/** Where everything goes (see kit.js): the columns, with the deck spread out below them and the pile beside it. */
export function layout(space) {
  const [width] = size[space.wide ? 'wide' : 'tall'];
  const step = space.wide ? 19 : 26; // from one card of a column to the next
  const gap = space.wide ? 16 : 34; // between the columns and the deck
  const y = K.lowerRow(space, 4 * step + gap + 2 * K.CH);
  const left = (width - 314) / 2;
  return {
    width,
    bottom: space.high - space.below,
    tab: K.places(7, (i) => ({ x: left + i * 45, y })),
    fan: { up: step, down: step },
    ...K.deckAndPile(space, width, y + 4 * step + K.CH + gap, { cards: 16, apart: 5 }),
  };
}
