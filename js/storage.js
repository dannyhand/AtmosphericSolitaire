// Everything the game remembers, in localStorage under "atmospheric.".
const PREFIX = 'atmospheric.';

export const Store = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem(PREFIX + key);
      return v == null ? fallback : JSON.parse(v);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      /* private window or storage full: the game still plays */
    }
  },
};

const values = {
  theme: 'aurora',
  draw: 3, // cards turned over at a time: 1 or 3
  deals: 'any', // 'any', 'winnable' (proved by the solver) or 'easy'
  lightCards: false, // light cards on dark themes too
  autoFinish: false,
  leftHanded: false, // the deck on the left
  sound: true,
  vibration: true,
  reduceMotion: false,
  ...Store.get('settings', {}),
};

// (The scenes ask Settings too, for reduceMotion: tools/theme-stand-ins/storage.js.)
export const Settings = {
  get: (key) => values[key],
  set(key, value) {
    values[key] = value;
    Store.set('settings', values);
  },
};
