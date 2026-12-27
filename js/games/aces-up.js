// Aces Up: throw away every card but the four aces. Short, and quickly dealt again.
import * as K from './kit.js';
import { top, suitOf, rankOf } from './kit.js';

export { moveCards, inOrder as also } from './kit.js';
export const id = 'aces-up';
export const name = 'Aces Up';
export const about = 'Throw away all but the aces';
export const intro =
  'Throw cards away until only the four aces are left. Quick to learn, and trickier than it looks.';
export const how = [
  ['Goal', 'Get rid of every card but the four aces, which are the highest cards here.'],
  [
    'Throwing away',
    'Tap the last card of a column. It goes if another column ends in a higher card of the same suit.',
  ],
  [
    'Empty columns',
    'The last card of any column can move there. A tap does that when it can’t be thrown away.',
  ],
  ['The deck', 'Tap it to give every column one more card. You can do that twelve times.'],
  ['Points', '10 for a card, 15 for the next, then 20, and so on, until you use the deck.'],
  ['Tip', 'An empty column lets you get at the card below. It’s also the best place for an ace.'],
];
export const ends = true; // when there are no moves left, it says so
/** The cards it's played with. */
export const pack = K.oneDeck;

/** A game just dealt from `deck`: one card in each of four columns. */
export function newState(deck, option = null, daily = null) {
  const S = K.undealt(id, deck, option, daily);
  K.dealColumns(S, [1, 1, 1, 1]);
  S.found = K.empties(1); // where the cards go
  return S;
}

// ---------------- the rules ----------------
const AWAY = { pile: 'found', i: 0 }; // where the cards go
/** How high a card is: 2 to 14, the ace. */
const height = (c) => (rankOf(c) === 1 ? 14 : rankOf(c));
/** The card that can be picked up at src, in a list, or none: only the last one of a column. */
export const cardsAt = (S, { pile, i, j }) =>
  pile === 'tab' && j === S.tab[i].length - 1 ? S.tab[i].slice(j) : [];
/** May the card at src go to dst: away, when there's a higher one of its suit, or to an empty column? */
export function legal(S, src, dst) {
  const [c] = cardsAt(S, src);
  if (c === undefined) return false;
  if (dst.pile === 'tab') return !S.tab[dst.i].length;
  if (dst.pile !== 'found') return false;
  return S.tab.some((t) => t.length && suitOf(top(t)) === suitOf(c) && height(top(t)) > height(c));
}
/** Where the card at src goes by itself when it's tapped, or null: away, or else to an empty column. */
export function autoTarget(S, src) {
  if (legal(S, src, AWAY)) return AWAY;
  const dst = { pile: 'tab', i: K.emptyColumn(S) };
  // (a card that has a column to itself stays there)
  return dst.i >= 0 && src.j > 0 && legal(S, src, dst) ? dst : null;
}

/** Why the deck can't be used now, to tell the player, or null when it can. */
export const whyNotDraw = (S) => (S.stock.length ? null : 'No cards left in the deck');
/** Give every column a card from the deck. */
export function drawCards(S) {
  const cards = S.stock.slice(-4).reverse();
  S.stock = S.stock.slice(0, -4);
  S.tab = S.tab.map((t, i) => [...t, cards[i]]);
  S.streak = 0;
}
/** What follows from a move by itself: nothing. */
export const settle = () => ({ turned: [], gone: [] });
/** Score a move: see scoreStreak in kit.js. Moving to an empty column earns nothing. */
export const scoreMove = (S, src, dst) => dst.pile === 'found' && K.scoreStreak(S);
/** Are only the aces left? */
export const isWon = (S) => S.found[0].length === 48;

// ---------------- for hints, easy deals and the solver ----------------
/** The first card that can go, as a move, or undefined. */
const firstAway = (S) =>
  S.tab
    .map((_, i) => ({ src: K.endOf(S, i), dst: AWAY }))
    .find(({ src }) => src.j >= 0 && legal(S, src, AWAY));
/**
 * The moves worth trying, the most promising first: { src, dst }, or { draw: true } for the deck. A card that can go
 * always goes. (Now and then it's better to keep one for a while, but a deal that needs that is no fun: the solver
 * takes it for one that can't be won.)
 */
export function moves(S) {
  const away = firstAway(S);
  if (away) return [away];
  const empty = K.emptyColumn(S);
  // how many cards could go after a move, and after those: the more, the better
  const then = ({ src, dst }) => {
    const T = K.copyOf(S);
    K.moveCards(T, src, dst);
    let n = 0;
    for (let next = firstAway(T); next; next = firstAway(T), n++) K.moveCards(T, next.src, AWAY);
    return n;
  };
  const all = S.tab
    .map((_, i) => ({ src: K.endOf(S, i), dst: { pile: 'tab', i: empty } }))
    .filter(({ src }) => empty >= 0 && src.j > 0)
    .map((move) => ({ move, then: then(move), ace: rankOf(S.tab[move.src.i][move.src.j]) === 1 }))
    .sort((a, b) => b.then - a.then || b.ace - a.ace || b.move.src.j - a.move.src.j)
    .map(({ move }) => move);
  return S.stock.length ? [...all, { draw: true }] : all;
}
/** How far a position is from being won, to try the nearest ones first: the lower the better. */
export const rate = (S) => 48 - S.found[0].length;
/** Which part of the game this is: how many cards the deck has left. The solver works on all of them in turn. */
export const stage = (S) => S.stock.length;

// ---------------- where the piles lie ----------------
/** How big the board is at least: [wide, high], in points. */
export const size = { tall: [320, 480], wide: [400, 320] };
/** Where everything goes (see kit.js): the columns in the middle, with the deck on one side and what's gone on the other. */
export function layout(space) {
  const [width] = size[space.wide ? 'wide' : 'tall'];
  const y = K.firstRow(space);
  const edge = 6; // (cards tossed on what's gone stick out a little)
  const far = width - edge - K.CW;
  const step = (far - edge) / 5; // from one column to the next
  const [deck, gone] = space.left ? [edge, far] : [far, edge];
  return {
    width,
    bottom: space.high - space.below,
    tab: K.places(4, (i) => ({ x: (width - K.CW) / 2 + (i - 1.5) * step, y })),
    fan: { up: 22, down: 8 },
    stock: { x: deck, y },
    found: [{ x: gone, y, loose: true }],
  };
}
