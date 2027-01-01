#!/usr/bin/env python3
"""Every screen that has words on it, in every language, as one picture: to see whether they fit, and how they look.

    python3 tools/Claude/languages.py out.png                      on a phone (412x883)
    python3 tools/Claude/languages.py out.png --size 256x560       at another size
    python3 tools/Claude/languages.py out.png --screens menu,bar   only these (their names are in SCREENS below)
    python3 tools/Claude/languages.py out.png --only es            in one language
    python3 tools/Claude/languages.py out.png --theme neon         in another theme than Seaside
    python3 tools/Claude/languages.py out.png --browser webkit     in Safari's engine, or in Firefox's
    python3 tools/Claude/languages.py --tight                      without a picture: a list of the buttons whose words come close to
                                                                   their edges, at every size (or only at one, with --size)

There's a row for each language, and where a game is in progress, its numbers are the longest there can be.
"""
import argparse, json, pathlib, re, sys
from playwright.sync_api import sync_playwright
from game import PHONE, ROOT, SIZES, open_game, picture, sheet, to_table

# each screen: the game that's chosen, whether they're all in progress, and what to do to get there from the menu
SCREENS = {
    'menu': ('klondike', False, ''),
    'menu-busy': ('monte-carlo', True, ''),
    'games': ('klondike', False, "press('btn-games')"),
    'games-busy': ('spider', True, "press('btn-games'); document.querySelector('[data-kind=spider-1]').click()"),
    'help': ('klondike', False, "press('btn-help'); scroll('help-body', 0)"),
    'help-rules': ('freecell', False, "press('btn-help')"),
    'help-end': ('klondike', False, "press('btn-help'); scroll('help-body', 1e6)"),
    'themes': ('klondike', False, "press('btn-themes')"),
    'stats': ('spider', False, "for (const kind of [1, 2, 4]) Object.assign(game.Game.stats[`spider-${kind}`], { played: 1088, won: 1000, streak: 120, bestStreak: 654, bestTime: 6000, bestMoves: 1088, bestScore: 10880 }); press('btn-stats')"),
    'options': ('klondike', False, "press('btn-options')"),
    'options-end': ('klondike', False, "press('btn-options'); scroll('dlg-options', 1e6)"),
    'new': ('klondike', True, "press('btn-new')"),
    'daily': ('klondike', True, "press('btn-daily')"),
    'calendar': ('klondike', False, "press('btn-calendar')"),
    'backup': ('klondike', False, "document.getElementById('dlg-backup').showModal()"),
    'won': ('spider', True, "document.getElementById('won-note').textContent = `${game.tr('won.daily')} ${game.tr('won.score', { points: 10880, time: '100:00', n: 1089 })} ${game.tr('won.count', { game: `${game.tr('spider.name')}, ${game.tr('spider.option.4')}`, n: 129, played: 1000 })}`; document.getElementById('dlg-won').showModal()"),
    'back': ('klondike', False, "game.page.askBack('say.notSure', true, Promise.resolve(106))"),
    'back-looking': ('klondike', False, "game.page.askBack('say.lost', false, new Promise(() => {}))"),
    'back-none': ('klondike', False, "game.page.askBack('say.noHelp', true, Promise.resolve(null))"),
    'reset': ('klondike', False, "document.getElementById('dlg-reset').showModal()"),
    'bar': ('freecell', True, "const say = document.getElementById('say'); say.textContent = game.tr('say.canMove', { n: 14 }); say.style.opacity = 1"),
}
AT_TABLE = ('new', 'bar')
HELPERS = '''
// press a button
const press = (id) => document.getElementById(id).click();
// scroll something down to here
const scroll = (id, to) => document.getElementById(id).scrollTo(0, to);
'''
# a game of each kind, as it's saved, that has taken very long
KEPT = """async () => { const { GAMES } = await import(new URL('js/games/index.js', location.href)), long = { started: true, daily: '2020-01-01', time: 6000, moves: 1089, score: 10880 };
  return Object.values(GAMES).map((R) => { const option = R.option?.values.at(-1) ?? null; return [R.id === 'klondike' ? 'game' : `game.${R.id}`, { ...R.newState(R.pack(option), option), ...long }]; }); }"""

# The buttons and other places on the open screen where the words come nearer than 4 px to the edge, or that are too full to keep
# their padding: [its name, its words, how many px are left]
TIGHT = """() => {
  const tight = [], screen = document.querySelector('dialog[open]') ?? document.querySelector('.screen:not([hidden])');
  for (const el of screen.querySelectorAll('button, label, .tile, #say')) {
    const box = el.getBoundingClientRect(), css = getComputedStyle(el), range = document.createRange(), edges = [];
    if (!box.width || el.closest('[hidden]')) continue;
    // (nobody sees where a line of the options ends, for one)
    if (!parseFloat(css.paddingLeft) && !parseFloat(css.borderLeftWidth) && css.backgroundColor === 'rgba(0, 0, 0, 0)') continue;
    // from where to where its words go
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      if (!walk.currentNode.data.trim() || walk.currentNode.parentElement.closest('option')) continue;
      range.selectNodeContents(walk.currentNode);
      const at = range.getBoundingClientRect();
      if (at.width) edges.push([at.left, at.right]);
    }
    if (!edges.length) continue;
    const left = Math.min(...edges.map((e) => e[0])) - box.left, right = box.right - Math.max(...edges.map((e) => e[1]));
    if (Math.min(left, right) < 4 || left < parseFloat(css.paddingLeft) - 1 || right < parseFloat(css.paddingRight) - 1)
      tight.push([el.id || el.dataset.pick || el.dataset.kind || el.className || el.tagName, el.textContent.trim().replace(/\\s+/g, ' ').slice(0, 40), +Math.min(left, right).toFixed(1)]);
  }
  return tight;
}"""

args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('out', type=pathlib.Path, nargs='?')
args.add_argument('--tight', action='store_true')
args.add_argument('--size', type=lambda s: tuple(int(x) for x in s.split('x')))
args.add_argument('--screens', type=lambda s: s.split(','), default=list(SCREENS))
args.add_argument('--only', help='a language, by its tag')
args.add_argument('--theme', default='seaside')
args.add_argument('--browser', choices=('chromium', 'webkit', 'firefox'), default='chromium')
args.add_argument('--high', type=int, default=620, help='how high each picture is, in px')
options = args.parse_args()
if bool(options.out) == options.tight:
    args.error('where should the picture go? For example, to out.png')
LANGUAGES = re.findall(r"'?([\w-]+)'?: '", re.search(r'LANGUAGES = \{(.*?)\}', (ROOT / 'js' / 'i18n.js').read_text(encoding='utf8'))[1])


def get_to(browser, language, name, kept, size):
    """One of the screens in a language: a page that shows it."""
    chosen, busy, how = SCREENS[name]
    settings = {'language': language, 'theme': options.theme, 'game': chosen, 'reduceMotion': True}
    # (the games in progress are put where the page keeps them, before it starts)
    start = lambda page: busy and page.add_init_script('for (const [key, kept] of %s) localStorage.setItem(`atmospheric.${key}`, JSON.stringify(kept));' % json.dumps(kept))
    page = open_game(browser, size=size, settings=settings, before=start, device_scale_factor=2 if size[0] < 500 else 1)
    if name in AT_TABLE:
        to_table(page)
    if how:
        page.evaluate(f'() => {{ {HELPERS} {how} }}')
    page.wait_for_timeout(200 if options.tight else 900)
    return page


def shoot(browser, language, name, kept):
    """A picture of one of the screens in a language."""
    page = get_to(browser, language, name, kept, options.size or PHONE)
    im = picture(page)
    page.context.close()
    return im


def look(browser, languages, kept):
    """Print where words have little room, on all the screens: once for each place, with the sizes where that's so."""
    found = {}
    for size in [options.size] if options.size else SIZES:
        for language in languages:
            for name in options.screens:
                page = get_to(browser, language, name, kept, size)
                for what, words, left in page.evaluate(TIGHT):
                    found.setdefault((what, words), []).append(f'{size[0]}x{size[1]} ({left} px)')
                page.context.close()
    for (what, words), where in found.items():
        print(f'{what}: "{words}"\n    {", ".join(dict.fromkeys(where))}')
    print(f'{len(found)} places where words have little room')


with sync_playwright() as playwright:
    browser = getattr(playwright, options.browser).launch()
    page = open_game(browser)
    kept = page.evaluate(KEPT)
    page.context.close()
    languages = [options.only] if options.only else LANGUAGES
    if options.tight:
        look(browser, languages, kept)
        sys.exit()
    rows = [[(f'{language} {name}', shoot(browser, language, name, kept)) for name in options.screens] for language in languages]
    browser.close()
sheet(rows, high=options.high).save(options.out)
print(options.out)
