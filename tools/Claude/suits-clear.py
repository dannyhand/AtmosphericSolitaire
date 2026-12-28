#!/usr/bin/env python3
"""Does the suit stand clear of the rest of the drawing, on every jack, queen and king? A heart is wider at the top
than a spade and a club has a foot, so what fits in one suit can run into a mouth or a hat in another.

    python3 tools/Claude/suits-clear.py                      every handmade deck
    python3 tools/Claude/suits-clear.py mint clay            these
    python3 tools/Claude/suits-clear.py --out touching.png   also a picture of the cards it names

It names the cards where something of the suit's own colour comes nearer to it than GAP, and for how long a stretch
in all (in units of a card's 88 x 128). Under LITTLE it says nothing: that's a corner that nobody sees.

Needs: pip install numpy
"""
import argparse, pathlib
import numpy as np
from PIL import Image, ImageFilter
from playwright.sync_api import sync_playwright
from game import open_game, picture, sheet

DOT = 4  # dots of the pictures in a unit
WIDE, HIGH = 88 * DOT, 128 * DOT
GAP = 0.75
LITTLE = 1.2
SUITS = ['diamonds', 'hearts', 'spades', 'clubs']

# Lays out the court in all four suits, with the suits in the drawings marked
LAY_OUT = """async ([id, dot]) => {
  // the address of one of the game's files
  const at = (f) => new URL(f, location.href).href;
  const { faceSvg } = await import(at('js/card-art.js')), { artOf } = await import(at('js/deck-maker.js')), { waitForDeck } = await import(at('js/decks.js'));
  await waitForDeck(id, 5000);
  game.pickTheme(id);
  const art = artOf(id);
  // (each suit in a group of its own, to be found by its class)
  const marked = { ...art, court: (rank, put, suit) => art.court(rank, (...where) => `<g class="the-suit">${put(...where)}</g>`, suit) };
  document.getElementById('court')?.remove();
  const court = document.createElement('div');
  court.id = 'court';
  court.style.cssText = 'position: fixed; inset: 0; z-index: 99';
  for (let i = 0; i < 12; i++) {
    const card = document.createElement('div');
    card.className = 'card';
    card.style.cssText = `--u: ${dot * 2}px; transition: none; left: ${88 * dot * (i % 4)}px; top: ${128 * dot * Math.floor(i / 4)}px`;
    card.innerHTML = `<div class="face">${faceSvg(13 * (i % 4) + 10 + Math.floor(i / 4), marked)}</div>`;
    court.append(card);
  }
  document.body.append(court);
}"""
WITHOUT = '.the-suit { visibility: hidden }'
ONLY = '#court, .face { background: #00f !important; box-shadow: none !important } .face-art * { visibility: hidden } .the-suit, .the-suit * { visibility: visible; color: #f00 !important }'

args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('decks', nargs='*', help='ids of themes (every handmade deck, without any)')
args.add_argument('--out', type=pathlib.Path, help='a picture of the cards that are named')
options = args.parse_args()


def three_pictures(page, deck):
    """The court as it is, without the suits in the drawings, and with nothing but them, in red."""
    page.evaluate(LAY_OUT, [deck, DOT])
    page.wait_for_timeout(1000)  # (a theme's colours come in slowly)
    found = [picture(page)]
    for css in (WITHOUT, ONLY):
        style = page.add_style_tag(content=css)
        page.wait_for_timeout(60)
        found.append(picture(page))
        style.evaluate('(it) => it.remove()')
    return found


def grown(mask, dots):
    """A mask that's this many dots larger on all sides (or smaller, below 0)."""
    how = ImageFilter.MaxFilter if dots > 0 else ImageFilter.MinFilter
    return np.asarray(Image.fromarray(mask).filter(how(2 * abs(dots) + 1)))


def most_common(colours):
    """The colour that comes most often in a list of them."""
    kinds, often = np.unique(colours // 8, axis=0, return_counts=True)
    return kinds[often.argmax()] * 8 + 4


def touching(card, bare, only):
    """For how long something of the suit's colour comes too near to it, on one card."""
    mask = np.where(only[..., 0] > 110, 255, 0).astype('uint8')
    if not mask.any():
        return 0
    own = most_common(card[grown(mask, -1) > 0])
    near = (grown(mask, round(GAP * DOT)) > 0) & (grown(mask, 1) == 0)
    around = bare[near].astype(int)
    far = np.linalg.norm(around - own, axis=1)
    apart = np.linalg.norm(most_common(bare[near]).astype(int) - own)
    return (far < 0.4 * apart).sum() / (round(GAP * DOT) - 1) / DOT


worst = []
with sync_playwright() as playwright:
    page = open_game(playwright.chromium.launch(), size=(4 * WIDE, 3 * HIGH))
    page.add_style_tag(content='.screen, #say, #bg { display: none !important }')
    for deck in options.decks or page.evaluate('[...game.HANDMADE]'):
        shown = [np.asarray(im) for im in three_pictures(page, deck)]
        for i in range(12):
            y, x = HIGH * (i // 4), WIDE * (i % 4)
            cut = [im[y : y + HIGH, x : x + WIDE] for im in shown]
            much = touching(*cut)
            if much > LITTLE:
                worst.append((much, deck, 'JQK'[i // 4], SUITS[i % 4], Image.fromarray(cut[0])))
worst.sort(key=lambda it: -it[0])
for much, deck, rank, suit, _ in worst:
    print(f'{much:5.1f}  {deck} {rank} of {suit}')
print(f'{len(worst)} where the suit touches something')
if options.out and worst:
    sheet([[(f'{deck} {much:.1f}', im.crop((0, 36 * DOT, WIDE, 122 * DOT))) for much, deck, _, _, im in worst]], high=260, wide=1900).save(options.out)
    print(options.out)
