#!/usr/bin/env python3
"""How long putting on each handmade deck takes on a slow phone, and how large its drawings are.

    python3 tools/Claude/deck-times.py               every deck, the slowest first
    python3 tools/Claude/deck-times.py tavern noir   only these

In ms, in a browser slowed down 4 times: to put the 52 faces together, to make the back, and to read the faces
into the page. A deck that stands out probably works something out again for each card, or draws more than
anybody can see.
"""
import argparse
from playwright.sync_api import sync_playwright
from game import open_game

args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('decks', nargs='*', help='ids of themes')
options = args.parse_args()

# the best of three for each step
TIMES = """async (ids) => {
  // the address of one of the game's files
  const at = (f) => new URL(f, location.href).href;
  const { waitForDeck } = await import(at('js/decks.js')), M = await import(at('js/deck-maker.js')), A = await import(at('js/card-art.js'));
  const box = document.createElement('div'), rows = [];
  box.hidden = true;
  document.body.append(box);
  // how long it takes, at its quickest
  const best = (fn) => Math.min(...[0, 1, 2].map(() => { const from = performance.now(); fn(); return performance.now() - from; }));
  for (const id of ids.length ? ids : game.HANDMADE) {
    await waitForDeck(id, 5000);
    const theme = game.THEMES.find((t) => t.id === id), art = M.artOf(id);
    let faces, back;
    const times = [() => (faces = Array.from({ length: 52 }, (_, c) => A.faceSvg(c, art)).join('')), () => (back = M.deckBack(theme, M.deckColours(theme))), () => (box.innerHTML = faces)].map(best);
    rows.push([id, ...times, faces.length / 1024, back.length / 1024]);
    box.innerHTML = '';
    await new Promise((r) => setTimeout(r, 30));
  }
  return rows;
}"""

with sync_playwright() as p:
    page = open_game(p.chromium.launch())
    page.context.new_cdp_session(page).send('Emulation.setCPUThrottlingRate', {'rate': 4})
    rows = page.evaluate(TIMES, options.decks)
print(f"{'':16}{'faces':>8}{'back':>8}{'reading':>9}   ms{'faces':>12}{'back':>8}   kB")
for name, faces, back, reading, large, large_back in sorted(rows, key=lambda r: -sum(r[1:4])):
    print(f'{name:16}{faces:8.1f}{back:8.1f}{reading:9.1f}{large:17.0f}{large_back:8.0f}')
