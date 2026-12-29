#!/usr/bin/env python3
"""Do the cards that tools/export-cards.mjs makes look the same as those in the game? Dot by dot, in every theme.

    python3 tools/Claude/export-matches.py                      every theme
    python3 tools/Claude/export-matches.py treasure alleycat    only these
    python3 tools/Claude/export-matches.py --browser webkit     in Safari's engine, or firefox
    python3 tools/Claude/export-matches.py --out sheet.png reef a picture too: the game's above, the file's below

It names the cards that differ, with how many of a thousand dots do. Exit code 1 if there are any.
"""
import argparse, functools, http.server, io, pathlib, subprocess, sys, tempfile, threading
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
NAMES = ['back'] + [f'{rank} of {suit}' for suit in ('diamonds', 'hearts', 'spades', 'clubs') for rank in ('ace', 'jack', 'queen', 'king')]
SCALE = 3  # dots in a px

args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('themes', nargs='*')
args.add_argument('--browser', default='chromium', choices=['chromium', 'webkit', 'firefox'])
args.add_argument('--out', type=pathlib.Path)
args = args.parse_args()


class Quiet(http.server.SimpleHTTPRequestHandler):
    """Serves the game's files, and the exported ones as /exported/, without printing each request."""

    def translate_path(self, path):
        """Where the file for this address is."""
        if path.startswith('/exported/'):
            return str(folder / path.split('/')[-1])
        return super().translate_path(path)

    def log_message(self, *a):
        """Say nothing."""


# Two rows of the same cards, 88 x 128 px each: the game's own, dressed by its stylesheet, and the file's.
# (At that size 1 px is one unit of the drawings, for the lines that the stylesheet has in px.)
PAGE = """<!doctype html><link rel="stylesheet" href="/css/game.css"><style>
  :root { --u: 2px } html, body { margin: 0; background: #888 !important; overflow: visible; position: static }
  #a, #b { position: static }
  .row { display: flex; border: 0 !important; margin: 0 !important; gap: 12px; padding: 6px; width: max-content }
  .row > div { position: relative; width: 88px; height: 128px; flex: none }
  .face { box-shadow: inset 0 0 0 1px var(--card-edge) !important }
  .face > svg { position: absolute; inset: 0; width: 100%; height: 100% }
  .row svg { display: block }
  /* (a page that the file is used on may well say such things) */
  #b svg { fill: none; stroke: red; stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; color: red }
</style><div id="a" class="row"></div><div id="b" class="row"></div>"""
DRESS = """async (id) => {
  const [{ faceSvg }, { applyDeck, artOf }, { loadDeck }, { THEMES }, file] = await Promise.all([
    import('/js/card-art.js'), import('/js/deck-maker.js'), import('/js/decks.js'),
    import('/themes/js/themes.js'), import(`/exported/${id}-cards.js`)]);
  await loadDeck(id);
  applyDeck(THEMES.find((t) => t.id === id), false);
  const suits = ['diamonds', 'hearts', 'spades', 'clubs'];
  const four = [['ace', 1], ['jack', 11], ['queen', 12], ['king', 13]];
  a.innerHTML = '<div><div class="face back"></div></div>' + suits.flatMap((_, s) => four.map(([, r]) =>
    `<div><div class="face">${faceSvg(s * 13 + r - 1, artOf(id))}</div></div>`)).join('');
  b.innerHTML = `<div>${file.back(128)}</div>` + suits.flatMap((s) => four.map(([name]) =>
    `<div>${file[name](128, s)}</div>`)).join('');
  // (the colours only for the game's own cards, or they'd be there for one that the file forgot too)
  const root = document.documentElement;
  for (const name of [...root.style].filter((n) => n.startsWith('--card-'))) {
    a.style.setProperty(name, root.style.getPropertyValue(name));
    root.style.removeProperty(name);
  }
  await new Promise((done) => requestAnimationFrame(() => setTimeout(done, 60)));
  return [a, b].map((row) => row.firstChild.getBoundingClientRect().top);
}"""

folder = pathlib.Path(tempfile.mkdtemp())
subprocess.run(['node', ROOT / 'tools/export-cards.mjs', '--out', folder, *args.themes], check=True)
themes = sorted(f.name[: -len('-cards.js')] for f in folder.glob('*-cards.js'))
server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()

wrong, sheets = 0, []
with sync_playwright() as pw:
    page = getattr(pw, args.browser).launch().new_context(viewport={'width': 1720, 'height': 300}, device_scale_factor=SCALE).new_page()
    page.on('pageerror', lambda e: sys.exit(f'an error on the page: {e}'))
    page.route('**/compare.html', lambda r: r.fulfill(content_type='text/html', body=PAGE))
    for theme in themes:
        page.goto(f'http://127.0.0.1:{server.server_port}/compare.html')
        tops = page.evaluate(DRESS, theme)
        sheet = Image.open(io.BytesIO(page.screenshot())).convert('RGB')
        sheets.append(sheet)
        for i, name in enumerate(NAMES):
            # (without the outermost px, where the round corners are smoothed in two ways)
            x = 6 + i * 100
            one, two = (sheet.crop([round(v * SCALE) for v in (x + 1, y + 1, x + 87, y + 127)]) for y in tops)
            dots = ImageChops.difference(one, two).convert('L').point(lambda v: 255 if v > 40 else 0)
            share = 1000 * dots.histogram()[255] / (dots.width * dots.height)
            if share > 1:
                wrong += 1
                print(f'  {share:5.1f}  {theme}: {name}')
if args.out:
    whole = Image.new('RGB', (sheets[0].width, sum(s.height for s in sheets)))
    for i, s in enumerate(sheets):
        whole.paste(s, (0, i * s.height))
    whole.save(args.out)
print(f'{len(themes)} themes: {wrong or "no"} cards that differ')
sys.exit(1 if wrong else 0)
