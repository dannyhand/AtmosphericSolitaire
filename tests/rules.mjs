// Checks the rules, the solver, the decks' colours and the styles without a browser:
//   node tests/rules.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as R from '../js/rules.js';
import { solveJob } from '../js/solver-jobs.js';
import { THEMES } from '../themes/js/themes.js';
import { artOf, backDrawing, buttonColours, deckColours, contrast } from '../js/deck-maker.js';
import { DECKS, HANDMADE, loadDeck } from '../js/decks.js';
import { faceSvg, ghostSvg, recycleSvg } from '../js/card-art.js';
import { REST } from '../js/offline.js';
import { KINDS } from '../js/games/index.js';
import { cardsFile } from '../tools/export-cards.mjs';

/** What must be true of every game at every moment. */
export function checkGame(S) {
  const all = [S.stock, S.waste, ...S.found, ...S.tab].flat().sort((a, b) => a - b);
  assert.deepEqual(
    all,
    Array.from({ length: 52 }, (_, i) => i),
    'every card is there once'
  );
  S.found.forEach((f, i) => f.forEach((c, k) => assert.equal(c, i * 13 + k, 'foundations run up in suit')));
  for (const t of S.tab)
    t.forEach((c, k) => {
      if (k === t.length - 1) assert(S.up[c], 'the last card of a column is face up');
      if (!k || !S.up[t[k - 1]]) return;
      assert(S.up[c], 'no hidden card lies on a face-up one');
      assert(R.isRed(c) !== R.isRed(t[k - 1]) && R.rankOf(c) === R.rankOf(t[k - 1]) - 1, 'columns run down');
    });
  assert(S.stock.every((c) => !S.up[c]) && S.waste.every((c) => S.up[c]));
}

let moves = 0;
for (let n = 0; n < 400; n++) {
  const S = R.newState(R.newDeck(), n % 2 ? 1 : 3);
  checkGame(S);
  for (let k = 0; k < 250; k++) {
    const from = [];
    if (S.waste.length) from.push({ pile: 'waste', i: 0 });
    S.found.forEach((f, i) => f.length && from.push({ pile: 'found', i }));
    S.tab.forEach((t, i) => t.forEach((c, j) => S.up[c] && from.push({ pile: 'tab', i, j })));
    const all = [];
    for (const src of from)
      for (const pile of ['found', 'tab'])
        for (let i = 0; i < (pile === 'tab' ? 7 : 4); i++)
          if (R.legal(S, src, { pile, i })) all.push([src, { pile, i }]);
    if (all.length && Math.random() < 0.7) R.moveCards(S, ...all[Math.floor(Math.random() * all.length)]);
    else if (S.stock.length || S.waste.length) R.drawCards(S);
    R.turnUp(S);
    checkGame(S);
    moves++;
  }
}
// with no hidden cards left and Draw 1, any order of the deck can be finished
for (let n = 0; n < 200; n++) {
  const S = R.newState(R.newDeck(), 1);
  Object.assign(S, {
    stock: R.newDeck(),
    waste: [],
    tab: [[], [], [], [], [], [], []],
    up: Array(52).fill(false),
  });
  for (const s of R.finishPlan(S)) {
    if (s.draw) R.drawCards(S);
    else (assert(R.legal(S, s.src, s.dst)), R.moveCards(S, s.src, s.dst));
  }
  assert(R.isWon(S));
}
console.log(`rules: ${moves} random moves in 400 games, and 200 finished by themselves`);

for (const draw of [1, 3]) {
  const deck = solveJob('winnable', [draw]);
  assert.equal(new Set(deck).size, 52);
  const a = solveJob('daily', ['2027-01-01', draw]);
  assert.deepEqual(a, solveJob('daily', ['2027-01-01', draw]), 'the Daily Deal is the same every time');
  assert.equal(new Set(solveJob('easy', [draw])).size, 52);
}
console.log('solver: winnable, daily and easy deals');

for (const id of HANDMADE) {
  const theme = THEMES.find((t) => t.id === id);
  assert(theme, `js/decks.js has a handmade deck for ${id}, but there is no such theme`);
  await loadDeck(id);
  const art = artOf(id);
  for (const part of ['back', 'ace', 'court', 'letters']) assert(art[part], `${id}'s deck has no ${part}`);
  const drawings = [backDrawing(theme, deckColours(theme)), recycleSvg(art)];
  for (let c = 0; c < 52; c++) drawings.push(faceSvg(c, art));
  for (let f = 0; f < 4; f++) drawings.push(ghostSvg(f, art));
  assert(!/NaN|undefined|null|\[object/.test(drawings.join()), `a drawing in ${id}'s deck went wrong`);
}

const HEX = /^#[0-9a-f]{6}$/i;
for (const theme of THEMES)
  for (const light of [false, true]) {
    const c = deckColours(theme, light);
    for (const k of Object.keys(c)) assert.match(c[k], HEX, `${theme.id}: ${k}`);
    assert(contrast(c.ink, c.face) >= 4.5, `${theme.id}: black suits can't be read`);
    assert(
      contrast(c.red, c.face) >= 4.5,
      `${theme.id}: red suits can't be read (${contrast(c.red, c.face).toFixed(2)})`
    );
    if (!DECKS[theme.id]?.hollow) assert.notEqual(c.red, c.ink);
  }
console.log(
  `decks: ${THEMES.length} themes can be read, with dark and light cards; ${HANDMADE.size} are handmade`
);

/** What's in one of the game's files. */
const read = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

// the words on the main buttons can be read, and the page starts with Seaside's
for (const theme of THEMES) {
  const words = theme.vars['accent-text'];
  const { button, over } = buttonColours(theme);
  for (const c of [button, over])
    assert(
      contrast(c, words) >= 4.5,
      `${theme.id}: words on a button can't be read (${contrast(c, words).toFixed(2)})`
    );
  if (theme.id === 'seaside')
    for (const line of [`--button: ${button};`, `--button-over: ${over};`])
      assert(
        read('css/game.css').includes(line),
        `css/game.css starts with another colour than Seaside's ${line}`
      );
}
console.log('buttons: their words can be read in every theme');

// index.html lists the modules that js/app.js needs before it can start
const needed = new Set();
/** Add a module and all that it imports, and what those import. (Not the ones fetched later, by import().) */
function follow(file) {
  if (needed.has(file)) return;
  needed.add(file);
  for (const [, from] of read(file).matchAll(/^(?:import|export)\b[^;]*?'(\.[^']+)'/gm))
    follow(new URL(from, `http://x/${file}`).pathname.slice(1));
}
follow('js/app.js');
follow('decks/kit.js');
// the server only counts the games that it knows
const counted = read('api/index.php').match(/const KINDS = \[([^\]]*)\]/)[1];
assert.deepEqual(
  [...counted.matchAll(/'([\w-]+)'/g)].map((m) => m[1]),
  KINDS.map(({ kind }) => kind),
  'KINDS in api/index.php needs the same kinds of games as js/games/index.js, in the same order'
);
const listed = [...read('index.html').matchAll(/rel="modulepreload" href="([^"]+)"/g)].map((m) => m[1]);
assert.deepEqual(listed.sort(), [...needed].sort(), 'the modulepreload links in index.html are out of date');
// ...and everything it links to is there, at an address that also works when the game is in a folder of a site
const linked = [...read('index.html').matchAll(/<(?:link|script)\s[^>]*?(?:href|src)="([^":]+)"/g)].map(
  (m) => m[1]
);
for (const file of linked)
  assert(
    !file.startsWith('/') && fs.existsSync(new URL(`../${file}`, import.meta.url)),
    `index.html links to ${file}, which isn't there`
  );
console.log(`page: index.html fetches all ${listed.length} modules at once, and has its icon`);

// Browsers aren't the only ones that draw the icon: file managers, chats and other apps do too, with programs that know
// less. With what's looked for here, some of them showed an empty card or nothing at all
for (const file of ['icon.svg', 'favicon.svg']) {
  const drawing = read(file).replace(/<!--[^]*?-->/g, '');
  const [risky] =
    drawing.match(/<(?:use|mask|image|pattern|style|text|feDropShadow)\b|<stop (?!offset)|href=/) ?? [];
  assert(!risky, `${file} has "${risky}", which not every program can draw`);
}
console.log('icon: written so that every program can draw it');

// sw.js saves the game, to play it without a connection: does it find every file, and is all that it finds there?
const ADDRESS = 'https://x.y/game/';
const walk = new Function(
  'location',
  'addEventListener',
  `${read('sw.js').replace(/PAUSE = \d+/, 'PAUSE = 0')}\nreturn walk;`
)({ href: `${ADDRESS}sw.js` }, () => {});
const found = await walk([ADDRESS, ...REST.map((f) => ADDRESS + f)], async (address) => {
  const file = address.slice(ADDRESS.length) || 'index.html';
  assert(
    fs.existsSync(new URL(`../${file}`, import.meta.url)),
    `${file} is named somewhere, but isn't there`
  );
  return read(file);
});
const unsaved = ['css', 'decks', 'fonts', 'img/themes', 'js', 'sounds', 'themes']
  .flatMap((folder) =>
    fs
      .readdirSync(new URL(`../${folder}`, import.meta.url), { recursive: true })
      .map((f) => `${folder}/${f.replaceAll('\\', '/')}`)
  )
  .filter((f) => /\.\w+$/.test(f) && !/\.(txt|json)$/.test(f) && !found.includes(ADDRESS + f));
assert.deepEqual(unsaved, [], "these aren't saved for playing offline: name them in REST in js/offline.js");
console.log(`offline: all ${found.length} files are saved`);

// Each theme's cards can go into a file of their own, for Lettersphere's Gallery, with nothing left to look up
for (const theme of THEMES) {
  const file = await import(`data:text/javascript,${encodeURIComponent(cardsFile(theme))}`);
  const cards = file.items.flatMap(({ draw, suit }) =>
    suit ? ['diamonds', 'hearts', 'spades', 'clubs'].map((s) => draw(100, s)) : [draw(100), draw(100)]
  );
  for (const card of cards)
    assert.ok(!/class=|var\(|undefined|NaN|\$\{/.test(card), `an exported card of ${theme.id} isn't whole`);
  const ids = cards.flatMap((card) => [...card.matchAll(/ id="([^"]*)"/g)].map((m) => m[1]));
  assert.equal(new Set(ids).size, ids.length, `two exported cards of ${theme.id} share an id`);
}
console.log('export: every theme has a file of cards that works by itself');

// Our page and Lettersphere's scenes share one page, so no name may mean something in both
/** Everything that a pattern's first group finds in a text. */
const names = (text, pattern) => new Set([...text.matchAll(pattern)].map((m) => m[1]));
/** What the rules of a stylesheet are for, without what's in them. */
const selectors = (css) =>
  css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('{')
    .map((part) => part.slice(part.lastIndexOf('}') + 1))
    .join(' ');
const ours = fs
  .readdirSync(new URL('../css', import.meta.url))
  .map((f) => read(`css/${f}`))
  .join('\n');
const theirs = read('themes/themes.css');
const scripts = fs
  .readdirSync(new URL('../themes/js', import.meta.url))
  .map((f) => read(`themes/js/${f}`))
  .join('\n');
const CLASS = /\.([a-zA-Z][\w-]*)/g;
// the classes the scenes' drawings use: class="a b" and el('a b', ...)
const drawn = new Set(
  [...scripts.matchAll(/class="([^"$]*)"|\bel\(\s*['"`]([^'"`$]*)/g)].flatMap((m) =>
    (m[1] ?? m[2]).split(/\s+/)
  )
);
const styled = names(selectors(ours), CLASS);
const SHARED = new Set(['reduce-motion']); // (meant to be in both)
/** The names that are in both sets, and shouldn't be. */
const both = (a, b) => [...a].filter((n) => b.has(n) && !SHARED.has(n));
assert.deepEqual(both(styled, names(selectors(theirs), CLASS)), [], 'a class is styled by both stylesheets');
assert.deepEqual(both(styled, drawn), [], 'a stylesheet in css/ styles a class that the scenes use');
const FRAMES = /@keyframes\s+([\w-]+)/g;
assert.deepEqual(both(names(ours, FRAMES), names(theirs, FRAMES)), [], 'two animations have the same name');
// what the themes set for the whole page would take the place of our own
const SET = /(--[\w-]+)\s*:/g;
const roots = [...theirs.matchAll(/(?:^|[{}])\s*(:root[^{}]*)\{([^{}]*)\}/g)]
  .map(([, , inside]) => inside)
  .join('\n');
assert(names(roots, SET).size > 5, "the themes' variables were found");
assert.deepEqual(both(names(ours, SET), names(roots, SET)), [], 'a variable is set by both stylesheets');
const ID = /\bid="([\w-]+)"/g;
assert.deepEqual(both(names(read('index.html'), ID), names(scripts, ID)), ['bg'], 'an id is used twice');
console.log(`styles: none of our ${styled.size} classes is also one of the scenes' ${drawn.size}`);
