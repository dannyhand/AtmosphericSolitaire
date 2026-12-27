// Monte Carlo: pairs of neighbours, until there are no cards left.
import * as K from './kit.js';
import { rankOf } from './kit.js';

export const id = 'monte-carlo';
export const name = 'Monte Carlo';
export const about = 'Find pairs that touch';
export const intro = 'A calm one for sharp eyes. Find two cards of the same rank that touch.';
export const how = [
  ['Goal', 'Take away all the cards, two at a time.'],
  [
    'Pairs',
    'Two cards of the same rank go together when they touch: side by side, one above the other, or corner to corner.',
  ],
  [
    'The deck',
    'Tap it to close the gaps. The cards move up in order, row by row, and new ones fill the end.',
  ],
  [
    'Choosing',
    'Tap a card, and it goes with the one that fits. If there’s more than one, tap the one you want next.',
  ],
  ['Points', '10 for a pair, 15 for the next, then 20, and so on, until you use the deck.'],
  ['Tip', 'Before you close the gaps, look at which cards will touch when they move up.'],
];
export const ends = true; // when there are no moves left, it says so
export const sure = true; // `moves` has every move there is, so the solver knows when a game can't be won any more
/** The cards it's played with. */
export const pack = K.oneDeck;

const SIDE = 5; // it's a square of five by five
const PLACES = SIDE * SIDE;

/** A game just dealt from `deck`: 25 cards in a square. */
export function newState(deck, option = null, daily = null) {
  const S = K.undealt(id, deck, option, daily);
  K.dealColumns(
    S,
    K.places(PLACES, () => 1)
  );
  S.found = K.empties(1); // where the pairs go
  return S;
}

// ---------------- the rules ----------------
/** Do these two places touch each other, also corner to corner? */
const touch = (a, b) =>
  Math.abs((a % SIDE) - (b % SIDE)) < 2 && Math.abs(Math.floor(a / SIDE) - Math.floor(b / SIDE)) < 2;
/** The card that can be picked up at src, in a list, or none. */
export const cardsAt = (S, src) => (src.pile === 'tab' ? S.tab[src.i] : []);
/** May the cards at these two places go together? */
export function legal(S, src, dst) {
  if (dst.pile !== 'tab' || src.i === dst.i || !touch(src.i, dst.i)) return false;
  const [[a], [b]] = [cardsAt(S, src), cardsAt(S, dst)];
  return a !== undefined && b !== undefined && rankOf(a) === rankOf(b);
}
/** Every place that the card at src can go with now. The player chooses when there are more than one. */
export const choices = (S, src) =>
  S.tab.map((_, i) => ({ pile: 'tab', i, j: 0 })).filter((dst) => legal(S, src, dst));
/** Where the card at src goes by itself when it's tapped, or null: to the first card that it goes with. */
export const autoTarget = (S, src) => choices(S, src)[0] ?? null;
/** Take the cards at src and dst off the table, without asking whether they may. */
export function moveCards(S, src, dst) {
  for (const place of [src, dst]) K.moveCards(S, { ...place, j: 0 }, { pile: 'found', i: 0 });
}

/** Why the deck can't be used now, to tell the player, or null when it can. */
export function whyNotDraw(S) {
  const gap = S.tab.findIndex((t) => !t.length);
  if (gap < 0) return 'Take a pair first';
  return S.stock.length || S.tab.some((t, i) => i > gap && t.length) ? null : 'There are no gaps to close';
}
/** Close the gaps: the cards move up in order, and the deck fills the places at the end. */
export function drawCards(S) {
  const cards = S.tab.flat();
  const fresh = S.stock.slice(cards.length - PLACES).reverse();
  S.stock = S.stock.slice(0, S.stock.length - fresh.length);
  S.tab = K.places(PLACES, (i) => [...cards, ...fresh].slice(i, i + 1));
  S.streak = 0;
}
/** What follows from a move by itself: nothing. */
export const settle = () => ({ turned: [], gone: [] });
/** Score a move: see scoreStreak in kit.js. */
export const scoreMove = (S) => K.scoreStreak(S);
/** Are all the cards gone? */
export const isWon = (S) => !S.stock.length && S.tab.every((t) => !t.length);

// ---------------- for hints, easy deals and the solver ----------------
/** The moves worth trying, the most promising first: { src, dst }, or { draw: true } for the deck. */
export function moves(S) {
  const all = S.tab.flatMap((_, i) => {
    const src = { pile: 'tab', i, j: 0 };
    return choices(S, src)
      .filter((dst) => dst.i > i)
      .map((dst) => ({ src, dst }));
  });
  return whyNotDraw(S) ? all : [...all, { draw: true }];
}
/** How far a position is from being won, to try the nearest ones first: the lower the better. */
export const rate = (S) => S.tab.reduce((n, t) => n + t.length, S.stock.length);
/** Which part of the game this is: how many cards the deck has left. The solver works on all of them in turn. */
export const stage = (S) => S.stock.length;
/** What else makes a difference to a position: which card is where. */
export const also = (S) => S.tab.map(([c]) => c ?? 100);

// ---------------- where the piles lie ----------------
/** How big the board is at least: [wide, high], in points. */
export const size = { tall: [320, 480], wide: [420, 380] };
/** Where everything goes (see kit.js): the deck and the pairs below the square, or beside it. */
export function layout(space) {
  const [width] = size[space.wide ? 'wide' : 'tall'];
  const bottom = space.high - space.below;
  const far = width - 3 - K.CW; // where a card at the right edge is
  const middle = (width - K.CW) / 2;
  const down = Math.min(70, (bottom - K.firstRow(space) - (space.wide ? 1 : 2.2) * K.CH) / 4); // from one row to the next
  const y = K.lowerRow(space, 4 * down + (space.wide ? 1 : 2.2) * K.CH);
  const under = y + 4 * down + 1.2 * K.CH;
  const [deck, pairs] = space.left ? [3, far] : [far, 3];
  return {
    width,
    bottom,
    tab: K.places(PLACES, (i) => ({
      x: middle + ((i % SIDE) - 2) * 53,
      y: y + Math.floor(i / SIDE) * down,
      z: i,
    })),
    stock: space.wide ? { x: deck, y } : { x: middle + (space.left ? -27 : 27), y: under },
    found: [
      { ...(space.wide ? { x: pairs, y } : { x: middle + (space.left ? 27 : -27), y: under }), loose: true },
    ],
  };
}
