"""Makes the theme selector's pictures: img/themes/<id>.webp, one of each scene.

  python3 tools/theme-previews.py                 every theme (about two minutes)
  python3 tools/theme-previews.py aurora lagoon   only these
  python3 tools/theme-previews.py --missing       only themes that have none yet

Run it after tools/sync-themes.mjs has brought something new. A picture that
comes out nearly the same as the one there is left alone, so running it for
nothing changes nothing.

Needs: pip install playwright pillow && playwright install chromium
"""
import functools, http.server, io, json, pathlib, sys, threading
from PIL import Image, ImageChops, ImageStat
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'img' / 'themes'
SIZE = (288, 384)          # of the picture: a tile is about 115 px wide, on screens with 2 to 3 dots to a px
SCREEN = (480, 640)        # the window the scene is drawn for
SAME = 5                   # average difference (0-255) that counts as the same
SLOW = {'castle', 'treasure'}  # painted bit by bit, which takes a few seconds


class Quiet(http.server.SimpleHTTPRequestHandler):
    """Serves the game's files, without printing each request."""

    def log_message(self, *a):
        """Say nothing."""


themes = json.loads((ROOT / 'themes' / 'source.json').read_text())['themes']
names = [a for a in sys.argv[1:] if not a.startswith('--')]
unknown = [n for n in names if n not in themes]
if unknown:
    sys.exit(f"No theme called {', '.join(unknown)}")
wanted = names or themes
if '--missing' in sys.argv:
    wanted = [t for t in wanted if not (OUT / f'{t}.webp').exists()]
OUT.mkdir(parents=True, exist_ok=True)

server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()
made = same = 0
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={'width': SCREEN[0], 'height': SCREEN[1]})
    page.goto(f'http://127.0.0.1:{server.server_port}/#test')
    page.wait_for_function('window.game')
    page.add_style_tag(content='.screen, #say { display: none !important }')  # (only the scene)
    for t in wanted:
        page.evaluate('id => game.pickTheme(id)', t)
        page.wait_for_timeout(5000 if t in SLOW else 700)
        # every animation stopped at the same moment, so the pictures come out alike
        page.evaluate("""() => document.getElementById('bg').getAnimations({ subtree: true }).forEach(a => { a.pause(); a.currentTime = 6000; })""")
        page.wait_for_timeout(150)
        new = Image.open(io.BytesIO(page.screenshot())).convert('RGB').resize(SIZE, Image.LANCZOS)
        at = OUT / f'{t}.webp'
        if at.exists():
            old = Image.open(at).convert('RGB')
            if old.size == SIZE and sum(ImageStat.Stat(ImageChops.difference(old, new)).mean) / 3 < SAME:
                same += 1
                continue
        new.save(at, quality=74, method=6)
        made += 1
    browser.close()
for f in OUT.glob('*.webp'):
    if f.stem not in themes:
        f.unlink()
        print(f'{f.stem}: gone from the themes, so its picture is too')
print(f'{made} pictures made, {same} left as they were.')
