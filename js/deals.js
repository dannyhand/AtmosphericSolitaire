// Where decks come from: random, proved winnable, easy, or the Daily Deal. The
// slow ones are worked out ahead in a worker, so New Game doesn't wait.
import { Store } from './storage.js';
import { newDeck } from './rules.js';
import { solveJob } from './solver-jobs.js';

/** A solver on a thread of its own. Without workers (an old browser) it runs on the page. */
function makeSolver() {
  let worker = null;
  let count = 0;
  const waiting = new Map(); // id -> { job, args, done }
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
export const ask = (job, ...args) => (job === 'hint' ? helper : dealer)(job, args);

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

const dailies = new Map(); // date and draw -> that Daily Deal, on its way
/** Today's deal: { date, deck }. The same for everyone, and always winnable. */
export function dailyDeal(draw) {
  const date = today();
  const key = `${date}-${draw}`;
  if (!dailies.has(key)) dailies.set(key, findDaily(date, draw));
  return dailies.get(key);
}
async function findDaily(date, draw) {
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
