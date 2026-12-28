// All the games, in the order that a player sees them. A new one needs a file like these
// (GAMES.md says what's in it) and a line here.
import * as klondike from './klondike.js';
import * as spider from './spider.js';
import * as freecell from './freecell.js';
import * as yukon from './yukon.js';
import * as tripeaks from './tripeaks.js';
import * as pyramid from './pyramid.js';
import * as golf from './golf.js';
import * as monteCarlo from './monte-carlo.js';
import * as acesUp from './aces-up.js';

/** The games by what they're like: to sort all the cards, or to clear the table. */
export const GROUPS = [
  { id: 'sort', games: [klondike, spider, freecell, yukon] },
  { id: 'clear', games: [tripeaks, pyramid, golf, monteCarlo, acesUp] },
];
const ALL = GROUPS.flatMap((group) => group.games);
/** Each game's rules, by its id. */
export const GAMES = Object.fromEntries(ALL.map((R) => [R.id, R]));
/** The rules of a game that was dealt. (One that was saved before there were others is Klondike.) */
export const rulesOf = (S) => GAMES[S.game] ?? klondike;
/** What's chosen for a game (Spider's number of suits, for one), or null where there's nothing to choose. */
export function optionOf(R, chosen) {
  if (!R.option) return null;
  return R.option.values.includes(Number(chosen)) ? Number(chosen) : R.option.first;
}
/**
 * A short name for a game with what was chosen for it, to keep things under: spider-2, for one. Klondike's
 * are just 1 and 3, as they were before there were other games.
 */
export function kindOf(R, option) {
  if (R.id === 'klondike') return String(option);
  return R.option ? `${R.id}-${option}` : R.id;
}
/** All of those there are: a list of { R, option, kind }. */
export const KINDS = ALL.flatMap((R) =>
  (R.option?.values ?? [null]).map((option) => ({
    R,
    option,
    kind: kindOf(R, option),
  }))
);
