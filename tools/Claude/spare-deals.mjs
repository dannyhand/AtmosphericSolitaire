// Finds a game's own deals (`spares` in its file), for when the solver has none to give (js/games/jobs.js): easy ones, that
// hints also win quickly. Prints their seeds. They have to be found again when the cards are shuffled another way, or dealt
// another way (tests/games.mjs says so).
//
//   node tools/Claude/spare-deals.mjs                 12 of every kind of game, in a few seconds
//   node tools/Claude/spare-deals.mjs golf            only this kind
//   node tools/Claude/spare-deals.mjs spider-4 40     40 of them: with four suits, they stand in more often
import { KINDS } from '../../js/games/index.js';
import { shuffled } from '../../js/games/kit.js';
import { isEasy, solve } from '../../js/games/solver.js';
import { blindWin, solveDeck } from '../../js/solver.js';

const [name, many = 12] = process.argv.slice(2);
const kinds = KINDS.filter((k) => !name || k.kind === name);
if (!kinds.length) {
  console.error(`Which game? ${KINDS.map((k) => k.kind).join(', ')}`);
  process.exit(1);
}
/** Is a deck easy, and does the solver win it before it has tried many positions? */
function isGood(R, option, deck) {
  if (R.id === 'klondike') return blindWin(deck, option) && solveDeck(deck, option, 5000);
  const S = R.newState(deck, option);
  // (where no simple player wins, an easy deal is one that the solver doesn't have to look for)
  return (R.budget?.('easy', option) || isEasy(R, S)) && !!solve(R, S, 2500);
}
for (const { R, option, kind } of kinds) {
  const seeds = [];
  for (let seed = 1; seeds.length < many; seed++)
    if (isGood(R, option, shuffled(R.pack(option), seed))) seeds.push(seed);
  console.log(`${kind.padEnd(12)} [${seeds.join(', ')}]`);
}
