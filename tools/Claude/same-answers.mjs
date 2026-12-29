// Does the solver still answer the same as in another version of the game? It compares Daily Deals, ways to win, easy deals
// and hints, in every kind of game that both have. For after a change to what the games share (js/games/kit.js, solver.js)
// that should make no difference: a Daily Deal that comes out another way isn't the same for everybody any more.
//
//   node tools/Claude/same-answers.mjs           compared with main, as it was last fetched (a minute or two)
//   node tools/Claude/same-answers.mjs v0.1.3    compared with another version
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const [ref = 'origin/main'] = process.argv.slice(2);

/** The game as it was in another version, in a folder that goes away at the end. */
function copyOf(version) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'answers-'));
  process.on('exit', () => fs.rmSync(folder, { recursive: true, force: true }));
  const file = path.join(folder, 'game.tar');
  execFileSync('git', ['-C', ROOT, 'archive', '-o', file, version]);
  execFileSync('tar', ['-xf', file, '-C', folder]);
  return folder;
}
/** The solver of the game in this folder: { kinds, answers }. answers gives those for a kind of game: { what: answer }. */
async function solverIn(folder) {
  // one of its modules
  const load = (file) => import(pathToFileURL(path.join(folder, 'js/games', file)).href);
  const [{ KINDS }, { doJob }, { isEasy, solve }, { shuffled }] = await Promise.all(
    ['index.js', 'jobs.js', 'solver.js', 'kit.js'].map(load)
  );
  // what it answers for a kind of game
  const answers = ({ R, option }) => {
    const all = {};
    for (let day = 1; day <= 20; day++)
      all[`the Daily Deal of January ${day}`] = doJob(
        'daily',
        R.id,
        option,
        `2027-01-${String(day).padStart(2, '0')}`
      );
    for (let seed = 500; seed < 540; seed++) {
      const S = R.newState(shuffled(R.pack(option), seed), option);
      if (seed < 512) all[`the hint in deal ${seed}`] = doJob('hint', R.id, S);
      if (!R.jobs) all[`how deal ${seed} is won`] = [solve(R, S, 3000), isEasy(R, S)];
    }
    return all;
  };
  return { kinds: new Map(KINDS.map((k) => [k.kind, k])), answers };
}

const [before, now] = [await solverIn(copyOf(ref)), await solverIn(ROOT)];
let others = 0;
for (const [name, kind] of now.kinds) {
  if (!before.kinds.has(name)) {
    console.log(`${name.padEnd(16)} is new`);
    continue;
  }
  const was = before.answers(before.kinds.get(name));
  const is = now.answers(kind);
  const changed = Object.keys(is).filter((what) => JSON.stringify(is[what]) !== JSON.stringify(was[what]));
  others += changed.length;
  console.log(
    `${name.padEnd(16)} ${changed.length ? `${changed.length} of ${Object.keys(is).length} answers are others: ${changed.slice(0, 4).join(', ')}` : 'the same'}`
  );
}
process.exitCode = others ? 1 : 0;
