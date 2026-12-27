// Finds deals that stand in when the solver isn't ready in time (standIn in js/games/deals.js), for a
// kind of game in which easy ones are too rare to find one on the spot. Prints their seeds, for `spares`
// in the game's file. They have to be found again when the cards are shuffled another way, or dealt
// another way (tests/games.mjs says so).
//
//   node tools/Claude/spare-deals.mjs spider-4              40 of them, about a minute
//   node tools/Claude/spare-deals.mjs spider-4 60 2500      60, each solved within 2500 positions
import { KINDS } from '../../js/games/index.js';
import { shuffled } from '../../js/games/kit.js';
import { solve } from '../../js/games/solver.js';

const [name, many = 40, budget = 2500] = process.argv.slice(2);
const kind = KINDS.find((k) => k.kind === name && !k.R.jobs);
if (!kind) {
  console.error(
    `Which game? ${KINDS.filter((k) => !k.R.jobs)
      .map((k) => k.kind)
      .join(', ')}`
  );
  process.exit(1);
}
const { R, option } = kind;
const seeds = [];
for (let seed = 1; seeds.length < many; seed++)
  if (solve(R, R.newState(shuffled(R.pack(option), seed), option), +budget)) seeds.push(seed);
console.log(`${option}: [${seeds.join(', ')}],`);
