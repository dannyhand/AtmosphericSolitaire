// Where decks come from: random, proved winnable, easy, or the Daily Deal. The
// slow ones are worked out ahead in a worker, so New Game doesn't wait.
import { Store } from './storage.js';
import { newDeck } from './rules.js';
import { solveJob } from './solver-jobs.js';

let worker = null;
let count = 0;
const waiting = new Map(); // id -> { job, args, done }

/** Without a worker (an old browser), the solver runs on the page. */
function runHere({ job, args, done }) {
  setTimeout(() => {
    let result = null;
    try {
      result = solveJob(job, args);
    } catch {
      /* no answer */
    }
    done(result);
  }, 0);
}

export function ask(job, ...args) {
  return new Promise((done) => {
    if (worker === null) {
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
    }
    if (!worker) return runHere({ job, args, done });
    waiting.set(++count, { job, args, done });
    worker.postMessage({ id: count, job, args });
  });
}

const ready = {}; // the next deal of each kind, on its way
export function prepareDeal(kind, draw) {
  if (kind !== 'any') ready[kind + draw] ??= ask(kind, draw);
}

export async function takeDeal(kind, draw) {
  if (kind === 'any') return newDeck();
  prepareDeal(kind, draw);
  const deck = await ready[kind + draw];
  ready[kind + draw] = null;
  prepareDeal(kind, draw);
  return deck || newDeck();
}

export function today() {
  const d = new Date();
  const two = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

/** Today's deal: the same for everyone, and always winnable. */
export async function dailyDeal(draw) {
  const date = today();
  const saved = Store.get('daily', null);
  if (saved?.date === date && saved[draw]) return { date, deck: saved[draw] };
  const deck = await ask('daily', date, draw);
  if (deck) Store.set('daily', { ...(saved?.date === date ? saved : { date }), [draw]: deck });
  return { date, deck };
}
