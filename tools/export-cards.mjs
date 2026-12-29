#!/usr/bin/env node
// Makes a file of each theme's cards that works by itself, in any project: the back, and the ace, jack, queen and
// king of every suit. Lettersphere's Gallery shows them, and has links to download them.
//
//   node tools/export-cards.mjs ../Lettersphere            every theme that its Gallery has, into gallery/cards/
//   node tools/export-cards.mjs ../Lettersphere --check    is any of them out of date there? (exit code 1 if so)
//   node tools/export-cards.mjs --out some-folder reef     only these, anywhere (all of them without a name)
//
// The drawings come from the same code as the game's own cards (js/card-art.js, js/deck-maker.js, decks/), so
// there's nothing to keep up by hand: run it again after changing a deck. What's different in the files is that
// nothing is left to look up. The colours stand at the top, and the classes of css/game.css (k-edge, k-gold...)
// have become attributes. That way there's no stylesheet to bring along, and a card also works as an .svg file.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { faceSvg, symbol } from '../js/card-art.js';
import { DECKS, HANDMADE, loadDeck } from '../js/decks.js';
import { artOf, backDrawing, deckColours } from '../js/deck-maker.js';
import { THEMES } from '../themes/js/themes.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SUITS = ['diamonds', 'hearts', 'spades', 'clubs']; // (in the game's order: js/rules.js)
// each card's function, its rank, what it's called, and the suit it's first shown in
const FACES = [
  ['ace', 1, 'Ace', 'As', 'spades'],
  ['jack', 11, 'Jack', 'Jota', 'hearts'],
  ['queen', 12, 'Queen', 'Reina', 'clubs'],
  ['king', 13, 'King', 'Rey', 'diamonds'],
];
// What two decks' faces are printed on is a CSS image in the game (`paper`). Here it's drawn, in the 88 x 128 of a card.
const PAPERS = {
  blueprint: `<path stroke="#fff" stroke-opacity=".1" d="${lines(16, (i) => `M0 ${i * 8 + 0.5}H88`)}${lines(11, (i) => `M${i * 8 + 0.5} 0V128`)}"/>`,
  notebook: `<path stroke="#4278d2" stroke-opacity=".17" d="${lines(8, (i) => `M0 ${+((i + 1) * 14.22 - 0.5).toFixed(1)}H88`)}"/>`,
};

/** This many lines, as part of a path: `one` gives the i-th. */
function lines(n, one) {
  return Array.from({ length: n }, (_, i) => one(i)).join('');
}

// ---------------- from classes to attributes ----------------

/** What css/game.css says for a selector, as [name, value] pairs, with its place in the file (later ones win). */
function styleOf(css, selector) {
  const at = css.indexOf(`\n${selector} {`);
  if (at < 0) throw new Error(`css/game.css has no ${selector}`);
  const inside = css.slice(css.indexOf('{', at) + 1, css.indexOf('}', at)).replace(/\/\*[\s\S]*?\*\//g, '');
  const pairs = inside.split(';').filter((d) => d.trim());
  return { at, pairs: pairs.map((d) => d.split(/:\s*/).map((x) => x.trim())) };
}

const css = fs.readFileSync(path.join(ROOT, 'css', 'game.css'), 'utf8');
const CLASSES = Object.fromEntries(
  ['fine', 'panel', 'k-cut', 'k-gold', 'k-soft', 'k-edge', 'k-line'].map((c) => [c, styleOf(css, `.${c}`)])
);
const HOLLOW = styleOf(css, '.hollow-suits .red .pip');
const NAMES = { 'var(--card-face)': '${FACE}', 'var(--card-gold)': '${GOLD}' }; // (constants in the files)

/** A drawing with attributes in place of its classes. hollow: is it a suit that's only an outline (night-red)? */
function plain(svg, hollow = false) {
  const drawn = svg.replace(/<(\w+)((?:\s[\w:-]+="[^"]*")*)\s*(\/?)>/g, (tag, name, inside, end) => {
    const all = new Map([...inside.matchAll(/\s([\w:-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
    const classes = all.get('class')?.split(/\s+/).filter(Boolean);
    if (!classes) return tag;
    all.delete('class');
    const styles = classes
      .map((c) => (c === 'pip' ? hollow && HOLLOW : (CLASSES[c] ?? unknown(c))))
      .filter(Boolean);
    // (a class wins over an attribute, as in the game, and the one that's later in the stylesheet over the others)
    for (const { pairs } of styles.sort((a, b) => a.at - b.at)) for (const [k, v] of pairs) all.set(k, v);
    return `<${name}${[...all].map(([k, v]) => ` ${k}="${v}"`).join('')}${end}>`;
  });
  // (the colours are looked up in the page in the game: here they're constants)
  return drawn.replace(/var\([^)]*\)/g, (v) => NAMES[v] ?? unknown(v));
}
/** A class or colour that this doesn't know: better to stop than to draw it wrong. */
function unknown(c) {
  throw new Error(`a drawing has "${c}" in it: tell tools/export-cards.mjs about it`);
}

// ---------------- a theme's file ----------------

/** Text to go into a template literal. */
const literal = (text) => `\`${text}\``;

/** What a deck's own first comment says about it, in lines for a comment of a file here. */
function about(id) {
  const first = fs.readFileSync(path.join(ROOT, 'decks', `${id}.js`), 'utf8').split('\n');
  const words = first
    .slice(
      0,
      first.findIndex((l) => !l.startsWith('//'))
    )
    .map((l) => l.replace(/^\/\/ ?/, ''));
  return wrapped(words.join(' '));
}
/** Text as lines of a comment, up to 100 long. */
function wrapped(text) {
  const out = ['//'];
  for (const word of text.split(/\s+/)) {
    if (out.at(-1).length + word.length > 98) out.push('//');
    out[out.length - 1] += ` ${word}`;
  }
  return out.join('\n');
}
/** The font that a deck's letters are drawn from, as people write it: Abril Fatface. */
function fontOf(id) {
  const deck = fs.readFileSync(path.join(ROOT, 'decks', `${id}.js`), 'utf8');
  const file = deck.match(/from '\.\/letters\/([\w-]+\.js)'/)?.[1];
  if (!file) return null;
  const font = fs
    .readFileSync(path.join(ROOT, 'decks', 'letters', file), 'utf8')
    .match(/ from ([\w-]+) \(SIL/)[1];
  return font.replace(/(^|-)(\w)/g, (_, dash, letter) => (dash && ' ') + letter.toUpperCase());
}

/** The four suits' symbols for each place on a card, as code. */
function pipsCode(art, hollow) {
  const lists = ['corner', 'middle', 'court'].map((place) => [
    place,
    SUITS.map((_, s) => `    ${literal(plain(symbol(art, s, place), hollow && s < 2))},`).join('\n'),
  ]);
  const code = [];
  const names = new Map(); // a list -> the place that has it already: many decks have the same in all three
  for (const [place, list] of lists) {
    if (names.has(list)) continue;
    names.set(list, place);
    code.push(`  ${place}: [\n${list}\n  ],`);
  }
  const same = lists.filter(([place, list]) => names.get(list) !== place);
  return { code: code.join('\n'), same: same.map(([place, list]) => [place, names.get(list)]) };
}

/** The whole file with a theme's cards. */
export function cardsFile(theme) {
  const { id, englishName } = theme;
  const { hollow } = DECKS[id];
  const art = artOf(id);
  const c = deckColours(theme);
  const file = `${id}-cards.js`;
  if (art.paper && !PAPERS[id])
    throw new Error(`${id} has a paper: draw it in PAPERS in tools/export-cards.mjs`);

  // the faces, with a mark where a suit's symbol goes, to be filled in by the file itself
  const marked = { ...art, pip: (suit, place) => `\${pip('${place}')}` };
  const faces = FACES.map(([name, rank]) => {
    const suits = SUITS.map((_, s) =>
      literal(plain(faceSvg(s * 13 + rank - 1, marked).replace(/^<svg[^>]*>|<\/svg>$/g, '')))
    );
    const [what, one] = [name.toUpperCase(), new Set(suits).size === 1];
    return one
      ? `/** What's on the ${name}. pip: gives the suit's symbol for a place on the card. */\nconst ${what} = (pip) =>\n  ${suits[0]};`
      : `/** What's on the ${name}, which is another in each suit. pip: gives the suit's symbol for a place on the card. */\nconst ${what} = (pip, suit) =>\n  ({\n${SUITS.map((s, i) => `    ${s}: ${suits[i]},`).join('\n')}\n  })[suit];`;
  });
  // (its ids begin with the theme's id: here with the card's own)
  const back = backDrawing(theme, c)
    .replace(/^<svg[^>]*>|<\/svg>$/g, '')
    .replaceAll(new RegExp(`( id="|url\\(#|href="#)${id}-`, 'g'), '$1${n}-');
  const usesIds = back.includes('${n}');
  const pips = pipsCode(art, hollow);
  const font = fontOf(id);

  return `/*! ${englishName}'s cards, from Atmospheric Solitaire (https://atmosolitaire.com)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/AtmosphericSolitaire${
   font ? `\n *  The letters are drawn from the font ${font} (SIL Open Font License). */` : ' */'
 }
//
${about(id)}
//
// To use them in a project of your own, copy this file: it needs nothing else. Each function gives
// an SVG, as text, for a height in pixels:
//
//   <div id="hand"></div>
//   <script type="module">
//     import { back, ace, jack, queen, king } from './${file}';
//     document.getElementById('hand').innerHTML = back(200) + queen(200, 'hearts');
//   </script>
//
// The suits are 'diamonds', 'hearts', 'spades' and 'clubs'. (Open the page from a web server:
// browsers don't load modules from a file.)
//
// Made by tools/export-cards.mjs in Atmospheric Solitaire. Change the deck there, not this file.

const FACE = '${c.face}'; // the card, and what's cut out of the drawings
const EDGE = '${c.edge}'; // the line around it
const GOLD = '${c.gold}'; // hats, crowns and other treasures
const COLOURS = { diamonds: '${c.red}', hearts: '${c.red}', spades: '${c.ink}', clubs: '${c.ink}' };

// ---------------- the cards ----------------

/** The back of a card, this high in pixels. */
export const back = (size) => card(size, FACE, BACK);
/** An ace, this high in pixels. */
export const ace = (size, suit = 'spades') => face(size, suit, ACE);
/** A jack, this high in pixels. */
export const jack = (size, suit = 'hearts') => face(size, suit, JACK);
/** A queen, this high in pixels. */
export const queen = (size, suit = 'clubs') => face(size, suit, QUEEN);
/** A king, this high in pixels. */
export const king = (size, suit = 'diamonds') => face(size, suit, KING);

/** The cards, for a page that shows them all. suit: the one to begin with, on a card that has suits (draw(size, suit)). */
export const items = [
  { id: 'card-back', name: { en: 'Card back', es: 'Dorso' }, draw: back },
${FACES.map(([name, , en, es, suit]) => `  { id: 'card-${name}', name: { en: '${en}', es: '${es}' }, suit: '${suit}', draw: ${name} },`).join('\n')}
];

let cards = 0; // how many were drawn: each has ids of its own, so that any number can be on one page

// (all of these, as a page may have other ones for every svg in its stylesheet)
const PLAIN =
  'fill="currentColor" stroke="none" stroke-width="1" stroke-linecap="butt" stroke-linejoin="miter" stroke-dasharray="none"';

/** A card with something on it. drawing: gives that, for the start of the card's own ids. */
function card(size, colour, drawing) {
  const n = \`${id}-card-\${++cards}\`;
  return (
    \`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 128" width="\${+((size * 88) / 128).toFixed(2)}" height="\${size}" aria-hidden="true">\` +
    \`<clipPath id="\${n}-card"><rect width="88" height="128" rx="7"/></clipPath><g clip-path="url(#\${n}-card)" color="\${colour}" \${PLAIN}>\${drawing(n)}</g></svg>\`
  );
}
/** The line around a card. */
const LINE = \`<rect x=".5" y=".5" width="87" height="127" rx="6.5" fill="none" stroke="\${EDGE}"/>\`;

/** The face of a card in this suit. drawing: what's on it. */
function face(size, suit, drawing) {
  const at = Object.keys(COLOURS).indexOf(suit);
  if (at < 0) throw new Error(\`no such suit: \${suit}\`);
  /** The suit's symbol for a place on the card, about 28 across around 0,0. */
  const pip = (place) => PIPS[place][at];
  return card(
    size,
    COLOURS[suit],
    () => \`<rect width="88" height="128" fill="\${FACE}"/>\${PAPER}\${LINE}\${drawing(pip, suit)}\`
  );
}

// ---------------- the drawings ----------------

// what the faces are printed on, over their colour
const PAPER =${PAPERS[id] ? `\n  '${PAPERS[id]}'` : " ''"};
// the suits' symbols: in the corner, in the middle of an ace, and in what the jack, queen and king wear or hold
const PIPS = {
${pips.code}
};
${pips.same.map(([place, other]) => `PIPS.${place} = PIPS.${other};\n`).join('')}
${faces.join('\n\n')}

/** What's on the back${usesIds ? '. n: the start of its ids' : ''}. It looks the same upside down. */
const BACK = (${usesIds ? 'n' : ''}) =>
  \`${back}\${LINE}\`;
`;
}

// ---------------- the command ----------------

/** Read the command line, and write the files or compare them. */
async function run() {
  const args = process.argv.slice(2);
  /** Take an option off the command line, with what follows it if it takes something. */
  const option = (name, takes) => {
    const at = args.indexOf(name);
    return at < 0 ? null : takes ? args.splice(at, 2)[1] : args.splice(at, 1)[0];
  };
  const check = option('--check');
  let out = option('--out', true);
  /** Is this theme wanted there? */
  let there = () => true;
  if (!out) {
    const themes = path.join(args[0] ?? '', 'gallery', 'themes');
    if (!args[0] || !fs.existsSync(themes)) {
      console.error('Which folder is Lettersphere in? As in: node tools/export-cards.mjs ../Lettersphere');
      process.exit(2);
    }
    out = path.join(args.shift(), 'gallery', 'cards');
    /** Only those that the Gallery has. */
    there = (id) => fs.existsSync(path.join(themes, `${id}.js`));
  }
  const themes = THEMES.filter(
    (t) => HANDMADE.has(t.id) && there(t.id) && (!args.length || args.includes(t.id))
  );
  if (!check) fs.mkdirSync(out, { recursive: true });
  let [changed, size] = [0, 0];
  for (const theme of themes) {
    await loadDeck(theme.id);
    const to = path.join(out, `${theme.id}-cards.js`);
    const text = cardsFile(theme);
    size += text.length;
    if (fs.existsSync(to) && fs.readFileSync(to, 'utf8') === text) continue;
    changed++;
    if (check) console.log(`out of date: ${theme.id}`);
    else fs.writeFileSync(to, text);
  }
  const all = `${themes.length} themes, ${Math.round(size / 1024)} KB`;
  console.log(check ? `${all}: ${changed} to make again.` : `${all}: ${changed} files written to ${out}`);
  process.exit(check && changed ? 1 : 0);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await run();
