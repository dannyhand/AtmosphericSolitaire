// Scorpion: Spider's runs, and Yukon's way to move: any card that's face up goes along with whatever lies on it, but only
// onto the next one of its suit. There are four runs to complete, and a deck of only three cards. It's a relaxed version: any
// card can go to an empty column, where usually only a king can. Far more deals can be won that way.
import * as K from './kit.js';
import { top, inSuit } from './kit.js';

export { moveCards } from './kit.js';
// (complete runs leave the table as in Spider, with the same points, and that's also how it finishes)
export { settle, scoreMove, isWon, news, finishPlan } from './spider.js';
export const id = 'scorpion';
// what Help tells about it, in this order (js/i18n/ has the texts, and its name)
export const how = ['goal', 'moving', 'columns', 'empty', 'hidden', 'deck', 'points', 'tip'];
export const ghosts = 'crown'; // what shows where a complete run goes
export const tightest = 6; // how far apart the cards of a very long column still are, in points
export const ends = true; // when there are no moves left, it says so
export const sure = true; // `moves` has every move there is, so the solver knows when a game can't be won any more
export const dealsTo = 3; // how many columns the deck deals cards to (for the solver)
/** The cards it's played with. */
export const pack = K.oneDeck;

/** A game just dealt from `deck`: seven columns of seven cards. The first three cards of the first four are hidden. */
export function newState(deck, option = null, daily = null) {
  const S = K.undealt(id, deck, option, daily);
  K.dealColumns(S, Array(7).fill(7), [3, 3, 3, 3, 0, 0, 0]);
  S.found = K.empties(4);
  return S;
}

// ---------------- the rules ----------------
/** The cards that move together from src: one that's face up, and all that lie on it. */
export const cardsAt = (S, { pile, i, j }) => (pile === 'tab' && j >= S.down[i] ? S.tab[i].slice(j) : []);
/** May the cards at src go to dst? */
export function legal(S, src, dst) {
  const cards = cardsAt(S, src);
  if (!cards.length || dst.pile !== 'tab' || dst.i === src.i) return false;
  const t = S.tab[dst.i];
  return !t.length || inSuit(cards[0], top(t));
}
/** Where the cards at src go by themselves when they're tapped, or null: onto a card first, or else to an empty column. */
export function autoTarget(S, src) {
  const columns = K.columnsAfter(S, src.i)
    .map((i) => ({ pile: 'tab', i }))
    .filter((dst) => legal(S, src, dst));
  // (what has a column to itself already stays there)
  return columns.find((dst) => S.tab[dst.i].length) ?? (src.j > 0 ? columns[0] : null) ?? null;
}
/** Why the deck can't be used now, to tell the player, or null when it can. */
export const whyNotDraw = (S) => (S.stock.length ? null : ['say.deckEmpty']);
/** Give the first three columns a card each from the deck. */
export function drawCards(S) {
  const cards = S.stock.slice().reverse();
  S.stock = [];
  S.tab = S.tab.map((t, i) => (i < cards.length ? [...t, cards[i]] : t));
}

// ---------------- for hints, easy deals and the solver ----------------
/** The moves worth trying, the most promising first: { src, dst }, or { draw: true } for the deck. */
export function moves(S) {
  const good = []; // turns up a hidden card, or empties a column
  const rest = [];
  const away = []; // to an empty column
  const empty = K.emptyColumn(S);
  S.tab.forEach((t, i) => {
    for (let j = S.down[i]; j < t.length; j++) {
      if (j > S.down[i] && inSuit(t[j], t[j - 1])) continue; // (it's where it belongs)
      const src = { pile: 'tab', i, j };
      const list = j === S.down[i] ? good : rest;
      S.tab.forEach((u, k) => {
        if (k !== i && u.length && inSuit(t[j], top(u))) list.push({ src, dst: { pile: 'tab', i: k } });
      });
      if (empty >= 0 && j > 0) away.push({ src, dst: { pile: 'tab', i: empty } });
    }
  });
  return [...good, ...rest, ...away, ...(S.stock.length ? [{ draw: true }] : [])];
}
/** How many cards on the table don't lie on the next one of their suit yet. */
const loose = (S) =>
  S.tab.reduce((n, t, i) => n + t.filter((c, j) => !(j > S.down[i] && inSuit(c, t[j - 1]))).length, 0);
/** How far a position is from being won, to try the nearest ones first: the lower the better. */
export const rate = (S) =>
  loose(S) + 2 * S.down.reduce((a, b) => a + b, 0) - 3 * S.tab.filter((t) => !t.length).length;
/** Which part of the game this is: before the deck was used, or after. The solver works on both in turn. */
export const stage = (S) => (S.stock.length ? 1 : 0);
// Its own deals, for when the solver has none to give (js/games/jobs.js): easy ones, as seeds for the shuffle, from
// tools/Claude/spare-deals.mjs.
export const spares = [2, 3, 4, 6, 8, 9, 10, 16, 22, 29, 31, 32];

// ---------------- where the piles lie ----------------
/** How big the board is at least: [wide, high], in points. */
export const size = { tall: [320, 480], wide: [432, 360] };
/** Where everything goes (see kit.js): the complete runs and the deck above the columns, or beside them. */
export function layout(space) {
  const y = K.firstRow(space);
  const [width] = size[space.wide ? 'wide' : 'tall'];
  const far = width - 3 - K.CW; // where a card at the right edge is
  const bottom = space.high - space.below;
  if (space.wide)
    return {
      width,
      bottom,
      tab: K.places(7, (i) => ({ x: 59 + i * 45, y })),
      found: K.places(4, (i) => ({ x: space.left ? far : 3, y: y + i * 24, z: i * 13 })),
      stock: { x: space.left ? 3 : far, y, dy: 9 },
    };
  return {
    width,
    bottom,
    tab: K.places(7, (i) => ({ x: K.col(i), y: y + K.CH + 12 })),
    found: K.places(4, (i) => ({ x: (space.left ? far - 3 * 24 : 3) + i * 24, y, z: i * 13 })),
    stock: { x: space.left ? 3 : far - 18, y, dx: 9 },
  };
}
