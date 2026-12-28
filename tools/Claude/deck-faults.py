#!/usr/bin/env python3
"""Where the drawings of a deck break the rules that tests/play.py checks. The test says that something's wrong, and
this shows what:

    python3 tools/Claude/deck-faults.py out.png museum sonata

The picture has their backs, with everything in magenta that isn't the same upside down. And it prints how near
each jack, queen and king comes to the edges: nothing may be above LIMIT, or a card that lies under another
one in a column shows a piece of a hat.
"""
import argparse, pathlib
from playwright.sync_api import sync_playwright
from game import open_game, picture

LIMIT = 36.4  # in points from the card's upper edge, as in the test

# Draws the backs in a row, three times as large as their drawing. It gives how much of each differs, in %
BACKS = """async (ids) => {
  // the address of one of the game's files
  const at = (f) => new URL(f, location.href).href;
  const { deckBack, deckColours } = await import(at('js/deck-maker.js')), { waitForDeck } = await import(at('js/decks.js'));
  const row = document.createElement('div');
  row.style.cssText = 'position: fixed; inset: 0; z-index: 99; background: #555; display: flex; gap: 10px; padding: 10px';
  document.body.append(row);
  const found = [];
  for (const id of ids) {
    await waitForDeck(id, 5000);
    const theme = game.THEMES.find((t) => t.id === id), back = new Image();
    back.src = deckBack(theme, deckColours(theme)).slice(5, -2);
    await back.decode();
    // its dots, when it's turned this far
    const drawn = (deg) => {
      const canvas = document.createElement('canvas'), g = canvas.getContext('2d', { willReadFrequently: true });
      canvas.width = 264;
      canvas.height = 384;
      g.translate(132, 192);
      g.rotate((deg * Math.PI) / 180);
      g.drawImage(back, -132, -192, 264, 384);
      return g.getImageData(0, 0, 264, 384);
    };
    const one = drawn(0), other = drawn(180);
    let off = 0;
    for (let i = 0; i < one.data.length; i += 4) {
      const differs = [0, 1, 2].some((k) => Math.abs(one.data[i + k] - other.data[i + k]) > 60);
      off += differs;
      for (const k of [0, 1, 2]) one.data[i + k] = differs ? [255, 0, 255][k] : one.data[i + k] * 0.5 + 60;
    }
    const canvas = document.createElement('canvas');
    canvas.width = 264;
    canvas.height = 384;
    canvas.getContext('2d').putImageData(one, 0, 0);
    row.append(canvas);
    found.push((400 * off) / one.data.length);
  }
  return found;
}"""

# Measures the court of a deck: for each rank, how far from the card's upper left its drawing goes
COURT = """async (id) => {
  // the address of one of the game's files
  const at = (f) => new URL(f, location.href).href;
  const { faceSvg } = await import(at('js/card-art.js')), { artOf } = await import(at('js/deck-maker.js'));
  const box = document.createElement('div');
  box.style.cssText = 'position: fixed; left: 0; top: 0; width: 880px; height: 1280px';
  document.body.append(box);
  const found = [10, 11, 12].map((rank) => {
    const edges = [0, 1, 2, 3].flatMap((suit) => {
      box.innerHTML = faceSvg(suit * 13 + rank, artOf(id));
      return [...box.firstChild.children].slice(3).flatMap((part) => [...part.querySelectorAll('path, circle, ellipse, rect')].map((el) => el.getBoundingClientRect()));
    });
    // how far it goes on one side, in points
    const most = (side, how) => how(...edges.map((r) => r[side])) / 10;
    return [most('top', Math.min), most('left', Math.min), most('right', Math.max), most('bottom', Math.max)];
  });
  box.remove();
  return found;
}"""

args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('out', type=pathlib.Path, help='the picture')
args.add_argument('decks', nargs='+', help='ids of themes')
options = args.parse_args()
with sync_playwright() as playwright:
    page = open_game(playwright.chromium.launch(), size=(274 * len(options.decks) + 10, 404))
    much = page.evaluate(BACKS, options.decks)
    picture(page).save(options.out)
    for deck, part in zip(options.decks, much):
        print(f'{deck}: {part:.2f}% of its back differs')
        for rank, (top, left, right, bottom) in zip('JQK', page.evaluate(COURT, deck)):
            high = '   <-- too high' if top < LIMIT else ''
            print(f'  {rank}: from {left:.1f} to {right:.1f}, {top:.1f} to {bottom:.1f}{high}')
print(options.out)
