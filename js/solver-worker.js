// Runs the solver on a thread of its own, so the game never waits for it.
import { solveJob } from './solver-jobs.js';

/** Do a job from js/deals.js, and send back what came of it. */
onmessage = ({ data: { id, job, args } }) => {
  let result = null;
  try {
    result = solveJob(job, args);
  } catch {
    /* no answer: the game carries on without one */
  }
  postMessage({ id, result });
};
