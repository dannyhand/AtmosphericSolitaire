// What the game asks the solver for.
import { solve, solveDeck, seededDeck, dailyDeck, easyDeck } from './solver.js';

// how long it may look before giving up on a deal (in positions, not time, so
// every device gets the same answer)
const WIN = 60000;
const DAILY = 100000;
const HINT = 40000;

const JOBS = {
  winnable(draw) {
    for (let n = 0; n < 400; n++) {
      const deck = seededDeck(crypto.getRandomValues(new Uint32Array(1))[0]);
      if (solveDeck(deck, draw, WIN)) return deck;
    }
    return null;
  },
  easy: (draw) => easyDeck(draw),
  daily: (date, draw) => dailyDeck(date, draw, DAILY)?.deck ?? null,
  hint: (layout) => solve(layout, HINT, true) || null,
};
export const solveJob = (job, args) => JOBS[job](...args);
