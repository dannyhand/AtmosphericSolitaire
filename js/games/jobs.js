// What the games ask the solver for (js/games/solver.js), in a worker. Klondike has a solver
// of its own, so it has its own answers to these: `jobs` in js/games/klondike.js.
import { GAMES, kindOf } from './index.js';
import { anySeed, seedOf, shuffled } from './kit.js';
import { easyWay, isEasy, search, solve } from './solver.js';

// How many positions it may try before it gives up. A game can have other limits (`budget` in its file). A hint has the
// most, so it finds the way again that any deal was dealt for.
const BUDGET = { winnable: 6000, daily: 12000, hint: 20000 };
/** How many positions it may try for one of these jobs, in this game. */
const budget = (R, job, option) => R.budget?.(job, option) ?? BUDGET[job];

const JOBS = {
  /** A random deck that can be won, or null. */
  winnable(R, option) {
    for (let n = 0; n < 400; n++) {
      const deck = shuffled(R.pack(option), anySeed());
      if (solve(R, R.newState(deck, option), budget(R, 'winnable', option))) return deck;
    }
    return null;
  },
  /** A random deck that's easy to win, or null. */
  easy(R, option) {
    const most = budget(R, 'easy', option);
    for (let n = 0; n < 500; n++) {
      const deck = shuffled(R.pack(option), anySeed());
      const S = R.newState(deck, option);
      if (most ? solve(R, S, most) : isEasy(R, S)) return deck;
    }
    return null;
  },
  /** The deck of a date's Daily Deal: the first of its decks that can be won, the same on every device. Or null. */
  daily(R, option, date) {
    for (let n = 0; n < 500; n++) {
      const deck = shuffled(R.pack(option), seedOf(`atmospheric-${date}-${kindOf(R, option)}-${n}`));
      if (solve(R, R.newState(deck, option), budget(R, 'daily', option))) return deck;
    }
    return null;
  },
  /**
   * The way on from S: { moves, wins, lost }. moves: { src, dst }, or { draw: true } for the deck. They win, or if no way
   * to win was found, they get the player further (none, if nothing does). lost: it's sure that there's no way.
   */
  hint(R, S) {
    const { win, lost, best } = search(R, S, budget(R, 'hint', S.option));
    if (lost && R.sure) return { moves: [], wins: false, lost };
    // (now and then a simple player wins where the solver ran out of time)
    const way = win ?? easyWay(R, S);
    return { moves: way ?? best ?? [], wins: !!way, lost: false };
  },
};
/**
 * One of a game's own deals, which are easy to win (`spares` in its file): for when the solver has none to give.
 * n: which of them, or any.
 */
export function spareDeck(R, option, n = anySeed()) {
  const seeds = R.option ? R.spares[option] : R.spares;
  return shuffled(R.pack(option), seeds[n % seeds.length]);
}
/**
 * Do one of these jobs, by its name, for a game by its id. args: what comes after the rules above. When no deck was
 * found, it's one of the game's own: for a Daily Deal the date picks it, so that everyone still gets the same one.
 */
export function doJob(job, id, ...args) {
  const R = GAMES[id];
  const result = R.jobs ? R.jobs[job](...args) : JOBS[job](R, ...args);
  if (result) return result;
  const [option, date] = args;
  return spareDeck(R, option, date && seedOf(`${date} ${kindOf(R, option)}`));
}
