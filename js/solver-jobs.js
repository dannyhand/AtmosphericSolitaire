// What the game asks the solver for.
import { solve, solveDeck, seededDeck, dailyDeck, easyDeck } from './solver.js';

// how long it may look before giving up on a deal (in positions, not time, so
// every device gets the same answer)
const WIN = 60000;
const DAILY = 100000;
const HINT = 40000;

const JOBS = {
  /** A random deck that can be won. */
  winnable(draw) {
    for (let n = 0; n < 400; n++) {
      const deck = seededDeck(crypto.getRandomValues(new Uint32Array(1))[0]);
      if (solveDeck(deck, draw, WIN)) return deck;
    }
    return null;
  },
  /** A random deck that's easy to win. */
  easy: (draw) => easyDeck(draw),
  /** The deck of a date's Daily Deal. */
  daily: (date, draw) => dailyDeck(date, draw, DAILY)?.deck ?? null,
  /** The moves that win from a position (see solve in solver.js), or null. */
  hint: (layout) => solve(layout, HINT, true) || null,
};
/** Do one of these jobs, by name. */
export const solveJob = (job, args) => JOBS[job](...args);
