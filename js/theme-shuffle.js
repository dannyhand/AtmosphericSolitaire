// Theme Shuffle, a perk from Lettersphere: every deal comes in a different
// theme, and none comes back until all of them have been seen. It's on until
// it's turned off, with the switch on the menu.
//
// - A new player starts in Seaside, on the menu and in the first deal.
// - The theme the player chose is left alone, so turning this off goes back to
//   it. Choosing one turns this off.
// - Starting the same deal again keeps its theme.
import { Store, Settings, DEFAULT_THEME } from './storage.js';
import { THEMES } from '../themes/js/themes.js';

// These are made to be easy to see or to read, so they're only for who chooses them
const SKIPPED = ['contrast', 'mono', 'color-safe', 'night-red'];
export const POOL = THEMES.map((t) => t.id).filter((id) => !SKIPPED.includes(id));

const saved = Store.get('shuffle', null);
let newPlayer = !saved; // nothing has been dealt yet
let now = saved?.now ?? null; // the theme of the cards on the table (null: the player's own)
let after = saved?.next ?? null; // the next deal's, picked ahead so its scene can be made in time
let seen = Array.isArray(saved?.seen) ? saved.seen : []; // the themes there have been since they were last all seen

/** Keep where we are, for the next visit. */
const save = () => Store.set('shuffle', { now, next: after, seen });

/**
 * The theme on the screen (its id): the shuffled one, or the player's own. One that's gone from
 * Lettersphere becomes the one that new players get.
 */
export function shown() {
  const id = (Settings.get('themeShuffle') && now) || Settings.get('theme');
  return THEMES.some((t) => t.id === id) ? id : DEFAULT_THEME;
}

/** The themes that haven't been seen yet, without the one on the screen: never the same twice in a row. */
const unseen = () => POOL.filter((id) => !seen.includes(id) && id !== shown());

/** The next deal's theme (its id), or null when it will stay the same. */
export function next() {
  if (!Settings.get('themeShuffle') || newPlayer) return null;
  if (!unseen().includes(after)) {
    if (!unseen().length) seen = []; // all seen: round again
    const left = unseen();
    after = left[Math.floor(Math.random() * left.length)];
    save();
  }
  return after;
}

/** Go to the next theme. */
function goOn() {
  now = next() ?? shown();
  if (!seen.includes(now)) seen.push(now);
}

/** New cards are being dealt: on to their theme. (A new player's first deal stays in Seaside.) */
export function deal() {
  if (Settings.get('themeShuffle')) goOn();
  else {
    now = null;
    if (!seen.includes(shown())) seen.push(shown());
  }
  newPlayer = false;
  save();
}

/** Turn it on or off. Turned on, it shows at once: cards dealt without it get a theme too. */
export function turn(on) {
  Settings.set('themeShuffle', on);
  if (on && !now && !newPlayer) goOn();
  save();
}

/** The player chose a theme. Says whether that turned Theme Shuffle off. */
export function choose(id) {
  const was = Settings.get('themeShuffle');
  Settings.set('theme', id);
  Settings.set('themeShuffle', false);
  return was;
}
