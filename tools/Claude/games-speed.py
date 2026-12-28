#!/usr/bin/env python3
"""speed.py for the games in js/games/: how smoothly each of them runs on a slow phone (a browser slowed down 4 times),
at everything that's special about them. What it prints means the same as there: see TOOLS.md.

    python3 tools/Claude/games-speed.py                          every game, in Seaside
    python3 tools/Claude/games-speed.py spider monte-carlo       only these games
    python3 tools/Claude/games-speed.py --themes library,reef    in these themes
    python3 tools/Claude/games-speed.py --solver                 how long the solver takes for its jobs, slowed down

Klondike is in it to compare with.
"""
import argparse, ast, collections, json, math, pathlib, statistics, time, types
from playwright.sync_api import sync_playwright
from game import PHONE, ROOT, serve

# speed.py's way to measure: its functions and constants, without running it
SOURCE = ast.parse((ROOT / 'tools' / 'speed.py').read_text())
KEPT = {'frames', 'smooth', 'consists_of', 'told', 'WATCH', 'WORK'}


def named(node):
    """The name of what a part of a program defines, if it's one thing."""
    target = node.targets[0] if isinstance(node, ast.Assign) else None
    return getattr(node, 'name', None) or getattr(target, 'id', None)


speed = types.ModuleType('speed')
speed.__dict__.update(collections=collections, statistics=statistics)
exec(compile(ast.Module([n for n in SOURCE.body if named(n) in KEPT], []), 'speed.py', 'exec'), speed.__dict__)

GAMES = ['klondike', 'spider', 'freecell', 'yukon', 'tripeaks', 'pyramid', 'golf', 'monte-carlo', 'aces-up']


def open_table(browser, game, theme, slow=True):
    """The game on its table, slowed down."""
    context = browser.new_context(viewport=dict(width=PHONE[0], height=PHONE[1]), has_touch=True)
    saved = {'settings': dict(theme=theme, themeShuffle=False, sound=False, game=game, suits=4)}
    context.add_init_script(speed.WATCH)
    context.add_init_script('for (const [k, v] of Object.entries(%s)) localStorage.setItem(`atmospheric.${k}`, JSON.stringify(v));' % json.dumps(saved))
    page = context.new_page()
    page.on('pageerror', lambda e: print(f'  error: {e}'))
    page.goto(f'{serve(ROOT)}#test')
    page.wait_for_function('window.game')
    page.wait_for_timeout(1200)
    page.click('#btn-play')
    page.wait_for_function('game.Game.S && !game.dealing()', timeout=60000)
    page.wait_for_timeout(4500)  # (the solver is done with the next deal by then)
    if slow:
        page.context.new_cdp_session(page).send('Emulation.setCPUThrottlingRate', {'rate': options.rate})
        page.wait_for_timeout(300)
    return page


def parts(page, game):
    """What to measure in a game: (its name, what happens, for how many ms more)."""

    def call(script):
        """Something that runs a script on the page."""
        return lambda: page.evaluate(script)

    def drag():
        """Carry a card around in circles, as fast as a finger goes."""
        x, y = page.evaluate("""(() => { const { S, R } = game.Game, { cardEls } = game.board;
          const i = S.tab.findIndex((t, i) => t.length && R.cardsAt(S, { pile: 'tab', i, j: t.length - 1 }).length);
          const r = cardEls[S.tab[i].at(-1)].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height * .7]; })()""")
        page.mouse.move(x, y)
        page.mouse.down()
        end, turn = time.monotonic() + 2, 0
        while time.monotonic() < end:
            turn += 0.13
            page.mouse.move(206 + 130 * math.cos(turn), 420 + 160 * math.sin(turn))
            time.sleep(0.012)
        page.mouse.up()

    yield 'dealing', call("void game.Game.newGame('again')"), 2900
    if game == 'spider':
        yield 'a row from the deck', call('game.Game.drawFromDeck()'), 1100
        yield 'a complete run leaves', call('''(() => { const { S } = game.Game;
          // both the cards of a rank, of spades: 0 for the aces
          const by = (n) => S.deck.filter((c) => c % 52 === 26 + n);
          const run = Array.from({ length: 13 }, (_, k) => by(12 - k)[0]), rest = S.deck.filter((c) => !run.includes(c));
          S.found = [[], [], [], [], [], [], [], []]; S.stock = rest.splice(0, 40);
          S.tab = [[rest.pop(), ...run.slice(0, 12)], [rest.pop(), run[12]], ...[2, 3, 4, 5, 6, 7, 8, 9].map((i) => rest.splice(0, i === 9 ? 99 : 6))];
          S.down = S.tab.map((t, i) => (i === 0 ? 1 : t.length - 1)); game.board.render(S, { instant: true });
          game.Game.move({ pile: 'tab', i: 1, j: 1 }, { pile: 'tab', i: 0 }); })()'''), 1400
    elif game == 'monte-carlo':
        yield 'the gaps close', call('''(() => { const { S } = game.Game; for (const i of [2, 3, 11, 12]) { S.found[0] = [...S.found[0], ...S.tab[i]]; S.tab[i] = []; } game.Game.drawFromDeck(); })()'''), 1500
    elif game not in ('freecell', 'yukon'):
        yield 'using the deck', call('game.Game.drawFromDeck()'), 700
    yield 'dragging a card', drag, 0
    if game in ('klondike', 'spider'):
        # (with every card on its pile)
        yield 'the win show starts', call('''(() => { const { Game } = game, { S } = Game, all = S.deck.slice().sort((a, b) => a - b), many = all.length / 13;
          Object.assign(S, { stock: [], waste: [], started: true, down: S.down.map(() => 0), up: Array(52).fill(true), tab: S.tab.map((_, i) => (i ? [] : [all[all.length - 1]])),
            found: Array.from({ length: many }, (_, k) => all.slice(k * 13, k * 13 + 13)).map((f, k) => (k === many - 1 && !S.down.length ? f.slice(0, 12) : f)) });
          game.board.render(S, { instant: true }); Game.S.won = false;
          if (Game.R.id === 'klondike') Game.move({ pile: 'tab', i: 0, j: 0 }, { pile: 'found', i: 3 });
          else { S.found[7] = []; S.tab = S.tab.map((_, i) => (i === 0 ? all.slice(-13).reverse().slice(0, 12) : i === 1 ? all.slice(-13, -12) : [])); game.board.render(S, { instant: true }); Game.move({ pile: 'tab', i: 1, j: 0 }, { pile: 'tab', i: 0 }); } })()'''), 6000
        yield 'and goes on', lambda: None, 5000


def solver(browser):
    """How long the solver's jobs take in each kind of game, slowed down, on the page itself."""
    page = open_table(browser, 'golf', 'seaside')
    for kind in page.evaluate("import(new URL('js/games/index.js', location.href)).then((m) => m.KINDS.map((k) => [k.R.id, k.option, k.kind]))"):
        out = []
        for job, times in (('winnable', 8), ('easy', 8), ('daily', 3)):
            took = page.evaluate('''async ([[id, option], job, times]) => { const { doJob } = await import(new URL('js/games/jobs.js', location.href)); const all = [];
              for (let n = 0; n < times; n++) { const t = performance.now(); doJob(job, id, option, `2027-01-0${n + 1}`); all.push(performance.now() - t); } return all.sort((a, b) => a - b); }''', [kind, job, times])
            out.append(f'{job} {statistics.median(took):5.0f} ms (longest {took[-1]:5.0f})')
        print(f'  {kind[2]:14s}{"   ".join(out)}', flush=True)
    page.context.close()


args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('games', nargs='*', metavar='game', help=', '.join(GAMES) + ' (all of them, without any)')
args.add_argument('--themes', default='seaside', help='their ids, with commas between')
args.add_argument('--solver', action='store_true', help='measure the solver instead')
args.add_argument('--rate', type=float, default=4, help='how many times slower the processor is made')
options = args.parse_args()
speed.options = types.SimpleNamespace(why=False)
unknown = [g for g in options.games if g not in GAMES]
if unknown:
    args.error(f"no game called {', '.join(unknown)}")
with sync_playwright() as playwright:
    chromium = playwright.chromium.launch()
    if options.solver:
        solver(chromium)
    for theme in [] if options.solver else options.themes.split(','):
        for game in options.games or GAMES:
            page = open_table(chromium, game, theme)
            for what, during, ms in parts(page, game):
                print(f'  {theme:12s}{game:13s}{what:23s}{speed.told([speed.frames(page, ms, during)])}', flush=True)
                page.wait_for_timeout(900)
            page.context.close()
    chromium.close()
