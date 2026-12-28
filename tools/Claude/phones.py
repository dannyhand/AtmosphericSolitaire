#!/usr/bin/env python3
"""Screens of the game side by side, as they look on a phone: to show how it's coming along.

    python3 tools/Claude/phones.py out.png menu forest reef:spider help

Each is one of: menu, games, help, themes, stats, options, the id of a game for its table, or the id of a theme for
Klondike's table in it. A theme before one of the others puts it in that: "reef:menu". --size 1280x800 for another
screen, --language es for another language, and --across 3 to begin a new row after every three of them, which is
easier to look at on a phone.
"""
import argparse, pathlib
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
from game import PHONE, ROOT, open_game, picture, to_table

args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('out', type=pathlib.Path)
args.add_argument('screens', nargs='+')
args.add_argument('--size', type=lambda s: tuple(int(x) for x in s.split('x')), default=PHONE)
args.add_argument('--across', type=int, default=99)
args.add_argument('--language', default='en-US')
options = args.parse_args()
W, H = options.size
GAP = 18
PAGES = ('menu', 'games', 'help', 'themes', 'stats', 'options')


def shoot(browser, screen):
    """A picture of one of them, with round corners like a phone's (and the mask for those)."""
    theme, _, what = screen.rpartition(':')
    game = 'klondike'
    if what not in PAGES:
        if (ROOT / 'js' / 'games' / f'{what}.js').exists():
            game = what
        else:
            theme = what
        what = 'table'
    page = open_game(browser, size=options.size, settings={'theme': theme or 'seaside', 'game': game, 'language': options.language}, device_scale_factor=2)
    page.wait_for_timeout(5000 if theme in ('castle', 'treasure') else 1500)
    if what == 'table':
        to_table(page)
        for _ in range(3):
            page.keyboard.press('d')
            page.wait_for_timeout(450)
    elif what != 'menu':
        page.click(f'#btn-{what}')
        page.wait_for_timeout(1200)
    im = picture(page).resize((W, H), Image.LANCZOS)
    page.context.close()
    mask = Image.new('L', (W * 2, H * 2), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, W * 2 - 1, H * 2 - 1), 56, fill=255)
    return im, mask.resize((W, H), Image.LANCZOS)


with sync_playwright() as playwright:
    chromium = playwright.chromium.launch()
    shots = [shoot(chromium, s) for s in options.screens]
    chromium.close()
across = min(options.across, len(shots))
rows = -(-len(shots) // across)
out = Image.new('RGB', ((W + GAP) * across + GAP, (H + GAP) * rows + GAP), 'white')
for i, (im, mask) in enumerate(shots):
    out.paste(im, (GAP + i % across * (W + GAP), GAP + i // across * (H + GAP)), mask)
out.save(options.out)
print(options.out, out.size)
