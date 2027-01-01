// Where decks come from, for any of the games: random, proved winnable, easy, or the Daily
// Deal. The slow ones are worked out ahead in a worker, so New Game doesn't wait.
import { Store } from '../storage.js';
import { whenIdle } from '../idle.js';
import { anySeed, isDeck, shuffled } from './kit.js';
import { kindOf } from './index.js';
import { doJob, spareDeck } from './jobs.js';

/** A solver on a thread of its own. Without workers (an old browser) it runs on the page. */
function makeSolver() {
  let worker = null;
  let count = 0;
  const waiting = new Map(); // id -> { job, done }
  // do a job on the page itself
  const runHere = ({ job, done }) =>
    setTimeout(() => {
      let result = null;
      try {
        result = doJob(...job);
      } catch {
        /* no answer: the game carries on without one */
      }
      done(result);
    }, 0);
  // start the worker, for the first job
  const start = () => {
    try {
      worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
      // the answer to a job
      worker.onmessage = ({ data }) => {
        waiting.get(data.id)?.done(data.result);
        waiting.delete(data.id);
      };
      // it can't be loaded, or broke down: the page does what's waiting, and all that comes
      worker.onerror = () => {
        worker = false;
        waiting.forEach(runHere);
        waiting.clear();
      };
    } catch {
      worker = false;
    }
  };
  // what does the jobs (see js/games/jobs.js): it gives a promise of the answer
  return (...job) =>
    new Promise((done) => {
      if (worker === null) start();
      if (!worker) return runHere({ job, done });
      waiting.set(++count, { job, done });
      worker.postMessage({ id: count, job });
    });
}
// hints have one to themselves, so they never wait for a deal being worked out
const dealer = makeSolver();
const helper = makeSolver();
const finder = makeSolver(); // (and the next hint doesn't wait for this either)
/** Ask the solver to do a job (js/games/jobs.js) for a game (its id). A promise of its answer. */
export const ask = (job, id, ...args) =>
  ({ hint: helper, back: finder })[job]?.(job, id, ...args) ?? dealer(job, id, ...args);

const PATIENCE = 400; // ms that a player waits for a deal at most
const ready = {}; // the next deal of each kind, on its way
let later = 0; // the timer for starting on the next one
/** What a kind of deal is kept under: 'winnable spider-2', for one. */
const nameOf = (kind, R, option) => `${kind} ${kindOf(R, option)}`;
/** Have the next deal of this kind ('any', 'winnable' or 'easy') worked out ahead. */
export function prepareDeal(kind, R, option) {
  clearTimeout(later);
  if (kind !== 'any') ready[nameOf(kind, R, option)] ??= ask(kind, R.id, option);
}

/**
 * A deck that can be won, here and now: an easy one, which takes a few ms, or one of the game's own where the
 * solver has to look for those too.
 */
const standIn = (R, option) =>
  R.budget?.('easy', option) ? spareDeck(R, option) : doJob('easy', R.id, option);

/**
 * A new deck of this kind. Most winnable ones take the solver a few milliseconds, but some take
 * seconds on a slow phone. If it isn't ready in time, an easy one stands in, as those can be won
 * too. The solver starts on the next one when this deal is over: it would slow the cards down.
 */
export async function takeDeal(kind, R, option) {
  if (kind === 'any') return shuffled(R.pack(option), anySeed());
  prepareDeal(kind, R, option);
  const name = nameOf(kind, R, option);
  const late = new Promise((done) => setTimeout(done, PATIENCE, 'late'));
  const deck = await Promise.race([ready[name], late]);
  if (deck === 'late') return standIn(R, option); // (the other one will do for the next deal)
  ready[name] = null;
  later = setTimeout(() => whenIdle(() => prepareDeal(kind, R, option)), 3000);
  return deck ?? spareDeck(R, option); // (the solver failed)
}

/** A day's date, as in 2027-01-31. */
export function dateOf(d) {
  // with a zero in front if it needs one
  const two = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

const dailies = new Map(); // date and game -> that Daily Deal, on its way
/** Today's date. */
export const today = () => dateOf(new Date());
/**
 * The deal of a day (today's, or that of an earlier date) for a game: { date, deck }. The same for everyone, and always
 * winnable. No deck: the solver failed.
 */
export function dailyDeal(R, option, date = today()) {
  const key = `${date} ${kindOf(R, option)}`;
  if (!dailies.has(key)) dailies.set(key, findDaily(R, option, date, key));
  return dailies.get(key);
}
/** Find it: from the last time it was worked out, or by asking the solver. */
async function findDaily(R, option, date, key) {
  const kind = kindOf(R, option);
  // what's kept of this date: { date, and each game's deck under its kind }. (Only today's are kept)
  const saved = () => {
    const d = Store.get('daily', null);
    return d?.date === date ? d : { date };
  };
  if (isDeck(R, option, saved()[kind])) return { date, deck: saved()[kind] };
  // (if the solver fails, it's asked once more now, and then again the next time)
  const find = () => ask('daily', R.id, option, date);
  const deck = (await find()) ?? (await find());
  if (!deck) dailies.delete(key);
  else if (date === today()) Store.set('daily', { ...saved(), [kind]: deck });
  return { date, deck };
}
