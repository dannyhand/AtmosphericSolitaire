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
const OFTEN = 5 * 60 * 1000; // ms from one new version to the next one, at least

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
  serviceWorker.addEventListener('message', () => setInterval(startNew, 1000), { once: true });
  try {
    await serviceWorker.register(new URL('../sw.js', import.meta.url));
    const { active } = await serviceWorker.ready;
    active.postMessage(connection?.saveData ? [] : REST); // (whoever saves data gets each when it's needed)
  } catch {
    /* a private window, or no room left: the game plays without it */
  }
}
