// Russian Solitaire: Yukon, but cards go on others of their own suit. That leaves each card only one that it can go on, which
// makes it one of the hardest there are.
import * as K from './kit.js';
import { inSuit } from './kit.js';
import { newState as dealtLike, rulesLike } from './yukon.js';

export { moveCards, scoreMove, finishPlan, allFound as isWon, suitsDone as news } from './kit.js';
export { size, layout, settle, stage } from './yukon.js';
export const id = 'russian';
export const kin = 'yukon'; // whose place it shares in the picker, and whose texts it has where it has none of its own
// what Help tells about it, in this order (js/i18n/ has the texts, and its name)
export const how = ['goal', 'moving', 'columns', 'empty', 'hidden', 'noDeck', 'back', 'points', 'tip'];
export const par = 200; // a win in fewer moves than this earns a point for each one saved
export const ghosts = 'suits'; // what shows on an empty foundation: its ace's ghost
/** The cards it's played with. */
export const pack = K.oneDeck;
/** A game just dealt from `deck`, as in Yukon. */
export const newState = (deck, option, daily) => dealtLike(deck, option, daily, id);

// ---------------- the rules ----------------
// (Yukon's, but in suit)
export const { cardsAt, legal, autoTarget, moves } = rulesLike(inSuit);

// ---------------- for hints, easy deals and the solver ----------------
/** How far a position is from being won, to try the nearest ones first: the lower the better. */
export const rate = (S) => K.disorder(S, inSuit);
// Its own deals, for when the solver has none to give (js/games/jobs.js): easy ones, as seeds for the shuffle, from
// tools/Claude/spare-deals.mjs.
export const spares = [15, 48, 52, 88, 90, 122, 140, 151, 157, 175, 214, 223];
