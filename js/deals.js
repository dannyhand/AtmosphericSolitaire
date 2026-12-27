// Where decks come from: random, proved winnable, easy, or the Daily Deal. The
// slow ones are worked out ahead in a worker, so New Game doesn't wait.
import { Store } from './storage.js';
import { newDeck } from './rules.js';
import { whenIdle } from './idle.js';
import { solveJob } from './solver-jobs.js';

/** A solver on a thread of its own. Without workers (an old browser) it runs on the page. */
function makeSolver() {
  let worker = null;
  let count = 0;
  const waiting = new Map(); // id -> { job, args, done }
  // do a job on the page itself
  const runHere = ({ job, args, done }) =>
    setTimeout(() => {
      let result = null;
      try {
        result = solveJob(job, args);
      } catch {
        /* no answer: the game carries on without one */
      }
      done(result);
    }, 0);
  // start the worker, for the first job
  const start = () => {
    try {
      worker = new Worker(new URL('./solver-worker.js', import.meta.url), { type: 'module' });
      worker.onmessage = ({ data }) => {
        waiting.get(data.id)?.done(data.result);
        waiting.delete(data.id);
      };
      worker.onerror = () => {
        worker = false;
        waiting.forEach(runHere);
        waiting.clear();
      };
    } catch {
      worker = false;
    }
  };
  return (job, args) =>
    new Promise((done) => {
      if (worker === null) start();
      if (!worker) return runHere({ job, args, done });
      waiting.set(++count, { job, args, done });
      worker.postMessage({ id: count, job, args });
    });
}
// hints have one to themselves, so they never wait for a deal being worked out
const dealer = makeSolver();
const helper = makeSolver();
/** Ask the solver to do a job (js/solver-jobs.js). A promise of its answer. */
export const ask = (job, ...args) => (job === 'hint' ? helper : dealer)(job, args);

const PATIENCE = 400; // ms that a player waits for a deal at most
const ready = {}; // the next deal of each kind, on its way
let later = 0; // the timer for starting on the next one
/** Have the next deal of this kind ('any', 'winnable' or 'easy') worked out ahead. */
export function prepareDeal(kind, draw) {
  clearTimeout(later);
  if (kind !== 'any') ready[kind + draw] ??= ask(kind, draw);
}

/** An easy deck, worked out here and now: that takes a few ms at most. */
const standIn = (draw) => solveJob('easy', [draw]) ?? newDeck();

/**
 * A new deck of this kind. Most winnable ones take the solver a few milliseconds, but some take
 * seconds on a slow phone. If it isn't ready in time, an easy one stands in, as those can be won
 * too. The solver starts on the next one when this deal is over: it would slow the cards down.
 */
export async function takeDeal(kind, draw) {
  if (kind === 'any') return newDeck();
  prepareDeal(kind, draw);
  const late = new Promise((done) => setTimeout(done, PATIENCE, 'late'));
  const deck = await Promise.race([ready[kind + draw], late]);
  if (deck === 'late') return standIn(draw); // (the other one will do for the next deal)
  ready[kind + draw] = null;
  later = setTimeout(() => whenIdle(() => prepareDeal(kind, draw)), 3000);
  return deck ?? standIn(draw);
}

/** Today's date, as in 2027-01-31. */
export function today() {
  const d = new Date();
  // with a zero in front if it needs one
  const two = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

const dailies = new Map(); // date and draw -> that Daily Deal, on its way
/** Today's deal: { date, deck }. The same for everyone, and always winnable. */
export function dailyDeal(draw) {
  const date = today();
  const key = `${date}-${draw}`;
  if (!dailies.has(key)) dailies.set(key, findDaily(date, draw));
  return dailies.get(key);
}
/** Find it: from the last time it was worked out, or by asking the solver. */
async function findDaily(date, draw) {
  // what's kept of this date: { date, 1: its Draw 1 deck, 3: its Draw 3 deck }
  const saved = () => {
    const d = Store.get('daily', null);
    return d?.date === date ? d : { date };
  };
  if (saved()[draw]) return { date, deck: saved()[draw] };
  const deck = await ask('daily', date, draw);
  if (deck) Store.set('daily', { ...saved(), [draw]: deck });
  else dailies.delete(`${date}-${draw}`); // (the solver failed: it's asked again next time)
  return { date, deck };
}
