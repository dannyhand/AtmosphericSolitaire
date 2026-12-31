#!/usr/bin/env python3
"""Makes the pictures for the game's page on Google Play, which Danny uploads in Play Console by hand:

    python3 tools/play-store.py some-folder              all of them, in about two minutes
    python3 tools/play-store.py some-folder graphic      only these: icon, graphic, phone or tablet

  icon.png             512 x 512, with square corners: Google rounds them itself
  feature-graphic.png  1024 x 500, the one at the top
  phone-1.png ...      1080 x 1920
  tablet-1.png ...     1920 x 1080, for both sizes of tablets and for Chromebooks

They show the game as the app from Google Play has it (without the menu's banner: PLAY_BUILD in js/native.js) and as it is
now, so make them again when it looks different. The texts that go with them are in
tools/play-store.md. Google wants no other words on the pictures than the game's own.

Needs what make-images.py needs, which does most of the work.
"""
import argparse, importlib, pathlib
from PIL import Image
from playwright.sync_api import sync_playwright

images = importlib.import_module('make-images')

# The theme and what to show, as in SCREENSHOTS in make-images.py, or 'won' for the win show: in the order they're shown in.
# Google takes 8 of each at most, and shows the first ones the most
PHONE = [
    ('forest', ('klondike', 3, 31, 55)),
    ('reef', ('spider', 2, 2, 40)),
    ('midnight', ['#btn-themes', '#theme-kinds button:nth-child(3)']),
    ('blossom', ('freecell', None, 4, 34)),
    ('fireworks', 'won'),
    ('pharaoh', ('pyramid', None, 3, 14)),
    ('autumn', '#btn-games'),
    ('seaside', None),
]
TABLET = [
    ('lantern', ('klondike', 3, 17, 58)),
    ('reef', ('spider', 2, 2, 40)),
    ('campfire', ('freecell', None, 4, 30)),
    ('pharaoh', ('pyramid', None, 3, 14)),
    ('midnight', ['#btn-themes', '#theme-kinds button:nth-child(2)']),
    ('seaside', None),
]


class Store(images.Quiet):
    """Serves the game as it is in the app from Google Play."""

    def do_GET(self):
        """Answer with a file, but with that switched on where the game asks for it, as tools/android.py does."""
        if self.path.split('?')[0] != '/js/native.js':
            return super().do_GET()
        script = (images.ROOT / 'js/native.js').read_text(encoding='utf8')
        if script.count('PLAY_BUILD = false') != 1:
            raise SystemExit('js/native.js has no PLAY_BUILD to switch on')
        script = script.replace('PLAY_BUILD = false', 'PLAY_BUILD = true').encode()
        self.send_response(200)
        self.send_header('Content-Type', 'text/javascript')
        self.send_header('Content-Length', str(len(script)))
        self.end_headers()
        self.wfile.write(script)


def won(browser, address, size, theme, scale):
    """The win show, a moment after the last card is home."""
    page = images.open_game(browser, address, size, theme, device_scale_factor=scale)
    page.evaluate(images.DEAL, ['klondike', 3, 31])
    page.evaluate("""() => { const game = JSON.parse(localStorage['atmospheric.game']);
      Object.assign(game, { stock: [], waste: [], found: [0, 1, 2, 3].map((s) => Array.from({ length: 12 }, (_, n) => s * 13 + n)),
        tab: [[12], [25], [38], [51], [], [], []], up: Array(52).fill(true), started: true, moves: 118, time: 372, score: 645 });
      localStorage['atmospheric.game'] = JSON.stringify(game); }""")
    page.reload()
    page.wait_for_function('window.game')
    page.wait_for_timeout(1500)
    page.click('#btn-play')
    page.wait_for_timeout(2500)
    page.click('#btn-finish')
    page.wait_for_function('game.Game.S.won')
    page.wait_for_timeout(WIN_AT)
    picture = images.shot(page).convert('RGB')
    page.context.close()
    return picture


WIN_AT = 1200  # ms into the win show: the cards leave their piles


def main():
    """Make what was asked for."""
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument('folder', type=pathlib.Path)
    args.add_argument('what', nargs='*', choices=[[], 'icon', 'graphic', 'phone', 'tablet'])
    args = args.parse_args()
    args.folder.mkdir(parents=True, exist_ok=True)
    what = args.what or ['icon', 'graphic', 'phone', 'tablet']
    address = images.serve(Store)

    def keep(picture, name):
        """Save a picture, and say how large it is. (Google takes 1 MB for the icon, and 8 for the others.)"""
        file = args.folder / f'{name}.png'
        picture.save(file, optimize=True)
        print(f'{file.name}: {picture.width} x {picture.height}, {file.stat().st_size / 1e6:.1f} MB', flush=True)

    with sync_playwright() as p:
        browser = p.chromium.launch()
        if 'icon' in what:
            keep(Image.open(images.OUT / 'icon-maskable-512.png'), 'icon')
        if 'graphic' in what:
            keep(images.slices(browser, address, round(images.WIDE * 500 / 1024)).resize((1024, 500), Image.LANCZOS), 'feature-graphic')
        for kind, shots, size, scale in (('phone', PHONE, (432, 768), 2.5), ('tablet', TABLET, (1280, 720), 1.5)):
            for n, (theme, show) in enumerate(shots if kind in what else [], 1):
                keep(won(browser, address, size, theme, scale) if show == 'won' else images.screen(browser, address, size, theme, show, scale), f'{kind}-{n}')
        browser.close()


if __name__ == '__main__':
    main()
