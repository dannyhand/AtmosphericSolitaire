# The games

There are sixteen of them. This page says what's particular about each, how they're put together, and
[how to add one](#a-games-own-file). All of it is in `js/games/`.

## What they are

| Game | Deals that can be won | Where rules differ, this is what it does |
|---|---|---|
| Klondike, Draw 1 or 3 | 71%, 69% | The deck goes through as often as you like. |
| Double Klondike | over 99% | Two decks, and Draw 1. It goes through as often as you like. |
| Spider, 1, 2 or 4 suits | 100%, over 99%, 94% | The deck has to wait until no column is empty. |
| FreeCell | 100% | Four cells. Cards in order move together, as many as could go one by one. |
| Eight Off | 100% | Cards go down in suit, and only kings go to an empty column. |
| Yukon | 84% | |
| Russian Solitaire | 7% | Yukon in suit. Few deals can be won, but most of those are easy ones. |
| Scorpion | 85% | Relaxed: any card goes to an empty column, and not only a king. (Without that, 12%.) |
| Forty Thieves | 59% | Relaxed: cards in order move together, however many. The deck goes through only once. |
| Canfield | 87% | The deck turns over three cards at a time, as often as you like. Part of a column can move too. |
| TriPeaks | 98% | Aces and kings go on each other, as they mostly do. |
| Pyramid | 83% | Relaxed: the deck goes through as often as you like, and a card can go with the one it lies on. (Without the second, 65%.) |
| Golf | 90% | Relaxed: aces and kings go on each other. (Without that, 41%.) |
| Black Hole | 86% | |
| Monte Carlo | 87% | |
| Aces Up | 25% | |

That's how many of 1,000 random deals the solver found a way to win when it could take its time, so
it's at least that many. Players only get deals that can be won, unless they turn that off.

**Golf and Pyramid keep their relaxed rules.** Danny chose them, so don't make them stricter.

All of them have undo, hints, winnable deals, Baby Mode, Daily Deals, the win show, and statistics of
their own. Those in which the cards are sorted can finish by themselves. **Points** work the same
everywhere: 10 for a card that's done with, 5 for a hidden card turned up, 15 off for taking one back.
Where cards are only taken away, each move in a row without using the deck earns 5 more than the last.
(Black Hole has no deck, so there it's always 10.) In some of the games that are about sorting, a win
under `par` moves earns a point for each one saved.

**Three of them share a place** in the picker and the statistics with the game that they're like: Double
Klondike with Klondike, Eight Off with FreeCell, and Russian Solitaire with Yukon. `kin` in their files says
so. That's for a game that a player would take for a choice in the other one, like Draw 1 and Draw 3. For
everything else they're games like the rest, with a saved game, a Daily Deal and statistics of their own.

## How they're put together

| File in `js/games/` | What |
|---|---|
| `spider.js`, `golf.js`... | A game's rules, what the solver has to know about it, and where its piles lie |
| `kit.js` | What the rules share: cards, shuffling, piles, points. Its first lines say what a game (`S`) looks like |
| `index.js` | The list of games, in the two groups that Help tells about |
| `klondike.js` | Klondike was here first, and has its rules in `js/rules.js` and a solver of its own in `js/solver.js`. This puts them in the same form as the others |
| `solver.js`, `jobs.js` | Finds a way to win any of them; winnable, easy and daily deals, and hints |
| `hints.js` | Keeps to the way that the solver found, from one hint to the next |
| `way.js` | Puts a way to win in a better order: the deck last |
| `arrange.js` | Where every card goes on a screen, without touching the page |
| `sway.js` | How a card sways while it's dragged |
| `table.js` | The cards on the page: how they move, taps and drags. `setGame()` lays out the places for a game |
| `play.js` | The game being played. `choose()` goes to another one. `R` is the chosen game's rules, and `S` the game on the table |
| `deals.js`, `worker.js` | Where decks come from, with the solver on a thread of its own |
| `miniature.js` | A game's table in small, for the picker and Help |
| `texts.js` | What a game is called and what's said about it, from `js/i18n/` |

The page for choosing one is `js/game-picker.js`, and Help is `js/help.js`. Both make their pages from the
games' own files and their texts.

- **The solver plays by a game's own rules** (its `moves`, `moveCards` and `settle`), so it can't
  win by something that a player couldn't do. It has to know what sets two positions apart, though. The order
  of the columns doesn't, unless the deck deals cards onto them (`dealsTo`), and with two decks the drawn cards do (`also`).
- **A stage of the game (`stage`) is never gone back to** by any of its `moves`, like when the deck
  has been used. Hints rely on that: another stage is always a step forward.
- **A new game needs a `rate` and a `stage` that suit it**, or the solver hardly wins any deals: `node
  tools/Claude/odds.mjs golf` says how it does. Every stage gets the same share of the time, so with too many
  of them none gets far. (Of 200 deals of Forty Thieves, it won 1 with a stage for each card of the deck, and 79
  with one for every eight.) `node tools/Claude/tune.mjs golf` looks for better numbers in `rate`.
- **Where the deck goes round**, the solver can look ahead in it: a game's `ways` are its `moves`, together with
  those of cards that are still in the deck, with how often it has to be used first (`draws`). `rulesLike()` in
  `double-klondike.js` makes both.
- **Rules that several games share** are written once: `rulesLike()` in `freecell.js` (for Eight Off), in `yukon.js`
  (for Russian Solitaire) and in `double-klondike.js` (for Canfield and Forty Thieves).
- **A pile is never changed, only replaced.** So a copy of a game can share them, which keeps
  undo and the solver light. A game that changes one breaks undo: `tests/games.mjs` notices.
- **The same moves always lead to the same position**: nothing in the rules goes by chance. When a game is gone on
  with another day, undo knows its moves by making them all again (`pastOf` in `kit.js`).

### A game's own file

`golf.js` is a short one to start from. Add the new game to `index.js`, its kinds to `KINDS` in `api/index.php`, and its rules to `tests/referee.mjs`:
they're written down there a second time, and in `tests/games.mjs` that referee watches every move, to notice
mistakes. The rest of the tests try it by themselves. `node tools/Claude/mistakes.mjs golf` then says which
mistakes in its rules they still wouldn't notice, and `python3 tools/Claude/tables.py out.png golf --moves 20` shows
its table at every size.

**Its texts** go into every file in `js/i18n/`, under its id: `golf.name`, `golf.about` (a few words for the
picker), `golf.intro` (a sentence or two for the overview in Help), one for each point in `how`, and names for
what there is to choose (`spider.option.2`), or a short one for the button if it shares a place with another game
(`eight-off.choice`). `node tests/texts.mjs` says which are missing.

| It exports | What |
|---|---|
| `id` | The same as its file's name |
| `how` | What its rules in Help are about, in order: `['goal', 'moving', 'points', 'tip']`. The first is the goal, the last a tip, and one before that the points. Their titles are `how.goal` and so on in `js/i18n/` |
| `option` | If there's something to choose: `{ setting, first, values }` |
| `kin` | The id of the game whose place it shares in the picker and the statistics, if it does |
| `pack`, `newState` | The cards it's played with; a game just dealt |
| `cardsAt`, `legal`, `autoTarget`, `moveCards` | What moves together, whether it may go somewhere, where a tap sends it, and moving it |
| `choices` | For pairs: every place a card can go with |
| `whyNotDraw`, `drawCards` | Why the deck can't be used now, and using it |
| `settle` | What follows from a move by itself: `{ turned, gone }` |
| `scoreMove`, `isWon`, `finishPlan`, `news` | Points; whether it's won; the moves that finish it; short messages (as in `whyNotDraw`: a text's key, and what to fill in) |
| `isOver` | Whether nothing is left to do, where the deck goes round for ever. Without it, that's when `moves` has none (only with `ends`) |
| `moves`, `rate`, `stage` | For hints and the solver: moves worth trying, how far from a win, and which part of the game it is |
| `also`, `dealsTo` | If there's anything else that sets positions apart: a list of numbers for it, and how many columns the deck deals cards onto (`keyOf` in `kit.js`) |
| `ways`, `anywhere` | Only where the deck goes round: the moves with cards that are still in it too, and whether it makes no difference how far through it a game is |
| `spares` | A few easy deals of its own, for when the solver has none to give: `node tools/Claude/spare-deals.mjs golf` finds them |
| `size`, `layout` | How big the board is, and where the piles lie, upright and wide |

The rest are switches, with a comment where they're set: `late`, `again`, `bare`, `ghosts`, `tightest`,
`ends`, `sure`, `par`, `budget`. A game whose foundations don't begin with the ace says so in its state (`base`, in
Canfield).
