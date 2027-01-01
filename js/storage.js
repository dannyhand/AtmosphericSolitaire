// Everything the game remembers, in localStorage under "atmospheric.".

/**
 * Is this the beta? It's in beta/solitaire/, inside the game's own folder. Both have one localStorage, so it keeps what
 * it remembers apart: nothing that goes wrong there can harm the saved games and statistics of the real one.
 */
export const BETA = import.meta.url.includes('/beta/');
const PREFIX = BETA ? 'atmospheric.beta.' : 'atmospheric.';

let over = false; // everything was replaced (Store.replace), and the page is about to start again

export const Store = {
  /** What was kept under `key`, or `fallback` when there's nothing (or it can't be read). */
  get(key, fallback) {
    try {
      const v = localStorage.getItem(PREFIX + key);
      return v == null ? fallback : JSON.parse(v);
    } catch {
      return fallback;
    }
  },
  /** Keep `value` (anything JSON can hold) under `key`. */
  set(key, value) {
    if (over) return;
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      /* private window or storage full: the game still plays */
    }
  },
  /**
   * Put other things in the place of these: { key: value }, or null for nothing. From then on nothing more is kept, until
   * the page has started again: the game that's still on it would be saved over them on its way out. When there's no room,
   * it throws, and all is as it was.
   */
  replace(all) {
    const were = Object.keys(all).map((key) => [PREFIX + key, localStorage.getItem(PREFIX + key)]);
    /** Keep these texts, by their whole keys. What there's none of goes first, to make room. */
    const keep = (texts) => {
      for (const [key] of texts) localStorage.removeItem(key);
      for (const [key, text] of texts) if (text !== null) localStorage.setItem(key, text);
    };
    try {
      keep(
        Object.entries(all).map(([key, value]) => [
          PREFIX + key,
          value === null ? null : JSON.stringify(value),
        ])
      );
    } catch (error) {
      keep(were);
      throw error;
    }
    over = true;
  },
};

/** The theme (its id) that a new player starts in: a welcoming one. */
export const DEFAULT_THEME = 'seaside';

// every setting, as it is for a new player
const values = {
  theme: DEFAULT_THEME, // the player's own choice (js/theme-shuffle.js has the theme on the screen)
  themeShuffle: true, // a different theme with every deal
  favorites: [], // the themes with a heart (their ids)
  onlyFavorites: false, // Theme Shuffle keeps to those
  language: null, // its tag (js/i18n.js), or null for the device's
  game: 'klondike', // the chosen game: its id, from js/games/index.js
  draw: 3, // Klondike: cards turned over at a time, 1 or 3
  suits: 1, // Spider: how many suits there are, 1, 2 or 4
  relatives: {}, // where several games share a place in the picker, the one chosen there last: klondike -> double-klondike
  winnable: true, // only deals that can be won (the solver makes sure)
  baby: false, // Baby Mode: only easy deals
  lightCards: false, // light cards on dark themes too
  autoFinish: false,
  leftHanded: false, // the deck on the left
  sound: true,
  vibration: true,
  reduceMotion: false,
  globalStats: true, // the player's deals count in Global Stats (js/counting.js)
  updateCheck: true, // the apps from GitHub: look for a new version when it starts
  ...Store.get('settings', {}),
};

// (The scenes ask Settings too, for reduceMotion: tools/theme-stand-ins/storage.js.)
export const Settings = {
  /** A setting's value. */
  get: (key) => values[key],
  /** All of them. */
  all: () => ({ ...values }),
  /** Change a setting, and keep it. */
  set(key, value) {
    values[key] = value;
    Store.set('settings', values);
  },
};
