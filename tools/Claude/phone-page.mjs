// Makes a small copy of the game, to try on a real phone before it's online. Claude can publish it as a private page
// (an artifact), but has to read everything it publishes first. So the copy has one theme only, with just the parts of
// Lettersphere's scenes that this theme needs: about 300 KB instead of 2.5 MB. The sound is left out, and the font
// comes from Google Fonts.
//
//   node tools/Claude/phone-page.mjs /tmp/phone            in Seaside
//   node tools/Claude/phone-page.mjs /tmp/phone library    in another theme
//
// To see it here first: python3 -m http.server -d /tmp/phone
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, normalize, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LANGUAGES } from '../../js/i18n.js';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const [OUT, THEME = 'seaside'] = process.argv.slice(2);
if (!OUT || existsSync(OUT)) {
  console.error(OUT ? `${OUT} is there already` : 'Where should it go? For example, to /tmp/phone');
  process.exit(1);
}

const sizes = {}; // what the copy has: file -> its length
/** A file of the game, as text. */
const read = (file) => readFileSync(join(ROOT, file), 'utf8');
/** Write a file of the copy. */
function write(file, text) {
  mkdirSync(dirname(join(OUT, file)), { recursive: true });
  writeFileSync(join(OUT, file), text);
  sizes[file] = text.length;
}
/** Code without its comments. */
const bare = (code) => code.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$|\s\/\/ .*$/gm, '');
/** The names in a piece of code: its words, without those in texts, unless they're in the `${}` of one. */
function namesIn(code) {
  let names = '';
  const inside = []; // the quotes and brackets that are open, from the first text on
  for (let i = 0; i < code.length; i++) {
    const [sign, open] = [code[i], inside.at(-1)];
    if (open && open !== '{') {
      if (sign === '\\') i++;
      else if (sign === open) inside.pop();
      else if (open === '`' && code.startsWith('${', i)) inside.push(code[++i]);
      names += ' ';
    } else if (`'"\``.includes(sign) || (sign === '{' && open)) inside.push(sign);
    else if (sign === '}' && open) inside.pop();
    else names += sign;
  }
  return new Set(names.match(/[\w$]+/g));
}

// ---------------- the scenes: only what this theme needs ----------------
const SCENES = 'themes/js/';
const LIST = /^(?:\w+_)?(?:DESIGNS|WINS|SEEDS)$|^THEMES$/; // the lists that have something for every theme
/** What's in a list or an object, as pieces of code. */
function entries(code) {
  const inside = bare(
    code.slice(code.search(/[[{]/) + 1, Math.max(code.lastIndexOf('}'), code.lastIndexOf(']')))
  );
  // (Prettier puts them on lines of their own, two spaces in, or all on one line)
  const all = inside.includes('\n') ? inside.split(/\n(?= {2}['.\w])/) : inside.split(/, (?![^{]*\})/);
  return all.map((entry) => entry.trim().replace(/,$/, '')).filter(Boolean);
}
/** Is this entry of a list this theme's? */
const isMine = (entry) =>
  entry.startsWith('...')
    ? hasMine(entry.slice(3))
    : (entry.match(/^(?:theme\()?'?([\w-]+)/) ?? [])[1] === THEME;
/** Has the list with this name, in whichever file, something for this theme? */
function hasMine(name) {
  for (const file of readdirSync(join(ROOT, SCENES))) {
    const list = read(SCENES + file).match(
      new RegExp(`^export const ${name} = (?:\\{.*|\\{\\n[\\s\\S]*?\\n)\\};$`, 'm')
    );
    if (list) return entries(list[0]).some(isMine);
  }
  return false;
}
/** A statement that makes or joins such lists, with nothing in them for the other themes. */
function onlyMine(text, [name]) {
  if (/^Object\.assign\(\s*[A-Z]/m.test(text)) {
    const [first, ...lists] = bare(text).match(/\b[A-Z_]{4,}\b/g);
    return `Object.assign(${[first, ...lists.filter(hasMine)].join(', ')});\n`;
  }
  const at = text.indexOf(`${name} = `) + `${name} = `.length;
  if (!LIST.test(name ?? '') || !'[{'.includes(text[at])) return text;
  const [open, close] = text[at] === '[' ? '[]' : '{}';
  return `${text.slice(0, at)}${open} ${entries(text.slice(at)).filter(isMine).join(', ')} ${close};\n`;
}

const modules = {}; // the ones that were taken apart: file -> { parts, imports, kept }
/**
 * Take a module apart: parts are its statements, with the comments above them: { text, names (what it makes), words
 * (the names it mentions) }; imports: name -> the file it comes from. It goes by the lines, as Prettier leaves
 * them: a statement starts at the left edge, and when it's a long one a bracket there ends it.
 */
function takeApart(file) {
  if (modules[file]) return modules[file];
  const module = (modules[file] = { parts: [], imports: Object.create(null), kept: new Set() });
  let text = '';
  let begun = false; // is there more than comments yet?
  // the end of a statement: what is it?
  const add = () => {
    const code = bare(text).trim();
    const made = code.match(
      /^(?:export )?(?:async )?(?:function\*?|class|const|let) ([\w$]+|[[{][^=]*[\]}])/
    );
    const names = made?.[1].match(/[\w$]+/g) ?? [];
    const from = code.match(/^import \{([^}]*)\} from '(.*)';$/);
    if (from)
      for (const name of from[1].match(/\w+/g))
        module.imports[name] = normalize(dirname(file) + '/' + from[2]);
    else if (code) {
      const mine = onlyMine(text, names);
      module.parts.push({ text: mine.trim(), names, words: namesIn(bare(mine)) });
    }
    text = '';
    begun = false;
  };
  for (const line of read(file).split('\n')) {
    if (begun && /^[\w$/]/.test(line)) add();
    begun ||= /^[\w$]/.test(line);
    text += `${line}\n`;
  }
  add();
  return module;
}
/** Keep the statement that makes `name` in a module, and everything that it uses, wherever that is. */
function keep(file, name) {
  const { parts, imports, kept } = takeApart(file);
  if (imports[name]) return isScene(imports[name]) ? keep(imports[name], name) : take(imports[name]);
  const part = parts.find(({ names }) => names.includes(name));
  if (!part || kept.has(part)) return;
  kept.add(part);
  part.words.forEach((word) => keep(file, word));
  // what the module does by itself with what's kept, such as listening to the window's size
  for (const other of parts)
    if (
      !other.names.length &&
      !kept.has(other) &&
      [...other.words].some((word) => part.names.includes(word))
    ) {
      kept.add(other);
      other.words.forEach((word) => keep(file, word));
    }
}
/** Is it one of the modules that are cut down? (The small ones are copied as they are.) */
const isScene = (file) => file.startsWith(SCENES) && read(file).length > 5000;
/** Write what was kept of a module. */
function writeKept(file) {
  const { parts, imports, kept } = modules[file];
  const mine = parts.filter((part) => kept.has(part));
  const from = {};
  for (const name in imports)
    if (mine.some(({ words }) => words.has(name))) (from[imports[name]] ??= []).push(name);
  const head = Object.entries(from).map(
    ([f, names]) => `import { ${names.join(', ')} } from './${relative(SCENES, f)}';\n`
  );
  const text = `${head.join('')}\n${mine.map(({ text }) => text).join('\n\n')}\n`.trimStart();
  execFileSync('node', ['--check', '--input-type=module', '-'], { input: text }); // (was it cut in the wrong place?)
  write(file, text);
}

// ---------------- their styles ----------------
/** The blocks of a stylesheet: { head: what's before the bracket, body: what's in it }. */
function blocks(css) {
  const all = [];
  let depth = 0;
  let from = 0;
  let open = 0;
  for (const { 0: sign, index } of css.matchAll(/[{}]/g)) {
    if (sign === '{' && !depth++) open = index;
    if (sign === '{' || --depth) continue;
    all.push({ head: css.slice(from, open).trim(), body: css.slice(open + 1, index).trimEnd() });
    from = index + 1;
  }
  return all;
}
/** The rules that this theme's scene needs. code: everything that could name a class, an id or an animation. */
function onlyNeeded(css, code) {
  // what names that are put together there start with, as in `bx-eq${n}`
  const starts = [...code.matchAll(/\b([a-z]+-[\w-]*)\$\{/g)].map(([, start]) => start);
  // is this word in it?
  const has = (word, where = code) =>
    new RegExp(`(?<![\\w-])${word}(?![\\w-])`).test(where) || starts.some((start) => word.startsWith(start));
  // may this selector apply here?
  const applies = (selector) =>
    [...selector.matchAll(/[.#]([\w-]+)/g)].every(([, name]) => name === 'reduce-motion' || has(name)) &&
    [...selector.matchAll(/data-(?:theme|bg)=['"]?([\w-]+)/g)].every(([, id]) => id === THEME);
  const rules = [];
  const moves = [];
  for (const { head, body } of blocks(css)) {
    if (/^@keyframes/.test(head)) moves.push({ head, body });
    else if (/^@(media|supports)/.test(head)) {
      const inside = onlyNeeded(body, code);
      if (inside.trim()) rules.push(`${head} {\n${inside}}`);
    } else {
      const mine = head.split(/,(?![^(]*\))/).filter(applies);
      if (mine.length) rules.push(`${mine.map((s) => s.trim()).join(',\n')} {${body}\n}`);
    }
  }
  const used = moves.filter(({ head }) => has(head.split(' ')[1], code + rules.join('\n')));
  return [...rules, ...used.map(({ head, body }) => `${head} {${body}\n}`)]
    .map((rule) => `${rule}\n`)
    .join('');
}

// ---------------- the rest of the game, as it is ----------------
let page = read('index.html');
const taken = new Set();
/** Take a module along, with everything that it imports. */
function take(file) {
  if (taken.has(file)) return;
  taken.add(file);
  let text = read(file);
  // the copy starts in its one theme, without the sound that isn't there
  if (file === 'js/storage.js')
    text = text.replace(/(DEFAULT_THEME = )'[\w-]+'/, `$1'${THEME}'`).replace('sound: true', 'sound: false');
  // and doesn't save itself on the device
  if (file === 'js/app.js') text = text.replace(/if \(location\.protocol[\s\S]*?\n\}\n/, '');
  for (const [, names, how] of text.matchAll(
    /(?:import (?:\* as \w+|(?:\w+, )?\{([^}]*)\}|\w+) from |import |import\(|new URL\()'(\.[^']*\.js)'/g
  )) {
    const path = normalize(join(dirname(file), how));
    if (!isScene(path)) take(path);
    else for (const name of names?.match(/\w+/g) ?? ['Background']) keep(path, name);
  }
  write(file, text);
}

for (const [, file] of page.matchAll(/<script type="module" src="(.*?)">/g)) take(file);
if (existsSync(join(ROOT, `decks/${THEME}.js`))) take(`decks/${THEME}.js`);
for (const tag of Object.keys(LANGUAGES))
  for (const folder of ['js/i18n', 'themes/names']) take(`${folder}/${tag}.js`);
Object.keys(modules).forEach(writeKept);
const scene =
  page +
  Object.keys(modules)
    .map((file) => readFileSync(join(OUT, file), 'utf8'))
    .join('\n');
for (const [, file] of page.matchAll(/<link rel="stylesheet" href="(.*?)"/g)) {
  const css = read(file).replace(/\/\*[\s\S]*?\*\//g, '');
  if (file.startsWith('themes/')) write(file, onlyNeeded(css, scene));
  else write(file, read(file).replace(/@font-face \{[^}]*\}\n/, ''));
}
if (taken.has('js/theme-selector.js')) {
  const picture = `img/themes/${THEME}.webp`;
  mkdirSync(join(OUT, 'img/themes'), { recursive: true });
  copyFileSync(join(ROOT, picture), join(OUT, picture));
}

// the page itself. (Every published page says what it is in "claude:search".)
const about = page.match(/<meta\s+name="description"\s+content="([^"]*)"/)?.[1] ?? '';
page = page
  .replace(/ *<link rel="(?:modulepreload|preload)"[^>]*>\n/g, '')
  .replace(/ *<label class="row"(?:(?!<\/label>)[\s\S])*?data-setting="sound"[\s\S]*?<\/label>\n?/, '')
  .replace('</title>', `</title>\n    <meta name="claude:search" content="${about}" />`)
  .replace(
    '<link rel="stylesheet"',
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Outfit:wght@100..900&display=swap" />\n    $&'
  );
page = page.replace(/ *<link rel="(?:icon|apple-touch-icon|manifest|canonical)"[^>]*>\n/g, ''); // (they aren't in the copy)
write('index.html', page);

for (const [file, size] of Object.entries(sizes).sort()) console.log(String(size).padStart(7), file);
const total = Object.values(sizes).reduce((a, b) => a + b);
console.log(`${Math.round(total / 1000)} KB in ${Object.keys(sizes).length} files, in ${OUT}`);
