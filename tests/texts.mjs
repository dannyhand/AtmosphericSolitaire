// Checks the texts in js/i18n/, without a browser:
//   node tests/texts.mjs
// That the code and the page ask for texts that exist, that none is left over, and that every other language says all
// that the English does, with the same numbers in it. (tests/play.py sees to it that they fit on the screen, and that
// no text is written anywhere else.)
import fs from 'node:fs';
import { GAMES, GROUPS } from '../js/games/index.js';
import { MODES, THEMES } from '../themes/js/themes.js';
import { LANGUAGES } from '../js/i18n.js';

/** A file of the game, as text. */
const read = (file) => fs.readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
/** The files in a folder of the game that end in .js, without that. */
const list = (folder) =>
  fs
    .readdirSync(new URL(`../${folder}`, import.meta.url))
    .filter((f) => f.endsWith('.js'))
    .map((f) => f.slice(0, -3));
/** What a file with texts has: { key: text }. */
const textsIn = async (file) => (await import(`../${file}`)).default;
const problems = [];
/** Remember what's wrong, unless it's as it should be. */
const check = (ok, what) => ok || problems.push(what);

// ---------------- what's asked for ----------------
const ENGLISH = await textsIn('js/i18n/en-US.js');
const asked = new Set();
/** Note that a text is asked for. where: by which file. */
function ask(key, where) {
  asked.add(key);
  check(key in ENGLISH, `${where} asks for ${key}, which isn't in js/i18n/en-US.js`);
}
const page = read('index.html');
for (const [, key] of page.matchAll(/data-i18n="([^"]+)"/g)) ask(key, 'index.html');
for (const [, pairs] of page.matchAll(/data-i18n-attr="([^"]+)"/g))
  for (const pair of pairs.split(';')) ask(pair.split(':')[1], 'index.html');
// the ones in the code are written like 'bar.undo': what's before the first dot tells them from other things
const parts = new Set(Object.keys(ENGLISH).map((key) => key.split('.')[0]));
for (const file of [
  ...list('js').map((f) => `js/${f}.js`),
  ...list('js/games').map((f) => `js/games/${f}.js`),
]) {
  const code = read(file).replace(/^\s*(\/\/|\*|\/\*).*$/gm, '');
  for (const [, key] of code.matchAll(/'([a-z][\w-]*(?:\.[\w-]+)+)'/g))
    if (parts.has(key.split('.')[0])) ask(key, file);
}
// and these are put together there
for (const R of Object.values(GAMES)) {
  const own = ['name', 'about', 'intro', ...R.how];
  if (R.option) own.push(...R.option.values.map((value) => `option.${value}`));
  if (R.kin) own.push('choice'); // (what it's called beside the game whose place it shares)
  for (const key of own) ask(`${R.id}.${key}`, `js/games/${R.id}.js`);
  for (const point of R.how) ask(`how.${point}`, `js/games/${R.id}.js`);
}
for (const { id } of GROUPS)
  for (const key of [`group.${id}`, `group.${id}.about`]) ask(key, 'js/games/index.js');
for (const suit of [0, 1, 2, 3])
  for (const key of ['card', 'table.foundation', 'say.suit']) ask(`${key}.${suit}`, 'js/games/');
const rows = read('js/menu.js').match(/const ROWS = \[([\s\S]*?)\n {2}\];/)[1];
for (const [, row] of rows.matchAll(/^ {4}\['(\w+)', /gm)) ask(`stats.${row}`, 'js/menu.js');
for (const key of Object.keys(ENGLISH)) check(asked.has(key), `nothing asks for ${key} any more`);

// ---------------- each language ----------------
/** Every text there is under a key: a plain one, or the ones for different numbers. */
const formsOf = (text) => (typeof text === 'object' ? Object.values(text) : [text]);
/** The names that are filled in: "{n} of {all}" has n and all. */
const holes = (text) => [...new Set(text.match(/\{\w+\}/g))].sort().join(' ');
// numbers as words, from two on ("one" is also just a word, in many languages), each with its other forms. (Vietnamese
// writes 11 and 12 as two words, so they're in digits there)
const WORDS = {
  'en-US': 'two|twos three four five six seven eight nine ten eleven twelve',
  es: 'dos|doses tres cuatro cinco seis siete ocho nueve diez once doce',
  fil: 'dalawa|dalawang tatlo|tatlong apat lima|limang anim pito|pitong walo|walong siyam sampu|sampung labing-isa labindalawa|labindalawang',
  vi: 'hai ba bốn năm sáu bảy tám chín mười',
};
/** The number that a word means in a language, or 1 if it isn’t one from two on. */
const numberOf = (word, tag) =>
  (WORDS[tag] ?? '').split(' ').findIndex((forms) => forms.split('|').includes(word)) + 2;
/** The numbers that a text mentions, in digits or in words. */
const numbersIn = (text, tag) =>
  [
    ...new Set(
      (text.toLowerCase().match(/[\p{L}\d]+/gu) ?? []).flatMap((word) => {
        const n = numberOf(word, tag);
        return n > 1 ? [n] : /^\d+$/.test(word) ? [Number(word)] : [];
      })
    ),
  ]
    .sort((a, b) => a - b)
    .join(' ');

const themes = [...MODES.map(({ id }) => `themes.mode.${id}`), ...THEMES.map(({ id }) => `theme.${id}`)];
for (const folder of ['js/i18n', 'themes/names'])
  for (const tag of Object.keys(LANGUAGES))
    check(list(folder).includes(tag), `${folder}/ has no file for ${LANGUAGES[tag]} (${tag}.js)`);
for (const tag of list('js/i18n')) {
  check(tag in LANGUAGES, `js/i18n/${tag}.js isn't in LANGUAGES, in js/i18n.js`);
  const file = `js/i18n/${tag}.js`;
  const texts = await textsIn(file);
  check(WORDS[tag], `tests/texts.mjs doesn't know the numbers of ${tag} yet: add them to its WORDS`);
  const names = await textsIn(`themes/names/${tag}.js`);
  for (const key of themes)
    check(names[key], `themes/names/${tag}.js has no ${key}: run tools/sync-themes.mjs`);
  for (const key of Object.keys(texts))
    check(key in ENGLISH, `${file} has ${key}, which the English doesn't`);
  // the forms that its numbers need (up to 5,000: Spanish has one for round millions). In Filipino `one` is for
  // many numbers, so there both forms have to name it
  const plurals = new Intl.PluralRules(tag);
  const needed = [...new Set(Array.from({ length: 5000 }, (_, n) => plurals.select(n)))];

  for (const [key, english] of Object.entries(ENGLISH)) {
    const text = texts[key];
    if (text === undefined) {
      check(false, `${file} has no ${key}: "${formsOf(english).at(-1)}"`);
      continue;
    }
    const where = `${file}: ${key}`;
    check(
      typeof text === typeof english,
      `${where} should be ${typeof english === 'object' ? 'for one and for other numbers' : 'one text'}`
    );
    if (typeof text === 'object')
      for (const form of needed) check(text[form], `${where} has nothing for "${form}"`);
    const [last, meant] = [formsOf(text).at(-1), formsOf(english).at(-1)];
    check(
      holes(last) === holes(meant),
      `${where} should fill in ${holes(meant) || 'nothing'}, like the English`
    );
    if (typeof text === 'object' && plurals.select(2) === 'one')
      check(holes(text.one) === holes(meant), `${where} should fill in ${holes(meant)} in "one" too`);
    // (a name is a name, like Eight Off)
    check(
      /\.(name|choice)$/.test(key) || numbersIn(last, tag) === numbersIn(meant, 'en-US'),
      `${where} has other numbers than the English: ${numbersIn(last, tag)}, not ${numbersIn(meant, 'en-US')}`
    );
    check(!/[.?!…]$/.test(meant) || last.at(-1) === meant.at(-1), `${where} should end with ${meant.at(-1)}`);
    for (const form of formsOf(text)) {
      check(
        form.trim() === form && form && !form.includes('  '),
        `${where} has a space too many, or nothing at all`
      );
      check(!/['"<>&]/.test(form), `${where} has a straight quote or a sign that HTML knows: ${form}`);
      // (Spanish has these at both ends. A sign by itself is a key on the keyboard.)
      if (tag === 'es')
        for (const [sign, end] of [
          ['¿', /\p{L}\?/u],
          ['¡', /\p{L}!/u],
        ])
          check(form.includes(sign) === end.test(form), `${where} needs its ${sign}`);
    }
  }
  for (const id in GAMES) {
    const about = texts[`${id}.about`] ?? '';
    check(
      about.length <= 32,
      `${file}: ${id}.about is too long for the picker (${about.length} letters, 32 at most)`
    );
  }
  console.log(
    `${LANGUAGES[tag]}: ${Object.keys(texts).length} texts, and the names of ${THEMES.length} themes`
  );
}

// The texts for Google Play: "### Its name (how long it may be)", and then the text, in each language
const store = read('tools/play-store.md');
const fields = [...store.matchAll(/^### (.+) \((\d+)\)\n\n([\s\S]+?)\n(?=\n#)/gm)];
for (const [, what, most, text] of fields)
  check(
    [...text].length <= most,
    `tools/play-store.md: ${what} has ${[...text].length} letters, ${most} at most`
  );
for (const [, name, about] of store.matchAll(/^- ((?:feature-|phone-|tablet-)\w+): (.+)$/gm))
  check(about.length <= 140, `tools/play-store.md: ${name} has ${about.length} letters, 140 at most`);
const long = fields.filter(([, what]) => what === 'Full description').map(([, , , text]) => text);
const inStore = Object.keys(LANGUAGES); // (in the same order there)
check(long.length === inStore.length, 'tools/play-store.md should have a full description in every language');
for (const [n, tag] of inStore.entries()) {
  const texts = await textsIn(`js/i18n/${tag}.js`);
  for (const id in GAMES)
    check(
      long[n]?.toLowerCase().includes(texts[`${id}.name`].toLowerCase()),
      `tools/play-store.md doesn't name ${texts[`${id}.name`]}`
    );
  check(
    long[n]?.includes(` ${THEMES.length} `),
    `tools/play-store.md should say that there are ${THEMES.length} themes`
  );
  // (js/locks.js)
  const locked = THEMES.filter((t) => t.premium).length;
  for (const number of [locked, THEMES.length - locked])
    check(
      long[n]?.includes(` ${number} `),
      `tools/play-store.md should say that ${locked} themes are locked, and ${THEMES.length - locked} aren't`
    );
}
check(Object.keys(GAMES).length === 16, 'tools/play-store.md says that there are sixteen games');

if (problems.length) {
  console.log(`\n${problems.length} problems:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
