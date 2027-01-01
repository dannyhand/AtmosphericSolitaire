#!/usr/bin/env python3
"""A cat of Alleycat's, drawn by the scene's own code (themes/js/alley-cats.js) in any size: for that theme's cards.

    python3 tools/Claude/alley-cats.py out.png sit ginger 40                             a sitting cat, 40 dots high
    python3 tools/Claude/alley-cats.py out.png loaf grey 30 --how '{"turn": 0.4}'        looking a little to the right
    python3 tools/Claude/alley-cats.py out.png sit ginger 40 --light '#ff4f9a,#3fe0d0'   between two neon signs
    python3 tools/Claude/alley-cats.py out.png sit tabby 42 --parts                      as rows of characters, for a court

Poses: sit, loaf, sleep, walk, peek. Coats: ginger, grey, black, tuxedo, cream, tabby, calico. --how: what it's doing, as
catDots() has it (turn, tail, ears, paw, up, blink...). The picture is 10 times as large, to look at.

--parts prints what each dot is instead of its colour: # fur, + a stripe, w white fur, i the inside of an ear, n its nose
or mouth, l, d, p and h an eye's light and dark, its pupil and its glint. pixel_art.py's Grid can take it from there.

Needs what game.py needs.
"""
import argparse, json, pathlib
from PIL import Image
from playwright.sync_api import sync_playwright
from game import ROOT, serve

# In the page: a cat's dots, [column, row, colour] each. A coat of plain colours shows which part each dot is
PAINT = """async ([pose, coat, tall, how, light, parts]) => {
  const { catDots, COATS } = await import(new URL('themes/js/alley-cats.js', document.baseURI));
  let own = coat;
  if (parts) {
    // the same colour five times over: there's no shade in it
    const plain = (colour) => Array(5).fill(colour);
    const { bib, stripes } = COATS[coat];
    own = 'parts';
    COATS.parts = { bib, stripes: stripes && 0.9, fur: [[200, 100, 0], [200, 100, 0], ...plain([0, 200, 0])], white: bib ? plain([0, 0, 200]) : null, eyes: [[200, 0, 200], [0, 200, 200]] };
  }
  return catDots(pose, own, tall, how, light);
}"""
# The colours of those parts
PARTS = {'#': (0, 200, 0), '+': (200, 100, 0), 'w': (0, 0, 200), 'i': (201, 112, 132), 'n': (238, 132, 150), 'l': (0, 200, 200), 'd': (200, 0, 200), 'p': (22, 18, 32), 'h': (255, 255, 255)}


def cats(wanted):
    """Cats as lists of dots, [column, row, colour] each, from the dot on the ground under its middle. wanted: a list of
    dicts with pose, coat and tall, and if need be how, light (two colours, each [r, g, b] or None) and parts."""
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        page.goto(serve(ROOT))
        found = [page.evaluate(PAINT, [c['pose'], c['coat'], c['tall'], c.get('how', {}), c.get('light', [None, None]), c.get('parts', False)]) for c in wanted]
        browser.close()
    return found


def rows(dots):
    """A cat's dots with `parts` as rows of characters, and where its left column and its top row are."""
    left, top = min(i for i, _, _ in dots), min(j for _, j, _ in dots)
    grid = [['.'] * (max(i for i, _, _ in dots) - left + 1) for _ in range(max(j for _, j, _ in dots) - top + 1)]
    for i, j, colour in dots:
        # (an edge has some light or shadow over its colour: the nearest one is meant)
        grid[j - top][i - left] = min(PARTS, key=lambda c: sum((a - b) ** 2 for a, b in zip(PARTS[c], colour)))
    return [''.join(row) for row in grid], left, top


def paint(picture, dots, x, y):
    """Put a cat on a picture, standing at column x in row y."""
    for i, j, colour in dots:
        if 0 <= x + i < picture.width and 0 <= y + j < picture.height:
            picture.putpixel((x + i, y + j), tuple(round(c) for c in colour))


if __name__ == '__main__':
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument('out', type=pathlib.Path)
    args.add_argument('pose')
    args.add_argument('coat')
    args.add_argument('tall', type=float)
    args.add_argument('--how', type=json.loads, default={})
    args.add_argument('--light', type=lambda s: [[int(c[k:k + 2], 16) for k in (1, 3, 5)] if c else None for c in s.split(',')], default=[None, None])
    args.add_argument('--parts', action='store_true')
    options = args.parse_args()
    [dots] = cats([dict(pose=options.pose, coat=options.coat, tall=options.tall, how=options.how, light=options.light, parts=options.parts)])
    if options.parts:
        print('\n'.join(rows(dots)[0]))
    left, top = min(i for i, _, _ in dots), min(j for _, j, _ in dots)
    picture = Image.new('RGB', (max(i for i, _, _ in dots) - left + 3, 2 - top + max(j for _, j, _ in dots)), '#2a2440')
    paint(picture, dots, 1 - left, 1 - top)
    picture.resize((picture.width * 10, picture.height * 10), Image.NEAREST).save(options.out)
