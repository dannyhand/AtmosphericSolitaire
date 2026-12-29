#!/usr/bin/env python3
"""A part of the page in every theme, as one picture: for a change that has to look good in all of them.

    python3 tools/Claude/every-theme.py out.png '#banner'             the menu's banner, with a little around it
    python3 tools/Claude/every-theme.py out.png '#menu nav'           whatever a CSS selector finds on the menu
    python3 tools/Claude/every-theme.py out.png '#bar' --table        or on the table
    python3 tools/Claude/every-theme.py out.png '#dlg-stats' --press btn-stats    or after pressing a button

--themes contrast,mono for only these, --size 1280x800 for another screen, --language es for another language, and
--wide 1200 to begin a new row before one gets wider than that, for looking at it on a phone.
"""
import argparse, pathlib
from playwright.sync_api import sync_playwright
from game import PHONE, open_game, picture, sheet, to_table

args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('out', type=pathlib.Path)
args.add_argument('part', help='a CSS selector')
args.add_argument('--themes', type=lambda s: s.split(','))
args.add_argument('--table', action='store_true')
args.add_argument('--press', help='the id of a button to press first')
args.add_argument('--size', type=lambda s: tuple(int(x) for x in s.split('x')), default=PHONE)
args.add_argument('--language', default='en-US')
args.add_argument('--around', type=int, default=16, help='how much of what is around it to show, in px')
args.add_argument('--wide', type=int, default=2400)
options = args.parse_args()

# Where the part is, with something around it, as far as it's on the screen
PLACE = '''([part, around]) => { const r = document.querySelector(part).getBoundingClientRect();
  const x = Math.max(0, r.left - around), y = Math.max(0, r.top - around);
  return { x, y, width: Math.min(innerWidth, r.right + around) - x, height: Math.min(innerHeight, r.bottom + around) - y }; }'''


def shoot(page, theme):
    """A picture of the part in a theme."""
    page.evaluate('id => game.pickTheme(id)', theme)
    # (two of the scenes are made in the browser, which takes a moment)
    page.wait_for_timeout(3000 if theme in ('castle', 'treasure') else 700)
    return picture(page, clip=page.evaluate(PLACE, [options.part, options.around]))


with sync_playwright() as playwright:
    chromium = playwright.chromium.launch()
    page = open_game(chromium, size=options.size, settings={'reduceMotion': True, 'language': options.language}, device_scale_factor=2)
    if options.table:
        to_table(page)
    if options.press:
        page.click(f'#{options.press}')
        page.wait_for_timeout(900)
    shots = [(theme, shoot(page, theme)) for theme in options.themes or page.evaluate('game.THEMES.map(t => t.id)')]
    chromium.close()
# (never larger than on the screen that they were taken from, and four of them beside each other at the least)
high = min(max(im.height for _, im in shots), round(options.wide / 4 / max(im.width / im.height for _, im in shots)))
sheet([shots], high=high, wide=options.wide).save(options.out)
print(options.out)
