#!/usr/bin/env python3
"""Stills of an animation at exact moments, side by side in one picture: for seeing how something moves
without watching it. The page's clock stands still in between, and chance is the same every time, so two
versions of the game can be compared dot by dot.

    python3 tools/Claude/film.py deal run                      these films (they're listed below)
    python3 tools/Claude/film.py draw uncover --against main   are they still the same as in that version?
    python3 tools/Claude/film.py win --at 500,3000,9000        at these moments (ms) only
    python3 tools/Claude/film.py turn --theme reef --scene     in this theme, with its scene behind it

With --against there are three rows: that version, this one, and what differs between them.
"""
import argparse, pathlib, tempfile
from PIL import ImageChops, ImageStat
from playwright.sync_api import sync_playwright
from game import PHONE, ROOT, a_game, old_copy, open_game, picture, sheet, to_table

# Gives the page's animations the same clock as the rest of it (Playwright's clock leaves them out), and
# makes chance the same every time. __still() puts them all where they are at this moment.
STILL = """(() => {
  const born = new WeakMap(), held = new WeakSet(), over = new WeakSet();
  const { pause, play } = Animation.prototype, { animate } = Element.prototype;
  let seed = 7;
  // chance: the same numbers in the same order
  Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // (new deals come from there)
  Crypto.prototype.getRandomValues = (all) => all.map(() => Math.random() * 2 ** 32);
  // from here on, each animation's moment is worked out from when it started, unless the game holds it
  Element.prototype.animate = function (...how) { const a = animate.apply(this, how); born.set(a, performance.now()); return a; };
  // the game holds one: it's left alone
  Animation.prototype.pause = function () { held.add(this); return pause.call(this); };
  // ...and lets it go on from where it was
  Animation.prototype.play = function () { held.delete(this); born.set(this, performance.now() - (this.currentTime ?? 0)); return play.call(this); };
  // the next frame, by something that the clock doesn't stop
  const frame = () => new Promise((done) => { const o = new ResizeObserver(() => { o.disconnect(); done(); }); o.observe(document.documentElement); });
  // start chance again from the beginning
  window.__again = () => (seed = 7);
  // put every animation where it is at this moment, and show that
  window.__still = async () => {
    for (const a of document.getAnimations()) {
      if (held.has(a) || over.has(a)) continue;
      if (!born.has(a)) born.set(a, performance.now());
      const t = performance.now() - born.get(a);
      pause.call(a);
      if (t >= a.effect.getComputedTiming().endTime) { over.add(a); a.finish(); }
      else a.currentTime = t;
    }
    await frame();
    await frame();
  };
})()"""
FLIP = [0, 30, 60, 90, 115, 135, 150, 180, 215, 260]
MOVE = [0, 40, 80, 120, 160, 200, 260, 320, 400, 500]
DEAL = [60, 200, 400, 600, 800, 1000, 1200, 1400, 1700, 2000, 2400, 2800]
TOP = {'x': 0, 'y': 0, 'width': 412, 'height': 420}


def let_go(page):
    """Drag the last card of the third column to where it can't stay, far to the right, and let go of it there."""
    x, y = page.evaluate("(() => { const r = game.board.cardEls[game.Game.S.tab[2].at(-1)].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()")
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(380, 330, steps=5)
    page.mouse.up()


# name: (what it shows, where it starts, what starts it, its moments in ms, the part of the page to look at). What starts it
# is for the page, or a function here.
FILMS = {
    'draw': ('three cards drawn from the deck', 'table', 'game.Game.drawFromDeck()', FLIP, TOP),
    'uncover': ('a card moved off a hidden one, which turns over', 'table', 'const { S } = game.Game; S.tab[0].push(S.tab[6].pop()); S.up[S.tab[6].at(-1)] = true; game.board.render(S)', FLIP, TOP),
    'back': ("a card let go where it can't stay", 'table', let_go, FLIP[:-1] + [235, 260], TOP),
    'glow': ('a hint: two cards and a place glow', 'table', 'game.board.flash(game.board.cardEls[game.Game.S.tab[3].at(-1)], game.board.cardEls[game.Game.S.tab[5].at(-1)], game.board.slotEls.f1)', [0, 60, 125, 190, 250, 310, 375, 440, 500, 750, 1000], TOP),
    'deal': ('the same cards dealt again', 'table', "game.Game.newGame('again')", [60, 150, 300, 450, 600, 800, 1000, 1200, 1400, 1600, 1900, 2200], None),
    'turn': ('from the menu to the table', 'menu', "document.getElementById('btn-play').click()", [0, 80, 160, 230, 250, 320, 400, 480, 570], None),
    'card': ("the menu's card turning over", 'menu', "document.getElementById('menu-card').click()", [0, 80, 160, 240, 310, 330, 400, 480, 560, 640], None),
    'win': ('the win show', 'table', "const { winShow } = await import(new URL('js/win-show.js', location.href)); const won = WON; game.board.render(won, { instant: true }); winShow(won, () => {})",
            [400, 1500, 2600, 3300, 3900, 5000, 7000, 9500, 11500, 13000, 16000, 20000], None),
}
# Those of the other games. name: (what it shows, the game, how the table is made ready, what starts it, its moments in ms).
# Making it ready changes S, a new game on the table.
OTHERS = {
    **{f'{game}-deal': (f'{game} dealt', game, '', "game.Game.newGame('again')", DEAL)
       for game in ('spider', 'freecell', 'yukon', 'tripeaks', 'pyramid', 'golf', 'monte-carlo', 'aces-up')},
    'row': ('a row of cards from the deck, in Spider', 'spider', '', 'game.Game.drawFromDeck()', [0, 60, 120, 200, 280, 360, 450, 550, 700, 900]),
    'run': ('a complete run leaves the table, in Spider', 'spider',
            # (a run from king to 2 in the third column, on a hidden card, and its ace at the end of the eighth)
            '''// all the cards of a rank
               const of = (r) => S.deck.filter((c) => c % 13 === r - 1);
               const run = Array.from({ length: 13 }, (_, k) => of(13 - k)[0]), rest = S.deck.filter((c) => !run.includes(c));
               S.tab = S.tab.map((t, i) => (i === 2 ? [rest.pop(), ...run.slice(0, 12)] : i === 7 ? [...rest.splice(0, 3), run[12]] : rest.splice(0, 4))); S.down = S.tab.map((t, i) => (i === 2 ? 1 : t.length - 1)); S.stock = rest.splice(0, 50); S.found = [rest, [], [], [], [], [], [], []]''',
            "game.Game.move({ pile: 'tab', i: 7, j: 3 }, { pile: 'tab', i: 2 })", [0, 100, 200, 260, 340, 420, 520, 640, 760, 900, 1100]),
    'over': ('a card on its way goes over the others, in FreeCell', 'freecell', 'S.tab = [S.tab.flat().slice(0, 14), ...S.tab.slice(1).map(() => []), ]; const left = S.deck.filter((c) => !S.tab[0].includes(c)); S.tab = [S.tab[0], ...[1, 2, 3, 4, 5, 6, 7].map((i) => left.splice(0, i === 7 ? 99 : 5))]',
             "game.Game.move({ pile: 'tab', i: 0, j: 13 }, { pile: 'cell', i: 3 })", MOVE),
    'pair': ('two cards go together, in Pyramid', 'pyramid', '', 'const { Game } = game; const m = Game.R.moves(Game.S)[0]; m.draw ? Game.drawFromDeck() : Game.move(m.src, m.dst)', MOVE),
    'gaps': ('the gaps close, in Monte Carlo', 'monte-carlo', 'for (const i of [2, 3, 11, 12]) { S.found[0] = [...S.found[0], ...S.tab[i]]; S.tab[i] = []; }', 'game.Game.drawFromDeck()',
             [0, 100, 200, 300, 450, 600, 800, 1000, 1200, 1400]),
}
RUN = OTHERS['run']
OTHERS |= {
    'run-undo': ('that move taken back while the run is leaving', 'spider', RUN[2], RUN[3] + '; setTimeout(() => game.Game.undo(), 450)', [300, 440, 460, 500, 540, 580, 620, 700, 800, 1000]),
    'run-tap': ('another card tapped while the run is leaving', 'spider', RUN[2] + '; S.stock = [...S.stock, ...S.tab[8].splice(1), ...S.tab[9].splice(1)]; S.down[8] = S.down[9] = 0',
                RUN[3] + "; setTimeout(() => game.Game.drawFromDeck(), 100)", [60, 110, 150, 200, 260, 340, 420, 520, 640, 760, 900, 1100]),
}
FILMS |= {name: (what, 'table', start, moments, None) for name, (what, _, _, start, moments) in OTHERS.items()}


def film(browser, root, name):
    """The stills of one film, in one version of the game."""
    _, where, start, moments, clip = FILMS[name]
    _, which, ready, *_ = OTHERS.get(name, (None, 'klondike', ''))
    page = open_game(browser, root, options.size, {'theme': options.theme, 'game': which, 'winnable': False}, None if name in OTHERS else a_game(),
                     lambda p: (p.add_init_script(STILL), p.clock.install()))
    if not options.scene:
        page.add_style_tag(content='#bg { display: none }')
    page.wait_for_timeout(500)
    if where == 'table':
        to_table(page)
    page.clock.pause_at(page.evaluate('Date.now()') / 1000 + 1)
    page.evaluate('__still()')
    if ready:
        page.evaluate('() => { const { S } = game.Game; %s; game.board.render(S, { instant: true }); }' % ready)
        page.evaluate('__still()')
    page.evaluate('__again()')
    if callable(start):
        start(page)
    else:
        page.evaluate('async () => { %s; }' % start.replace('WON', str(a_game(won=True)).replace('None', 'null').replace('True', 'true').replace('False', 'false')))
    page.evaluate('__still()')
    stills, now = [], 0
    for moment in options.at or moments:
        while now < moment:
            step = min(10 if moments[-1] < 5000 else 20, moment - now)
            page.clock.run_for(step)
            page.evaluate('__still()')
            now += step
        stills.append((f'{moment} ms', picture(page, **({'clip': clip} if clip and options.size == PHONE else {}))))
    page.context.close()
    return stills


args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter,
                               epilog='The films:\n' + '\n'.join(f'  {k:18s}{v[0]}' for k, v in FILMS.items()))
args.add_argument('films', nargs='+', choices=FILMS, metavar='film')
args.add_argument('--against', metavar='REF', help='a branch, tag or commit to compare with')
args.add_argument('--at', type=lambda s: [int(x) for x in s.split(',')], metavar='MS,MS', help='at these moments, instead of its own')
args.add_argument('--theme', default='seaside')
args.add_argument('--size', type=lambda s: tuple(map(int, s.split('x'))), default=PHONE, metavar='WxH', help='of the screen, like 1280x800')
args.add_argument('--scene', action='store_true', help="show the theme's scene too (slower)")
args.add_argument('--out', type=pathlib.Path, default=pathlib.Path(tempfile.gettempdir()), help='the folder for the pictures')
options = args.parse_args()
options.out.mkdir(parents=True, exist_ok=True)
old = old_copy(options.against) if options.against else None
with sync_playwright() as playwright:
    chromium = playwright.chromium.launch()
    for name in options.films:
        rows = [film(chromium, ROOT, name)]
        if old:
            rows.insert(0, film(chromium, old, name))
            differ = [(label, ImageChops.difference(a, b)) for (label, a), (_, b) in zip(*rows)]
            off = [(label, sum(ImageStat.Stat(d).mean) / 3) for label, d in differ]
            rows.append([(f'{label}: {by:.2f}', d.point(lambda v: min(255, v * 4))) for (label, d), (_, by) in zip(differ, off)])
            changed = [f'{label} (by {by:.2f} of 255)' for label, by in off if by > 0.02]
            print(f'{name}: {"different at " + ", ".join(changed) if changed else "the same as in " + options.against + " at every moment"}')
        at = options.out / f'film-{name}.png'
        sheet(rows, high=300 if FILMS[name][4] or options.size[0] > options.size[1] else 430, wide=None if old else 2400).save(at)
        print(at)
    chromium.close()
