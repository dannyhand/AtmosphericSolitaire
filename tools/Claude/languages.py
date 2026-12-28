#!/usr/bin/env python3
"""Every screen that has words on it, in every language, as one picture: to see whether they fit, and how they look.

    python3 tools/Claude/languages.py out.png                      on a phone (412x883)
    python3 tools/Claude/languages.py out.png --size 256x560       at another size
    python3 tools/Claude/languages.py out.png --screens menu,bar   only these (their names are in SCREENS below)
    python3 tools/Claude/languages.py out.png --only es            in one language

There's a row for each language, and where a game is in progress, its numbers are the longest there can be.
"""
import argparse, json, pathlib, re
from playwright.sync_api import sync_playwright
from game import PHONE, ROOT, open_game, picture, sheet, to_table

# each screen: the game that's chosen, whether they're all in progress, and what to do to get there from the menu
SCREENS = {
    'menu': ('klondike', False, ''),
    'menu-busy': ('monte-carlo', True, ''),
    'games': ('klondike', False, "press('btn-games')"),
    'games-busy': ('spider', True, "press('btn-games'); document.querySelector('[data-row=spider] [data-value=\"1\"]').click()"),
    'help': ('klondike', False, "press('btn-help'); scroll('help-body', 0)"),
    'help-rules': ('freecell', False, "press('btn-help')"),
    'help-end': ('klondike', False, "press('btn-help'); scroll('help-body', 1e6)"),
    'themes': ('klondike', False, "press('btn-themes')"),
    'stats': ('spider', False, "for (const kind of [1, 2, 4]) Object.assign(game.Game.stats[`spider-${kind}`], { played: 1088, won: 1000, streak: 120, bestStreak: 654, bestTime: 6000, bestMoves: 1088, bestScore: 10880 }); press('btn-stats')"),
    'options': ('klondike', False, "press('btn-options')"),
    'options-end': ('klondike', False, "press('btn-options'); scroll('dlg-options', 1e6)"),
    'new': ('klondike', True, "press('btn-new')"),
    'daily': ('klondike', True, "press('btn-daily')"),
    'won': ('spider', True, "document.getElementById('won-note').textContent = `${game.tr('won.daily')} ${game.tr('won.score', { points: 10880, time: '100:00', n: 1088 })} ${game.tr('won.count', { game: `${game.tr('spider.name')}, ${game.tr('spider.option.4')}`, n: 120, played: 1000 })}`; document.getElementById('dlg-won').showModal()"),
    'reset': ('klondike', False, "document.getElementById('dlg-reset').showModal()"),
    'bar': ('freecell', True, "const say = document.getElementById('say'); say.textContent = game.tr('say.canMove', { n: 12 }); say.style.opacity = 1"),
}
AT_TABLE = ('new', 'bar')
HELPERS = '''
// press a button
const press = (id) => document.getElementById(id).click();
// scroll something down to here
const scroll = (id, to) => document.getElementById(id).scrollTo(0, to);
'''
# a game of each kind, as it's saved, that has taken very long
KEPT = """async () => { const { GAMES } = await import(new URL('js/games/index.js', location.href)), long = { started: true, daily: '2020-01-01', time: 6000, moves: 1088, score: 10880 };
  return Object.values(GAMES).map((R) => { const option = R.option?.values.at(-1) ?? null; return [R.id === 'klondike' ? 'game' : `game.${R.id}`, { ...R.newState(R.pack(option), option), ...long }]; }); }"""

args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('out', type=pathlib.Path)
args.add_argument('--size', type=lambda s: tuple(int(x) for x in s.split('x')), default=PHONE)
args.add_argument('--screens', type=lambda s: s.split(','), default=list(SCREENS))
args.add_argument('--only', help='a language, by its tag')
args.add_argument('--theme', default='seaside')
args.add_argument('--high', type=int, default=620, help='how high each picture is, in px')
options = args.parse_args()
LANGUAGES = re.findall(r"'?([\w-]+)'?: '", re.search(r'LANGUAGES = \{(.*?)\}', (ROOT / 'js' / 'i18n.js').read_text(encoding='utf8'))[1])


def shoot(browser, language, name, kept):
    """A picture of one of the screens in a language."""
    chosen, busy, how = SCREENS[name]
    settings = {'language': language, 'theme': options.theme, 'game': chosen, 'reduceMotion': True}
    # (the games in progress are put where the page keeps them, before it starts)
    start = lambda page: busy and page.add_init_script('for (const [key, kept] of %s) localStorage.setItem(`atmospheric.${key}`, JSON.stringify(kept));' % json.dumps(kept))
    page = open_game(browser, size=options.size, settings=settings, before=start, device_scale_factor=2 if options.size[0] < 500 else 1)
    if name in AT_TABLE:
        to_table(page)
    if how:
        page.evaluate(f'() => {{ {HELPERS} {how} }}')
    page.wait_for_timeout(900)
    im = picture(page)
    page.context.close()
    return im


with sync_playwright() as playwright:
    chromium = playwright.chromium.launch()
    page = open_game(chromium)
    kept = page.evaluate(KEPT)
    page.context.close()
    rows = [[(f'{language} {name}', shoot(chromium, language, name, kept)) for name in options.screens] for language in ([options.only] if options.only else LANGUAGES)]
    chromium.close()
sheet(rows, high=options.high).save(options.out)
print(options.out)
