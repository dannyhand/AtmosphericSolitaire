"""Makes the pictures of the game's icon, in every size, from its two drawings: icon.svg, and favicon.svg for a
browser's tab.

  python3 tools/make-images.py

Run it after a change to one of those. The pictures are never changed by hand.

Needs: pip install playwright pillow && playwright install chromium
"""
import io, pathlib
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'img'
ROUND = ' rx="112"'  # what gives icon.svg its round corners
SIZES = (192, 512)   # that phones and computers ask for, for an app
APPLE = 180          # an iPhone's
TAB = (16, 32, 48)   # all in favicon.ico: a tab on a screen with 1, 2 and 3 dots to a px


def picture(page, svg, size):
    """A drawing as a picture, this many dots wide and high."""
    page.set_viewport_size({'width': size, 'height': size})
    page.set_content(f'<style>body {{ margin: 0 }} svg {{ display: block; width: 100vw; height: 100vh }}</style>{svg}')
    return Image.open(io.BytesIO(page.screenshot(omit_background=True)))


def save(im, file):
    """Save a picture as small as it gets, and say so."""
    im.save(file, optimize=True)
    print(f'{file.relative_to(ROOT)}: {im.width} x {im.height}, {file.stat().st_size / 1024:.1f} KB')


icon, tab = ((ROOT / f).read_text() for f in ('icon.svg', 'favicon.svg'))
square = icon.replace(ROUND, '')  # phones cut a shape of their own from it, so it fills the whole square
if square == icon:
    raise SystemExit(f'icon.svg has no{ROUND} any more, so its corners can\'t be made square')
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    for size in SIZES:
        save(picture(page, icon, size), OUT / f'icon-{size}.png')
        save(picture(page, square, size).convert('RGB'), OUT / f'icon-maskable-{size}.png')
    save(picture(page, square, APPLE).convert('RGB'), OUT / 'apple-touch-icon.png')
    small, *more = [picture(page, tab, size) for size in sorted(TAB, reverse=True)]
    small.save(ROOT / 'favicon.ico', append_images=more, sizes=[(size, size) for size in TAB])
    print(f"favicon.ico: {', '.join(map(str, TAB))}, {(ROOT / 'favicon.ico').stat().st_size / 1024:.1f} KB")
    browser.close()
