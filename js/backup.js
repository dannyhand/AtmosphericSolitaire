// The player's backup: their games, statistics and options in a file, to keep or to take to another device. "Save to a
// file" and "Load a file" in the options lead here (js/app.js). Nothing is sent anywhere: the player says where the file goes.
//
// It's JSON: { app, version, saved (the time), data: { key: what's kept under it } }, with the same keys as in js/storage.js.
// Anybody can change such a file, or load one from a version that kept things in another way. So only what this version
// knows, and could have written itself, is taken from it: one that isn't right would stop the game from ever starting again.
import { Store, Settings } from './storage.js';
import { Native } from './native.js';
import { LANGUAGES } from './i18n.js';
import { THEMES } from '../themes/js/themes.js';
import { GAMES, KINDS, headOf } from './games/index.js';
import { blank, keptAs, stats, wholeGame } from './games/play.js';

const APP = 'atmospheric-solitaire';
const LARGEST = 5e6; // letters. (A real one with a long game in progress in every kind has some 200,000)

/** Is this an object, and not a list or nothing? */
const isObject = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
/** Is this the id of a theme? */
const isTheme = (id) => THEMES.some((t) => t.id === id);
/** Is this the id of a game? */
const isGame = (id) => Object.hasOwn(GAMES, id);
/** Is this a number that a game could have counted to? */
const isCount = (n) => Number.isFinite(n) && n >= 0;
/** Those of an object's entries for which ok(key, value) is true. */
const only = (v, ok) => Object.fromEntries(Object.entries(isObject(v) ? v : {}).filter(([k, x]) => ok(k, x)));

/** The options from a file: those that there are, if they're of the right kind. */
function cleanSettings(theirs) {
  const now = Settings.all();
  const known = only(
    theirs,
    (k, v) => Object.hasOwn(now, k) && v !== null && !isObject(v) && !Array.isArray(v)
  );
  const more = {
    theme: isTheme(theirs.theme) ? theirs.theme : now.theme,
    game: isGame(theirs.game) ? theirs.game : 'klondike',
    language: Object.hasOwn(LANGUAGES, theirs.language) ? theirs.language : now.language,
    // (a game that shares a place in the picker, under the one whose place it is)
    relatives: only(theirs.relatives, (head, id) => isGame(id) && headOf(GAMES[id]).id === head),
    favorites: Array.isArray(theirs.favorites) ? [...new Set(theirs.favorites)].filter(isTheme) : [],
  };
  return { ...now, ...only(known, (k, v) => typeof v === typeof now[k]), ...more };
}

/** The statistics from a file. */
function cleanStats(theirs) {
  const kinds = KINDS.map(({ kind }) => [
    kind,
    { ...blank(), ...only(theirs[kind], (k, n) => Object.hasOwn(blank(), k) && isCount(n)) },
  ]);
  // (a Daily Deal's best score is under its date and its kind of game: 2026-12-30-golf)
  const isDaily = (k, n) =>
    /^\d{4}-\d\d-\d\d$/.test(k.slice(0, 10)) && KINDS.some(({ kind }) => k.slice(11) === kind) && isCount(n);
  return { ...Object.fromEntries(kinds), daily: only(theirs.daily, isDaily) };
}

/** Where Theme Shuffle was (js/theme-shuffle.js). */
const cleanShuffle = (theirs) => ({
  now: isTheme(theirs.now) ? theirs.now : null,
  next: isTheme(theirs.next) ? theirs.next : null,
  seen: Array.isArray(theirs.seen) ? theirs.seen.filter(isTheme) : [],
  worn: only(theirs.worn, (game, id) => isGame(game) && (id === null || isTheme(id))),
});

/** A game in progress, or null when it can't be gone on with. */
function cleanGame(id, theirs) {
  try {
    const game = wholeGame(id, theirs);
    if (!game) return null;
    const daily = /^\d{4}-\d\d-\d\d$/.test(game.daily) ? game.daily : null;
    delete game.counted; // (Global Stats: it counts where it was begun)
    return { ...game, daily, notes: Array.isArray(game.notes) ? game.notes : null };
  } catch {
    return null;
  }
}

/** How many games were won, by these statistics. */
const wonIn = (all) => KINDS.reduce((n, { kind }) => n + all[kind].won, 0);
/** How many were won on this device. */
export const wonHere = () => wonIn(stats);

/** All that a backup holds, as the text of its file. version: the game's. */
export function makeBackup(version) {
  const keys = ['settings', 'stats', 'shuffle', ...Object.keys(GAMES).map(keptAs)];
  const data = Object.fromEntries(keys.map((k) => [k, Store.get(k, null)]).filter(([, v]) => v !== null));
  return JSON.stringify({ app: APP, version, saved: new Date().toISOString(), data });
}

/** Save the backup to a file. Gives the message about it (its key), or null when there's nothing left to say. */
export async function saveBackup(version) {
  const text = makeBackup(version);
  const now = new Date();
  // two digits: 07
  const two = (n) => String(n).padStart(2, '0');
  // (with the time, so that two of the same day don't clash)
  const date = [now.getFullYear(), two(now.getMonth() + 1), two(now.getDate())].join('-');
  const name = `solitaire-backup-${date}-${two(now.getHours())}${two(now.getMinutes())}`;
  // (the Android app hands it to another one, like Drive or Files. All of those take a .txt)
  if (Native.isApp) {
    const saved = await Native.saveFile(`${name}.${Native.isDesktop ? 'json' : 'txt'}`, text);
    return saved ? 'say.backup.saved' : null;
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  link.download = `${name}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  return 'say.backup.downloads'; // (that's where browsers put it)
}

/** Read a file: { saved (a Date, or null), won (how many games), data (each key with what to keep under it) }. Null: it isn't a backup of this game. */
export async function readBackup(file) {
  if (file.size > LARGEST) return null;
  let theirs;
  try {
    theirs = JSON.parse(await file.text());
  } catch {
    return null;
  }
  if (theirs?.app !== APP || !isObject(theirs.data)) return null;
  const { settings, stats: counted, shuffle, ...rest } = theirs.data;
  const [options, counts, round] = [settings, counted, shuffle].map((v) => (isObject(v) ? v : {}));
  const data = { settings: cleanSettings(options), stats: cleanStats(counts), shuffle: cleanShuffle(round) };
  for (const id in GAMES) data[keptAs(id)] = cleanGame(id, rest[keptAs(id)]);
  const saved = new Date(theirs.saved);
  return { saved: isNaN(saved) ? null : saved, won: wonIn(data.stats), data };
}

/**
 * Put what was read in the place of what's here, and start the game again with it. It throws when there's no room for it,
 * and then everything is as it was.
 */
export function useBackup({ data }) {
  Store.replace({ ...data, loaded: true });
  location.reload();
}
