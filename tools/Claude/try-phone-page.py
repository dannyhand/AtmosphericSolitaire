#!/usr/bin/env python3
"""Does the small copy that phone-page.mjs made work, before it's published? It's opened as the page will be: does it start in the
device's language and change to the others, do Help, the picker and the themes open, and does every game deal, give hints and
come to a win?

    python3 tools/Claude/try-phone-page.py /tmp/phone                         in Chromium
    python3 tools/Claude/try-phone-page.py /tmp/phone --browser webkit        in Safari's engine (or firefox)
    python3 tools/Claude/try-phone-page.py /tmp/phone --picture out.png       with a picture of its menu and a table in each language
"""
import argparse, pathlib, re, sys
from playwright.sync_api import sync_playwright
from game import GAMES, PHONE, picture, serve, sheet

# Play a deal of this game to its end, by the hints alone: how many moves that took, or what went wrong
WIN = """async (id) => {
  // one of the copy's modules
  const at = (file) => import(new URL(`js/games/${file}.js`, location.href));
  const [{ GAMES }, { doJob }, { hintFor }, { after }] = await Promise.all(['index', 'jobs', 'hints', 'solver'].map(at));
  const R = GAMES[id], option = R.option?.first ?? (id === 'klondike' ? 1 : null);
  let S = R.newState(doJob('winnable', id, option), option);
  for (let n = 0; n < 900; n++) {
    if (R.isWon(S)) return n;
    const { move, wins } = await hintFor(R, S);
    if (!move || !wins) return `no way to win after ${n} moves`;
    S = after(R, S, move);
  }
  return 'it goes on for ever';
}"""

args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('folder', type=pathlib.Path)
args.add_argument('--browser', default='chromium', choices=['chromium', 'firefox', 'webkit'])
args.add_argument('--picture', type=pathlib.Path)
options = args.parse_args()
LANGUAGES = re.findall(r"'?([\w-]+)'?: '", re.search(r'LANGUAGES = \{(.*?)\}', (options.folder / 'js' / 'i18n.js').read_text(encoding='utf8'))[1])
problems = []


def check(ok, what):
    """Print whether something is as it should be, and remember it if it isn't."""
    print(('ok   ' if ok else 'FAIL ') + what, flush=True)
    if not ok:
        problems.append(what)


def open_copy(browser, language):
    """The copy on its menu, on a device in this language. (Its font comes from Google, which may not be reached from here.)"""
    page = browser.new_context(viewport={'width': PHONE[0], 'height': PHONE[1]}, locale=language).new_page()
    page.errors = []
    page.on('pageerror', lambda e: page.errors.append(str(e)))
    page.on('console', lambda m: m.type == 'error' and 'fonts.g' not in m.text + str(m.location) and page.errors.append(m.text))
    page.goto(serve(options.folder))
    page.wait_for_selector('#menu:not([hidden])')
    page.wait_for_timeout(1000)
    return page


with sync_playwright() as playwright:
    browser = getattr(playwright, options.browser).launch()
    pictures = []
    for n, language in enumerate(LANGUAGES):
        page = open_copy(browser, language)
        tag = 'document.documentElement.lang'
        check(page.evaluate(tag) == language, f'{language}: it starts in the language of the device')
        pictures.append((f'{language} menu', picture(page)))
        for what in ('games', 'help', 'themes', 'stats', 'options'):
            page.click(f'#btn-{what}')
            page.wait_for_timeout(300)
            check(len(page.inner_text(f'#dlg-{what}').strip()) > 60, f'{language}: {what} opens, with words in it')
            page.click(f'#dlg-{what} [data-close]')
        page.click('#btn-play')
        page.wait_for_selector('#board:not(.empty)')
        page.wait_for_timeout(2500)
        page.click('#btn-hint')
        page.wait_for_timeout(1200)
        pictures.append((f'{language} table', picture(page)))
        check(page.locator('#board .card').count() == 52, f'{language}: the cards are dealt')
        page.go_back()
        page.wait_for_selector('#table', state='hidden')
        other = LANGUAGES[(n + 1) % len(LANGUAGES)]
        page.click('#btn-options')
        page.select_option('#languages', other)
        page.wait_for_function(f'{tag} === "{other}"')
        check(True, f'{language}: and changes to {other}')
        check(not page.errors, f'{language}: no errors {page.errors or ""}')
        page.context.close()
    page = open_copy(browser, LANGUAGES[0])
    for game in GAMES:
        moves = page.evaluate(WIN, game)
        check(isinstance(moves, int), f'{game}: its hints win ({moves})')
    check(not page.errors, f'no errors {page.errors or ""}')
    browser.close()
if options.picture:
    sheet([pictures], high=700).save(options.picture)
print(f'\n{len(problems)} problems' if problems else '\nAll good.')
sys.exit(bool(problems))
