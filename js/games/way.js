// What's done with a way to win once the solver has found it: its moves that can be seen on the table come before those
// that need the deck. A way is a list of moves, as in js/games/solver.js.
import { pileAt, top } from './kit.js';
import { after } from './solver.js';

/** Is the game won, or does the rest go by itself? */
const isDone = (R, S) => R.isWon(S) || !!R.finishPlan?.(S);

/**
 * A move by its cards instead of their places, as those change when it's made at another time: { cards, dst, on }. on: the
 * card that they go on, if any. (Of a card from the deck, or the deck itself, nothing but the move is needed.)
 */
function byCards(R, S, move) {
  if (move.draw) return move;
  return { cards: R.cardsAt(S, move.src), dst: move.dst, on: top(pileAt(S, move.dst)) };
}
/** Such a move as it's made from S, or null when it can't be made there. */
function placed(R, S, { draw, cards, dst, on }) {
  if (draw) return R.whyNotDraw(S) ? null : { draw };
  const src = placeOf(S, cards[0]);
  if (!src || top(pileAt(S, dst)) !== on) return null;
  const now = R.cardsAt(S, src);
  const same = now.length === cards.length && now.every((c, k) => c === cards[k]);
  return same && R.legal(S, src, dst) ? { src, dst } : null;
}
/** Where card c lies, if it's one that could be picked up: { pile, i, j }, or null. */
function placeOf(S, c) {
  if (top(S.waste) === c) return { pile: 'waste', i: 0 };
  for (const pile of ['cell', 'found']) {
    const i = S[pile].findIndex((p) => p.length && top(p) === c);
    if (i >= 0) return { pile, i };
  }
  for (let i = 0; i < S.tab.length; i++) {
    const j = S.tab[i].indexOf(c);
    if (j >= 0) return { pile: 'tab', i, j };
  }
  return null;
}
/** Make these moves (from byCards) one after another, as far as it takes to win: the way, or null when one can't be made. */
function follow(R, S, list) {
  const way = [];
  for (const one of list) {
    if (isDone(R, S)) return way;
    const move = placed(R, S, one);
    if (!move) return null;
    way.push(move);
    S = after(R, S, move);
  }
  return isDone(R, S) ? way : null;
}

/**
 * The same way to win from S, but with every move that's on the table already before the deck is used, if it can still be
 * won like that. So a hint doesn't point at the deck while there's something to do.
 */
export function deckLast(R, S, way) {
  if (!R.whyNotDraw) return way;
  for (let n = 0; n < way.length; n++) {
    if (way[n].draw) {
      const sooner = pullUp(R, S, way.slice(n));
      if (sooner) way = [...way.slice(0, n), ...sooner];
    }
    S = after(R, S, way[n]);
  }
  return way;
}
/** A way that begins with the deck, beginning with the first of its later moves that can be made right now instead. Or null. */
function pullUp(R, S, way) {
  const list = [];
  let T = S;
  for (const move of way) {
    list.push(byCards(R, T, move));
    T = after(R, T, move);
  }
  let tries = 3; // (each goes through all of it)
  for (let n = 1; n < list.length && tries; n++) {
    if (list[n].draw || !placed(R, S, list[n])) continue;
    tries--;
    const sooner = follow(R, S, [list[n], ...list.slice(0, n), ...list.slice(n + 1)]);
    if (sooner) return sooner;
  }
  return null;
}
