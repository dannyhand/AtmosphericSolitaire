#!/usr/bin/env python3
"""How smoothly the game runs on a slow phone: a desktop browser with its processor slowed down 4
times, which is about a mid-range Android phone of 2020. (Lettersphere is tested the same way.)

    python3 tools/speed.py                          everything, in Seaside and three busier themes
    python3 tools/speed.py deal win                 only these parts (they're listed below)
    python3 tools/speed.py --themes library,reef    in these themes (or "all")
    python3 tools/speed.py --against main           and how that branch does
    python3 tools/speed.py deal --why               and what the page is busy with

For each thing it prints two kinds of frames per second, and the share that came late (over 25 ms):

    screen   what the browser moves by itself: the scenes, cards on their way, the win show
    page     what the page has to do in every frame: a card being dragged, sparkles

then the tasks that held the page up for over 50 ms, when a tap would have to wait. What's worth a
look is marked. Two runs of the same thing can differ by several frames per second, as other work on
the computer gets in the way: run nothing else meanwhile, and compare two versions with --against,
which takes turns between them. There's no graphics chip here to help with the drawing, as a phone
has, so a phone does better on the screen than this.

Needs: pip install playwright && playwright install chromium
"""
import argparse, atexit, collections, contextlib, functools, http.server, io, json, math, pathlib, shutil
import statistics, subprocess, tarfile, tempfile, threading, time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
SIZE = (412, 883)  # an Android phone: our main size
USUAL = 'seaside,library,reef,fairground'  # the one that new players get, and three with a lot going on

# Put in every page. __watch(true) counts the page's frames, until __watch(false). The dot in the
# corner always moves, so a frame is due on the screen even when nothing else does.
WATCH = """(() => {
  let turn = 0, last = 0;
  window.__frames = [];
  // start counting, or stop and give what was counted: how long each frame took, in ms
  window.__watch = (yes) => {
    const mine = ++turn;
    if (!yes) return __frames;
    __frames = [];
    last = 0;
    // a frame, and the wish for the next one
    const tick = (t) => { if (mine !== turn) return; if (last) __frames.push(t - last); last = t; requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  };
  // the dot in the corner, as soon as there's a page to put it on
  addEventListener('DOMContentLoaded', () => {
    const dot = document.createElement('div');
    dot.style.cssText = 'position: fixed; z-index: 99; top: 0; left: 0; width: 1px; height: 1px; background: #888';
    document.body.append(dot);
    dot.animate([{ transform: 'none' }, { transform: 'translateX(2px)' }], { duration: 1000, iterations: Infinity });
  });
})();"""


# ---------------- the game, opened slowed down ----------------


class Quiet(http.server.SimpleHTTPRequestHandler):
    """Serves the game's files, without printing each request."""

    def log_message(self, *a):
        """Say nothing."""


@functools.cache
def serve(root):
    """Serve a copy of the game, and give its address."""
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(root)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return f'http://127.0.0.1:{server.server_port}/#test'


def old_copy(ref):
    """The repo as it was at a branch, tag or commit, in a temporary folder that goes when this ends.
    A branch is taken as it was last fetched from GitHub, since the one here may be behind.
    """
    if not subprocess.run(['git', '-C', str(ROOT), 'rev-parse', '-q', '--verify', f'origin/{ref}'], capture_output=True).returncode:
        ref = f'origin/{ref}'
    folder = pathlib.Path(tempfile.mkdtemp(prefix='atmospheric-old-'))
    atexit.register(shutil.rmtree, folder, ignore_errors=True)
    tar = subprocess.run(['git', '-C', str(ROOT), 'archive', ref], check=True, capture_output=True).stdout
    with tarfile.open(fileobj=io.BytesIO(tar)) as t:
        t.extractall(folder, filter='data')
    return folder


def a_game(won=False):
    """A saved game, one move in (or won)."""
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


@contextlib.contextmanager
def game(root, theme, screen='table', shuffle=None):
    """The game in `theme`, at the table or on the menu, slowed down. shuffle: the theme that Theme
    Shuffle has ready for the next deal (without it, Theme Shuffle is off).
    """
    context = browser.new_context(viewport=dict(width=SIZE[0], height=SIZE[1]), device_scale_factor=options.sharp, has_touch=True)
    saved = {
        'settings': dict(theme=theme, sound=False, themeShuffle=bool(shuffle), draw=3),
        'game': a_game(),
        'shuffle': dict(now=None, next=shuffle, seen=[theme]),
    }
    context.add_init_script(WATCH)
    context.add_init_script('for (const [k, v] of Object.entries(%s)) localStorage.setItem(`atmospheric.${k}`, JSON.stringify(v));' % json.dumps(saved))
    page = context.new_page()
    page.on('pageerror', lambda e: print(f'  error: {e}'))
    page.goto(serve(root))
    page.wait_for_function('window.game')
    page.wait_for_timeout(5000 if theme in ('castle', 'treasure') else 1200)
    if screen == 'table':
        page.click('#btn-play')
        page.wait_for_timeout(1500)
    if shuffle:
        page.wait_for_timeout(3000)  # (its scene is made ahead by then)
    page.context.new_cdp_session(page).send('Emulation.setCPUThrottlingRate', {'rate': options.rate})
    page.wait_for_timeout(300)
    yield page
    context.close()


# ---------------- measuring ----------------

# the kinds of work --why tells apart, by the browser's names for them
WORK = {'UpdateLayoutTree': 'style', 'Layout': 'layout', 'PrePaint': 'before paint', 'Paint': 'paint', 'Layerize': 'layers',
        'Commit': 'commit', 'FunctionCall': 'scripts', 'EvaluateScript': 'scripts', 'ParseHTML': 'reading html', 'TimerFire': 'timers'}


def smooth(gaps):
    """How smooth frames with these gaps between them (ms) are: frames per second, and the % that came late."""
    gaps = gaps or [999]
    return 1000 * len(gaps) / sum(gaps), 100 * sum(g > 25 for g in gaps) / len(gaps)


def frames(page, ms=0, during=None):
    """How smooth the page is while during() runs, and for `ms` more: dict(screen, page: see smooth;
    tasks: the page's tasks over 50 ms; work: ms of each kind of work in one of its frames; longest: ms
    of each kind in its longest task; drawn: ms and number of pieces of the screen that were drawn).
    """
    cdp = page.context.new_cdp_session(page)
    events, done = [], []
    cdp.on('Tracing.dataCollected', lambda e: events.extend(e['value']))
    cdp.on('Tracing.tracingComplete', lambda e: done.append(True))
    cdp.send('Tracing.start', dict(transferMode='ReportEvents', categories='viz,devtools.timeline,toplevel' + (',cc' if options.why else '')))
    page.evaluate('__watch(true)')
    if during:
        during()
    page.wait_for_timeout(ms)
    gaps = page.evaluate('__watch(false)')
    cdp.send('Tracing.end')
    while not done:
        page.wait_for_timeout(20)
    cdp.detach()
    thread = {(e['pid'], e['tid']): e['args']['name'] for e in events if e['name'] == 'thread_name'}
    on_page = [e for e in events if e.get('ph') == 'X' and thread.get((e['pid'], e['tid'])) == 'CrRendererMain']
    shown = sorted(e['ts'] / 1000 for e in events if e['name'] == 'Display::DrawAndSwap' and e.get('ph') in 'XB')
    work = collections.Counter()
    for e in on_page:
        if e['name'] in WORK:
            work[WORK[e['name']]] += e.get('dur', 0) / 1000 / max(len(gaps), 1)
    whole = [e for e in on_page if e['name'].endswith('RunTask')]
    tasks = [round(e['dur'] / 1000) for e in whole if e.get('dur', 0) > 50000]
    drawn = [e.get('dur', 0) / 1000 for e in events if e['name'] == 'RasterTask' and e.get('ph') == 'X']
    return dict(screen=smooth([b - a for a, b in zip(shown, shown[1:])]), page=smooth(gaps), tasks=tasks, work=work,
                longest=consists_of(max(whole, key=lambda e: e.get('dur', 0)), on_page), drawn=(sum(drawn), len(drawn)))


def consists_of(task, events):
    """How long each kind of work took in one of the page's tasks (ms), without what it had inside it."""
    end = task['ts'] + task.get('dur', 0)
    inside = sorted((e for e in events if e['name'] in WORK and task['ts'] <= e['ts'] < end), key=lambda e: (e['ts'], -e.get('dur', 0)))
    took, around = collections.Counter(), []
    for e in inside:
        while around and around[-1]['ts'] + around[-1].get('dur', 0) <= e['ts']:
            around.pop()
        if around:
            took[WORK[around[-1]['name']]] -= e.get('dur', 0) / 1000
        took[WORK[e['name']]] += e.get('dur', 0) / 1000
        around.append(e)
    whole = task.get('dur', 0) / 1000
    return {'all': whole, **took, 'other scripts': whole - sum(took.values())}


def told(runs):
    """What was measured of one thing (the middle of its runs), as text."""
    s, s_late = (statistics.median(r['screen'][i] for r in runs) for i in (0, 1))
    p, p_late = (statistics.median(r['page'][i] for r in runs) for i in (0, 1))
    tasks = max((r['tasks'] for r in runs), key=sum)
    look = '  <-- look' if s_late > 10 or p < 45 or max(tasks, default=0) > 150 else ''
    text = f'screen {s:4.0f} fps, {s_late:2.0f}% late   page {p:4.0f} fps, {p_late:2.0f}% late   {tasks or ""}{look}'
    if options.why:
        first, under = runs[0], '\n' + ' ' * 20
        # what's worth telling, the longest first
        tell = lambda work, least: ', '.join(f'{k} {v:.{1 if least < 1 else 0}f}' for k, v in sorted(work.items(), key=lambda i: -i[1]) if v >= least)
        text += under + 'in each frame (ms): ' + tell(first['work'], 0.1)
        text += under + 'in the longest task (ms): ' + tell(first['longest'], 1)
        text += under + f"drawing, beside the page: {first['drawn'][0]:.0f} ms in {first['drawn'][1]} pieces"
    return text


# ---------------- the parts ----------------


def tap(page, selector):
    """Tap something, without waiting for it to keep still."""
    page.evaluate('(s) => document.querySelector(s).click()', selector)


def menu(root, theme, other):
    """The menu at rest, opening the theme selector, picking a theme in it, and turning to the table."""
    with game(root, theme, 'menu') as page:
        yield 'at rest', frames(page, 2500)
        yield 'turning its card', frames(page, 900, lambda: tap(page, '#menu-card'))
        yield 'opening the themes', frames(page, 900, lambda: tap(page, '#btn-themes'))
        yield f'picking {other}', frames(page, 900, lambda: tap(page, f'.tile[data-theme="{other}"]'))
        tap(page, '#dlg-themes [data-close]')
        page.wait_for_timeout(300)
        yield 'turning to the table', frames(page, 700, lambda: tap(page, '#btn-play'))
        page.wait_for_timeout(500)
        yield 'and back', frames(page, 700, lambda: tap(page, '#btn-menu'))


def pages(root, theme, other):
    """The page for choosing a game, Help, and the calendar."""
    with game(root, theme, 'menu') as page:
        if not page.query_selector('#btn-games'):
            return print('  (this version has neither)')
        yield 'opening the games', frames(page, 700, lambda: tap(page, '#btn-games'))
        yield 'choosing Spider', frames(page, 900, lambda: tap(page, '[data-pick=spider]'))
        yield 'opening Help', frames(page, 700, lambda: tap(page, '[data-help=spider]'))
        yield 'scrolling to Golf', frames(page, 1200, lambda: tap(page, '#help-jump [data-jump=golf]'))
        page.evaluate("document.getElementById('dlg-help').close()")
        page.wait_for_timeout(300)
        yield 'opening Help again', frames(page, 700, lambda: tap(page, '[data-help=yukon]'))
        if page.query_selector('#btn-calendar'):
            page.evaluate("document.querySelectorAll('dialog[open]').forEach((d) => d.close())")
            page.wait_for_timeout(300)
            yield 'opening the calendar', frames(page, 700, lambda: tap(page, '#btn-calendar'))
            yield 'another month', frames(page, 700, lambda: tap(page, '#month-back'))


def deal(root, theme, other):
    """Dealing a new game."""
    with game(root, theme) as page:
        yield 'dealing', frames(page, 2600, lambda: page.evaluate("void game.Game.newGame('new')"))


def shuffle(root, theme, other):
    """Theme Shuffle: a deal that changes to this theme; and in the picker, to a new game and back to those cards."""

    def check():
        """Say so when the theme isn't this one."""
        if page.evaluate('document.documentElement.dataset.theme') != theme:
            print(f"  (the theme didn't change to {theme})")

    def tap_all(*selectors):
        """Tap these one after another, each when the last one has had its time."""
        for selector in selectors:
            tap(page, selector)
            page.wait_for_timeout(1200)

    with game(root, other, shuffle=theme) as page:
        yield f'from {other}', frames(page, 3200, lambda: page.evaluate("void game.Game.newGame('new')"))
        check()
        if not page.query_selector('#btn-games'):
            return
        tap_all('#btn-menu', '#btn-games')
        yield 'choosing Spider', frames(page, 1200, lambda: tap(page, '[data-pick=spider]'))
        tap_all('#games-play')
        page.wait_for_timeout(4000)
        tap_all('#btn-menu', '#btn-games')
        yield 'and going back', frames(page, 1200, lambda: tap(page, '[data-pick=klondike]'))
        check()


def play(root, theme, other):
    """Drawing cards, and dragging one around."""

    def draw():
        """Draw seven times, waiting for each turn."""
        for _ in range(7):
            page.keyboard.press('d')
            page.wait_for_timeout(330)

    def drag():
        """Carry the last column's card around in circles, as fast as a finger goes."""
        x, y = page.evaluate("(() => { const r = game.board.cardEls[game.Game.S.tab[6].at(-1)].getBoundingClientRect(); return [r.x + 20, r.y + 40]; })()")
        page.mouse.move(x, y)
        page.mouse.down()
        end, turn = time.monotonic() + 2.2, 0
        while time.monotonic() < end:
            turn += 0.13
            page.mouse.move(206 + 130 * math.cos(turn), 420 + 160 * math.sin(turn))
            time.sleep(0.012)
        page.mouse.up()

    with game(root, theme) as page:
        yield 'drawing cards', frames(page, 0, draw)
        yield 'dragging a card', frames(page, 0, drag)


def saving(root, theme, other):
    """Dealing while the game saves itself on the device, as on a first visit (sw.js)."""
    with game(root, theme) as page:
        if not (root / 'sw.js').exists():
            return print("  (this version doesn't)")
        page.evaluate("void import(new URL('js/offline.js', location.href)).then((m) => m.saveGame(() => false))")
        for what in ('at the beginning', 'a bit later', 'and later'):
            yield what, frames(page, 2600, lambda: page.evaluate("void game.Game.newGame('new')"))


def win(root, theme, other):
    """The win: the scene's own effect, the cards flung up, and their rain."""
    with game(root, theme) as page:
        show = """async (won) => {
          const { winShow } = await import(new URL('js/win-show.js', location.href));
          (await import(new URL('themes/js/backgrounds.js', location.href))).Background.celebrate(document.documentElement.dataset.theme);
          game.board.render(won, { instant: true }); winShow(won, () => {});
        }"""
        yield 'gathering the cards', frames(page, 3000, lambda: page.evaluate(show, a_game(won=True)))
        yield 'flinging them up', frames(page, 7500)
        yield 'their rain', frames(page, 2500)


PARTS = [menu, pages, deal, shuffle, play, saving, win]


def main():
    """Measure each part in each theme, here and in the version to compare with, and print it."""
    every = json.loads((ROOT / 'themes' / 'source.json').read_text())['themes']
    themes = every if options.themes == 'all' else options.themes.split(',')
    unknown = [t for t in themes if t not in every]
    if unknown:
        raise SystemExit(f"No theme called {', '.join(unknown)}")
    copies = [('now', ROOT)]
    if options.against:
        copies.insert(0, (options.against[:9], old_copy(options.against)))
    for part in PARTS:
        if options.parts and part.__name__ not in options.parts:
            continue
        print(f'\n{part.__name__}: {part.__doc__}', flush=True)
        for theme in themes:
            other = 'aurora' if theme != 'aurora' else 'lagoon'  # another theme, for the parts that change it
            found = {}
            for _ in range(options.times):
                for name, root in copies:
                    for what, f in part(root, theme, other):
                        found.setdefault(what, {}).setdefault(name, []).append(f)
            for what, by in found.items():
                for name, runs in by.items():
                    print(f'  {theme:16s}{what:22s}{name if len(copies) > 1 else "":10s}{told(runs)}', flush=True)


args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('parts', nargs='*', metavar='part', help=', '.join(p.__name__ for p in PARTS) + ' (all of them, without any)')
args.add_argument('--themes', default=USUAL, help='their ids, with commas between, or "all"')
args.add_argument('--against', metavar='REF', help='a branch, tag or commit to compare with, taking turns')
args.add_argument('--times', type=int, default=1, help='measure each this many times, and give the middle')
args.add_argument('--why', action='store_true', help='also say what the page is busy with')
args.add_argument('--rate', type=float, default=4, help='how many times slower the processor is made')
args.add_argument('--sharp', type=float, default=1, help='dots to a px, as on a phone (2.6). Only then does themes/js/slim.js do anything. All is slower then, without a graphics chip')
options = args.parse_args()
wrong = [n for n in options.parts if n not in [p.__name__ for p in PARTS]]
if wrong:
    args.error(f"no part called {', '.join(wrong)}")
with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    main()
    browser.close()
