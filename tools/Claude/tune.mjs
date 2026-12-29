// Looks for better numbers in a game's `rate`, which says how far a position is from being won. The solver tries the
// nearest ones first, so they decide how many deals it wins. For a new game, when tools/Claude/odds.mjs says that it
// doesn't win many.
//
//   node tools/Claude/tune.mjs forty-thieves                        40 tries, with 60 deals each
//   node tools/Claude/tune.mjs scorpion --tries 200 --deals 150     for longer
//   node tools/Claude/tune.mjs golf --budget 20000                  with more positions for each deal than a new one gets
//   node tools/Claude/tune.mjs yukon --function disorder            the numbers in another function: one of js/games/kit.js
//
// It works on copies: the game stays as it is. In each try it changes one or two of the numbers that something is multiplied
// with, or that are added or taken off by themselves, and keeps what wins more deals, or as many with less work. In the end
// it plays other deals with the best ones, as some are only good for those that they were found with.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const args = process.argv.slice(2);
/** What comes after an option, which is taken out of the arguments. */
function valueOf(option, otherwise) {
  const k = args.indexOf(option);
  return k < 0 ? otherwise : args.splice(k, 2)[1];
}
const tries = Number(valueOf('--tries', 40));
const deals = Number(valueOf('--deals', 60));
const budget = Number(valueOf('--budget', 6000));
const name = valueOf('--function', 'rate');
const [id] = args;
if (!id || !fs.existsSync(path.join(ROOT, `js/games/${id}.js`))) {
  console.error('Which game? By the name of its file in js/games/, such as forty-thieves');
  process.exit(1);
}

// the function is in the game's own file, or in kit.js
const START = new RegExp(`export (?:const|function) ${name}\\b`);
const file = [`${id}.js`, 'kit.js'].find((f) =>
  START.test(fs.readFileSync(path.join(ROOT, 'js/games', f), 'utf8'))
);
if (!file) {
  console.error(`There's no function called ${name} in ${id}.js or kit.js`);
  process.exit(1);
}
const source = fs.readFileSync(path.join(ROOT, 'js/games', file), 'utf8');
const from = source.search(START);
// (it ends where the next line begins that isn't a part of it any more)
const to = from + source.slice(from).search(/\n(?=\/|export|const|function|import)/);
const NUMBER = /(?<=\* )\d+(?:\.\d+)?|\d+(?:\.\d+)?(?= \*)|(?<=[+-]= )\d+(?:\.\d+)?(?=;)/g;
const text = source.slice(from, to);
const first = (text.match(NUMBER) ?? []).map(Number);
if (!first.length) {
  console.error(`There's no number to change in ${name}, as it's written in ${file}:\n${text}`);
  process.exit(1);
}

const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'tune-'));
process.on('exit', () => fs.rmSync(folder, { recursive: true, force: true }));
let copies = 0;
/** The game with other numbers in that function: { R, search, shuffled }, from a copy of its own. */
async function withNumbers(numbers) {
  const copy = path.join(folder, String(++copies));
  fs.cpSync(path.join(ROOT, 'js'), path.join(copy, 'js'), { recursive: true });
  fs.symlinkSync(path.join(ROOT, 'themes'), path.join(copy, 'themes'));
  let k = 0;
  const changed = text.replace(NUMBER, () => String(numbers[k++]));
  fs.writeFileSync(path.join(copy, 'js/games', file), source.slice(0, from) + changed + source.slice(to));
  // one of its modules
  const load = (f) => import(pathToFileURL(path.join(copy, 'js/games', f)).href);
  const [R, { search }, { shuffled }] = await Promise.all([`${id}.js`, 'solver.js', 'kit.js'].map(load));
  return { R, search, shuffled };
}
/** How well the solver does with these numbers, on `many` deals from this seed on: { won, work }. work: how many positions it took. */
async function play(numbers, seed, many) {
  const { R, search, shuffled } = await withNumbers(numbers);
  const option = R.option?.values.at(-1) ?? null; // (the hardest there is)
  let won = 0;
  let work = 0;
  // (it asks for the moves once for each position)
  const counted = (ways) => (S) => (work++, ways(S));
  const Q = { ...R, moves: counted(R.moves), ...(R.ways && { ways: counted(R.ways) }) };
  for (let n = 0; n < many; n++)
    if (search(Q, R.newState(shuffled(R.pack(option), seed + n), option), budget).win) won++;
  return { won, work };
}
/** Is one result better than another? (A little less work alone is only chance.) */
const isBetter = (a, b) => a.won > b.won || (a.won === b.won && a.work < b.work * 0.97);
/** A result, to print it. */
const say = (numbers, { won, work }, many) =>
  `${numbers.join(', ').padEnd(first.length * 6)} won ${won} of ${many}, with ${Math.round(work / many)} positions a deal`;

let best = first;
let result = await play(first, 1, deals);
console.log(`The numbers in ${name} (${file}):\n${text}\n\nas they are: ${say(first, result, deals)}`);
const tried = new Set([String(first)]);
for (let n = 0; n < tries; n++) {
  const numbers = best.slice();
  for (let k = 1 + Math.floor(Math.random() * 2); k; k--) {
    const at = Math.floor(Math.random() * numbers.length);
    const by = [0, 0.5, 0.7, 0.85, 1.2, 1.5, 2, 3][Math.floor(Math.random() * 8)];
    // (one that has come down to nothing may come back)
    numbers[at] = Math.round((numbers[at] || 1) * by * 20) / 20;
  }
  if (tried.has(String(numbers))) continue;
  tried.add(String(numbers));
  const now = await play(numbers, 1, deals);
  if (!isBetter(now, result)) continue;
  [best, result] = [numbers, now];
  console.log(`better:      ${say(best, result, deals)}`);
}
if (best === first) console.log('None did better.');
else {
  console.log(`\nand with ${deals * 2} other deals:`);
  for (const [what, numbers] of [
    ['as they are:', first],
    ['the best:   ', best],
  ])
    console.log(`${what} ${say(numbers, await play(numbers, 100000, deals * 2), deals * 2)}`);
}
