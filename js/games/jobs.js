// What the games ask the solver for (js/games/solver.js), in a worker. Klondike has a solver
// of its own, so it has its own answers to these: `jobs` in js/games/klondike.js.
import { GAMES, kindOf } from './index.js';
import { anySeed, seedOf, shuffled } from './kit.js';
import { solve, isEasy } from './solver.js';

// How many positions it may try before it gives up. A game can have other limits (`budget` in its file).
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
  /** A random deck that's easy to win. (If there's none among 500, one that can be won.) */
  easy(R, option) {
    const most = budget(R, 'easy', option);
    for (let n = 0; n < 500; n++) {
      const deck = shuffled(R.pack(option), anySeed());
      const S = R.newState(deck, option);
      if (most ? solve(R, S, most) : isEasy(R, S)) return deck;
    }
    return JOBS.winnable(R, option);
  },
  /** The deck of a date's Daily Deal: the first of its decks that can be won, the same on every device. */
  daily(R, option, date) {
    for (let n = 0; n < 500; n++) {
      const deck = shuffled(R.pack(option), seedOf(`atmospheric-${date}-${kindOf(R, option)}-${n}`));
      if (solve(R, R.newState(deck, option), budget(R, 'daily', option))) return deck;
    }
    return null;
  },
  /**
   * The first move of a way to win from S: { src, dst }, or { draw: true }. null when it found none in time, and
   * false when there is none.
   */
  hint(R, S) {
    const path = solve(R, S, budget(R, 'hint', S.option));
    return path && (path[0] ?? null);
  },
};
/** Do one of these jobs, by its name, for a game by its id. args: what comes after the rules above. */
export function doJob(job, id, ...args) {
  const R = GAMES[id];
  return R.jobs ? R.jobs[job](...args) : JOBS[job](R, ...args);
}
