// What the games are called and what's said about them, in the player's language. The texts are in js/i18n/, under each
// game's id: 'golf.name', for one.
import { tr } from '../i18n.js';

/** A game's name. */
export const nameOf = (R) => tr(`${R.id}.name`);
/** What it is, in a few words. */
export const aboutOf = (R) => tr(`${R.id}.about`);
/** The same in a sentence or two. */
export const introOf = (R) => tr(`${R.id}.intro`);
/** How it's played, as points: [what it's about, what there is to say]. */
export const howOf = (R) => R.how.map((point) => [tr(`how.${point}`), tr(`${R.id}.${point}`)]);
/** What was chosen for it, as in "2 suits", or nothing when there's nothing to choose. */
export const choiceOf = (R, option) => (R.option ? tr(`${R.id}.option.${option}`) : '');
/** Its name with what was chosen for it, as in "Spider, 2 suits". */
export const titleOf = (R, option) => [nameOf(R), choiceOf(R, option)].filter(Boolean).join(', ');
