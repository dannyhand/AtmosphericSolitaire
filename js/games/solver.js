// Looks for a way to win, in any of the games. It plays them by their own rules (each
// game's moves, moveCards, drawCards and settle), so it can't do anything a player couldn't.
//
// It has a budget of positions instead of time, and nothing is left to chance, so the same deal
// gives the same answer on every device. The Daily Deal relies on that. The game runs it in a
// worker (js/games/worker.js).
import { copyOf, keyOf } from './kit.js';

/** Make one of a game's moves (see `moves` in its file) on a copy, with all that follows from it. */
export function after(R, S, move) {
  const T = copyOf(S);
  if (move.draw) R.drawCards(T);
  else R.moveCards(T, move.src, move.dst);
  R.settle(T);
  return T;
}
/** The number that stands for a position, to know it again. */
const key = (R, S) => keyOf(S, R.also?.(S));
/** Is it won, or does the rest go by itself? */
const isDone = (R, S) => R.isWon(S) || !!R.finishPlan?.(S);

const KEEP = 3000; // how many positions stay in a line at most

/** A waiting line of positions, with the nearest to a win first. (Its name is a binary heap.) */
class Line {
  /** An empty one. */
  constructor() {
    this.items = [];
    this.full = false; // has it ever been too long?
  }
  /** Does a go before b? Of two just as far from a win, the one that came first. */
  static before(a, b) {
    return a.far < b.far || (a.far === b.far && a.turn < b.turn);
  }
  /** Put a position in line. When it gets too long, those at the end go: their turn would never come. */
  add(item) {
    const { items } = this;
    let i = items.length;
    while (i) {
      const up = (i - 1) >> 1;
      if (Line.before(items[up], item)) break;
      items[i] = items[up];
      i = up;
    }
    items[i] = item;
    if (items.length < KEEP * 2) return;
    items.sort((a, b) => (Line.before(a, b) ? -1 : 1));
    items.length = KEEP;
    this.full = true;
  }
  /** Take out the first in line. */
  next() {
    const { items } = this;
    const [first] = items;
    const last = items.pop();
    if (!items.length) return first;
    let i = 0;
    for (;;) {
      let down = 2 * i + 1;
      if (down >= items.length) break;
      if (down + 1 < items.length && Line.before(items[down + 1], items[down])) down++;
      if (Line.before(last, items[down])) break;
      items[i] = items[down];
      i = down;
    }
    items[i] = last;
    return first;
  }
}

/**
 * Look for a way to win from S. budget: how many positions to try at most.
 *
 * Every stage of the game (R.stage) has a line of positions, with the nearest to a win first (R.rate),
 * and the lines take turns. So it doesn't stay at the start forever, and it doesn't bet everything on
 * one way to go on either.
 *
 * Returns the moves that win. Or null when it found none in time, or false when there's no way to win:
 * it has tried all the moves worth trying.
 */
export function solve(R, S, budget) {
  if (isDone(R, S)) return [];
  const lines = [];
  const seen = new Set([key(R, S)]);
  let waiting = 1;
  let count = 0;
  lines[R.stage(S)] = new Line();
  lines[R.stage(S)].add({ far: 0, turn: 0, from: null, move: null, steps: 0, S });
  let tried = 0;
  for (let turn = lines.length - 1; waiting; turn = (turn || lines.length) - 1) {
    const now = lines[turn]?.items.length && lines[turn].next();
    if (!now) continue;
    if (tried++ >= budget) return null;
    waiting--;
    // (only now is the position itself made again: most never get this far, and it would take a lot of memory)
    now.S ??= after(R, now.from.S, now.move);
    for (const move of R.moves(now.S)) {
      const T = after(R, now.S, move);
      if (isDone(R, T)) {
        const path = [move];
        for (let at = now; at.from; at = at.from) path.push(at.move);
        return path.reverse();
      }
      const k = key(R, T);
      if (seen.has(k)) continue;
      seen.add(k);
      const steps = move.draw ? 0 : now.steps + 1; // since the deck was last used: shorter ways first
      const line = (lines[R.stage(T)] ??= new Line());
      const was = line.items.length;
      line.add({ far: R.rate(T) + steps * 0.1, turn: ++count, from: now, move, steps, S: null });
      waiting += line.items.length - was;
    }
  }
  return lines.some((line) => line.full) ? null : false;
}

// ---------------- easy deals ----------------
/**
 * Would a simple player win from S? One who never thinks ahead: always the first move that leads to
 * something new, of the most promising ones (R.moves), or with `tidy` of those that leave the table
 * in the best order (R.rate).
 */
function wins(R, S, tidy) {
  const seen = new Set([key(R, S)]);
  for (let n = 0; n < 500; n++) {
    const ways = R.moves(S).map((move) => ({ T: after(R, S, move), last: !!move.draw }));
    // (the deck is for when nothing else is left to do)
    if (tidy) ways.sort((a, b) => a.last - b.last || R.rate(a.T) - R.rate(b.T));
    const way = ways.find(({ T }) => !seen.has(key(R, T)));
    if (!way) return false;
    S = way.T;
    if (isDone(R, S)) return true;
    seen.add(key(R, S));
  }
  return false;
}
/** Is it an easy deal: does a simple player win it, without knowing the hidden cards? */
export const isEasy = (R, S) => wins(R, S, false) || wins(R, S, true);
