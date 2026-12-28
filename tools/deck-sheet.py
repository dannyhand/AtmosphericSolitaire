#!/usr/bin/env python3
"""Pictures of whole decks, in front of their scenes: the back, every court card, the aces, some numbers,
the ghost cards, and how they look at the size of a phone. For drawing a deck, and for showing it.

    python3 tools/deck-sheet.py                      every handmade deck
    python3 tools/deck-sheet.py seaside library      these, handmade or not
    python3 tools/deck-sheet.py midnight --light     with Light cards on
    python3 tools/deck-sheet.py midnight --close     only the back, an ace and the court, very big
    python3 tools/deck-sheet.py midnight --court     the jack, the queen and the king in all four suits
    python3 tools/deck-sheet.py midnight --cards 2D 10S KH   these cards, as big as those
    python3 tools/deck-sheet.py seaside reef --row   one picture for all, with a row for each: to show a batch
    python3 tools/deck-sheet.py seaside --out some-folder

Needs: pip install playwright pillow && playwright install chromium
"""
import argparse, functools, http.server, io, pathlib, tempfile, threading
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent


class Quiet(http.server.SimpleHTTPRequestHandler):
    """Serves the game's files, without printing each request."""

    def log_message(self, *a):
        """Say nothing."""


RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']


def card(name):
    """A card's number in the game, from a name such as 10S or qh."""
    rank, suit = name[:-1].upper(), name[-1].upper()
    if rank not in RANKS or suit not in 'DHSC':
        raise argparse.ArgumentTypeError(f"{name} isn't a card: write it as in 2D, 10S or KH")
    return 13 * 'DHSC'.index(suit) + RANKS.index(rank)


# Lays the cards out over the scene: rows of big ones, smaller ones and ghosts, and a few columns as on a phone.
# cards: only these instead, in rows of four
LAY_OUT = """async ([how, cards]) => {
  const art = await import(new URL('js/card-art.js', location.href)), { artOf } = await import(new URL('js/deck-maker.js', location.href));
  const mine = artOf(document.documentElement.dataset.theme);
  document.getElementById('sheet')?.remove();
  const sheet = document.createElement('div');
  sheet.id = 'sheet';
  sheet.style.cssText = 'position: fixed; inset: 0; z-index: 50';
  // a card or an empty place at x, y, with u px to a point
  const put = (x, y, u, cls, inner) => {
    const el = document.createElement('div');
    el.className = cls === 'slot' ? 'slot' : 'card';
    el.style.cssText = `--u: ${u}px; left: ${x}px; top: ${y}px; transition: none`;
    el.innerHTML = cls === 'slot' ? inner : `<div class="${cls}">${inner}</div>`;
    sheet.append(el);
  };
  // a card's face
  const face = (x, y, u, c) => put(x, y, u, 'face', art.faceSvg(c, mine));
  // ...and a back
  const back = (x, y, u) => put(x, y, u, 'face back', '');
  document.body.append(sheet);
  if (how === 'row') {
    // the same five in a row, with the theme's name
    back(40, 233, 4.8);
    [26, 23, 50, 12].forEach((c, i) => face(40 + 227 * (i + 1), 233, 4.8, c));
    const name = document.createElement('b');
    name.textContent = game.THEMES.find((t) => t.id === document.documentElement.dataset.theme).englishName;
    name.style.cssText = 'position: absolute; left: 40px; top: 188px; padding: 2px 16px; border-radius: 99px; font-size: 22px; background: var(--surface); color: var(--text)';
    sheet.append(name);
    return;
  }
  if (how === 'close') {
    // the back, then an ace, a jack, a queen and a king
    back(16, 14, 9.8);
    [26, 10, 37, 51].forEach((c, i) => face(16 + 448 * ((i + 1) % 3), i < 2 ? 14 : 656, 9.8, c));
    return;
  }
  if (cards) {
    cards.forEach((c, i) => face(16 + 326 * (i % 4), 14 + 462 * Math.floor(i / 4), 7, c));
    return;
  }
  // diamonds 0, hearts 13, spades 26, clubs 39
  back(24, 20, 4.6);
  [26, 10, 37, 51, 48].forEach((c, i) => face(24 + 218 * (i + 1), 20, 4.6, c));
  [0, 13, 39, 1, 17, 33, 47, 9, 23, 49, 12].forEach((c, i) => face(24 + 118 * i, 334, 2.5, c));
  [0, 1, 2, 3].forEach((s, i) => put(24 + 118 * i, 512, 2.5, 'slot', art.ghostSvg(s, mine)));
  put(24 + 118 * 4, 512, 2.5, 'slot', art.recycleSvg(mine));
  // columns as they are on a phone 412 wide
  const u = 1.2875;
  [[2, 38, 24], [1, 12, 50, 23, 8], [3, 36], [0, 25, 37, 22], [4, 6, 31, 4, 41], [2, 11], [5, 39]].forEach(([hidden, ...cards], i) => {
    const x = 640 + i * 45 * u * 1.35;
    let y = 512;
    for (let k = 0; k < hidden; k++, y += 7 * u * 1.35) put(x, y, u * 1.35, 'face back turned', '');
    for (const c of cards) face(x, y, u * 1.35, c), (y += 18 * u * 1.35);
  });
  back(1190, 512, u * 1.35);
}"""


def main():
    """Make a picture of each deck that's asked for."""
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument('themes', nargs='*', help='their ids (every handmade deck, without any)')
    args.add_argument('--light', action='store_true', help='with Light cards on')
    args.add_argument('--close', action='store_const', const='close', dest='how', help='only a few cards, very big')
    args.add_argument('--court', action='store_const', const='court', dest='how', help='only the court, in all four suits')
    args.add_argument('--cards', type=card, nargs='+', metavar='2D', help='only these cards: a rank with D, H, S or C')
    args.add_argument('--row', action='store_const', const='row', dest='how', help='one picture for all, with a row for each')
    args.add_argument('--out', type=pathlib.Path, default=pathlib.Path(tempfile.gettempdir()) / 'decks', help='the folder for the pictures')
    options = args.parse_args()
    if options.cards:
        options.how = 'cards'
    elif options.how == 'court':
        options.cards = [13 * suit + rank for rank in (10, 11, 12) for suit in range(4)]
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    options.out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        wide, high = {'close': (1360, 1300), 'row': (1200, 740)}.get(options.how, (1340, 760))
        if options.cards:
            wide, high = 1318, 14 + 462 * -(-len(options.cards) // 4)
        page = browser.new_page(viewport={'width': wide, 'height': high})
        page.on('pageerror', lambda e: print('error:', e))
        page.goto(f'http://127.0.0.1:{server.server_port}/#test')
        page.wait_for_function('window.game')
        page.add_style_tag(content='.screen, #say { display: none !important }')
        page.evaluate('(on) => game.Settings.set("lightCards", on)', options.light)
        rows = []
        for theme in options.themes or page.evaluate('[...game.HANDMADE]'):
            page.evaluate('(id) => game.pickTheme(id)', theme)
            page.wait_for_timeout(4500 if theme in ('castle', 'treasure') else 900)
            page.evaluate(LAY_OUT, [options.how, options.cards])
            page.wait_for_timeout(300)
            if options.how == 'row':
                rows.append(Image.open(io.BytesIO(page.screenshot(clip={'x': 0, 'y': 170, 'width': 1200, 'height': 390}))))
                continue
            at = options.out / f'{theme}{"-light" if options.light else ""}{f"-{options.how}" if options.how else ""}.png'
            page.screenshot(path=at)
            print(at)
        browser.close()
    if rows:
        batch = Image.new('RGB', (1200, 390 * len(rows)))
        for n, row in enumerate(rows):
            batch.paste(row, (0, 390 * n))
        batch.save(options.out / 'decks.png')
        print(options.out / 'decks.png')


main()
