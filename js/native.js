// What only the apps do: the Android one, and those for Windows, macOS and Linux. In a browser nothing here does anything,
// so the same files are the website and the apps.
//
// The Android app is the game's files inside Capacitor, which puts window.Capacitor in the page before the page's own scripts
// run. The game has no bundler, so the plugins are asked for by name. tools/android.py makes the app and says which
// plugins are in it. The desktop apps are the same files in a window of Tauri's (desktop/), where desktop/shim.js puts
// window.AtmosphericDesktop in the page.

/**
 * Is this the app from Google Play? tools/android.py makes this true in that one. It gets its new versions from there,
 * so it doesn't look for them on GitHub.
 */
export const PLAY_BUILD = false;
/**
 * Where the menu's banner leads in that app. Google Play allows no way to a page with donation links, not even by way of
 * another page, and atmos.cards leads to some. So it has no banner while this is empty. An address on Google Play can go
 * here, once there's one for the other games.
 */
export const PLAY_GAMES_URL = '';

const { Capacitor, AtmosphericDesktop } = globalThis;
/** One of the app's plugins, or null when it isn't there. */
const plugin = (name) => Capacitor?.Plugins?.[name] ?? Capacitor?.registerPlugin?.(name) ?? null;

let colour = ''; // of the window, behind the phone's bars
/** Paint the window in that colour. (MainActivity.java puts AtmosphericWindow in the page.) */
function paintWindow() {
  if (colour) globalThis.AtmosphericWindow?.setBackground(colour);
}

// how the vibrations of js/sound.js feel with the phone's own ones, which are finer than a plain buzz
const HAPTICS = {
  flip: ['impact', { style: 'LIGHT' }],
  place: ['impact', { style: 'MEDIUM' }],
  invalid: ['notification', { type: 'ERROR' }],
  win: ['notification', { type: 'SUCCESS' }],
};

export const Native = {
  /** Is this one of the apps, and not the website? */
  isApp: !!AtmosphericDesktop || !!Capacitor?.isNativePlatform?.(),

  /** Is it one for the desktop? */
  isDesktop: !!AtmosphericDesktop,

  /** What it's for: android, windows, macos or linux. (In a browser: web.) */
  platform: AtmosphericDesktop?.platform ?? Capacitor?.getPlatform?.() ?? 'web',

  /**
   * The theme's kind (light or dark) and its colour, for the bars at the top and the bottom of the phone. The game is
   * drawn behind them, so only the signs on them have to change: dark ones on a light theme. On a phone whose WebView
   * is older than Chromium 140 the game stays clear of the bars, and what's behind them is the app's window.
   */
  setBarStyle(scheme, background) {
    if (!this.isApp || this.isDesktop) return;
    colour = background;
    paintWindow();
    // (Capacitor paints the window its own colour when it changes the bars, so ours has to follow)
    plugin('SystemBars')
      ?.setStyle?.({ style: scheme === 'light' ? 'LIGHT' : 'DARK' })
      ?.then(paintWindow, () => {});
  },

  /** Call this function when the phone's Back button (or swipe) is used. The app does nothing by itself then. */
  onBack(fn) {
    plugin('App')?.addListener('backButton', fn);
  },

  /**
   * Save a text in a file, wherever the player wants it. Says whether it's sure to be there: on the desktop they're asked
   * where. On Android the phone asks which app should have it, like Drive or Files, and what comes of that nobody knows.
   */
  async saveFile(name, text) {
    if (this.isDesktop) return AtmosphericDesktop.saveFile(name, text);
    const file = { path: name, data: text, directory: 'CACHE', encoding: 'utf8' };
    const { uri } = await plugin('Filesystem').writeFile(file);
    try {
      await plugin('Share').share({ files: [uri] });
    } catch (error) {
      if (!/cancel/i.test(error?.message)) throw error;
    }
    return false;
  },

  /** Close the Android app. (The others have a window to close.) */
  exit() {
    plugin('App')?.exitApp();
  },

  /** Vibrate (a name in HAPTICS). */
  vibrate(name) {
    const [kind, options] = HAPTICS[name];
    plugin('Haptics')
      ?.[kind](options)
      ?.catch(() => {});
  },
};

if (Native.isApp && !Native.isDesktop) {
  // (the first time can be too early: Android may not have given the page its object yet)
  addEventListener('load', paintWindow);
  document.addEventListener('visibilitychange', () => document.hidden || paintWindow());
}
