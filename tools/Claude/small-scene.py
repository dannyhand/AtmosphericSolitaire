#!/usr/bin/env python3
"""A scene in pixel art, painted by its own code at any size and at any moment of its win: for the back of a card, say.

    python3 tools/Claude/small-scene.py out.png seaside-station                    a card's half, 78 x 59 dots
    python3 tools/Claude/small-scene.py out.png after-the-rain --win 1.2,1.8,2.4   some moments of its win, side by side
    python3 tools/Claude/small-scene.py out.png after-the-rain --win 2 --over '{"line": 24, "mid": 30}' --plain

--over: what's different in how it's seen: line (the row of the horizon), mid (the column straight ahead), far (how large
everything is: dots to a metre, one metre away) and eye ({"x": 0, "y": 1.6}, where we are, in metres). --at: the time in
seconds, which moves the clouds. --without poles,drawMany: these functions of the scene paint nothing (wires run together
when they're that small). The picture is 8 times as large, to look at; --plain leaves it as it is, for pixel_art.py,
which makes rows of characters of it.

Needs what game.py needs. For themes whose scene has a function like stationPlay in themes/js/.
"""
import argparse, base64, io, json, pathlib, re
from PIL import Image
from playwright.sync_api import sync_playwright
from game import ROOT, serve

# For each theme: its files, and the functions that paint its pictures and put them together
SCENES = {
    'seaside-station': ('station.js', 'stationPictures', 'backgrounds-station.js', 'stationPlay'),
    'after-the-rain': ('after-rain.js', 'rainPictures', 'backgrounds-after-rain.js', 'rainPlay'),
    'alleycat': ('alley.js', 'alleyPictures', 'backgrounds-alley.js', 'alleyPlay'),
    'night-walk': ('night-walk.js', 'nightPictures', 'backgrounds-night-walk.js', 'nightPlay'),
}
# In the page: paints it once, and gives back a picture (as a data: address) for each moment
PAINT = """async ([files, w, h, at, wins, over]) => {
  const [painter, paint, player, play] = files;
  const { [paint]: pictures } = await import(new URL('themes/js/' + painter, document.baseURI));
  const { [play]: start } = await import(new URL('themes/js/' + player, document.baseURI));
  const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const draw = start(w, h, [...pictures(w, h, over)], over);
  return wins.map((win) => {
    draw(canvas.getContext('2d'), at, win);
    return canvas.toDataURL();
  });
}"""


def small(theme, size=(78, 59), at=0, wins=(None,), over=None, without=()):
    """The scene as a list of pictures, one for each moment of the win (None: without it). without: functions that paint nothing."""

    def quiet(route):
        """Hands the page one of the scene's files, with a way out at the start of those functions."""
        text = (ROOT / 'themes' / 'js' / route.request.url.split('/')[-1]).read_text(encoding='utf8')
        for name in without:
            text = re.sub(rf'(function {name}\([^{{]*\) {{\n)', r'\1return [];\n', text)
        route.fulfill(body=text, content_type='text/javascript')

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        for file in SCENES[theme][::2]:
            page.route(f'**/themes/js/{file}', quiet)
        page.goto(serve(ROOT))
        found = page.evaluate(PAINT, [SCENES[theme], *size, at, list(wins), over or {}])
        browser.close()
    return [Image.open(io.BytesIO(base64.b64decode(one.split(',')[1]))).convert('RGB') for one in found]


if __name__ == '__main__':
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument('out', type=pathlib.Path)
    args.add_argument('theme', choices=SCENES)
    args.add_argument('--size', type=lambda s: tuple(int(x) for x in s.split('x')), default=(78, 59))
    args.add_argument('--at', type=float, default=0)
    args.add_argument('--win', type=lambda s: [float(x) for x in s.split(',')], default=[None])
    args.add_argument('--over', type=json.loads, default={})
    args.add_argument('--without', type=lambda s: s.split(','), default=[])
    args.add_argument('--plain', action='store_true', help='one dot for each dot')
    options = args.parse_args()
    big = 1 if options.plain else 8
    pictures = small(options.theme, options.size, options.at, options.win, options.over, options.without)
    w, h = options.size[0] * big, options.size[1] * big
    sheet = Image.new('RGB', ((w + big) * len(pictures) - big, h), 'white')
    for n, one in enumerate(pictures):
        sheet.paste(one.resize((w, h), Image.NEAREST), (n * (w + big), 0))
    sheet.save(options.out)
