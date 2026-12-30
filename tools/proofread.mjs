// The texts of the game with all their languages below each other, to proofread them.
//
//   node tools/proofread.mjs canfield say       those that belong to these: the part of the key before the first dot
//   node tools/proofread.mjs --since main       only what's new or has changed since then (as it was last fetched)
//   node tools/proofread.mjs                    all of them
//   node tools/proofread.mjs --list fil         a numbered list of all of them in one language, below the English, to send to
//                                               somebody who speaks it. The themes' names come last
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { LANGUAGES } from '../js/i18n.js';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const args = process.argv.slice(2);
const at = args.indexOf('--since');
const since = at < 0 ? null : args.splice(at, 2)[1];
if (at >= 0 && !since) {
  console.error('Since when? A branch, tag or commit, such as main');
  process.exit(1);
}

/** The texts in a language now: key -> text. */
const textsOf = async (tag) => (await import(`../js/i18n/${tag}.js`)).default;
/** Those there were in another version, or none if it didn't have the language yet. */
async function textsIn(version, tag) {
  // git, which may have nothing to say
  const git = (...command) => {
    try {
      return execFileSync('git', ['-C', ROOT, ...command], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      });
    } catch {
      return '';
    }
  };
  const ref = git('rev-parse', '-q', '--verify', `origin/${version}`) ? `origin/${version}` : version;
  if (!git('rev-parse', '-q', '--verify', ref)) throw new Error(`There's no version called ${version}`);
  const code = git('show', `${ref}:js/i18n/${tag}.js`);
  if (!code) return {};
  return (await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`)).default;
}

/** The list for somebody who speaks a language (its tag). */
async function listFor(tag) {
  // a text, with all of its forms if it has several
  const plain = (text) => (typeof text === 'string' ? text : [...new Set(Object.values(text))].join(' / '));
  const pairs = [];
  for (const folder of ['js/i18n', 'themes/names']) {
    const [english, own] = await Promise.all(
      ['en-US', tag].map(async (t) => (await import(`../${folder}/${t}.js`)).default)
    );
    for (const key in english) pairs.push([plain(english[key]), plain(own[key])]);
  }
  console.log(`Atmospheric Solitaire in ${LANGUAGES[tag]}: every text, below its English.
What sounds wrong or odd? Words in {braces} are filled in by the game, so they stay as they are.
`);
  pairs.forEach(([english, own], n) => console.log(`${n + 1}. ${english}\n   ${own}\n`));
}
const list = args.indexOf('--list');
if (list >= 0) {
  const tag = args[list + 1];
  if (!(tag in LANGUAGES)) {
    console.error(`In which language? One of these: ${Object.keys(LANGUAGES).join(', ')}`);
    process.exit(1);
  }
  await listFor(tag);
  process.exit();
}

const tags = Object.keys(LANGUAGES);
const now = Object.fromEntries(await Promise.all(tags.map(async (tag) => [tag, await textsOf(tag)])));
const before =
  since && Object.fromEntries(await Promise.all(tags.map(async (tag) => [tag, await textsIn(since, tag)])));
let shown = 0;
for (const key of Object.keys(now[tags[0]])) {
  if (args.length && !args.includes(key.split('.')[0])) continue;
  // (some have several forms, such as one for 1 and one for more)
  const [is, was] = [now, before].map((all) => all && tags.map((tag) => JSON.stringify(all[tag][key])));
  if (was && String(is) === String(was)) continue;
  shown++;
  console.log(key);
  tags.forEach((tag, k) =>
    console.log(`  ${tag.padEnd(6)} ${typeof now[tag][key] === 'string' ? now[tag][key] : is[k]}`)
  );
}
console.log(`\n${shown} texts`);
