// Which themes are locked. Only the app from Google Play has any: those that cost a token in Lettersphere (`premium` in
// themes/js/themes.js), until the player buys All Themes there (js/purchases.js). In all the others every theme is open.
//
// A locked theme can't be chosen, that's all. Theme Shuffle goes through every theme, locked or not, so that players see
// them all. Only "Shuffle only these" leaves locked ones out, or a single heart would be as good as choosing one.
import { Store } from './storage.js';
import { PLAY_BUILD } from './native.js';
import { THEMES } from '../themes/js/themes.js';

/** The locked themes (their ids), as long as All Themes isn't bought. */
export const LOCKED = PLAY_BUILD ? THEMES.filter((t) => t.premium).map((t) => t.id) : [];

// (It isn't part of a backup, js/backup.js: on another device Google Play says that it was bought)
let owned = Store.get('allThemes', false) === true;

/** Are there locked themes here? */
export const anyLocked = () => LOCKED.length > 0 && !owned;
/** Can the player choose this theme (its id)? */
export const isOpen = (id) => owned || !LOCKED.includes(id);
/** All Themes was bought: open every theme, for good. */
export function openAll() {
  owned = true;
  Store.set('allThemes', true);
}
