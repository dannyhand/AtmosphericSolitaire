#!/usr/bin/env python3
"""The menu in windows of any size, side by side: a browser's bars take some of a phone's screen, and on a computer
a window can be anything.

    python3 tools/Claude/windows.py out.png                                those below
    python3 tools/Claude/windows.py out.png 375x553 1536x730               only these
    python3 tools/Claude/windows.py out.png 375x553 --against main         and how it is there, in a row of its own

--theme mono for another theme than Seaside, and --language es for another language. `tests/play.py windows` says
whether everything fits; this is for whether it looks good too.
"""
import argparse, pathlib
from playwright.sync_api import sync_playwright
from game import ROOT, old_copy, open_game, picture, sheet

SIZES = ['256x560', '280x653', '360x560', '375x553', '360x640', '390x664', '412x732', '412x883', '568x320', '667x375', '740x360', '1366x657', '1536x730']

args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('out', type=pathlib.Path)
args.add_argument('sizes', nargs='*', default=SIZES)
args.add_argument('--against', metavar='BRANCH')
args.add_argument('--theme', default='seaside')
args.add_argument('--language', default='en-US')
args.add_argument('--high', type=int, default=620, help='how high each picture is, in px')
options = args.parse_args()


def shoot(browser, root, size):
    """A picture of the menu of one version of the game, in a window of this size."""
    settings = {'theme': options.theme, 'language': options.language, 'reduceMotion': True}
    page = open_game(browser, root, tuple(int(x) for x in size.split('x')), settings, device_scale_factor=2)
    page.wait_for_timeout(900)
    im = picture(page)
    page.context.close()
    return im


with sync_playwright() as playwright:
    chromium = playwright.chromium.launch()
    versions = [('', ROOT)] + ([(f' {options.against}', old_copy(options.against))] if options.against else [])
    rows = [[(size + name, shoot(chromium, root, size)) for size in options.sizes] for name, root in versions]
    chromium.close()
sheet(rows, high=options.high).save(options.out)
print(options.out)
