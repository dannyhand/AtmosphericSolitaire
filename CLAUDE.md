# Working on Atmospheric Solitaire

Notes for Claude (and anyone new). Every file opens with a comment saying what it
does, and every function has one too. **`TOOLS.md` is the manual for `tools/` and
`tests/`**: read it before running either, and keep it up to date in the same PR when
one changes or a new one is added.

**Keep the scripts you make.** One that could be useful in a later session goes in
`tools/Claude/`, or in `tools/` if a person might use it too, tidied up, with a line in
`TOOLS.md`. And look there before writing a new one.

## The project

- Klondike solitaire in front of living, animated scenes. Plain HTML, CSS and ES
  modules: no framework and no build step. A web browser version only for now.
- It's Danny's own game, with the themes of another one of his,
  [Lettersphere](https://github.com/dannyhand/Lettersphere). That's still changing,
  often in another Claude session at the same time: read it from here, but don't
  change it.
- **More games will be built from this one** once it's finished, so keep it easy to
  take apart: see [Making another game from it](#making-another-game-from-it).
- **It will live at dannyhand.us/solitaire** once it's further along. It isn't
  there yet. So:
  - **Every address in the code is relative** (`js/app.js`, or
    `new URL('../img/...', import.meta.url)`), never `/js/app.js`: the game isn't
    at the top of the site.
  - Canonical links, link previews and the web app manifest (when they're made)
    name `https://dannyhand.us/solitaire/`, and a service worker must keep to that
    folder.
  - The domain's other pages share its localStorage. Everything goes through
    `Store` in `js/storage.js`, which starts each key with `atmospheric.`.
  - The server should compress `.js` and `.css` files. The scenes are 2.3 MB
    without it and about 0.7 MB with it.
- The repo is private until the game is ready to show, then public. Write
  everything in it as if it were public already.

## How it fits together

| File | What |
|---|---|
| `index.html`, `css/game.css` | The page and its styles |
| `js/app.js` | Starts the game; the theme on the screen; going between the menu and the table; buttons, pop-ups, options |
| `js/menu.js` | The menu's card and what its buttons say; the statistics table |
| `js/theme-selector.js` | The theme selector |
| `js/theme-shuffle.js` | Theme Shuffle: which theme the next deal gets |
| `js/game.js` | The game being played: moves, undo, hints, finishing, winning, statistics |
| `js/rules.js` | The rules and the scoring, with nothing about the screen |
| `js/board.js` | Where the cards lie, how they move, taps and drags |
| `js/win-show.js`, `js/sparks.js` | The win show; sparkles |
| `js/deals.js` | Where decks come from, through the solver (`js/solver*.js`) in workers |
| `js/deck-maker.js` | Works out each theme's card colours from the theme's own |
| `js/card-art.js` | Draws the cards, the ghost cards and the backs' patterns |
| `js/decks.js` | What's special about a theme's deck, and fetching the handmade ones |
| `decks/` | The handmade decks, a file for each theme; `kit.js` is what they share, `letters/` their lettering |
| `js/storage.js`, `js/sound.js`, `js/idle.js` | Settings and saves; sound and vibration; work that can wait |
| `themes/` | Lettersphere's scenes. Made by a tool: see below |
| `img/themes/` | The theme selector's pictures. Made by a tool too |

- **Two screens, one scene.** `#menu` and `#table` take turns over the scene
  (`#bg`), which stays put. `goTo()` in `js/app.js` turns one over to the other.
- **Back can come at any moment.** The table has an entry in the browser's history,
  so Back goes to the menu, and loading the page again stays at the table. It can
  happen in the middle of a deal, a win or a turn: `Game.leave()` has to cope with
  all of them, and `python3 tests/play.py leaving` tries them.
- **There may be no game.** Nothing is dealt until the player gets to the table, so
  `Game.S` can be null.
- **Every deal can be won**, unless the player turns "Winnable deals only" off. The solver
  works out the next one ahead, in a worker, and if it isn't ready in time an easy one stands
  in: `takeDeal()` in `js/deals.js`. Baby Mode has only easy ones.
- **The scenes load last.** They're nearly all of the game's size, so
  `themes/js/backgrounds.js` is imported on its own, and the menu works before it's there
  (and without it). Nothing else may import it.
- **Decks are fetched when they're needed**: `index.html` asks for the one from last time,
  `prepareNext()` in `js/app.js` for the next deal's, and the theme selector for those near
  the view. Until one is here (or if it can't be had) its theme wears the automatic deck,
  but each of these waits a moment first, so that it's hardly ever seen.
- **`index.html` lists every module the game starts with**, to have them all fetched at once.
  `tests/rules.mjs` fails when one is missing from the list.
- **Lengths on the board are in points**: a card is 44 x 64, and `--u` is the px in
  one. `sizeBoard()` in `js/board.js` works them out, clear of the bar and of a
  phone's notch.
- **Theme Shuffle** (the switch on the menu) is on until it's turned off, as in
  Lettersphere. Every deal gets another theme, and none comes back before all have been
  seen; High contrast, Monochrome, Color-safe and Night Red are never in it. A new
  player starts in Seaside, on or off (`DEFAULT_THEME` in `js/storage.js`; its colours
  are in `index.html` and `css/game.css` too, for the first moment). So **the theme on
  the screen isn't always the one in Settings**: ask `Shuffle.shown()`.

## Rules to keep

- **Every function has a comment** in plain English that says what it's for, tests and
  tools too. `python3 tools/uncommented.py` must end with "0 without a comment".
- **Never edit `themes/` by hand**: the next sync replaces it. A change to a scene
  goes in Lettersphere, then gets synced. If the themes start needing another of
  Lettersphere's own files, give it a small one in `tools/theme-stand-ins/`.
- **Nothing from anybody else's game** may be added: no art, fonts, texts, sounds
  or way of scoring. (Fonts with an open license are fine, with a credit in the
  README.)
- **Keep the animations** as they are: the deal, the two-way card flips and the
  drawn cards lying loosely (`js/board.js`), the win show, the menu's swaying card
  and the turn between the menu and the table.
- Every suit must be readable on every theme, with dark and light cards.
  `tests/rules.mjs` checks it.
- Dark themes have dark cards; "Light cards on dark themes" is an option. Every
  theme is open from the start.
- Less motion (the option, or the device's setting) must leave everything working:
  ask `Motion.reduced`.
- Text for players is short and plain. Comments say why, and stay true.
- Format with Prettier (the settings are Lettersphere's):
  `npx prettier@3 --write js css tests tools decks index.html`.

## Speed

**Whenever something might make the game slower, test it in a browser slowed down 4
times** (about a mid-range phone of 2020), as Lettersphere does:
`python3 tools/speed.py --against main`. The screen should stay near 60 frames per
second, and nothing should hold the page up for long. What has mattered so far:

- **Let the browser move things by itself**: `el.animate()` with only `transform` and
  `opacity`. Changing styles at every frame is for what follows a finger.
- **Start as few animations as possible while others are running.** Starting one can hold up
  everything on the screen for up to 50 ms. So a card's flip is one animation, not two
  (`flip()` in `js/board.js`), and the win show makes nearly all of its own at the start,
  each to begin when it's its turn.
- **Nothing inside a card may `inherit`** something that isn't inherited by itself, such
  as `border-radius`: the browser then works out the inside again at every step of the
  card's way, which took 10 times as long.
- **No animated filters**: they're slow on phones, and crash the browser that stands in for
  Safari in the tests. A card's glow is a shadow that fades in and out.
- **SVG pictures in CSS are slow to make**, as each is a page of its own. The cards share
  one; the theme selector's 71 are drawn in the page instead.
- What's needed soon is made while nothing is going on (`js/idle.js`): the next deal's
  scene, the selector's decks, and the next winnable deal. (When the solver started on that
  one right away, it held up the cards of this one, although it's in a worker.)
- **A deck's shapes are worked out once**, as constants in its file, and not by the functions
  that draw a card: those run for all 52 when a deal changes the theme.

## Screen sizes

**Check every change to what players see at these**, with nothing cut off or
overlapping. They're CSS pixels (width x height), which is what browser dev tools
use, not a screen's real pixel count. Lettersphere is checked at the same ones.

| Size | What |
|---|---|
| 256 x 560 | the narrowest we allow |
| 280 x 653 | Galaxy Fold, folded |
| 390 x 844 | iPhone |
| **412 x 883** | **Android phone: our main size** |
| 740 x 360 | phone on its side |
| 768 x 1024 and 820 x 1180 | tablet, upright |
| 1024 x 768 | tablet on its side |
| 1280 x 800 | laptop |
| 1920 x 1080 | desktop |

`tests/play.py` checks all of them, and saves a picture of each with `--pictures`.
**Look at the pictures too**: a mirrored card and a dark smudge behind the title
both passed every check.

## Making a handmade deck

Every theme has an automatic deck, until it's given its own: `decks/<theme id>.js`, with its
id added to `HANDMADE` in `js/decks.js`. `node tools/sync-themes.mjs --list` names the themes
still to do. The comments in `js/decks.js` and `js/card-art.js` say what a deck can have, and
`decks/kit.js` has what they share, such as `both()` for a character's two sides, `ribbon()`
for a tail, `slice()` for a suit in stripes and `within()` for a pattern on one. `seaside.js` is a
good one to start from.

What they have in common, so that they're one family:

- **The back** shows the theme's world, and is the same upside down: draw half of it and use
  `twoWay()`. The top 14 of its 128 units must look good by themselves, as they're all that
  shows of a hidden card in a column.
- **The court** are characters from that world, one creature or thing for each rank: the jack
  has the feathered cap, the queen the tiara and the king the crown (`hat()`), all in gold.
  Each has its suit's symbol somewhere on it. Nothing of it, hat included, reaches into the
  card's top 36 units, which is what shows of a covered card. **Nobody comes twice**: every
  deck's first lines say who is in its court (`head -4 decks/*.js`). And **anybody must see at once
  who or what it is**: Treasure's first jack was a mole, and Danny had to ask.
- **An ornament** around the aces, which the ghost cards have too.
- **Lettering** from `decks/letters/` that suits the theme, and that can be read on a card 34 px
  wide, as on the narrowest phone: `tools/Claude/font-sheet.py` shows fonts at that size. (In one,
  the J looked like a 1 there, and the 10 like an 18. In another, the Q's short tail was under
  the next card, which made it a 0.)
- **One colour for a card**: the suit's, besides gold and the card's own colour. So it works in
  red and black, and with Light cards on.

Tidy it with `tools/Claude/tidy-decks.py`, and look at it with `tools/deck-sheet.py`: as it is,
`--close` and `--light`. Then run `tests/rules.mjs` and `tests/play.py decks`, and look at it at
every size with `tools/Claude/deck-sizes.py`: that's how ranks were found that the next card hid.

## Making another game from it

- **For any card game**, nearly as they are: the page and its styles, `app.js`, `menu.js`,
  `theme-selector.js`, `theme-shuffle.js`, `deck-maker.js`, `card-art.js`, `decks.js`,
  `win-show.js`, `sparks.js`, `sound.js`, `storage.js`, `idle.js`, `themes/`, `decks/`,
  and everything in `tools/`.
- **Klondike's own**: `rules.js`, `solver*.js` and `deals.js`; the hints and the finishing
  by itself in `game.js`; and where the piles are in `board.js` (`makeBoard`, `layout`,
  `render` and `dealOut`).
- Give the new game its own `PREFIX` in `js/storage.js`: games on dannyhand.us share one
  localStorage.

## How changes go in

- Work on a branch from `main` and open a pull request. Danny merges it.
- Commits: author "Claude" <noreply@anthropic.com>, ending with
  `Co-Authored-By: Claude <noreply@anthropic.com>`.
- PR descriptions: what changed, why, and how it was tested. If it's built on
  another PR that isn't merged yet, say so at the top.
- Before opening one, run both tests, `tools/uncommented.py`, `tools/speed.py` when it
  might be slower, and `tests/play.py` in Safari's and Firefox's engines too when the
  page or its styles changed.

## Still to come

More handmade decks, in batches; a how-to-play page; the icon; the images for link
previews; the PWA; and putting it on dannyhand.us/solitaire.
