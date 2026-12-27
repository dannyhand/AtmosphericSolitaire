// Runs the solver on a thread of its own, so the game never waits for it. (js/solver-worker.js
// does the same for Klondike alone.)
import { doJob } from './jobs.js';

/** Do a job from js/games/deals.js, and send back what came of it. */
onmessage = ({ data: { id, job } }) => {
  let result = null;
  try {
    result = doJob(...job);
  } catch {
    /* no answer: the game carries on without one */
  }
  postMessage({ id, result });
};
