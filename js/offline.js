// Saves the game on the device, with sw.js, and starts new versions of it. js/app.js begins with this when the game has
// been up for a moment.
import { THEMES } from '../themes/js/themes.js';
import { HANDMADE } from './decks.js';
import { LANGUAGES } from './i18n.js';
import { Store } from './storage.js';

/** The files whose addresses the code puts together. sw.js finds all the others by itself. */
export const REST = [
  ...Object.keys(LANGUAGES).flatMap((tag) => [`js/i18n/${tag}.js`, `themes/names/${tag}.js`]),
  ...THEMES.map(({ id }) => `img/themes/${id}.webp`),
  ...[...HANDMADE].map((id) => `decks/${id}.js`),
];
const OFTEN = 60 * 1000; // ms from one new version to the next one, and from one look for it to the next, at least

/** Save the game, and look for a new version. quiet() says whether the page may be loaded again just now. */
export async function saveGame(quiet) {
  const { serviceWorker, connection } = navigator;
  if (!serviceWorker) return;
  // Start the new version, unless somebody is in the middle of something. (And not again and again, whatever goes
  // wrong. It starts by itself the next time that the game is opened)
  const startNew = () => {
    if (!quiet() || Date.now() - Store.get('renewed', 0) < OFTEN) return;
    Store.set('renewed', Date.now());
    location.reload();
  };
  /**
   * There's a new version. Safari still has the old one's scripts in memory, and would mix them with the new ones when the
   * page is loaded again. It forgets one when its address is fetched as something else than a script, as here. files: the
   * addresses of those that have changed.
   */
  const prepare = async ({ data: files }) => {
    if (Array.isArray(files))
      await Promise.allSettled(files.map((file) => fetch(file).then((answer) => answer.blob())));
    setInterval(startNew, 1000);
  };
  serviceWorker.addEventListener('message', prepare, { once: true });
  try {
    await serviceWorker.register(new URL('../sw.js', import.meta.url));
    const { active } = await serviceWorker.ready;
    let looked = 0; // when it last did
    /** Have sw.js look at the server, unless it just did. */
    const look = () => {
      if (document.hidden || Date.now() - looked < OFTEN) return;
      looked = Date.now();
      active.postMessage(connection?.saveData ? [] : REST); // (whoever saves data gets each when it's needed)
    };
    look();
    // and whenever the player comes back to it: on a phone a page can stay open for weeks
    document.addEventListener('visibilitychange', look);
  } catch {
    /* a private window, or no room left: the game plays without it */
  }
}
