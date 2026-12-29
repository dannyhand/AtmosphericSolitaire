#!/usr/bin/env python3
"""The scenes by themselves, without the game in front of them: to see what there is in one before drawing its deck.

    python3 tools/Claude/scenes.py out.png haunted pharaoh                  as on a phone, side by side
    python3 tools/Claude/scenes.py out.png haunted --size 1280x800          as on a computer
    python3 tools/Claude/scenes.py out.png haunted --size 1280x800 --part 40,30,460,700 --part 410,210,520,350

The last one shows only these parts, up close, each as left,top,right,bottom in the px of that screen: look for them
in the whole scene first. --after 20 waits longer before the picture is taken, for what comes by only now and then.
"""
import argparse, pathlib
from playwright.sync_api import sync_playwright
from game import PHONE, open_game, picture, sheet

args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('out', type=pathlib.Path)
args.add_argument('themes', nargs='+', help='ids of themes')
args.add_argument('--size', type=lambda s: tuple(int(x) for x in s.split('x')), default=PHONE)
args.add_argument('--part', type=lambda s: tuple(float(x) for x in s.split(',')), action='append', default=[])
args.add_argument('--after', type=float, default=5, help='how many seconds after opening the game')
options = args.parse_args()

# How many dots there are to a px: parts are taken large, as they're looked at up close
SHARP = 3 if options.part else 2 if min(options.size) < 700 else 1


def shoot(browser, theme):
    """The scene of a theme, or the parts of it that were asked for, each with a label."""
    page = open_game(browser, size=options.size, settings={'theme': theme}, device_scale_factor=SHARP)
    page.add_style_tag(content='.screen, #say { display: none !important }')
    page.wait_for_timeout(options.after * 1000)
    im = picture(page)
    page.context.close()
    if not options.part:
        return [(theme, im)]
    return [(f'{theme} {",".join(f"{x:g}" for x in part)}', im.crop(tuple(round(x * SHARP) for x in part))) for part in options.part]


with sync_playwright() as playwright:
    chromium = playwright.chromium.launch()
    rows = [shoot(chromium, theme) for theme in options.themes]
    chromium.close()
if options.part:
    sheet(rows, high=520, wide=2400).save(options.out)
else:
    sheet([[shot for row in rows for shot in row]], high=options.size[1], wide=2400).save(options.out)
print(options.out)
