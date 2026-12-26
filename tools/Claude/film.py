#!/usr/bin/env python3
"""Stills of an animation at exact moments, side by side in one picture: for seeing how something moves
without watching it. The page's clock stands still in between, and chance is the same every time, so two
versions of the game can be compared dot by dot.

    python3 tools/Claude/film.py deal                          one of the films below
    python3 tools/Claude/film.py draw uncover --against main   is it still the same as in that version?
    python3 tools/Claude/film.py win --at 500,3000,9000        at these moments (ms) only
    python3 tools/Claude/film.py turn --theme reef --scene     in this theme, with its scene behind it

With --against there are three rows: that version, this one, and what differs between them.
"""
import argparse, pathlib, tempfile
from PIL import ImageChops, ImageStat
from playwright.sync_api import sync_playwright
from game import ROOT, a_game, old_copy, open_game, picture, sheet, to_table

# Gives the page's animations the same clock as the rest of it (Playwright's clock leaves them out), and
# makes chance the same every time. __still() puts them all where they are at this moment.
STILL = """(() => {
  const born = new WeakMap(), held = new WeakSet(), over = new WeakSet();
  const { pause, play } = Animation.prototype, { animate } = Element.prototype;
  let seed = 7;
  Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  Element.prototype.animate = function (...how) { const a = animate.apply(this, how); born.set(a, performance.now()); return a; };
  Animation.prototype.pause = function () { held.add(this); return pause.call(this); };
  Animation.prototype.play = function () { held.delete(this); born.set(this, performance.now() - (this.currentTime ?? 0)); return play.call(this); };
  // the next frame, by something that the clock doesn't stop
  const frame = () => new Promise((done) => { const o = new ResizeObserver(() => { o.disconnect(); done(); }); o.observe(document.documentElement); });
  window.__again = () => (seed = 7);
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
TOP = {'x': 0, 'y': 0, 'width': 412, 'height': 420}
# name: (what it shows, where it starts, what starts it, its moments in ms, the part of the page to look at)
FILMS = {
    'draw': ('three cards drawn from the deck', 'table', 'game.Game.drawFromDeck()', FLIP, TOP),
    'uncover': ('a card moved off a hidden one, which turns over', 'table', 'const { S } = game.Game; S.tab[0].push(S.tab[6].pop()); S.up[S.tab[6].at(-1)] = true; game.board.render(S)', FLIP, TOP),
    'glow': ('a hint: two cards and a place glow', 'table', 'game.board.flash(game.board.cardEls[game.Game.S.tab[3].at(-1)], game.board.cardEls[game.Game.S.tab[5].at(-1)], game.board.slotEls.f1)', [0, 60, 125, 190, 250, 310, 375, 440, 500, 750, 1000], TOP),
    'deal': ('the same cards dealt again', 'table', "game.Game.newGame('again')", [60, 150, 300, 450, 600, 800, 1000, 1200, 1400, 1600, 1900, 2200], None),
    'turn': ('from the menu to the table', 'menu', "document.getElementById('btn-play').click()", [0, 80, 160, 230, 250, 320, 400, 480, 570], None),
    'card': ("the menu's card turning over", 'menu', "document.getElementById('menu-card').click()", [0, 80, 160, 240, 310, 330, 400, 480, 560, 640], None),
    'win': ('the win show', 'table', "const { winShow } = await import(new URL('js/win-show.js', location.href)); const won = WON; game.board.render(won, { instant: true }); winShow(won, () => {})",
            [400, 1500, 2600, 3300, 3900, 5000, 7000, 9500, 11500, 13000, 16000, 20000], None),
}


def film(browser, root, name):
    """The stills of one film, in one version of the game."""
    _, where, start, moments, clip = FILMS[name]
    page = open_game(browser, root, settings={'theme': options.theme}, game=a_game(), before=lambda p: (p.add_init_script(STILL), p.clock.install()))
    if not options.scene:
        page.add_style_tag(content='#bg { display: none }')
    page.wait_for_timeout(500)
    if where == 'table':
        to_table(page)
    page.clock.pause_at(page.evaluate('Date.now()') / 1000 + 1)
    page.evaluate('__still()')
    page.evaluate('__again()')
    page.evaluate('async () => { %s; }' % start.replace('WON', str(a_game(won=True)).replace('None', 'null').replace('True', 'true').replace('False', 'false')))
    page.evaluate('__still()')
    stills, now = [], 0
    for moment in options.at or moments:
        while now < moment:
            step = min(10 if moments[-1] < 5000 else 20, moment - now)
            page.clock.run_for(step)
            page.evaluate('__still()')
            now += step
        stills.append((f'{moment} ms', picture(page, **({'clip': clip} if clip else {}))))
    page.context.close()
    return stills


args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter,
                               epilog='The films:\n' + '\n'.join(f'  {k:10s}{v[0]}' for k, v in FILMS.items()))
args.add_argument('films', nargs='+', choices=FILMS, metavar='film')
args.add_argument('--against', metavar='REF', help='a branch, tag or commit to compare with')
args.add_argument('--at', type=lambda s: [int(x) for x in s.split(',')], metavar='MS,MS', help='at these moments, instead of its own')
args.add_argument('--theme', default='seaside')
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
        sheet(rows, high=300 if FILMS[name][4] else 430).save(at)
        print(at)
    chromium.close()
