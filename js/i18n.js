// The game's texts, in the player's language. It works like the js/i18n.js of Lettersphere.
//
// Every word that players see is in js/i18n/: in English in en-US.js, and in each other language in a file of its
// own with the same keys. The code asks for one by its key:
//   tr('menu.play')                       -> "Play"
//   tr('games.help', { game: 'Golf' })    -> "How to play Golf"
//   tr('bar.moves', { n: 3 })             -> "3 moves"      (of { one, other }, by the number n)
// What stands in index.html is marked there instead, and applyI18n() writes it:
//   <b data-i18n="menu.play"></b>
//   <button data-i18n-attr="aria-label:bar.undo;title:bar.undo">
// Elements that the code makes can be marked like that too. Then they change with the language by themselves.
//
// The themes' names are in themes/names/, where the sync puts them (tools/sync-themes.mjs).
//
// Another language needs a file in js/i18n/ with its tag for a name (like fr.js), one with the themes' names, and a
// line in LANGUAGES. `node tests/texts.mjs` says what's missing in it. As long as Lettersphere doesn't have that language,
// the themes' names come from tools/theme-names/. And the font needs all of its letters: Outfit has those of most
// languages of Western Europe and of Filipino, but not of Vietnamese, which has a font of its own (`:lang(vi)` in css/game.css).
import TEXTS from './i18n/en-US.js';
import NAMES from '../themes/names/en-US.js';

const ENGLISH = { ...NAMES, ...TEXTS };
/** The languages there are: the tag of each, and what it calls itself. */
export const LANGUAGES = { 'en-US': 'English', es: 'Español', fil: 'Filipino', vi: 'Tiếng Việt' };
/** What else a device may call one of them: tl is Tagalog, which Filipino comes from. */
const ALSO = { tl: 'fil' };
/** What to have ready before a language is shown: its font, as for a style's `font`, and a letter that only it has. */
const FONTS = { vi: ['600 16px Lexend', 'ơ'] };

let tag = 'en-US'; // the language that's shown
let texts = ENGLISH; // what's said in it (English says what it doesn't)
let plurals = new Intl.PluralRules(tag);
let wanted = tag; // the language that was asked for last

/** The tag of the language that's shown, for dates and the like. */
export const language = () => tag;

/** The text with this key, with what's in `more` filled in for its {names}. */
export function tr(key, more = {}) {
  let text = texts[key] ?? ENGLISH[key];
  if (text === undefined) {
    console.error(`js/i18n/ has no text called ${key}`);
    return key;
  }
  if (typeof text === 'object') text = text[plurals.select(more.n)] ?? text.other;
  return text.replace(/\{(\w+)\}/g, (all, name) => more[name] ?? all);
}

/** Write the texts that are marked in the page. */
function applyI18n() {
  for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = tr(el.dataset.i18n);
  for (const el of document.querySelectorAll('[data-i18n-attr]'))
    for (const pair of el.dataset.i18nAttr.split(';')) {
      const [attribute, key] = pair.split(':');
      el.setAttribute(attribute, tr(key));
    }
}

/** The language to start in (its tag): the one the player chose, or else the device's, or else English. */
export function pickLanguage(chosen) {
  if (chosen in LANGUAGES) return chosen;
  const ours = Object.keys(LANGUAGES);
  for (const want of navigator.languages) {
    // the one that is the same as far as `part` of its tag goes
    const like = (part) => ours.find((t) => part(t.toLowerCase()) === part(want.toLowerCase()));
    const plain = want.toLowerCase().split('-')[0];
    const found = like((t) => t) ?? like((t) => t.split('-')[0]) ?? ALSO[plain]; // (es-MX isn't there, so es)
    if (found) return found;
  }
  return 'en-US';
}

/** Wait for a language's own font, if it has one, but not for long: without it the device's font does. */
async function fontFor(want) {
  if (!FONTS[want]) return;
  const late = new Promise((done) => setTimeout(done, 1500));
  await Promise.race([document.fonts?.load(...FONTS[want]).catch(() => {}), late]);
}

/**
 * Show the page in a language (its tag), once its texts are here. Says whether that worked: without a connection
 * they may not come, and then it stays as it is.
 */
export async function useLanguage(want) {
  wanted = want;
  let found = ENGLISH;
  if (want !== 'en-US')
    found = await Promise.all([import(`./i18n/${want}.js`), import(`../themes/names/${want}.js`)]).then(
      ([own, names]) => ({ ...names.default, ...own.default }),
      () => null
    );
  if (found) await fontFor(want);
  if (wanted !== want) return true; // (another one was chosen meanwhile)
  if (found) {
    tag = want;
    texts = found;
    plurals = new Intl.PluralRules(tag);
    document.documentElement.lang = tag;
  }
  applyI18n();
  return !!found;
}
