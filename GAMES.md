# More games

Spider, FreeCell, Yukon, TriPeaks, Pyramid, Golf, Monte Carlo and Aces Up. They're in
`js/games/`, finished and tested, but not part of the real game yet: no file that was
there before them has changed. This page says what they are, how they're put together,
and [how to bring them in](#bringing-them-in).

**To try them**, serve the folder (`python3 -m http.server`) and open `games.html`. "New
game" has "Watch it being solved", which plays a deal to its end.

## The games

| Game | Deals that can be won | Where rules differ, this is what it does |
|---|---|---|
| Spider, 1, 2 or 4 suits | 100%, over 99%, 94% | The deck has to wait until no column is empty. |
| FreeCell | 100% | Four cells. Cards in order move together, as many as could go one by one. |
| Yukon | 84% | |
| TriPeaks | 98% | Aces and kings go on each other, as they mostly do. |
| Pyramid | 83% | Relaxed: the deck goes through as often as you like, and a card can go with the one it lies on. (Without the second, 65%.) |
| Golf | 90% | Relaxed: aces and kings go on each other. (Without that, 41%.) |
| Monte Carlo | 87% | |
| Aces Up | 25% | |

That's how many of 1,000 random deals the solver found a way to win when it could take its time, so
it's at least that many. Players only get deals that can be won, unless they turn that off.

**Golf and Pyramid keep their relaxed rules.** Danny chose them, so don't make them stricter.

All the games have what Klondike has: undo, hints, winnable deals, Baby Mode, Daily Deals, the win show, and
statistics of their own. Spider, FreeCell and Yukon can finish by themselves too. Each game keeps its place
when the player goes to another one. **Points** work the same everywhere: 10 for a card that's done with, 5 for
a hidden card turned up, 15 off for taking one back. Where cards are only taken away, each move
in a row without using the deck earns 5 more than the last. In Spider, FreeCell and Yukon a win
under `par` moves earns a point for each one saved.

## How they're put together

| File in `js/games/` | What |
|---|---|
| `spider.js`, `golf.js`... | A game's rules, what the solver has to know about it, and where its piles lie |
| `kit.js` | What the rules share: cards, shuffling, piles, points. Its first lines say what a game (`S`) looks like |
| `index.js` | The list of games |
| `klondike.js` | `js/rules.js` and its solver as they are, in the same form as the others |
| `solver.js`, `jobs.js` | Finds a way to win any of them; winnable, easy and daily deals, and hints |
| `arrange.js` | Where every card goes on a screen, without touching the page |
| `table.js` | `js/board.js` for any game: the same animations and exports, with `setGame()` for `makeBoard()` |
| `play.js` | `js/game.js` for any game: the same exports, and `choose()` to go to another game |
| `deals.js`, `worker.js` | `js/deals.js` and `js/solver-worker.js` for any game |
| `picker.js`, `css/games.css` | Choosing a game, with each one's table in small; the styles |
| `try.js`, `games.html` | Only for trying them out |

- **The solver plays by a game's own rules** (its `moves`, `moveCards` and `settle`), so it can't
  win by something that a player couldn't do. It has to know what sets two positions apart, though:
  in a game where the deck deals onto the columns, their order does (`also`).
- **A pile is never changed, only replaced.** So a copy of a game can share them, which keeps
  undo and the solver light. A game that changes one breaks undo: `tests/games.mjs` notices.

### A game's own file

`golf.js` is a short one to start from. Add the new game to `index.js`, and its rules to `TRUTH` in
`tests/games.mjs`: the test has them written down a second time, to notice mistakes. The rest of the
tests try it by themselves.

| It exports | What |
|---|---|
| `id`, `name`, `about`, `how` | Its id (the same as its file's), its name, a line for the picker, and its rules for players |
| `option` | If there's something to choose: `{ setting, name, first, values }` |
| `pack`, `newState` | The cards it's played with; a game just dealt |
| `cardsAt`, `legal`, `autoTarget`, `moveCards` | What moves together, whether it may go somewhere, where a tap sends it, and moving it |
| `choices` | For pairs: every place a card can go with |
| `whyNotDraw`, `drawCards` | Why the deck can't be used now, and using it |
| `settle` | What follows from a move by itself: `{ turned, gone }` |
| `scoreMove`, `isWon`, `finishPlan`, `news` | Points; whether it's won; the moves that finish it; short messages |
| `moves`, `rate`, `stage`, `also` | For hints and the solver: moves worth trying, how far from a win, which part of the game, and what else sets positions apart |
| `size`, `layout` | How big the board is, and where the piles lie, upright and wide |

The rest are switches, with a comment where they're set: `late`, `again`, `bare`, `ghosts`, `lift`,
`tightest`, `ends`, `sure`, `par`, `budget`, `spares`.

## Bringing them in

`python3 tools/Claude/bring-in-games.py --here` does steps 1 to 5. With a folder instead of `--here`, it does
them in a copy, to try out first. In such a copy all of `tests/play.py` passes for Klondike. Its deal, flips and
glow are the same as before, dot by dot (`film.py --against main`), and the win show differs no more than it does
from itself. Every other game can be played and won on the real page.

1. `js/app.js`, `js/menu.js` and `js/win-show.js` import `./games/table.js` instead of `./board.js`, and
   `./games/play.js` instead of `./game.js`. `Game.start()` sets the table, so `makeBoard()` and the
   `sizeBoard()` before it go.
2. Where the page says "Draw 3", it asks `titleOf(R, option)`; for a game's statistics, `Game.statsOf(S)`.
3. `index.html` gets `css/games.css`, and all the modules that the game starts with now.
4. `js/board.js`, `js/game.js`, `js/deals.js`, `js/solver-worker.js`, `games.html` and `js/games/try.js` go.
5. `tests/play.py` asks for a column's place as `g.tab[i]`.
6. Put the picker (`makePicker()` in `js/games/picker.js`) on the menu, with "How to play". "Cards to draw" moves
   there from the options, as it's Klondike's. The statistics show the chosen game, a column for each `option`.
7. Let `tests/play-games.py` open `index.html`, and add the two new tests to `package.json`.
   In `tests/play.py`, "an easy deal stands in" fails about 1 time in 12, as it did before: it also asks
   whether Klondike's solver finds a way to win in time, which it doesn't for 8% of the easy deals. It
   should only ask whether the deal is easy.
8. Move [the lines below](#for-toolsmd) to `TOOLS.md`, and the rest of this page to `CLAUDE.md` in place of
   "Making another game from it".

**Still to decide:** where the picker goes. A button on the menu that opens it as a sheet?

## For TOOLS.md

| When | Run |
|---|---|
| A game or the solver changed | `node tests/games.mjs`, then `python3 tests/play-games.py` |

- **`tests/games.mjs`** (half a minute, no browser): positions made by hand, 100,000 random moves checked
  against rules written down a second time, the solver's wins replayed, the deals, and where every card goes at
  the ten screen sizes. `node tests/games.mjs golf` checks one game.
- **`tests/play-games.py`** (about ten minutes): `tests/play.py` for these games, with the same options. Its
  parts are `picker`, `play`, `pairs`, `spider`, `keeping`, `hints`, `solving` and `winning`; `--games golf,yukon`
  keeps to those.

In `tools/Claude/`:

| Script | What it's for |
|---|---|
| `games-film.py run row` | `film.py` for these games: stills of a deal, a complete run, a row from the deck... |
| `games-speed.py` | `speed.py` for these games. `--solver` says how long the solver takes on a slow phone. |
| `bring-in-games.py /tmp/together` | Steps 1 to 5 above, in a copy or (`--here`) for real. It can go when that's done. |
| `spare-deals.mjs spider-4` | Finds the deals that stand in while the solver is busy, where easy ones are rare (`spares`) |
| `phone-page.mjs /tmp/phone` | A small copy of `games.html` or `index.html` with one theme, which Claude can publish as a private page to try on a real phone |
