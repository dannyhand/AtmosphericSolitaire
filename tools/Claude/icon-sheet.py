"""The icon as players see it, as one picture: as three browser engines draw it, on phones, at its smallest, and in
the tab of real Chrome and Firefox windows. For after a change to icon.svg or favicon.svg (first run
tools/make-images.py).

  python3 tools/Claude/icon-sheet.py out.png

It says how far Firefox's and Safari's engines are from Chrome's: "<-- look" is more than edges can explain. (Safari's
once drew the card's waves right across the beach.) And it says which of the icon's files each window fetched: that
should be one for the tab, and a large one too for Firefox.

The windows need Xvfb and ffmpeg, and are left out without them.
"""
import base64, functools, http.server, io, os, shutil, subprocess, sys, threading
from PIL import Image, ImageChops, ImageStat
from playwright.sync_api import sync_playwright
from game import ROOT, Quiet, picture, serve, sheet

DRAWINGS = ('icon.svg', 'favicon.svg')
SHAPES = {'icon-maskable-192.png': ('50%', '30%', '50% 50% 50% 12%'), 'apple-touch-icon.png': ('22.4%',)}  # how phones cut them


class Listening(Quiet):
    """Serves the game's files, and remembers what was asked for."""
    asked = []

    def log_message(self, form, *a):
        """Note a request."""
        self.asked.append(a[0].split()[1])


def engines(p):
    """Both drawings in each engine, and how far that is from Chrome's."""
    row, first = [], {}
    for name in ('chromium', 'firefox', 'webkit'):
        browser = getattr(p, name).launch()
        page = browser.new_page(viewport={'width': 640, 'height': 320})
        page.goto(serve(ROOT) + 'tests/')
        page.set_content('<style>body { margin: 0; display: flex; background: #888 } img { width: 320px; height: 320px }</style>'
                         + ''.join(f'<img src="{serve(ROOT)}{f}">' for f in DRAWINGS))
        page.wait_for_timeout(500)
        row.append((name, picture(page)))
        browser.close()
        for i, f in enumerate(DRAWINGS):  # (made smaller, so that the finest edges don't count)
            im = row[-1][1].crop((i * 320, 0, i * 320 + 320, 320)).resize((40, 40), Image.BOX)
            far = max(ImageStat.Stat(ImageChops.difference(first.setdefault(f, im), im)).mean)
            print(f'{name:9} {f:12} {far:.1f} from Chrome\'s (of 255){"   <-- look" if far > 3 else ""}')
    return row


def phones(browser):
    """The pictures for phones in the shapes that those cut, on a light and a dark screen."""
    def img(file, shape):
        """One of them, in one shape."""
        data = base64.b64encode((ROOT / 'img' / file).read_bytes()).decode()
        return f'<img src="data:image/png;base64,{data}" style="width: 60px; border-radius: {shape}">'
    all_ = ''.join(img(file, shape) for file, shapes in SHAPES.items() for shape in shapes)
    page = browser.new_page(viewport={'width': 330, 'height': 100}, device_scale_factor=3)
    row = []
    for name, colour in (('phones, light', '#fff'), ('phones, dark', '#12161d')):
        page.set_content(f'<style>body {{ margin: 20px; display: flex; gap: 16px; background: {colour} }}</style>{all_}')
        page.wait_for_timeout(200)
        row.append((name, picture(page)))
    return row


def smallest():
    """What's in favicon.ico, dot by dot, on a light and a dark tab."""
    row = []
    for size in (16, 32, 48):
        ico = Image.open(ROOT / 'favicon.ico')
        ico.size = (size, size)
        im = ico.convert('RGBA').resize((288, 288), Image.NEAREST)
        both = Image.new('RGB', (640, 320), '#fff')
        both.paste('#202124', (320, 0, 640, 320))
        for x in (16, 336):
            both.paste(im, (x, 16), im)
        row.append((f'{size} px', both))
    return row


def windows(p):
    """The top of a real window with the game in it, for Chrome and Firefox, and what they fetched for it."""
    if not (shutil.which('Xvfb') and shutil.which('ffmpeg')):
        print('No Xvfb or no ffmpeg here, so no real windows.')
        return []
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Listening, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    says, tells = os.pipe()
    screen = subprocess.Popen(['Xvfb', '-displayfd', str(tells), '-screen', '0', '1200x760x24'], pass_fds=[tells], stderr=subprocess.DEVNULL)
    display = ':' + os.read(says, 9).decode().strip()
    row = []
    for name in ('chromium', 'firefox'):
        Listening.asked.clear()
        browser = getattr(p, name).launch(headless=False, env={**os.environ, 'DISPLAY': display},
                                          args=['--window-position=0,0'] if name == 'chromium' else [])
        page = browser.new_page()
        page.goto(f'http://127.0.0.1:{server.server_port}/')
        page.wait_for_timeout(3000)
        shot = subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'x11grab', '-video_size', '1200x760', '-i', display, '-frames:v', '1',
                               '-f', 'image2pipe', '-c:v', 'png', '-'], capture_output=True, check=True).stdout
        browser.close()
        row.append((f'{name}, 3 times as large', Image.open(io.BytesIO(shot)).convert('RGB').crop((0, 0, 320, 107)).resize((960, 321), Image.NEAREST)))
        print(f'{name:9} fetched', ', '.join(a for a in Listening.asked if 'icon' in a) or 'no icon   <-- look')
    screen.terminate()
    return row


if len(sys.argv) != 2 or sys.argv[1].startswith('-'):
    sys.exit(__doc__)
with sync_playwright() as p:
    rows = [engines(p)]
    browser = p.chromium.launch()
    rows += [phones(browser), smallest()]
    browser.close()
    rows += filter(None, [windows(p)])
sheet(rows, high=320).save(sys.argv[1])
print('Now look at', sys.argv[1])
