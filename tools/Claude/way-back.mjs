// How long it takes the solver to find where a lost game could still be won (`back` in js/games/jobs.js), how far back that
// is, and how often a card that's taken back from a foundation is what wins. For changes to the hints or the solver.
//
//   node tools/Claude/way-back.mjs                every game, 12 lost games of each
//   node tools/Claude/way-back.mjs klondike 40    one game, and so many lost games
//
// A phone of some years ago needs about four times as long as this says.
import { KINDS } from '../../js/games/index.js';
import { shuffled } from '../../js/games/kit.js';
import { after } from '../../js/games/solver.js';
import { doJob } from '../../js/games/jobs.js';

const [which, count = 12] = process.argv.slice(2);
let seed = 7;
/** Random numbers that are the same every time. */
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
/** The one in the middle of a list of numbers. */
const middle = (list) => list.toSorted((a, b) => a - b)[list.length >> 1];

for (const { R, kind, option } of KINDS) {
  if (which && R.id !== which) continue;
  const took = [];
  const far = [];
  let down = 0;
  const begun = Date.now();
  for (let n = 0; n < 2000 && took.length < count && Date.now() - begun < 60000; n++) {
    let S = R.newState(shuffled(R.pack(option), 1000 + n), option);
    if (!doJob('hint', R.id, S).wins) continue;
    // play by chance, but always to the foundations first, until no way to win is found
    const past = [];
    for (let m = 0; m < 200; m++) {
      const all = R.moves(S);
      if (!all.length || R.isWon(S)) break;
      const home = all.filter(({ dst }) => dst?.pile === 'found');
      const from = home.length ? home : all;
      past.push(S);
      S = after(R, S, from[Math.floor(random() * from.length)]);
      if (m % 8 !== 7) continue;
      const { wins, moves } = doJob('hint', R.id, S);
      if (wins) {
        down += moves[0]?.src?.pile === 'found';
        continue;
      }
      const start = performance.now();
      const found = doJob('back', R.id, past);
      took.push(performance.now() - start);
      far.push(found ? past.length - found.n : Infinity);
      break;
    }
  }
  if (!took.length) console.log(`${kind.padEnd(16)} no game was lost`);
  else
    console.log(
      `${kind.padEnd(16)} ${took.length} lost games: ${middle(took).toFixed(0)} ms (${Math.max(...took).toFixed(0)} at most), ` +
        `${middle(far)} moves back (${Math.max(...far)} at most), a card taken back won ${down} times`
    );
}
