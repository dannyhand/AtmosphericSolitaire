#!/usr/bin/env python3
"""film.py for the games in js/games/, on the page for trying them (games.html): stills of an animation at
exact moments, side by side in one picture.

    python3 tools/Claude/games-film.py spider-deal row run     these films (they're listed below)
    python3 tools/Claude/games-film.py --klondike              is Klondike on the new table still what it is in
                                                               the real game (index.html), dot by dot?
    python3 tools/Claude/games-film.py run --theme library --size 1280x800 --at 300,600
"""
import argparse, ast, json, pathlib, tempfile
from PIL import ImageChops, ImageStat
from playwright.sync_api import sync_playwright
from game import ROOT, a_game, picture, serve, sheet

# film.py's way to make the page's clock stand still
SOURCE = ast.parse((pathlib.Path(__file__).parent / 'film.py').read_text())
STILL = next(ast.literal_eval(n.value) for n in SOURCE.body if isinstance(n, ast.Assign) and n.targets[0].id == 'STILL')

DEAL = [60, 200, 400, 600, 800, 1000, 1200, 1400, 1700, 2000, 2400, 2800]
MOVE = [0, 40, 80, 120, 160, 200, 260, 320, 400, 500]
# Puts a game on the table as it would be after some moves: S is a new one, to change
SET = 'const { S } = game.Game; %s; game.board.render(S, { instant: true });'
# name: (what it shows, the game, how the table is made ready, what starts it, its moments in ms)
FILMS = {
    'spider-deal': ('Spider dealt', 'spider', '', "game.Game.newGame('again')", DEAL),
    'freecell-deal': ('FreeCell dealt, without a deck', 'freecell', '', "game.Game.newGame('again')", DEAL),
    'yukon-deal': ('Yukon dealt', 'yukon', '', "game.Game.newGame('again')", DEAL),
    'tripeaks-deal': ('TriPeaks dealt', 'tripeaks', '', "game.Game.newGame('again')", DEAL),
    'pyramid-deal': ('Pyramid dealt', 'pyramid', '', "game.Game.newGame('again')", DEAL),
    'golf-deal': ('Golf dealt', 'golf', '', "game.Game.newGame('again')", DEAL),
    'monte-deal': ('Monte Carlo dealt', 'monte-carlo', '', "game.Game.newGame('again')", DEAL),
    'aces-deal': ('Aces Up dealt', 'aces-up', '', "game.Game.newGame('again')", DEAL),
    'row': ('a row of cards from the deck, in Spider', 'spider', '', 'game.Game.drawFromDeck()', [0, 60, 120, 200, 280, 360, 450, 550, 700, 900]),
    'run': ('a complete run leaves the table, in Spider', 'spider',
            # (a run from king to 2 in the third column, on a hidden card, and its ace at the end of the eighth)
            '''const of = (r) => S.deck.filter((c) => c % 13 === r - 1), run = Array.from({ length: 13 }, (_, k) => of(13 - k)[0]), rest = S.deck.filter((c) => !run.includes(c));
               S.tab = S.tab.map((t, i) => (i === 2 ? [rest.pop(), ...run.slice(0, 12)] : i === 7 ? [...rest.splice(0, 3), run[12]] : rest.splice(0, 4))); S.down = S.tab.map((t, i) => (i === 2 ? 1 : t.length - 1)); S.stock = rest.splice(0, 50); S.found = [rest, [], [], [], [], [], [], []]''',
            "game.Game.move({ pile: 'tab', i: 7, j: 3 }, { pile: 'tab', i: 2 })", [0, 100, 200, 260, 340, 420, 520, 640, 760, 900, 1100]),
    'over': ('a card on its way goes over the others, in FreeCell', 'freecell', 'S.tab = [S.tab.flat().slice(0, 14), ...S.tab.slice(1).map(() => []), ]; const left = S.deck.filter((c) => !S.tab[0].includes(c)); S.tab = [S.tab[0], ...[1, 2, 3, 4, 5, 6, 7].map((i) => left.splice(0, i === 7 ? 99 : 5))]',
             "game.Game.move({ pile: 'tab', i: 0, j: 13 }, { pile: 'cell', i: 3 })", MOVE),
    'pair': ('two cards go together, in Pyramid', 'pyramid', '', "const { Game } = game; const m = Game.R.moves(Game.S)[0]; m.draw ? Game.drawFromDeck() : Game.move(m.src, m.dst)", MOVE),
    'gaps': ('the gaps close, in Monte Carlo', 'monte-carlo', 'for (const i of [2, 3, 11, 12]) { S.found[0] = [...S.found[0], ...S.tab[i]]; S.tab[i] = []; }', 'game.Game.drawFromDeck()',
             [0, 100, 200, 300, 450, 600, 800, 1000, 1200, 1400]),
}
# The real game's own films (film.py) that --klondike compares
KLONDIKE = {
    'draw': ('game.Game.drawFromDeck()', [0, 30, 60, 90, 115, 135, 150, 180, 215, 260]),
    'uncover': ('const { S } = game.Game; S.tab[0].push(S.tab[6].pop()); S.up[S.tab[6].at(-1)] = true; game.board.render(S)', [0, 30, 60, 90, 115, 135, 150, 180, 215, 260]),
    'glow': ('game.board.flash(game.board.cardEls[game.Game.S.tab[3].at(-1)], game.board.slotEls.f1)', [0, 125, 250, 375, 500, 750, 1000]),
    'deal': ("game.Game.newGame('again')", [60, 150, 300, 450, 600, 800, 1000, 1200, 1400, 1600, 1900, 2200]),
}


def open_table(browser, address, settings, game):
    """A page at its table, with its clock standing still. game: a saved one, or None for a new one."""
    context = browser.new_context(viewport={'width': options.size[0], 'height': options.size[1]})
    saved = {'settings': {'sound': False, 'themeShuffle': False, 'theme': options.theme, 'winnable': False, **settings}, **({'game': game} if game else {})}
    context.add_init_script('for (const [k, v] of Object.entries(%s)) localStorage.setItem(`atmospheric.${k}`, JSON.stringify(v));' % json.dumps(saved))
    page = context.new_page()
    page.on('pageerror', lambda e: print(f'  error on the page: {e}'))
    page.add_init_script(STILL)
    page.clock.install()
    page.goto(f'{serve(ROOT)}{address}#test')
    page.wait_for_function('window.game')
    if not options.scene:
        page.add_style_tag(content='#bg { display: none }')
    page.wait_for_timeout(500)
    page.evaluate("game.goTo ? game.goTo('table') : document.getElementById('btn-play').click()")
    page.wait_for_function("game.Game.S && !game.dealing() && !game.board.isClear() && !document.body.classList.contains('turning') && !document.getElementById('table').hidden")
    page.wait_for_timeout(700)
    page.clock.pause_at(page.evaluate('Date.now()') / 1000 + 1)
    page.evaluate('__still()')
    return page


def stills(page, start, moments):
    """Start something, and take its picture at these moments."""
    page.evaluate('__again()')
    page.evaluate('async () => { %s; }' % start)
    page.evaluate('__still()')
    out, now = [], 0
    for moment in options.at or moments:
        while now < moment:
            step = min(10, moment - now)
            page.clock.run_for(step)
            page.evaluate('__still()')
            now += step
        out.append((f'{moment} ms', picture(page)))
    return out


def klondike(browser):
    """Compare Klondike on the new table with the real game's, at every moment. Prints what differs."""
    for size in ((412, 883), (1280, 800), (256, 560)):
        options.size = size
        for name, (start, moments) in KLONDIKE.items():
            rows = []
            for address in ('index.html', 'games.html'):
                page = open_table(browser, address, {'draw': 3}, a_game())
                rows.append(stills(page, start, moments))
                page.context.close()
            differ = [(label, ImageChops.difference(a, b)) for (label, a), (_, b) in zip(*rows)]
            off = [(label, sum(ImageStat.Stat(d).mean) / 3) for label, d in differ]
            changed = [f'{label} (by {by:.2f} of 255)' for label, by in off if by > 0.02]
            print(f'{size[0]}x{size[1]} {name}: {"different at " + ", ".join(changed) if changed else "the same at every moment"}', flush=True)
            if changed:
                rows.append([(label, d.point(lambda v: min(255, v * 4))) for label, d in differ])
                at = options.out / f'klondike-{size[0]}-{name}.png'
                sheet(rows, high=430).save(at)
                print(f'  {at}')


args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter,
                               epilog='The films:\n' + '\n'.join(f'  {k:15s}{v[0]}' for k, v in FILMS.items()))
args.add_argument('films', nargs='*', metavar='film', help='their names (without any, all of them)')
args.add_argument('--klondike', action='store_true', help='compare Klondike with the real game instead')
args.add_argument('--at', type=lambda s: [int(x) for x in s.split(',')], metavar='MS,MS', help='at these moments, instead of its own')
args.add_argument('--theme', default='seaside')
args.add_argument('--size', type=lambda s: tuple(map(int, s.split('x'))), default=(412, 883), metavar='WxH')
args.add_argument('--scene', action='store_true', help="show the theme's scene too (slower)")
args.add_argument('--out', type=pathlib.Path, default=pathlib.Path(tempfile.gettempdir()), help='the folder for the pictures')
options = args.parse_args()
unknown = [f for f in options.films if f not in FILMS]
if unknown:
    args.error(f"no film called {', '.join(unknown)}")
options.out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as playwright:
    chromium = playwright.chromium.launch()
    if options.klondike:
        klondike(chromium)
    for film in [] if options.klondike else options.films or FILMS:
        _, game, ready, start, moments = FILMS[film]
        page = open_table(chromium, 'games.html', {'game': game}, None)
        if ready:
            page.evaluate('() => { %s }' % (SET % ready))
            page.evaluate('__still()')
        at = options.out / f'film-{film}.png'
        sheet([stills(page, start, moments)], high=430 if options.size[1] > options.size[0] else 260, wide=2400).save(at)
        page.context.close()
        print(at, flush=True)
    chromium.close()
