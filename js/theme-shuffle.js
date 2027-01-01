// Theme Shuffle, a perk from Lettersphere: every deal comes in a different
// theme, and none comes back until all of them have been seen. It's on until
// it's turned off, with the switch on the menu.
//
// - Every game starts in Seaside: when it's chosen for the first time, and in its
//   first deal. So a new player does too.
// - The theme the player chose is left alone, so turning this off goes back to
//   it. Choosing one turns this off.
// - Starting the same deal again keeps its theme.
// - With "Shuffle only these" it keeps to the player's favorites, the themes with a heart.
// - In the app from Google Play it goes through the locked themes too (js/locks.js). Only when it keeps to the favorites,
//   it leaves the locked ones out.
// - A deal's theme belongs to its cards: when the player goes to another game and
//   back, it comes back with them.
import { Store, Settings, DEFAULT_THEME } from './storage.js';
import { isOpen } from './locks.js';
import { THEMES } from '../themes/js/themes.js';

// These are made to be easy to see or to read, so they're only for who chooses them (or gives them a heart)
const SKIPPED = ['contrast', 'mono', 'color-safe', 'night-red'];
export const POOL = THEMES.map((t) => t.id).filter((id) => !SKIPPED.includes(id));

/** The themes with a heart (their ids). */
export const favorites = () => Settings.get('favorites').filter((id) => THEMES.some((t) => t.id === id));
/** Does it keep to those? (Without any there's nothing to keep to.) */
export const isPicky = () => Settings.get('onlyFavorites') && favorites().some(isOpen);
/** The themes that it goes through. */
const pool = () => (isPicky() ? favorites().filter(isOpen) : POOL);

const saved = Store.get('shuffle', null);
let now = saved?.now ?? null; // the theme on the screen, unless it's off (null: the player's own)
let after = saved?.next ?? null; // the next deal's, picked ahead so its scene can be made in time
let seen = Array.isArray(saved?.seen) ? saved.seen : []; // the themes there have been since they were last all seen
// The theme of each game's cards, under the game's id (null: the player's own). A game that was never dealt isn't in it.
// (Up to v0.1.2 only `now` was kept. For who comes from there, all games but the chosen one are as good as new.)
const worn = { ...(saved && (saved.worn ?? { [Settings.get('game')]: now })) };

/** Keep where we are, for the next visit. */
const save = () => Store.set('shuffle', { now, next: after, seen, worn });

/** Is the chosen game a new one, that was never dealt? */
const isNew = () => worn[Settings.get('game')] === undefined;

/**
 * The theme on the screen (its id): the shuffled one, or the player's own. One that's gone from Lettersphere, or that's
 * locked (it can come with a backup from the website), becomes the one that new players get.
 */
export function shown() {
  const own = Settings.get('theme');
  const id = (Settings.get('themeShuffle') && now) || (isOpen(own) ? own : DEFAULT_THEME);
  return THEMES.some((t) => t.id === id) ? id : DEFAULT_THEME;
}

/**
 * What the player picked, for Global Stats: the theme on the screen, if they chose it or gave it a heart to have only
 * those, or else 'shuffle', as it says nothing about a theme that Theme Shuffle came up with it.
 */
export const picked = () => (Settings.get('themeShuffle') && !isPicky() ? 'shuffle' : shown());

/** The themes that haven't been seen yet, without the one on the screen: never the same twice in a row. */
const unseen = () => pool().filter((id) => !seen.includes(id) && id !== shown());

/** The next deal's theme (its id), or null when it will stay the same. */
export function next() {
  if (!Settings.get('themeShuffle') || isNew()) return null;
  if (!unseen().includes(after)) {
    if (!unseen().length) seen = seen.filter((id) => !pool().includes(id)); // all seen: round again
    const left = unseen();
    after = left[Math.floor(Math.random() * left.length)] ?? shown(); // (the only favorite stays)
    save();
  }
  return after;
}

/** The chosen game's cards are in this theme from now on (its id, or null for the player's own). */
function wear(id) {
  now = worn[Settings.get('game')] = id;
  if (!seen.includes(shown())) seen.push(shown());
}
/** Go to the next theme. */
const goOn = () => wear(next() ?? shown());

/** New cards are being dealt: on to their theme. (A new game's first ones stay in Seaside.) */
export function deal() {
  if (Settings.get('themeShuffle')) goOn();
  else wear(null);
  save();
}

/**
 * The player went to another game. cards: are there any on its table, from last time? Their theme comes back with
 * them. A new game is in Seaside. Otherwise the theme stays as it is until the next deal.
 */
export function goTo(cards) {
  const theirs = worn[Settings.get('game')];
  if (isNew()) {
    now = DEFAULT_THEME;
    if (cards) wear(now); // (from v0.1.2 or before)
  } else if (cards) {
    if (theirs || !Settings.get('themeShuffle')) wear(theirs);
    else goOn(); // (they were dealt without a theme)
  }
  save();
}

/** Turn it on or off. Turned on, it shows at once: cards dealt without it get a theme too. */
export function turn(on) {
  Settings.set('themeShuffle', on);
  if (on && isNew()) now = DEFAULT_THEME;
  else if (on && !now) goOn();
  save();
}

/** Give a theme (its id) a heart, or take it away. */
export function like(id, on) {
  const others = favorites().filter((other) => other !== id);
  Settings.set('favorites', on ? [...others, id] : others);
}

/** The player chose a theme. Says whether that turned Theme Shuffle off. */
export function choose(id) {
  const was = Settings.get('themeShuffle');
  Settings.set('theme', id);
  Settings.set('themeShuffle', false);
  return was;
}
