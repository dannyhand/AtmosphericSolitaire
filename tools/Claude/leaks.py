#!/usr/bin/env python3
"""Whether the game keeps using more memory the longer it's played.

    python3 tools/Claude/leaks.py              deals in one theme, deals that change it, and win shows (5 minutes)
    python3 tools/Claude/leaks.py themes       only some of these: deals, themes, wins

Each line is what's left in memory after a round. In one theme and after win shows it should stay the
same. With changing themes it grows in the first rounds, as each theme's scene leaves something behind,
and then more and more slowly: from 4 to 13 MB in three rounds, and 15 after ten (December 2026).
"""
import argparse
from playwright.sync_api import sync_playwright
from game import a_game, open_game, to_table

WIN = """async (won) => { const { winShow } = await import(new URL('js/win-show.js', location.href)); game.board.render(won, { instant: true }); winShow(won, () => {}); }"""


def left(page, what):
    """Print what's in memory now, after everything that isn't needed has been thrown away."""
    for _ in range(3):
        page.evaluate('gc()')
        page.wait_for_timeout(200)
    cdp = page.context.new_cdp_session(page)
    cdp.send('Performance.enable')
    is_now = {m['name']: m['value'] for m in cdp.send('Performance.getMetrics')['metrics']}
    cdp.detach()
    moving = page.evaluate('document.getAnimations().length')
    print(f"  {what:34s}{is_now['JSHeapUsedSize'] / 1e6:6.1f} MB   {is_now['Nodes']:6.0f} parts of the page   {is_now['JSEventListeners']:4.0f} listeners   {moving:4d} animations", flush=True)


def deals(page, themes=False):
    """Many deals: in the same theme, or each in another."""
    page.evaluate('(on) => game.Shuffle.turn(on)', themes)
    for n in range(1, options.rounds + 1):
        for _ in range(67):
            page.evaluate("game.Game.newGame('new')")
            page.wait_for_timeout(110)
        page.evaluate("game.pickTheme('seaside')")
        page.wait_for_timeout(3500)
        left(page, f'after {n * 67} deals')
        page.evaluate('(on) => game.Shuffle.turn(on)', themes)


def wins(page):
    """Win shows that are stopped halfway, and one that goes on for a minute."""
    page.evaluate("game.pickTheme('seaside')")
    for n in range(1, options.rounds + 1):
        for _ in range(3):
            page.evaluate(WIN, a_game(won=True))
            page.wait_for_timeout(5000)
            page.evaluate("game.Game.newGame('new')")
            page.wait_for_timeout(400)
        page.wait_for_timeout(3500)
        left(page, f'after {n * 3} win shows')
    page.evaluate(WIN, a_game(won=True))
    page.wait_for_timeout(60000)
    left(page, 'a minute into another')
    page.evaluate("game.Game.newGame('new')")
    page.wait_for_timeout(3500)
    left(page, 'and after it')


PARTS = {'deals': ('Deals in one theme', deals), 'themes': ('Deals that change the theme', lambda page: deals(page, True)), 'wins': ('Win shows', wins)}
args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('parts', nargs='*', metavar='part', help=', '.join(PARTS))
args.add_argument('--rounds', type=int, default=3)
options = args.parse_args()
if set(options.parts) - set(PARTS):
    args.error(f"the parts are {', '.join(PARTS)}")
with sync_playwright() as playwright:
    chromium = playwright.chromium.launch(args=['--js-flags=--expose-gc'])
    for part in options.parts or PARTS:
        title, run = PARTS[part]
        print(f'{title}:')
        page = open_game(chromium)
        to_table(page)
        left(page, 'at the start')
        run(page)
        page.context.close()
    chromium.close()
