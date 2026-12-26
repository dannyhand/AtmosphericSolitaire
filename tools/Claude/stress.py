#!/usr/bin/env python3
"""Does the game make a browser crash or hang? One kind of action is repeated as fast as it goes, in many short
lives of a browser, and the lives that end badly are counted.

    python3 tools/Claude/stress.py                              random taps, in Safari's engine (7 minutes)
    python3 tools/Claude/stress.py --against main               and in that version, taking turns
    python3 tools/Claude/stress.py --css '.flash::after { animation: none !important }'   and without something
    python3 tools/Claude/stress.py --action deal --browser firefox --theme reef

The browsers here crash now and then by themselves, so one bad life proves nothing: compare the numbers, over
at least 20 lives. (That's how an animated filter was found to be what made WebKit crash.)
"""
import argparse, pathlib, random, subprocess, sys, time
from playwright.sync_api import sync_playwright
from game import ROOT, old_copy, open_game, to_table

SECONDS = 20  # how long a life is
ACTIONS = {
    'tap': lambda page: page.mouse.click(random.uniform(5, 250), random.uniform(30, 220)),
    'draw': lambda page: page.keyboard.press('d'),
    'deal': lambda page: page.evaluate("game.Game.newGame('new')"),
    'reload': lambda page: (page.reload(), page.wait_for_function('window.game && game.Game.S && !game.board.isClear()')),
}


def live(folder, css):
    """One life: do it again and again. (In a process of its own, as a crash can stop everything.)"""
    with sync_playwright() as playwright:
        browser = getattr(playwright, options.browser).launch()
        page = open_game(browser, pathlib.Path(folder), size=(256, 560), settings={'theme': options.theme, 'reduceMotion': True})
        page.set_default_timeout(10000)
        if css:
            page.add_style_tag(content=css)
        to_table(page)
        end = time.monotonic() + SECONDS
        while time.monotonic() < end:
            ACTIONS[options.action](page)
            page.wait_for_timeout(15)
        browser.close()


def ends_well(folder, css):
    """Whether one life ends as it should."""
    command = [sys.executable, __file__, '--browser', options.browser, '--theme', options.theme, '--action', options.action, '--live', str(folder), '--css', css]
    try:
        return subprocess.run(command, capture_output=True, timeout=SECONDS + 25).returncode == 0
    except subprocess.TimeoutExpired:
        return False


args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('--action', choices=ACTIONS, default='tap')
args.add_argument('--browser', choices=['chromium', 'firefox', 'webkit'], default='webkit')
args.add_argument('--theme', default='mint')
args.add_argument('--lives', type=int, default=20)
args.add_argument('--against', metavar='REF', help='a branch, tag or commit to compare with')
args.add_argument('--css', default='', help='also try it with these styles added')
args.add_argument('--live', help=argparse.SUPPRESS)
options = args.parse_args()
if options.live:
    live(options.live, options.css)
    raise SystemExit
tries = {'now': (ROOT, '')}
if options.against:
    tries[options.against] = (old_copy(options.against), '')
if options.css:
    tries['with those styles'] = (ROOT, options.css)
bad = dict.fromkeys(tries, 0)
for _ in range(options.lives):
    for name, (folder, css) in tries.items():
        bad[name] += not ends_well(folder, css)
for name, n in bad.items():
    print(f'{name}: {n} of {options.lives} lives ended badly')
