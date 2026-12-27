#!/usr/bin/env python3
"""Wins as they really go, with the scene's own effect behind the cards: pictures at some moments, a row for each
theme. For after a sync (tools/sync-themes.mjs). film.py stops the clock, and doesn't show those effects.

    python3 tools/Claude/wins.py out.png meadow glacier
"""
import argparse, pathlib
from playwright.sync_api import sync_playwright
from game import a_game, open_game, picture, sheet, to_table

args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('out', type=pathlib.Path)
args.add_argument('themes', nargs='+')
args.add_argument('--at', type=lambda s: [int(x) for x in s.split(',')], metavar='MS,MS', default=[1000, 2500, 4000, 6000, 9000])
options = args.parse_args()
# all but the kings are home
ALMOST = {**a_game(), 'stock': [], 'found': [list(range(s * 13, s * 13 + 12)) for s in range(4)],
          'tab': [[12], [25], [38], [51], [], [], []], 'up': [True] * 52, 'score': 500}


def win(browser, theme):
    """That theme's pictures, from the moment the last king is home."""
    page = open_game(browser, settings={'theme': theme}, game=ALMOST)
    page.wait_for_timeout(1200)
    to_table(page)
    page.click('#btn-finish')
    page.wait_for_function('game.Game.S.won')
    row, now = [], 0
    for moment in options.at:
        page.wait_for_timeout(moment - now)
        now = moment
        row.append((f'{theme} {moment} ms', picture(page)))
    page.context.close()
    return row


with sync_playwright() as playwright:
    chromium = playwright.chromium.launch()
    sheet([win(chromium, theme) for theme in options.themes]).save(options.out)
    chromium.close()
print(options.out)
