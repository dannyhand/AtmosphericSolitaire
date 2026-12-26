# Working on Atmospheric Solitaire

Notes for Claude (and anyone new). Every file opens with a comment saying what it
does. **`TOOLS.md` is the manual for `tools/` and `tests/`**: read it before
running either, and keep it up to date in the same PR when one changes or a new
one is added.

## The project

- Klondike solitaire in front of living, animated scenes. Plain HTML, CSS and ES
  modules: no framework and no build step. A web browser version only for now.
- It's Danny's own game, made from two others of his: the engine started in
  [Awesome Solitaire](https://github.com/dannyhand/AwesomeSolitaire), and the
  themes come from [Lettersphere](https://github.com/dannyhand/Lettersphere).
  Lettersphere is still changing, often in another Claude session at the same
  time: read it from here, but don't change it.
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
  - The server should compress `.js` and `.css` files. The scenes are 1.5 MB
    without it and under 0.5 MB with it.
- The repo is private until the game is ready to show, then public. Write
  everything in it as if it were public already.

## How it fits together

| File | What |
|---|---|
| `index.html`, `css/game.css` | The page and its styles |
| `js/app.js` | Starts the game; the theme; going between the menu and the table; buttons, pop-ups, options |
| `js/menu.js` | The menu's card and what its buttons say; the statistics table |
| `js/theme-selector.js` | The theme selector |
| `js/game.js` | The game being played: moves, undo, hints, finishing, winning, statistics |
| `js/rules.js` | The rules and the scoring, with nothing about the screen |
| `js/board.js` | Where the cards lie, how they move, taps and drags |
| `js/win-show.js`, `js/sparks.js` | The win show; sparkles |
| `js/deals.js` | Where decks come from, through the solver (`js/solver*.js`) in workers |
| `js/deck-maker.js` | Works out each theme's card colours from the theme's own |
| `js/card-art.js` | Draws the cards, the ghost cards and the backs' patterns |
| `js/decks.js` | What's special about a theme's deck |
| `js/storage.js`, `js/sound.js` | Settings and saves; sound and vibration |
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
- **The scenes load last.** They're nearly all of the game's size, so
  `themes/js/backgrounds.js` is imported on its own, and the menu works before it's there
  (and without it). Nothing else may import it.
- **Lengths on the board are in points**: a card is 44 x 64, and `--u` is the px in
  one. `sizeBoard()` in `js/board.js` works them out, clear of the bar and of a
  phone's notch.

## Rules to keep

- **Never edit `themes/` by hand**: the next sync replaces it. A change to a scene
  goes in Lettersphere, then gets synced. If the themes start needing another of
  Lettersphere's own files, give it a small one in `tools/theme-stand-ins/`.
- **Nothing from Wolter Group's Awesome Solitaire** may be added: no art, fonts,
  help text, slanted menu, scoring or callouts. Danny's own animations and code
  from his rebuild are fine.
- **Keep the animations** that came from the rebuild as they are: the deal, the
  two-way card flips and the drawn cards lying loosely (`js/board.js`), the win
  show, the menu's swaying card and the turn between the menu and the table.
- Every suit must be readable on every theme, with dark and light cards.
  `tests/rules.mjs` checks it.
- Dark themes have dark cards; "Light cards on dark themes" is an option. Every
  theme is open from the start.
- Less motion (the option, or the device's setting) must leave everything working:
  ask `Motion.reduced`.
- Text for players is short and plain. Comments say why, and stay true.
- Format with Prettier (the settings are Lettersphere's):
  `npx prettier@3 --write js css tests tools index.html`.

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

Every theme has an automatic deck. To give one its own, edit its entry in
`js/decks.js`: the comment there lists what it can hold (a pattern, colours,
drawings for the back, suits and court cards). Set `handmade: true` when it's
finished. `node tools/sync-themes.mjs --list` names the themes still to do. Look
at it in the menu, on the board, in the theme selector and in the win show.

## How changes go in

- Work on a branch from `main` and open a pull request. Danny merges it.
- Commits: author "Claude" <noreply@anthropic.com>, ending with
  `Co-Authored-By: Claude <noreply@anthropic.com>`.
- PR descriptions: what changed, why, and how it was tested. If it's built on
  another PR that isn't merged yet, say so at the top.
- Before opening one, run both tests, and `tests/play.py` in Safari's and Firefox's
  engines too when the page or its styles changed.

## Still to come

Handmade decks, in batches; a how-to-play page; the icon; the images for link
previews; the PWA; and putting it on dannyhand.us/solitaire.
