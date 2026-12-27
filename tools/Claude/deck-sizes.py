#!/usr/bin/env python3
"""Decks on the table at every size we check (CLAUDE.md lists them): a picture for each size, with all these decks
in it. The longest column there can be, the whole court, aces, and three drawn cards.

    python3 tools/Claude/deck-sizes.py pics aurora lantern autumn
    python3 tools/Claude/deck-sizes.py pics aurora --sizes 256x560 280x653 --light
"""
import argparse, pathlib
from playwright.sync_api import sync_playwright
from game import SIZES, open_game, picture, sheet, to_table

args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('out', type=pathlib.Path, help='a folder for the pictures')
args.add_argument('decks', nargs='+', help='ids of themes')
args.add_argument('--sizes', type=lambda s: tuple(int(x) for x in s.split('x')), nargs='+', default=SIZES)
args.add_argument('--light', action='store_true', help='with "Light cards on dark themes" on')
options = args.parse_args()


def everybody():
    """A game with a king down to an ace in the last column, and the court, an ace, a 10 and a 7 below the others."""
    column = [(0 if r % 2 else 2) * 13 + r for r in range(12, -1, -1)]
    ends = [13 + 10, 39 + 11, 13 + 12, 39, 13 + 9, 39 + 6]
    drawn = [13 + 3, 39 + 10, 13 + 11]
    rest = [c for c in range(52) if c not in column + ends + drawn]
    tab = [[rest.pop() for _ in range(i)] + [end] for i, end in enumerate(ends)]
    tab.append([rest.pop() for _ in range(6)] + column)
    up = [c in column + ends + drawn for c in range(52)]
    return dict(stock=rest, waste=drawn, found=[[], [], [], []], tab=tab, up=up, fan=3, draw=3, daily=None, deck=list(range(52)),
                seed=1, moves=20, time=60, score=50, paid={}, started=True, won=False)


def shoot(browser, deck, size):
    """That game with this deck at this size. Small screens are drawn twice as sharp, as phones do."""
    settings = {'theme': deck, 'lightCards': options.light, 'reduceMotion': True}
    page = open_game(browser, size=size, settings=settings, game=everybody(), device_scale_factor=2 if min(size) < 700 else 1)
    to_table(page)
    page.wait_for_timeout(700)
    im = picture(page)
    page.context.close()
    return im


options.out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as playwright:
    chromium = playwright.chromium.launch()
    for size in options.sizes:
        shots = [(deck, shoot(chromium, deck, size)) for deck in options.decks]
        out = options.out / f'{size[0]}x{size[1]}.png'
        # (wide screens two in a row, or the picture gets too tall to look at)
        high = min(shots[0][1].height, 1000, round(1080 * size[1] / size[0]))
        sheet([shots], high=high, wide=2200).save(out)
        print(out)
    chromium.close()
