// What the game asks the solver for.
import { blindPath, dailyDeck, easyDeck, nextMove, seededDeck, solve, solveDeck } from './solver.js';

// how long it may look before giving up on a deal (in positions, not time, so
// every device gets the same answer)
const WIN = 60000;
const DAILY = 100000;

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
  /**
   * The way on from a position (as solve takes it): { path, wins }. path: the moves of a way to win. When none was
   * found, the next move that helps, by itself, or null when there's none of those either. daily: is it from a Daily
   * Deal? It looks as long as it did when that kind of deal was made, so it finds the way again that it found then.
   */
  hint(g, daily) {
    // (first the simple player's way: it's shorter, and now and then the solver finds none where that player wins)
    const path = blindPath(g) ?? (solve(g, daily ? DAILY : WIN, true) || null);
    if (path) return { path, wins: true };
    const next = nextMove(g);
    return { path: next && [next], wins: false };
  },
};
/** Do one of these jobs, by name. */
export const solveJob = (job, args) => JOBS[job](...args);
