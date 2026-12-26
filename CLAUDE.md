# Working on Atmospheric Solitaire

Klondike in a web browser: plain HTML, CSS and ES modules, no framework, no
build step. Every file opens with what it does.

## How it fits together

- `js/rules.js`: the rules, with nothing about the screen. `js/game.js`: the game
  being played (moves, undo, hints, winning). `js/board.js`: where the cards lie,
  how they move, taps and drags. `js/win-show.js`: the win. `js/app.js`: the page,
  options and theme. `js/deals.js`: decks, through the solver in a worker.
- `js/deck-maker.js` makes each theme's card colours from the theme's own,
  `js/card-art.js` draws the cards, and `js/decks.js` holds what's special about a
  theme's deck. A handmade deck is an entry there with `handmade: true`.
- `themes/` is made by `tools/sync-themes.mjs` from Lettersphere. **Never edit it
  by hand**: the next sync replaces it. Change a scene in Lettersphere. If the
  themes start needing another of Lettersphere's own files, give it a small one in
  `tools/theme-stand-ins/`.

## Rules to keep

- **Nothing from Wolter Group's Awesome Solitaire** may be added: no art, fonts,
  help text, or its scoring and callouts. This repo will be public.
- **Keep the animations** as they are in `js/board.js`: the deal, the two-way card
  flips, and the drawn cards lying loosely.
- Web browser only for now, and Klondike only.
- Every suit must be readable on every theme (`tests/rules.mjs` checks this).
- It must fit from 280 px wide up to desktop, and phones on their side.

## Still to come

The main menu, the theme selector (Options has a plain picker until then), the
statistics page (they're counted already), handmade decks, the icon, the images for
link previews, and the PWA.

## Testing

`node tests/rules.mjs`, then `python3 tests/play.py`. With `--pictures DIR` it also
saves a picture of every theme: look at them after changing the cards.
