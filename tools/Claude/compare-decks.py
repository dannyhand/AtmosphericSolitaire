#!/usr/bin/env python3
"""Do the decks still look as they did on another branch? For changes to decks/kit.js or js/card-art.js that
shouldn't show. Every card of every deck that both have is drawn, and compared dot by dot.

    python3 tools/Claude/compare-decks.py main              every handmade deck
    python3 tools/Claude/compare-decks.py main sage storm   only these
    python3 tools/Claude/compare-decks.py main --out pics   save those that differ, before and after side by side
"""
import argparse, pathlib
from PIL import ImageChops
from playwright.sync_api import sync_playwright
from game import ROOT, old_copy, open_game, picture, sheet

args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('ref', help='a branch, tag or commit')
args.add_argument('decks', nargs='*', help='ids of themes')
args.add_argument('--out', type=pathlib.Path, help='a folder for pictures')
options = args.parse_args()
SEEN = 60  # how far off (of 255) a dot has to be to count: the edge of a shape may move by a hair

# all of a deck's cards, its ghosts and its back, on a plain page
LAY_OUT = """async (id) => {
  // the address of one of the game's files
  const at = (f) => new URL(f, location.href).href;
  const { waitForDeck } = await import(at('js/decks.js')), M = await import(at('js/deck-maker.js')), A = await import(at('js/card-art.js'));
  await waitForDeck(id, 5000);
  M.applyDeck(game.THEMES.find((t) => t.id === id), false);
  document.getElementById('all')?.remove();
  const all = document.createElement('div'), art = M.artOf(id);
  all.id = 'all';
  all.style.cssText = 'position: fixed; inset: 0; z-index: 99; background: #555';
  // the i-th thing: a card's face or back, or an empty place
  const put = (i, kind, inner) => {
    const el = document.createElement('div');
    el.className = kind === 'slot' ? 'slot' : 'card';
    el.style.cssText = `--u: 2px; left: ${4 + (i % 13) * 92}px; top: ${4 + Math.floor(i / 13) * 132}px; transition: none`;
    el.innerHTML = kind === 'slot' ? inner : `<div class="${kind}">${inner}</div>`;
    all.append(el);
  };
  for (let c = 0; c < 52; c++) put(c, 'face', A.faceSvg(c, art));
  for (let s = 0; s < 4; s++) put(52 + s, 'slot', A.ghostSvg(s, art));
  put(56, 'face back', '');
  document.body.append(all);
}"""

with sync_playwright() as p:
    browser = p.chromium.launch()
    before, after = [open_game(browser, root, size=(1200, 668), device_scale_factor=2) for root in (old_copy(options.ref), ROOT)]
    both = [d for d in after.evaluate('[...game.HANDMADE]') if d in before.evaluate('[...game.HANDMADE]')]
    differ = 0
    for deck in options.decks or both:
        pictures = []
        for page in (before, after):
            page.evaluate(LAY_OUT, deck)
            page.wait_for_timeout(150)
            pictures.append(picture(page))
        off = sum(ImageChops.difference(*pictures).convert('L').histogram()[SEEN:])
        if off:
            differ += 1
            print(f'{deck}: {off} dots differ')
            if options.out:
                options.out.mkdir(parents=True, exist_ok=True)
                sheet([[(f'{deck} on {options.ref}', pictures[0]), ('now', pictures[1])]], high=1336).save(options.out / f'{deck}.png')
print(f'{len(options.decks or both)} decks compared, {differ} differ')
