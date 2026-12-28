// What a hint shows: the next move of a way to win or, when none is known, of a way that gets the player further. The
// solver finds a whole way at once (`hint` in jobs.js), and the next hints keep to it for as long as the player does. So
// they never go round in circles, and only the first one takes a moment.
import { ask } from './deals.js';
import { copyOf } from './kit.js';
import { after } from './solver.js';

let way = null; // the one that the last hint was from: { moves, wins, boards } (see keep)
let ahead = null; // what the solver is looking for already: { board, found }, for the next board

/** A board as text, to know it again. (In what order cards left the table makes no difference.) */
const textOf = (R, S) =>
  JSON.stringify([R.id, S.tab, S.up ?? S.down, S.stock, S.waste, S.cell, S.found.map((f) => f.length)]);

/** Keep a way on from S. boards: every board there is on it -> which of its moves is made from there. */
function keep(R, S, { moves, wins }) {
  way = { moves: moves.slice(), wins, boards: new Map() };
  for (let n = 0; ; n++) {
    // (a way to win ends where the rest would go by itself: those moves belong to it too)
    if (n === way.moves.length && wins) way.moves.push(...(R.finishPlan?.(S) ?? []));
    if (n === way.moves.length) return;
    way.boards.set(textOf(R, S), n);
    S = after(R, S, way.moves[n]);
  }
}

/**
 * The hint for a game, in a promise: { move, wins, lost }. move: { src, dst }, or { draw: true } for the deck, or none
 * when nothing gets the player any further. wins: is it from a way to win? lost: it's sure that there's none any more.
 */
export async function hintFor(R, S) {
  S = copyOf(S); // (the player may go on while the solver is looking)
  const board = textOf(R, S);
  if (!way?.boards.has(board)) {
    const found = await (ahead?.board === board ? ahead.found : ask('hint', R.id, S));
    if (found?.lost) return { wins: false, lost: true };
    // (without an answer, which is when the solver fails, it's the most promising move)
    keep(R, S, found ?? { moves: R.moves(S).slice(0, 1), wins: false });
  }
  const n = way.boards.get(board);
  const move = way.moves[n];
  if (move && !way.wins && n === way.moves.length - 1) {
    // where a way ends that doesn't win, another begins. It's looked for while the player makes this last move
    const next = after(R, S, move);
    if (ahead?.board !== textOf(R, next)) ahead = { board: textOf(R, next), found: ask('hint', R.id, next) };
  }
  return { move, wins: way.wins, lost: false };
}
