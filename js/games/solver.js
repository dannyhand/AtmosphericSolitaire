// Looks for a way to win, in any of the games. It plays them by their own rules (each
// game's moves, moveCards, drawCards and settle), so it can't do anything a player couldn't.
//
// It has a budget of positions instead of time, and nothing is left to chance, so the same deal
// gives the same answer on every device. The Daily Deal relies on that. The game runs it in a
// worker (js/games/worker.js).
import { copyOf, keyOf } from './kit.js';

/**
 * Make one of a game's moves (see `moves` in its file) on a copy, with all that follows from it. In the games where the deck
 * goes round, there are also moves of a card that's still in it, with `draws`: how often the deck has to be used first.
 */
export function after(R, S, move) {
  const T = copyOf(S);
  if (move.draw || move.draws) R.drawCards(T, move.draws);
  if (!move.draw) R.moveCards(T, move.src, move.dst);
  R.settle(T);
  return T;
}
/** The moves worth trying from S, those with `draws` too. */
const waysOn = (R, S) => (R.ways ?? R.moves)(S);
/** The same moves as a player makes them, with every use of the deck as one of its own. */
const oneByOne = (way) =>
  way.flatMap(({ draws = 0, ...move }) => [...Array.from({ length: draws }, () => ({ draw: true })), move]);
/**
 * The number that stands for a position, to know it again: see keyOf. (`anywhere`: it doesn't matter how far through its deck
 * it is. `dealsTo`: how many columns the deck deals cards to.)
 */
export const key = (R, S) =>
  keyOf(S, R.also?.(S), R.anywhere ? 0 : S.stock.length, S.stock.length && R.dealsTo);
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
 * Returns { win, lost, best }. win: the moves that win, or null when it found none. lost: is it sure that there's no
 * way to win? Then it has tried all the moves worth trying. best: when it found none, the moves to the most promising
 * position it came by, or null when there was none any better than S.
 */
export function search(R, S, budget) {
  if (isDone(R, S)) return { win: [], lost: false, best: null };
  const lines = [];
  const seen = new Set([key(R, S)]);
  const start = { stage: R.stage(S), rate: R.rate(S) };
  let best = null;
  // the moves that lead to a position
  const wayTo = (item) => {
    const way = [];
    for (let at = item; at.from; at = at.from) way.push(at.move);
    return oneByOne(way.reverse());
  };
  let waiting = 1;
  let count = 0;
  lines[start.stage] = new Line();
  lines[start.stage].add({ far: 0, turn: 0, from: null, move: null, steps: 0, uses: 0, S });
  let tried = 0;
  for (let turn = lines.length - 1; waiting; turn = (turn || lines.length) - 1) {
    const now = lines[turn]?.items.length && lines[turn].next();
    if (!now) continue;
    if (tried++ >= budget) return { win: null, lost: false, best: best && wayTo(best) };
    waiting--;
    // (only now is the position itself made again: most never get this far, and it would take a lot of memory)
    now.S ??= after(R, now.from.S, now.move);
    for (const move of waysOn(R, now.S)) {
      const T = after(R, now.S, move);
      if (isDone(R, T)) return { win: [...wayTo(now), ...oneByOne([move])], lost: false, best: null };
      const k = key(R, T);
      if (seen.has(k)) continue;
      seen.add(k);
      const steps = move.draw ? 0 : now.steps + 1; // since the deck was last used: shorter ways first
      const uses = now.uses + (move.draws ?? (move.draw ? 1 : 0));
      const stage = R.stage(T);
      const rate = R.rate(T);
      const item = {
        far: rate + steps * 0.1,
        turn: ++count,
        from: now,
        move,
        steps,
        S: null,
        uses,
        stage,
        rate,
      };
      if (isBetter(item, best, start)) best = item;
      const line = (lines[stage] ??= new Line());
      const was = line.items.length;
      line.add(item);
      waiting += line.items.length - was;
    }
  }
  return { win: null, lost: !lines.some((line) => line.full), best: best && wayTo(best) };
}
/**
 * Is a position (one of the items in search) more promising than the best so far? To count at all, it must be a step
 * forward from the start that nothing takes back: into another stage, as those only go one way, or in the same one and
 * nearer to a win. So whoever goes to the best one, and from there to the next, never goes round in circles. Of those, the
 * deck was used the least on the way to the best one, and after that it's the nearest to a win.
 */
function isBetter({ uses, stage, rate }, best, start) {
  if (stage === start.stage && rate > start.rate - 0.05) return false; // (no two rates are less than 0.1 apart)
  return !best || uses < best.uses || (uses === best.uses && rate < best.rate);
}
/**
 * The moves that win from S. Or null when it found none in time, or false when there's no way to win, among the moves worth
 * trying.
 */
export function solve(R, S, budget) {
  const { win, lost } = search(R, S, budget);
  return win ?? (lost ? false : null);
}

// ---------------- easy deals ----------------
/**
 * The moves of a simple player, if they win from S, or null. One who never thinks ahead: always the first move that
 * leads to something new, of the most promising ones (R.moves), or with `tidy` of those that leave the table in the
 * best order (R.rate).
 */
function simpleWay(R, S, tidy) {
  const seen = new Set([key(R, S)]);
  const way = [];
  while (way.length < 500) {
    const ways = waysOn(R, S).map((move) => ({
      move,
      T: after(R, S, move),
      last: !!(move.draw || move.draws),
    }));
    // (the deck is for when nothing else is left to do)
    if (tidy) ways.sort((a, b) => a.last - b.last || R.rate(a.T) - R.rate(b.T));
    const next = ways.find(({ T }) => !seen.has(key(R, T)));
    if (!next) return null;
    S = next.T;
    way.push(next.move);
    if (isDone(R, S)) return oneByOne(way);
    seen.add(key(R, S));
  }
  return null;
}
/** A way to win that takes no thinking ahead, without knowing the hidden cards: its moves, or null. */
export const easyWay = (R, S) => simpleWay(R, S, false) ?? simpleWay(R, S, true);
/** Is it an easy deal: does a simple player win it? */
export const isEasy = (R, S) => !!easyWay(R, S);
