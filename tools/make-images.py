"""Makes the pictures that stand for the game outside of it. All of them are in img/, but favicon.ico and the
desktop apps' icons.

  python3 tools/make-images.py                all of them, in half a minute
  python3 tools/make-images.py icon           the icon in every size, from its two drawings: icon.svg, and favicon.svg
                                              for a browser's tab. The desktop apps' too (desktop/src-tauri/icons/)
  python3 tools/make-images.py preview        link-preview.jpg, which goes with a link that's shared
  python3 tools/make-images.py screenshots    screenshots/, for the page that asks whether to install the game

The icon's are made again after a change to one of its drawings. The others show the game as it is now, so they are when
it looks different. None of them is ever changed by hand.

Needs: pip install playwright pillow && playwright install chromium
"""
import base64, functools, http.server, io, json, pathlib, sys, threading
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'img'


class Quiet(http.server.SimpleHTTPRequestHandler):
    """Serves the game's files, without printing each request."""

    def log_message(self, *a):
        """Say nothing."""


def shot(page, **how):
    """What the page looks like now."""
    return Image.open(io.BytesIO(page.screenshot(**how)))


def save(im, name, **how):
    """Save a picture as small as it gets, and say so."""
    file = ROOT / name
    file.parent.mkdir(exist_ok=True)
    im.save(file, optimize=True, **how)
    print(f'{name}: {im.width} x {im.height}, {file.stat().st_size / 1024:.0f} KB')


# ---------------- the icon ----------------
ROUND = ' rx="112"'  # what gives icon.svg its round corners
SIZES = (192, 512)   # that phones and computers ask for, for an app
APPLE = 180          # an iPhone's
WINDOWS = (256, 64, 48, 32, 24, 16)  # all in icon.ico
MAC = (1024, 512, 256, 128, 64, 32)  # and in icon.icns
TAB = (16, 32, 48)   # all in favicon.ico: a tab on a screen with 1, 2 and 3 dots to a px


def drawn(page, svg, size, margin=0, shadow='none'):
    """A drawing as a picture, this many dots wide and high. margin: of those, how many stay empty around it."""
    page.set_viewport_size({'width': size, 'height': size})
    page.set_content(f'<style>body {{ margin: {margin}px }} svg {{ display: block; width: {size - 2 * margin}px; height: {size - 2 * margin}px; filter: {shadow} }}</style>{svg}')
    return shot(page, omit_background=True)


def icon(browser, address):
    """Every size of the icon."""
    whole, tab = ((ROOT / f).read_text() for f in ('icon.svg', 'favicon.svg'))
    square = whole.replace(ROUND, '')  # phones cut a shape of their own from it, so it fills the whole square
    if square == whole:
        sys.exit(f"icon.svg has no{ROUND} any more, so its corners can't be made square")
    page = browser.new_page()
    for size in SIZES:
        save(drawn(page, whole, size), f'img/icon-{size}.png')
        save(drawn(page, square, size).convert('RGB'), f'img/icon-maskable-{size}.png')
    save(drawn(page, square, APPLE).convert('RGB'), 'img/apple-touch-icon.png')
    small, *more = [drawn(page, tab, size) for size in sorted(TAB, reverse=True)]
    save(small, 'favicon.ico', append_images=more, sizes=[(size, size) for size in TAB])

    # the desktop apps: Linux and Windows (the plainer drawing where it's small)
    icons = 'desktop/src-tauri/icons'
    for name, size in (('32x32', 32), ('128x128', 128), ('128x128@2x', 256)):
        save(drawn(page, tab if size < 64 else whole, size).convert('RGBA'), f'{icons}/{name}.png')
    large, *more = [drawn(page, tab if size < 64 else whole, size).convert('RGBA') for size in WINDOWS]
    save(large, f'{icons}/icon.ico', append_images=more, sizes=[(size, size) for size in WINDOWS])
    # On a Mac, icons have a margin and a shadow of their own. Without them, ours would be larger than the others there
    large, *more = [drawn(page, tab if size < 64 else whole, size, round(size * 100 / 1024), f'drop-shadow(0 {size / 85:.2f}px {size / 73:.2f}px rgb(0 0 0 / .3))').convert('RGBA') for size in MAC]
    save(large, f'{icons}/icon.icns', append_images=more)


# ---------------- the link preview ----------------
# Its five scenes: the theme, the card in front, and the part of the scene that shows, as it is on an upright screen: how
# high it is, how far it's moved up, and to the right
SLICES = [
    ('seaside', 'J♥', 760, 128, 14),
    ('forest', 'K♠', 700, 18, 0),
    ('midnight', 'Q♠', 700, 10, -40),
    ('lantern', 'K♥', 690, 6, 46),
    ('autumn', 'Q♥', 660, 10, 0),
]
WIDE, HIGH = 1200, 630  # what everybody who shows previews asks for
LEAN = 64               # how much further to the right a slice is at the top than at the bottom
CARD = 182              # how wide the cards are

# One card in the middle of a page with nothing else on it, not even a background
ONE_CARD = """async ([card, wide]) => {
  const { faceSvg } = await import('./js/card-art.js'), { artOf } = await import('./js/deck-maker.js');
  document.getElementById('bg').style.display = 'none';
  document.documentElement.style.background = document.body.style.background = 'transparent';
  const el = Object.assign(document.createElement('div'), { id: 'one', className: 'card' });
  el.style.cssText = `--u: ${wide / 44}px; left: 20px; top: 20px; transition: none`;
  el.innerHTML = `<div class="face">${faceSvg(card, artOf(document.documentElement.dataset.theme))}</div>`;
  document.body.append(el);
}"""


def as_link(im, kind='png'):
    """A picture, written down as an address, to put it into a page."""
    file = io.BytesIO()
    (im if kind == 'png' else im.convert('RGB')).save(file, kind, quality=95)
    return f'data:image/{kind};base64,{base64.b64encode(file.getvalue()).decode()}'


def slices(browser, address, tall=HIGH):
    """Five of the scenes side by side, with a card of each one's deck, and the game's name over them: a picture that's WIDE
    across and `tall` high. (tools/play-store.py wants one of another shape.)"""
    parts = []
    width = WIDE / len(SLICES)
    for n, (theme, card, high, up, right) in enumerate(SLICES):
        page = open_game(browser, address, (412, 760), theme, device_scale_factor=2)
        page.add_style_tag(content='.screen { display: none !important }')
        still(page)
        scene = as_link(shot(page), 'jpeg')
        page.evaluate(ONE_CARD, ['♦♥♠♣'.index(card[-1]) * 13 + ' A23456789TJQK'.index(card[0]) - 1, CARD])
        page.wait_for_timeout(100)
        one = as_link(shot(page, omit_background=True, clip={'x': 0, 'y': 0, 'width': CARD + 40, 'height': CARD * 64 / 44 + 40}))
        page.context.close()
        # its corners: the first and the last go on past the edge
        left, end = n * width if n else -99, (n + 1) * width if n < len(SLICES) - 1 else WIDE + 99
        middle = (n + .5) * width - LEAN / (8 if n in (0, len(SLICES) - 1) else 4)
        wide = high * 412 / 760
        parts.append(f'''
          <div style="clip-path: polygon({left + LEAN / 2}px 0, {end + LEAN / 2}px 0, {end - LEAN / 2}px 100%, {left - LEAN / 2}px 100%)">
            <img src="{scene}" style="height: {high}px; top: {-up}px; left: {(n + .5) * width - wide / 2 + right}px" />
          </div>
          <svg><path d="M{left + LEAN / 2} 0L{left - LEAN / 2} {tall}" /></svg>
          <img src="{one}" style="width: {CARD + 40}px; top: {tall - 310}px; left: {middle - CARD / 2 - 20}px; rotate: {-3 if n % 2 else 3}deg" />''')
    font = base64.b64encode((ROOT / 'fonts' / 'outfit.woff2').read_bytes()).decode()
    page = browser.new_page(viewport={'width': WIDE, 'height': tall})
    page.set_content(f'''<style>
        @font-face {{ font-family: Outfit; src: url(data:font/woff2;base64,{font}); font-weight: 100 900 }}
        body {{ margin: 0; overflow: hidden }}
        div, svg {{ position: absolute; inset: 0; width: 100%; height: 100% }}
        img {{ position: absolute; filter: drop-shadow(0 8px 12px rgb(10 30 40 / .35)) }}
        path {{ stroke: #fff6e2; stroke-width: 7; stroke-linecap: square }}
        h1 {{ position: absolute; inset: 36px 0 auto; margin: 0; text-align: center; color: #fff;
          font: 700 128px/.95 Outfit; letter-spacing: -.02em; text-shadow: 0 3px 14px rgb(0 20 40 / .55), 0 0 3px rgb(0 20 40 / .35) }}
        span {{ display: block; font-size: .72em; font-weight: 500; letter-spacing: 0 }}
      </style>{''.join(parts)}<h1><span>Atmospheric</span>Solitaire</h1>''')
    page.wait_for_timeout(500)
    return shot(page).convert('RGB')


def preview(browser, address):
    """The picture that goes with a shared link."""
    save(slices(browser, address), 'img/link-preview.jpg', quality=88, progressive=True)


# ---------------- the screenshots ----------------
# The file, the screen, the theme and what to show: a button of the menu's, or a game: its id, what's chosen for it, the
# number of its deal, and how many moves into it. (Phones ask for upright ones, all of the same shape, and computers for
# wide ones. manifest.webmanifest has a list of them too.)
SCREENSHOTS = [
    ('phone-1', (412, 883), 'seaside', None),
    ('phone-2', (412, 883), 'forest', ('klondike', 3, 31, 55)),
    ('phone-3', (412, 883), 'reef', ('spider', 2, 2, 40)),
    ('phone-4', (412, 883), 'autumn', '#btn-games'),
    ('phone-5', (412, 883), 'midnight', '#btn-themes'),
    ('computer-1', (1280, 800), 'lantern', ('klondike', 3, 17, 58)),
    ('computer-2', (1280, 800), 'seaside', None),
]

# Put a deal on the table: the same one every time
DEAL = """async ([id, option, number]) => {
  const { GAMES } = await import('./js/games/index.js'), { shuffled } = await import('./js/games/kit.js');
  const R = GAMES[id], S = R.newState(shuffled(R.pack(option), number), option);
  localStorage.setItem(id === 'klondike' ? 'atmospheric.game' : `atmospheric.game.${id}`, JSON.stringify(S));
}"""
# Play it so many moves far, by the game's own hints, and as if it took a person a while
PLAY = """async (count) => {
  const { hintFor } = await import('./js/games/hints.js'), { Game } = game;
  // wait until the game has done what it was asked to
  const quiet = async () => { do await new Promise((go) => setTimeout(go, 20)); while (Game.busy()); };
  for (await quiet(); Game.S.moves < count; await quiet()) {
    const { move } = await hintFor(Game.R, Game.S);
    if (move.draw) Game.drawFromDeck();
    else Game.move(move.src, move.dst);
  }
  Game.S.time = count * 4;
}"""


def screen(browser, address, size, theme, show, scale):
    """A picture of the game in a window of this size: what's in `show`, as in SCREENSHOTS (or more buttons
    than one, in a list)."""
    # (the theme selector has its locks in the app from Google Play)
    page = open_game(browser, address, size, theme, locks='#btn-themes' in (show or ()), device_scale_factor=scale)
    if isinstance(show, (str, list)):
        for button in [show] if isinstance(show, str) else show:
            page.click(button)
            page.wait_for_timeout(1200)
    elif show:
        id, option, number, moves = show
        page.evaluate(DEAL, [id, option, number])
        page.evaluate('([id, option]) => { game.Settings.set("game", id); if (id === "spider") game.Settings.set("suits", option); }', [id, option])
        page.emulate_media(reduced_motion='reduce')  # (it goes at once like that)
        page.reload()
        page.wait_for_function('window.game')
        page.click('#btn-play')
        page.evaluate(PLAY, moves)
        page.click('#btn-menu')  # (which keeps it)
        page.emulate_media(reduced_motion='no-preference')
        page.reload()
        page.wait_for_function('window.game')
        page.wait_for_timeout(1500)
        page.click('#btn-play')
        page.wait_for_timeout(1500)
    page.mouse.move(1, 1)
    still(page)
    picture = shot(page).convert('RGB')
    page.context.close()
    return picture


def screenshots(browser, address):
    """The game as it is on a phone and on a computer."""
    for file, size, theme, show in SCREENSHOTS:
        save(screen(browser, address, size, theme, show, 2 if size[0] < 1000 else 1), f'img/screenshots/{file}.webp', quality=82, method=6)


# ---------------- both of these show the game ----------------
def open_game(browser, address, size, theme, locks=False, **more):
    """The game on its menu, in a theme: in Seaside as a new player sees it, and it stays in the others. In the app from
    Google Play (tools/play-store.py) it only starts in a locked theme when All Themes is bought, so it is, without `locks`."""
    context = browser.new_context(viewport={'width': size[0], 'height': size[1]}, **more)
    settings = json.dumps({'theme': theme, 'themeShuffle': theme == 'seaside'})
    context.add_init_script(f"localStorage.getItem('atmospheric.settings') ?? localStorage.setItem('atmospheric.settings', '{settings}')")
    if not locks:
        context.add_init_script("localStorage.setItem('atmospheric.allThemes', 'true')")
    page = context.new_page()
    page.goto(f'{address}#test')
    page.wait_for_function('window.game')
    page.wait_for_timeout(1500)
    if (there := page.evaluate('document.documentElement.dataset.theme')) != theme:
        raise SystemExit(f'the game is in {there}, and not in {theme}')
    return page


def still(page):
    """Stop everything that moves in the scene at the same moment, so that a picture comes out the same every time."""
    page.evaluate("() => document.getElementById('bg').getAnimations({ subtree: true }).forEach((a) => { a.pause(); a.currentTime = 6000; })")
    page.wait_for_timeout(200)


def serve(handler=None):
    """Serve the game on this computer, and give its address. handler: what answers, if not Quiet."""
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(handler or Quiet, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return f'http://127.0.0.1:{server.server_port}/'


PARTS = {'icon': icon, 'preview': preview, 'screenshots': screenshots}
if __name__ == '__main__':  # (tools/play-store.py uses some of it too)
    wanted = sys.argv[1:] or list(PARTS)
    if any(part not in PARTS for part in wanted):
        sys.exit(__doc__)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for part in wanted:
            PARTS[part](browser, serve())
        browser.close()
