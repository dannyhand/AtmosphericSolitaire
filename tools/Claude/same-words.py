#!/usr/bin/env python3
"""Do all the screens still say the same as in another version of the game? It collects every word on them, and those that only a
screen reader says, in every language. For after moving texts or parts of the page around, which shouldn't change any.

    python3 tools/Claude/same-words.py          compared with main, as it was last fetched
    python3 tools/Claude/same-words.py v0.1.3   compared with another version
"""
import argparse, re, sys
from playwright.sync_api import sync_playwright
from game import GAMES, ROOT, old_copy, open_game, to_table

# Everything that's written on the page, or that a screen reader says, whether it shows now or not. (But not on the cards, as
# those are others in every deal, and nothing that's only a number or a time)
WORDS = """() => {
  const words = [];
  // a text without the spaces and new lines around it
  const tidy = (text) => text.trim().replace(/\\s+/g, ' ');
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) if (!walk.currentNode.parentElement.closest('script, style, #bg, .card')) words.push(tidy(walk.currentNode.data));
  for (const el of document.querySelectorAll('[aria-label], [title], [alt]')) for (const name of ['aria-label', 'title', 'alt'])
    if (el.getAttribute(name) && !el.closest('.card')) words.push(`${name}: ${tidy(el.getAttribute(name))}`);
  return words.filter((text) => /\\p{L}/u.test(text));
}"""

args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('version', nargs='?', default='main')
options = args.parse_args()


def words(browser, root, language):
    """All of them: from the menu with its pop-ups, and from the table and the statistics of every game."""
    games = [game for game in GAMES if (root / 'js' / 'games' / f'{game}.js').exists()]
    found = set()
    for game in games:
        page = open_game(browser, root=root, settings={'reduceMotion': True, 'winnable': False, 'game': game, 'language': language})
        for what in ('games', 'help', 'themes', 'stats', 'options') if game == games[0] else ('stats',):
            page.click(f'#btn-{what}')
            page.wait_for_timeout(200)
            found |= set(page.evaluate(WORDS))
            page.click(f'#dlg-{what} [data-close]')
        to_table(page)
        page.click('#btn-new')
        page.wait_for_timeout(100)
        found |= set(page.evaluate(WORDS))
        page.context.close()
    return found


LANGUAGES = re.findall(r"'?([\w-]+)'?: '", re.search(r'LANGUAGES = \{(.*?)\}', (ROOT / 'js' / 'i18n.js').read_text(encoding='utf8'))[1])
before = old_copy(options.version)
changed = 0
with sync_playwright() as playwright:
    chromium = playwright.chromium.launch()
    for language in LANGUAGES:
        was, now = words(chromium, before, language), words(chromium, ROOT, language)
        changed += len(was ^ now)
        print(f'{language}: {len(was)} there, {len(now)} here')
        for title, some in ((f'only in {options.version}', was - now), ('only here', now - was)):
            if some:
                print(f'  {title}:\n    ' + '\n    '.join(sorted(some)))
    chromium.close()
sys.exit(bool(changed))
