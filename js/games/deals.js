// Where decks come from, for any of the games: random, proved winnable, easy, or the Daily
// Deal. It's js/deals.js with the game as one more thing to say. The slow ones are worked out
// ahead in a worker, so New Game doesn't wait.
import { Store } from '../storage.js';
import { whenIdle } from '../idle.js';
import { anySeed, shuffled } from './kit.js';
import { kindOf } from './index.js';
import { doJob } from './jobs.js';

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
/** Ask the solver to do a job (js/games/jobs.js) for a game (its id). A promise of its answer. */
export const ask = (job, id, ...args) => (job === 'hint' ? helper : dealer)(job, id, ...args);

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

/** Any deck at all. */
const anyDeck = (R, option) => shuffled(R.pack(option), anySeed());
/**
 * A deck that can be won, here and now: an easy one, which takes a few ms, or one of the game's own
 * `spares` where easy ones are too rare for that.
 */
function standIn(R, option) {
  const seeds = R.spares?.[option];
  if (seeds) return shuffled(R.pack(option), seeds[Math.floor(Math.random() * seeds.length)]);
  return doJob('easy', R.id, option) ?? anyDeck(R, option);
}

/**
 * A new deck of this kind. Most winnable ones take the solver a few milliseconds, but some take
 * seconds on a slow phone. If it isn't ready in time, an easy one stands in, as those can be won
 * too. The solver starts on the next one when this deal is over: it would slow the cards down.
 */
export async function takeDeal(kind, R, option) {
  if (kind === 'any') return anyDeck(R, option);
  prepareDeal(kind, R, option);
  const name = nameOf(kind, R, option);
  const late = new Promise((done) => setTimeout(done, PATIENCE, 'late'));
  const deck = await Promise.race([ready[name], late]);
  if (deck === 'late') return standIn(R, option); // (the other one will do for the next deal)
  ready[name] = null;
  later = setTimeout(() => whenIdle(() => prepareDeal(kind, R, option)), 3000);
  return deck ?? standIn(R, option);
}

/** Today's date, as in 2027-01-31. */
export function today() {
  const d = new Date();
  // with a zero in front if it needs one
  const two = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

const dailies = new Map(); // date and game -> that Daily Deal, on its way
/** Today's deal of a game: { date, deck }. The same for everyone, and always winnable. */
export function dailyDeal(R, option) {
  const date = today();
  const key = `${date} ${kindOf(R, option)}`;
  if (!dailies.has(key)) dailies.set(key, findDaily(R, option, date, key));
  return dailies.get(key);
}
/** Find it: from the last time it was worked out, or by asking the solver. */
async function findDaily(R, option, date, key) {
  const kind = kindOf(R, option);
  // what's kept of this date: { date, and each game's deck under its kind }
  const saved = () => {
    const d = Store.get('daily', null);
    return d?.date === date ? d : { date };
  };
  if (saved()[kind]) return { date, deck: saved()[kind] };
  const deck = await ask('daily', R.id, option, date);
  if (deck) Store.set('daily', { ...saved(), [kind]: deck });
  else dailies.delete(key); // (the solver failed: it's asked again next time)
  return { date, deck };
}
