#!/usr/bin/env node
// Brings Lettersphere's themes into themes/. Run it after each Lettersphere
// update:
//
//   node tools/sync-themes.mjs                  the newest, from GitHub
//   node tools/sync-themes.mjs ../Lettersphere  from a copy on this computer
//   node tools/sync-themes.mjs --check          change nothing: is there anything new?
//   node tools/sync-themes.mjs --list           change nothing: which themes have no handmade deck yet?
//
// Everything in themes/ is made by this script, so never edit it by hand: a
// change to a scene goes in Lettersphere. It works out by itself which files
// the themes need (following their imports), so new scene files there are
// picked up without a change here. Three of Lettersphere's own files are
// swapped for the small ones in tools/theme-stand-ins/. The themes' names come
// along in every language that Lettersphere has.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPO = 'https://github.com/dannyhand/Lettersphere';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'themes');
const STAND_INS = path.join(ROOT, 'tools', 'theme-stand-ins');
// where the search for the themes' files starts
const ENTRIES = ['themes.js', 'backgrounds.js', 'paint-worker.js'];

const args = process.argv.slice(2);
const check = args.includes('--check');
const local = args.find((a) => !a.startsWith('--'));
const unknown = args.find((a) => a.startsWith('--') && !['--check', '--list'].includes(a));
if (unknown) {
  console.error(`There's no option called ${unknown}. TOOLS.md explains them.`);
  process.exit(1);
}

// ---------------- which themes still have the automatic deck ----------------
/** Say how many of these themes (their ids) have a handmade deck, and with `names`, which don't. */
async function tellDecks(ids, names) {
  const { DECKS, HANDMADE } = await import(pathToFileURL(path.join(ROOT, 'js', 'decks.js')).href);
  const auto = ids.filter((id) => !HANDMADE.has(id));
  console.log(`${ids.length} themes, ${ids.length - auto.length} with a handmade deck.`);
  if (names && auto.length) console.log(`Still automatic: ${auto.join(', ')}`);
  const lost = Object.keys(DECKS).filter((id) => !ids.includes(id));
  if (lost.length) console.log(`! js/decks.js has decks for themes that aren't there: ${lost.join(', ')}`);
}
if (args.includes('--list')) {
  await tellDecks(JSON.parse(fs.readFileSync(path.join(OUT, 'source.json'), 'utf8')).themes, true);
  process.exit();
}

const temps = [];
process.on('exit', () => temps.forEach((d) => fs.rmSync(d, { recursive: true, force: true })));
/** Make a temporary folder, which goes when this ends. */
const temp = (name) => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), name));
  temps.push(d);
  return d;
};
/** Stop before anything is changed, and say why. */
const fail = (why) => {
  console.error(`Nothing was changed: ${why}`);
  process.exit(1);
};
/** What a git command says in a folder ('' if it fails). */
const git = (dir, ...a) => {
  try {
    return execFileSync('git', ['-C', dir, ...a], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return '';
  }
};

// ---------------- find Lettersphere ----------------
let src = local && path.resolve(local);
if (!src) {
  src = path.join(temp('lettersphere-'), 'repo');
  console.log(`Getting ${REPO} ...`);
  execFileSync('git', ['clone', '--quiet', '--depth', '1', REPO, src], { stdio: 'inherit' });
}
if (!fs.existsSync(path.join(src, 'js', 'themes.js'))) fail(`${src} isn't a copy of Lettersphere`);
/** One of Lettersphere's files, as text. */
const read = (f) => fs.readFileSync(path.join(src, f), 'utf8');

// ---------------- the scripts ----------------
const standIns = new Set(fs.readdirSync(STAND_INS));
const scripts = new Map();
const queue = [...ENTRIES];
while (queue.length) {
  const f = queue.pop();
  if (scripts.has(f)) continue;
  const text = standIns.has(f) ? fs.readFileSync(path.join(STAND_INS, f), 'utf8') : read(`js/${f}`);
  scripts.set(f, text);
  if (standIns.has(f)) continue;
  for (const m of text.matchAll(/(?:from\s+|import\s+|new URL\(\s*)'\.\/([\w./-]+\.js)'/g)) queue.push(m[1]);
}

// ---------------- the styles ----------------
/** Split CSS (without comments) into its top-level rules: [what it's for, its body or null]. */
function rules(css) {
  const out = [];
  let depth = 0;
  let start = 0;
  let open = 0;
  let quote = '';
  for (let i = 0; i < css.length; i++) {
    const ch = css[i];
    if (quote) {
      if (ch === '\\') i++;
      else if (ch === quote) quote = '';
    } else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '{') {
      if (!depth++) open = i;
    } else if (ch === '}') {
      if (!--depth) {
        out.push([css.slice(start, open).trim(), css.slice(open + 1, i)]);
        start = i + 1;
      }
    } else if (ch === ';' && !depth) {
      out.push([css.slice(start, i).trim(), null]);
      start = i + 1;
    }
  }
  return out;
}
/** Keep the rules that `wanted` says yes to, inside @media and the like too. */
function pick(css, wanted) {
  let out = '';
  for (const [what, body] of rules(css)) {
    if (body === null) continue;
    if (/^@(media|supports|container)/.test(what)) {
      const inner = pick(body, wanted);
      if (inner) out += `${what} {\n${inner}}\n`;
    } else if (wanted(what)) out += `${what} {${body}}\n`;
  }
  return out;
}
/** CSS without its comments. */
const bare = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');
const sheets = [...read('index.html').matchAll(/href="css\/([\w-]+\.css)"/g)].map((m) => m[1]);
const sceneSheets = sheets.filter((f) => f.startsWith('backgrounds'));
if (!sceneSheets.length) fail("couldn't find the scenes' stylesheets in Lettersphere's index.html");
// What Lettersphere's own stylesheet says about plain elements (the round line
// ends of its svgs, for one) reaches its scenes too. It goes first, so the
// scenes' styles still have the last word, and only for what's inside #bg.
const DRAWN =
  /^(svg|g|path|circle|ellipse|rect|line|polyline|polygon|text|use|image|img|canvas|div|span|i|b)$/;
/** The parts of a selector that has commas. */
const parts = (selector) => selector.split(',').map((p) => p.trim());
const plain = pick(bare(read('css/style.css')), (s) => parts(s).every((p) => DRAWN.test(p)));
let css = `\n/* ---- style.css (for plain elements) ---- */\n${rules(plain)
  .map(
    ([what, body]) =>
      `${parts(what)
        .map((p) => `#bg ${p}`)
        .join(', ')} {${body}}\n`
  )
  .join('')}`;
for (const f of sceneSheets) {
  // `body.bg-on ...` and `.screen[data-screen='play']` rules restyle Lettersphere's own pages over a scene
  css += `\n/* ---- ${f} ---- */\n${pick(bare(read(`css/${f}`)), (s) => !/body\.bg-on|\.screen\[/.test(s))}`;
}
for (const f of sheets.filter((n) => n.startsWith('themes-'))) {
  // these restyle its pages too: only the scenes' own canvases (rt-) are wanted
  const part = pick(bare(read(`css/${f}`)), (s) => /(^|\s)\.rt-/.test(s));
  if (part) css += `\n/* ---- ${f} (its scenes only) ---- */\n${part}`;
}
// every animation the styles use must have come along
const frames = new Set([...css.matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]));
const missing = new Set();
for (const [, v] of css.matchAll(/[\s;{]animation(?:-name)?:\s*([^;}]+)/g)) {
  for (const one of v.replace(/\([^()]*(\([^()]*\)[^()]*)*\)/g, '').split(',')) {
    const names = one
      .trim()
      .split(/\s+/)
      .filter((w) => /^[a-z][\w]*-[\w-]+$/.test(w));
    for (const n of names) if (!frames.has(n) && !/^(ease-|step-|alternate-|cubic-)/.test(n)) missing.add(n);
  }
}

// ---------------- try it out, then compare with what's here ----------------
const made = temp('atmospheric-themes-');
// (where the stand-ins' own imports would look)
fs.mkdirSync(path.join(made, 'themes', 'js'), { recursive: true });
fs.writeFileSync(path.join(made, 'package.json'), '{"type":"module"}');
for (const [f, text] of scripts) fs.writeFileSync(path.join(made, 'themes', 'js', f), text);
fs.mkdirSync(path.join(made, 'js'));
fs.writeFileSync(path.join(made, 'js', 'i18n.js'), 'export const tr = (key) => key;');
fs.writeFileSync(
  path.join(made, 'js', 'native.js'),
  'export const Native = { isApp: false, setBarStyle() {} };'
);
let THEMES;
let MODES;
try {
  ({ THEMES, MODES } = await import(pathToFileURL(path.join(made, 'themes', 'js', 'themes.js')).href));
} catch (e) {
  fail(
    `Lettersphere's js/themes.js wouldn't load on its own (${e.message}). It may import something new that needs a stand-in.`
  );
}
const NEEDED = ['bg', 'surface', 'surface-2', 'text', 'accent', 'accent-2'];
for (const t of THEMES)
  for (const v of NEEDED) if (!t.vars[v]) fail(`the theme ${t.id} has no colour called ${v}`);

const files = new Map([...scripts].map(([f, t]) => [`js/${f}`, t]));
// their names, and those of the groups they're in, for js/i18n.js
const NAMED = [...MODES.map(({ id }) => `themes.mode.${id}`), ...THEMES.map(({ id }) => `theme.${id}`)];
for (const f of fs.readdirSync(path.join(src, 'js', 'i18n')).filter((f) => f.endsWith('.js'))) {
  const copy = path.join(made, 'js', f);
  fs.writeFileSync(copy, read(`js/i18n/${f}`));
  const texts = (await import(pathToFileURL(copy).href)).default;
  const nameless = NAMED.filter((key) => !texts[key]);
  if (nameless.length) console.log(`! No name in js/i18n/${f} for: ${nameless.join(', ')}`);
  const lines = NAMED.filter((key) => texts[key]).map(
    (key) => `  '${key}': ${JSON.stringify(texts[key])},\n`
  );
  files.set(
    `names/${f}`,
    `// Made by tools/sync-themes.mjs from Lettersphere's js/i18n/${f}. Don't edit.\nexport default {\n${lines.join('')}};\n`
  );
}
// and in the languages that only this game has, from here
const EXTRA = path.join(ROOT, 'tools', 'theme-names');
for (const f of fs.readdirSync(EXTRA).filter((f) => f.endsWith('.js'))) {
  if (files.has(`names/${f}`)) {
    console.log(`! Lettersphere has js/i18n/${f} now, so tools/theme-names/${f} can go.`);
    continue;
  }
  const texts = (await import(pathToFileURL(path.join(EXTRA, f)).href)).default;
  const nameless = NAMED.filter((key) => !texts[key]);
  if (nameless.length) console.log(`! No name in tools/theme-names/${f} for: ${nameless.join(', ')}`);
  const lines = NAMED.filter((key) => texts[key]).map(
    (key) => `  '${key}': ${JSON.stringify(texts[key])},\n`
  );
  files.set(
    `names/${f}`,
    `// Made by tools/sync-themes.mjs from tools/theme-names/${f}. Don't edit.\nexport default {\n${lines.join('')}};\n`
  );
}
files.set(
  'themes.css',
  `/* Made by tools/sync-themes.mjs from Lettersphere's stylesheets. Don't edit. */\n${css.replace(/\n{2,}/g, '\n')}`
);
const jsonAt = path.join(OUT, 'source.json');
const before = fs.existsSync(jsonAt) ? JSON.parse(fs.readFileSync(jsonAt, 'utf8')) : { themes: [] };
const version = /VERSION:\s*'([^']+)'/.exec(read('js/config.js'))?.[1] ?? 'unknown';
const dirty = git(src, 'status', '--porcelain', '--', 'js', 'css', 'index.html') !== '';
const source = {
  about: 'Made by tools/sync-themes.mjs. Which Lettersphere the files here came from.',
  repo: REPO,
  version,
  commit: (git(src, 'rev-parse', 'HEAD') || 'unknown') + (dirty ? ' (with changes not committed)' : ''),
  date: git(src, 'log', '-1', '--format=%cI'),
  themes: THEMES.map((t) => t.id),
};
/** Every file in a folder and the ones in it, named from there. */
const listOut = (d, base = '') =>
  !fs.existsSync(d)
    ? []
    : fs
        .readdirSync(d, { withFileTypes: true })
        .flatMap((e) =>
          e.isDirectory() ? listOut(path.join(d, e.name), `${base}${e.name}/`) : [`${base}${e.name}`]
        );
const old = listOut(OUT).filter((f) => f !== 'source.json');
const changed = [...files].filter(([f, t]) => {
  const p = path.join(OUT, f);
  return !fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== t;
});
const gone = old.filter((f) => !files.has(f));

console.log(
  `Lettersphere ${version}, ${source.commit.slice(0, 7)}${dirty ? ' (with changes not committed)' : ''}`
);
if (before.version) console.log(`Here now:    ${before.version}, ${before.commit.slice(0, 7)}`);
const added = source.themes.filter((id) => !before.themes.includes(id));
const removed = before.themes.filter((id) => !source.themes.includes(id));
if (before.themes.length && added.length) console.log(`New themes: ${added.join(', ')}`);
if (removed.length) console.log(`Themes gone: ${removed.join(', ')}`);
if (missing.size) console.log(`! Animations used but not found: ${[...missing].join(', ')}`);
const names = [...changed.map(([f]) => f), ...gone.map((f) => `${f} (gone)`)];
console.log(
  names.length
    ? `Files that differ: ${names.length <= 12 ? names.join(', ') : names.length}`
    : 'The themes are up to date.'
);

if (check) process.exit(names.length ? 2 : 0);
for (const [f, t] of files) {
  const p = path.join(OUT, f);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, t);
}
gone.forEach((f) => fs.rmSync(path.join(OUT, f)));
fs.writeFileSync(jsonAt, JSON.stringify(source, null, 2) + '\n');

await tellDecks(source.themes);
console.log("Next: python3 tools/theme-previews.py, for the theme selector's pictures.");
