#!/usr/bin/env python3
"""The tables of the games at any sizes, side by side as one picture, also in the middle of a game: for after a change to where
the cards lie, or for a new game.

    python3 tools/Claude/tables.py out.png scorpion canfield                  at all ten sizes, with a row for each game
    python3 tools/Claude/tables.py out.png scorpion --sizes 280x653,740x360   only at these
    python3 tools/Claude/tables.py out.png black-hole --themes reef,night-red in several themes, with a row for each
    python3 tools/Claude/tables.py out.png spider-4 --moves 60 --left         after 60 moves, and for a left hand

The moves are those that hints show, so the columns get as long as they do when somebody plays.
"""
import argparse, pathlib, sys
from playwright.sync_api import sync_playwright
from game import KINDS, SIZES, open_game, pick, picture, sheet

# Make so many of the moves that hints show, and wait until the last one has landed
PLAY = """async (n) => {
  const { hintFor } = await import(new URL('js/games/hints.js', location.href)), { Game } = game;
  for (let k = 0; k < n && !Game.S.won; k++) {
    const { move } = await hintFor(Game.R, Game.S);
    if (!move) break;
    move.draw ? Game.drawFromDeck() : Game.move(move.src, move.dst);
    // (a complete run may be leaving)
    while (Game.busy() && !Game.S.won) await new Promise((next) => setTimeout(next, 20));
  }
}"""

args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('out', type=pathlib.Path)
args.add_argument('games', nargs='+', help='kinds of games: ' + ', '.join(KINDS))
args.add_argument('--sizes', type=lambda s: [tuple(int(x) for x in size.split('x')) for size in s.split(',')], default=SIZES)
args.add_argument('--themes', type=lambda s: s.split(','), default=['seaside'])
args.add_argument('--moves', type=int, default=0)
args.add_argument('--left', action='store_true', help='with "Left-handed" on')
args.add_argument('--high', type=int, default=640, help='how high each picture is, in px')
options = args.parse_args()
# (a game with several kinds, just by its name: the first of them)
games = [game if game in KINDS else next((kind for kind in KINDS if kind.rpartition('-')[0] == game), None) for game in options.games]
if None in games:
    sys.exit(f"There's no game called {options.games[games.index(None)]}. There are {', '.join(KINDS)}")


def table(browser, kind, theme, size):
    """A picture of this kind of game's table."""
    settings = {'theme': theme, 'leftHanded': options.left, 'reduceMotion': True, 'language': 'en-US'}
    page = open_game(browser, size=size, settings=settings)
    page.click('#btn-games')
    pick(page, kind)
    page.click('#games-play')
    page.wait_for_function('game.Game.S && !game.dealing() && !game.board.isClear()')
    page.evaluate(PLAY, options.moves)
    page.wait_for_function("!document.body.classList.contains('turning')")
    page.wait_for_timeout(1200)  # (for the scene and the theme's own deck)
    im = picture(page)
    page.context.close()
    return f'{kind} {theme} {size[0]}x{size[1]}', im


with sync_playwright() as playwright:
    chromium = playwright.chromium.launch()
    rows = [[table(chromium, kind, theme, size) for size in options.sizes] for kind in games for theme in options.themes]
    chromium.close()
sheet(rows, high=options.high).save(options.out)
print(options.out)
