// The texts of the game with all their languages below each other, to proofread them.
//
//   node tools/Claude/proofread.mjs canfield say       those that belong to these: the part of the key before the first dot
//   node tools/Claude/proofread.mjs --since main       only what's new or has changed since then (as it was last fetched)
//   node tools/Claude/proofread.mjs                    all of them
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { LANGUAGES } from '../../js/i18n.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const args = process.argv.slice(2);
const at = args.indexOf('--since');
const since = at < 0 ? null : args.splice(at, 2)[1];
if (at >= 0 && !since) {
  console.error('Since when? A branch, tag or commit, such as main');
  process.exit(1);
}

/** The texts in a language now: key -> text. */
const textsOf = async (tag) => (await import(`../../js/i18n/${tag}.js`)).default;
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
