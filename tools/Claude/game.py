"""What the tools in this folder share: a copy of the game on a local server, opened in a hidden browser,
and a way to put pictures side by side.
"""
import atexit, functools, http.server, io, json, pathlib, re, shutil, subprocess, tarfile, tempfile, threading
from PIL import Image, ImageDraw

ROOT = pathlib.Path(__file__).resolve().parents[2]
PHONE = (412, 883)  # an Android phone: our main size
# all those we check
SIZES = [(256, 560), (280, 653), (390, 844), PHONE, (740, 360), (768, 1024), (820, 1180), (1024, 768), (1280, 800), (1920, 1080)]
# every game by its id, in the order of js/games/index.js (their files are called after them), and every kind there is of them
GAMES = re.findall(r"import \* as \w+ from '\./([\w-]+)\.js'", (ROOT / 'js' / 'games' / 'index.js').read_text(encoding='utf8'))
KINDS = [f'{game}{choice}' for game in GAMES for choice in {'klondike': ['-1', '-3'], 'spider': ['-1', '-2', '-4']}.get(game, [''])]


class Quiet(http.server.SimpleHTTPRequestHandler):
    """Serves files, without printing each request."""

    def log_message(self, *a):
        """Say nothing."""


@functools.cache
def serve(folder):
    """Serve a folder, and give its address."""
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(folder)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return f'http://127.0.0.1:{server.server_port}/'


def temporary():
    """A new empty folder that goes when the tool ends."""
    folder = pathlib.Path(tempfile.mkdtemp(prefix='atmospheric-'))
    atexit.register(shutil.rmtree, folder, ignore_errors=True)
    return folder


def old_copy(ref):
    """The game as it was at a branch, tag or commit, in a folder. (A branch as it was last fetched from GitHub.)"""
    on_github = subprocess.run(['git', '-C', str(ROOT), 'rev-parse', '-q', '--verify', f'origin/{ref}'], capture_output=True)
    ref = ref if on_github.returncode else f'origin/{ref}'
    files = subprocess.run(['git', '-C', str(ROOT), 'archive', ref], check=True, capture_output=True).stdout
    folder = temporary()
    with tarfile.open(fileobj=io.BytesIO(files)) as t:
        t.extractall(folder, filter='data')
    return folder


def a_game(won=False):
    """A saved game to start from, always the same: one move in, or won."""
    deck = [(n * 23 + 5) % 52 for n in range(52)]
    game = dict(stock=[], waste=[], found=[[], [], [], []], tab=[[] for _ in range(7)], up=[False] * 52, fan=0, draw=3, daily=None,
                deck=deck[:], seed=7, moves=1, time=60, score=5, paid={}, started=True, won=won)
    if won:
        return {**game, 'found': [list(range(s * 13, s * 13 + 13)) for s in range(4)], 'up': [True] * 52}
    for i in range(7):
        for j in range(i, 7):
            game['tab'][j].append(deck.pop())
    for column in game['tab']:
        game['up'][column[-1]] = True
    return {**game, 'stock': deck}


def open_game(browser, root=ROOT, size=PHONE, settings=None, game=None, before=None, **more):
    """The game on its menu, with these settings (and this game saved). before(page): something to do before
    it's loaded. more: for the browser, such as device_scale_factor=2. Its errors are printed.
    """
    context = browser.new_context(viewport={'width': size[0], 'height': size[1]}, **more)
    saved = {'settings': {'sound': False, 'themeShuffle': False, **(settings or {})}, **({'game': game} if game else {})}
    context.add_init_script('if (!sessionStorage.seeded) { sessionStorage.seeded = 1; for (const [k, v] of Object.entries(%s)) localStorage.setItem(`atmospheric.${k}`, JSON.stringify(v)); }' % json.dumps(saved))
    page = context.new_page()
    page.on('pageerror', lambda e: print(f'  error on the page: {e}'))
    if before:
        before(page)
    page.goto(f'{serve(root)}#test')
    page.wait_for_function('window.game')
    return page


def pick(page, kind):
    """Choose a kind of game (one of KINDS) in the picker, which is open."""
    button = page.locator(f'[data-kind="{kind.removeprefix("klondike-")}"]')
    (button if button.count() else page.locator(f'[data-pick={kind}]')).click()


def to_table(page):
    """From the menu to the table, and wait until the cards lie there."""
    page.click('#btn-play')
    page.wait_for_function("game.Game.S && !game.dealing() && !game.board.isClear() && document.getElementById('menu').hidden && !document.body.classList.contains('turning')")
    page.wait_for_timeout(300)


def picture(page, **how):
    """What the page looks like now."""
    return Image.open(io.BytesIO(page.screenshot(**how))).convert('RGB')


def sheet(rows, high=430, gap=8, wide=None):
    """Pictures in rows, as one picture: [[(its label, picture), ...], ...], each `high` px high. wide: start a new row
    before one gets wider than this.
    """
    lines = []
    for row in rows:
        lines.append([])
        for label, im in row:
            im = im.resize((round(im.width * high / im.height), high), Image.LANCZOS)
            if wide and lines[-1] and sum(i.width + gap for _, i in lines[-1]) + im.width > wide:
                lines.append([])
            lines[-1].append((label, im))
    out = Image.new('RGB', (max(sum(i.width + gap for _, i in line) for line in lines) - gap, (high + 16 + gap) * len(lines) - gap), 'white')
    draw = ImageDraw.Draw(out)
    for n, line in enumerate(lines):
        x, y = 0, n * (high + 16 + gap)
        for label, im in line:
            draw.text((x + 2, y + 2), str(label), fill='black')
            out.paste(im, (x, y + 16))
            x += im.width + gap
    return out
