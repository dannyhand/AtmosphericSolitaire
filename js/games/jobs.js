// What the games ask the solver for (js/games/solver.js), in a worker. Klondike has a solver
// of its own, so it has its own answers to these: `jobs` in js/games/klondike.js.
import { GAMES, kindOf } from './index.js';
import { anySeed, seedOf, shuffled } from './kit.js';
import { after, easyWay, isEasy, search, solve } from './solver.js';
import { deckLast } from './way.js';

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
/** The same, as its game looks for it. */
const askHint = (R, S) => (R.jobs ? R.jobs.hint(S) : JOBS.hint(R, S));
const DOWN = 4; // how many cards on the foundations it tries to take back at most
/**
 * The way on from S (see `hint` above). When there's none that wins, a card may have gone to its foundation too soon. The
 * solver never takes one back, so that's tried here.
 */
function hint(R, S) {
  let found = askHint(R, S);
  if (!found.wins)
    for (const move of downFrom(R, S).slice(0, DOWN)) {
      const then = askHint(R, after(R, S, move));
      if (!then.wins) continue;
      found = { moves: [move, ...then.moves], wins: true, lost: false };
      break;
    }
  return found.wins ? { ...found, moves: deckLast(R, S, found.moves) } : found;
}
/** The moves that take a card from a foundation back to a column. (Of empty columns, one is enough.) */
function downFrom(R, S) {
  const moves = [];
  S.found.forEach((cards, f) => {
    const src = { pile: 'found', i: f };
    if (!cards.length || !R.cardsAt(S, src).length) return;
    const goals = S.tab.map((_, i) => ({ pile: 'tab', i })).filter((dst) => R.legal(S, src, dst));
    const empty = goals.find(({ i }) => !S.tab[i].length);
    moves.push(...goals.filter((dst) => S.tab[dst.i].length || dst === empty).map((dst) => ({ src, dst })));
  });
  return moves;
}

const PATIENCE = 4000; // ms to look for a place to go back to. Then the nearest that it found has to do
/**
 * The last position in a game that it can still be won from: { n, moves }, its place in `past` (every position before the one
 * it's in, in order) and a way to win from there. Or null. It goes back in larger and larger steps until there's one, and then
 * looks nearer.
 */
function back(R, past) {
  const until = Date.now() + PATIENCE;
  let lost = past.length; // from here on, none was found
  let best = null;
  // look at one of them
  const look = (n) => {
    const { wins, moves } = hint(R, past[n]);
    if (wins) best = { n, moves };
    else lost = n;
  };
  for (let step = 1; lost && !best; step *= 2) look(Date.now() > until ? 0 : Math.max(0, lost - step));
  while (best && lost - best.n > 1 && Date.now() < until) look((best.n + lost) >> 1);
  return best;
}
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
  if (job === 'hint') return hint(R, ...args);
  if (job === 'back') return back(R, ...args);
  const result = R.jobs ? R.jobs[job](...args) : JOBS[job](R, ...args);
  if (result) return result;
  const [option, date] = args;
  return spareDeck(R, option, date && seedOf(`${date} ${kindOf(R, option)}`));
}
