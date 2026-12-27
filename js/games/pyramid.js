// Pyramid: pairs of cards that make 13, until the whole pyramid is gone. It's a relaxed version: the
// deck goes through as often as you like, where once or three times is usual, and a card can go with
// the one it lies on. More deals can be won that way.
import * as K from './kit.js';
import { top, rankOf } from './kit.js';

export { clearTable as isWon } from './kit.js';
export const id = 'pyramid';
export const name = 'Pyramid';
export const about = 'Find pairs that make 13';
export const intro = 'A pyramid to take apart, with pairs of cards that make 13.';
export const how = [
  ['Goal', 'Clear the pyramid. Take two cards at a time that make 13 together.'],
  ['Pairs', 'Ace and queen, 2 and jack, 3 and 10, 4 and 9, 5 and 8, or 6 and 7. A king is 13 by itself.'],
  [
    'Which cards',
    'Those that nothing lies on. A card can also go with the one it lies on, if nothing else lies there.',
  ],
  [
    'The deck',
    'Tap it to turn up a card that you can use too. It goes through as often as you like. What’s left of it at the end doesn’t matter.',
  ],
  [
    'Choosing',
    'Tap a card, and it goes with the one that fits. If there’s more than one, tap the one you want next.',
  ],
  ['Points', '10 for a pair or a king, 15 for the next, then 20, and so on, until you use the deck.'],
  ['Tip', 'Take pairs inside the pyramid first. The cards of the deck come around again.'],
];
// for the table (table.js) and the game (play.js)
export const again = true; // the deck can be gone through again
export const bare = true; // nothing shows where a card was
export const ends = true; // when there are no moves left, it says so
export const sure = true; // `moves` has every move there is, so the solver knows when a game can't be won any more
/** The cards it's played with. */
export const pack = K.oneDeck;

const ROWS = 7;
const PLACES = 28;
/** The number of the k-th place in a row. (The rows have 1 to 7 of them.) */
const placeAt = (row, k) => (row * (row + 1)) / 2 + k;
/** Which row a place is in: 0 (the top) to 6. */
const rowOf = (i) => Math.floor((Math.sqrt(8 * i + 1) - 1) / 2);
// the two places whose cards lie on each place, or none in the last row
const OVER = K.places(PLACES, (i) => {
  const row = rowOf(i);
  const under = placeAt(row + 1, i - placeAt(row, 0));
  return row === ROWS - 1 ? [] : [under, under + 1];
});

/** A game just dealt from `deck`: the pyramid, face up, and the rest in the deck. */
export function newState(deck, option = null, daily = null) {
  const S = K.undealt(id, deck, option, daily);
  K.dealColumns(
    S,
    K.places(PLACES, () => 1)
  );
  S.found = K.empties(1); // where the cards go
  return S;
}

// ---------------- the rules ----------------
/** The numbers of the places whose cards lie on place i. */
const onTop = (S, i) => OVER[i].filter((k) => S.tab[k].length);
/** May the cards at these two places go together? A king goes to `found` instead, by itself. */
export function legal(S, src, dst) {
  const [a] = cardsAt(S, src);
  if (a === undefined || K.samePlace(src, dst)) return false;
  if (dst.pile === 'found') return rankOf(a) === 13;
  const b = top(K.pileAt(S, dst));
  if (b === undefined || rankOf(a) + rankOf(b) !== 13) return false;
  if (dst.pile === 'waste') return true;
  // (one may lie on the other)
  return onTop(S, dst.i).every((k) => src.pile === 'tab' && k === src.i);
}
/** The card that can be picked up at src, in a list, or none: one with nothing on it, or the last of the deck's. */
export function cardsAt(S, src) {
  if (src.pile === 'waste') return S.waste.slice(-1);
  return src.pile === 'tab' && !onTop(S, src.i).length ? S.tab[src.i] : [];
}
/** Every place that the card at src can go with now. The player chooses when there are more than one. */
export function choices(S, src) {
  const [a] = cardsAt(S, src);
  if (a === undefined) return [];
  if (rankOf(a) === 13) return [{ pile: 'found', i: 0 }];
  const all = [{ pile: 'waste' }, ...S.tab.map((_, i) => ({ pile: 'tab', i, j: 0 }))];
  return all.filter((dst) => legal(S, src, dst));
}
/** Where the card at src goes by itself when it's tapped, or null: to the first card that it goes with. */
export const autoTarget = (S, src) => choices(S, src)[0] ?? null;
/** Take the cards at src and dst off the table (a king alone), without asking whether they may. */
export function moveCards(S, src, dst) {
  K.moveCards(S, { j: 0, ...src }, { pile: 'found', i: 0 });
  if (dst.pile !== 'found') K.moveCards(S, { j: 0, ...dst }, { pile: 'found', i: 0 });
}

/** Why the deck can't be used now, to tell the player, or null when it can. */
export const whyNotDraw = (S) => (S.stock.length || S.waste.length ? null : 'No cards left in the deck');
/** Turn over the next card of the deck. When it's empty, the ones that were turned over become the deck again. */
export function drawCards(S) {
  if (S.stock.length) K.turnNext(S);
  else Object.assign(S, { stock: S.waste.slice().reverse(), waste: [] });
  S.streak = 0;
}
/** What follows from a move by itself: nothing. */
export const settle = () => ({ turned: [], gone: [] });
/** Score a move: see scoreStreak in kit.js. */
export const scoreMove = (S) => K.scoreStreak(S);

// ---------------- for hints, easy deals and the solver ----------------
/** The moves worth trying, the most promising first: { src, dst }, or { draw: true } for the deck. */
export function moves(S) {
  const from = [{ pile: 'waste' }, ...S.tab.map((_, i) => ({ pile: 'tab', i, j: 0 }))];
  const all = [];
  from.forEach((src, n) => {
    for (const dst of choices(S, src)) {
      // (taking a king is always right)
      if (dst.pile === 'found') all.unshift({ src, dst, king: true });
      // each pair once: from the one that lies on the other, or else from the first
      else if (from.findIndex((p) => K.samePlace(p, dst)) > n || !legal(S, dst, src)) all.push({ src, dst });
    }
  });
  if (all[0]?.king) return [{ src: all[0].src, dst: all[0].dst }];
  // two of the pyramid before one of the deck's
  all.sort((a, b) => (a.src.pile === 'waste') - (b.src.pile === 'waste'));
  return whyNotDraw(S) ? all : [...all, { draw: true }];
}
/** How far a position is from being won, to try the nearest ones first: the lower the better. */
export const rate = (S) => S.tab.reduce((n, t) => n + t.length, 0);
/** Which part of the game this is: how many cards are gone. The solver works on all of them in turn. */
export const stage = (S) => S.found[0].length;
/** What else makes a difference to a position: the deck, and how far it's turned over. */
export const also = (S) => [...S.waste, 200, ...S.stock];

// ---------------- where the piles lie ----------------
/** How big the board is at least: [wide, high], in points. */
export const size = { tall: [320, 480], wide: [484, 320] };
/** Where everything goes (see kit.js): the deck below the pyramid, or beside its top. */
export function layout(space) {
  const [width] = size[space.wide ? 'wide' : 'tall'];
  const bottom = space.high - space.below;
  const middle = (width - K.CW) / 2;
  const far = width - 3 - K.CW; // where a card at the right edge is
  const step = space.wide ? (bottom - 8 - space.above - K.CH) / 6 : 38; // from one row to the next
  const gap = 28; // between the pyramid and the deck
  const y = space.wide ? K.firstRow(space) : K.lowerRow(space, 6 * step + gap + 2 * K.CH);
  const under = y + 6 * step + K.CH + gap;
  return {
    width,
    bottom,
    tab: K.places(PLACES, (i) => {
      const row = rowOf(i);
      return { x: middle + (i - placeAt(row, 0) - row / 2) * 45, y: y + row * step, z: i };
    }),
    found: [{ x: space.left ? far : 3, y, loose: true }],
    ...(space.wide
      ? { stock: { x: space.left ? 3 : far, y }, waste: { x: space.left ? 53 : far - 50, y } }
      : {
          stock: { x: middle + (space.left ? -25 : 25), y: under },
          waste: { x: middle + (space.left ? 25 : -25), y: under },
        }),
  };
}
