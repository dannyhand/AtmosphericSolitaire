// Would the tests notice a mistake in a game's rules? It makes one small mistake after another in a copy of them (a < that was
// a <=, a 2 instead of a 1, a condition turned round), runs tests/games.mjs on each (and tests/rules.mjs for Klondike), and
// lists the ones that nobody noticed. For after adding a game, or changing its rules or their tests.
//   node tools/Claude/mistakes.mjs golf pyramid     in the rules of these games (or of all, without any)
//   node tools/Claude/mistakes.mjs kit              in what they share (js/games/kit.js)
//   node tools/Claude/mistakes.mjs --every 5        only every fifth of the mistakes, as it takes long: about 10 minutes a game
//
// One that's listed isn't always a hole in the tests: some changes make no difference. Look at each.
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GAMES } from '../../js/games/index.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const args = process.argv.slice(2);
/** The number after an option, which is taken out of the arguments. */
function numberOf(option, otherwise) {
  const k = args.indexOf(option);
  return k < 0 ? otherwise : Number(args.splice(k, 2)[1]);
}
const every = numberOf('--every', 1);
const atOnce = numberOf('--at-once', os.cpus().length);

// where the rules are: the file, and the headings that they're between
const HEADING = /^\/\/ -{8,} (.*?) -{8,}$/;
const PLACES = {
  klondike: ['js/rules.js', 'moving cards', null],
  kit: ['js/games/kit.js', 'piles', 'where the piles lie'],
};
/** The same for any game. */
const placeOf = (id) =>
  PLACES[id] ?? [`js/games/${id}.js`, 'the rules', 'for hints, easy deals and the solver'];

// what a mistake looks like: [what is there, what there could be instead]
const SWAPS = [
  [/ === /g, ' !== '],
  [/ !== /g, ' === '],
  [/ < /g, ' <= '],
  [/ > /g, ' >= '],
  [/ <= /g, ' < '],
  [/ >= /g, ' > '],
  [/ && /g, ' || '],
  [/ \|\| /g, ' && '],
  [/ \+ /g, ' - '],
  [/ - /g, ' + '],
  [/ \+= /g, ' -= '],
  [/(?<![\w.'])\d+(?![\w'])/g, (n) => String(Number(n) + 1)],
  [/\btrue\b/g, 'false'],
  [/\bfalse\b/g, 'true'],
  [/(?<=[ (,[])!(?=[\w(])/g, ''],
  [/\bevery\(/g, 'some('],
  [/\bsome\(/g, 'every('],
];

/** The games that use a game's rules: itself, and those whose files take something from its own. */
const usersOf = (id) =>
  Object.keys(GAMES).filter(
    (other) =>
      other === id || fs.readFileSync(`${ROOT}js/games/${other}.js`, 'utf8').includes(`from './${id}.js'`)
  );

/** All the mistakes that could be made in a part of a file: a list of { file, line, was, now }. */
function mistakesIn([file, from, to]) {
  const lines = fs.readFileSync(ROOT + file, 'utf8').split('\n');
  const all = [];
  let inside = false;
  lines.forEach((was, line) => {
    const heading = HEADING.exec(was)?.[1];
    if (heading) inside = heading === from || (inside && heading !== to);
    if (!inside || /^\s*(\/\/|\/?\*)/.test(was)) return;
    const code = was.replace(/\/\/ .*$/, '');
    for (const [there, instead] of SWAPS)
      for (const found of code.matchAll(there)) {
        const other = typeof instead === 'function' ? instead(found[0]) : instead;
        const now = was.slice(0, found.index) + other + was.slice(found.index + found[0].length);
        all.push({ file, line, was, now });
      }
  });
  return all;
}

/** A copy of the repo, to make mistakes in. */
function copyOfGame() {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'mistakes-'));
  for (const what of fs.readdirSync(ROOT))
    if (what !== '.git') fs.cpSync(ROOT + what, path.join(folder, what), { recursive: true });
  // (it goes away at the end)
  process.on('exit', () => fs.rmSync(folder, { recursive: true, force: true }));
  return folder;
}
/** Run a test in this copy. Says what it finds, or null. */
function run(folder, ...test) {
  // (a mistake can also make a game go on for ever, or take up more and more memory)
  const how = { cwd: folder, timeout: 300000, maxBuffer: 1e8 };
  return new Promise((done) => {
    execFile('node', ['--max-old-space-size=1500', ...test], how, (error, _, said) =>
      done(error ? (/(?:Assertion)?Error[^\n]*: ([^\n]*)/.exec(said)?.[1] ?? 'it never ends') : null)
    );
  });
}
/** Do the tests notice this mistake, made in this copy? */
async function noticed(folder, id, { file, line, now }) {
  const there = path.join(folder, file);
  const right = fs.readFileSync(there, 'utf8');
  const lines = right.split('\n');
  lines[line] = now;
  fs.writeFileSync(there, lines.join('\n'));
  const found =
    (id === 'klondike' && (await run(folder, 'tests/rules.mjs'))) ||
    (await run(folder, 'tests/games.mjs', ...(id === 'kit' ? [] : usersOf(id))));
  fs.writeFileSync(there, right);
  return !!found;
}

const folders = Array.from({ length: atOnce }, copyOfGame);
let missed = 0;
for (const id of args.length ? args : [...Object.keys(GAMES), 'kit']) {
  const mistakes = mistakesIn(placeOf(id)).filter((_, n) => n % every === 0);
  const queue = mistakes.slice();
  const unnoticed = [];
  /** Try one mistake after another in a copy, until there are none left. */
  const work = async (folder) => {
    for (let one = queue.shift(); one; one = queue.shift())
      if (!(await noticed(folder, id, one))) unnoticed.push(one);
  };
  await Promise.all(folders.map(work));
  console.log(
    `${id}: ${mistakes.length - unnoticed.length} of ${mistakes.length} mistakes were noticed${unnoticed.length ? '. Not these:' : ''}`
  );
  for (const { file, line, was, now } of unnoticed.sort((a, b) => a.line - b.line))
    console.log(`  ${file}:${line + 1}\n    was ${was.trim()}\n    now ${now.trim()}`);
  missed += unnoticed.length;
}
process.exitCode = missed ? 1 : 0;
