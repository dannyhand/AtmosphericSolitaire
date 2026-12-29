// How many random deals of a game can be won, as far as the solver finds out, and how long it takes. For GAMES.md, and for
// trying out a new game: its rules may be too hard, or its `rate` and `stage` not good enough for the solver yet.
//
//   node tools/Claude/odds.mjs scorpion                     1,000 deals, with 100,000 positions for each at most
//   node tools/Claude/odds.mjs canfield spider-4            of several kinds (all of them without any, which takes an hour)
//   node tools/Claude/odds.mjs golf --deals 200 --budget 6000    fewer deals, and only as many positions as a new deal gets
//
// won: it found a way. lost: there's surely none, among the moves worth trying. The rest it doesn't know. easy: a simple
// player wins them, who never thinks ahead (Baby Mode deals those).
import { performance } from 'node:perf_hooks';
import { KINDS } from '../../js/games/index.js';
import { shuffled } from '../../js/games/kit.js';
import { easyWay, search } from '../../js/games/solver.js';
import { blindWin, solveDeck } from '../../js/solver.js';

const args = process.argv.slice(2);
/** The number after an option, which is taken out of the arguments. */
function numberOf(option, otherwise) {
  const k = args.indexOf(option);
  return k < 0 ? otherwise : Number(args.splice(k, 2)[1]);
}
const deals = numberOf('--deals', 1000);
const budget = numberOf('--budget', 100000);
const unknown = args.filter((name) => !KINDS.some(({ kind }) => kind === name));
if (unknown.length) {
  console.error(`No game called ${unknown}. There are ${KINDS.map(({ kind }) => kind).join(', ')}`);
  process.exit(1);
}

/** What becomes of one deal: { win, lost, easy }. (Klondike has a solver of its own, which never says that one is lost.) */
function tryDeal(R, option, deck) {
  if (R.jobs) return { win: solveDeck(deck, option, budget), easy: blindWin(deck, option) };
  const S = R.newState(deck, option);
  return { ...search(R, S, budget), easy: easyWay(R, S) };
}

for (const { R, option, kind } of KINDS.filter((k) => !args.length || args.includes(k.kind))) {
  const count = { win: 0, lost: 0, easy: 0 };
  const start = performance.now();
  for (let seed = 1; seed <= deals; seed++) {
    const found = tryDeal(R, option, shuffled(R.pack(option), seed));
    for (const what in count) if (found[what]) count[what]++;
  }
  // a number of deals as a share of them all
  const share = (n) => `${((n / deals) * 100).toFixed(1)}%`;
  const ms = (performance.now() - start) / deals;
  console.log(
    `${kind.padEnd(16)} won ${share(count.win).padStart(6)}   lost ${share(count.lost).padStart(6)}   easy ${share(count.easy).padStart(6)}   ${ms.toFixed(1)} ms a deal`
  );
}
