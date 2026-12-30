#!/usr/bin/env python3
"""Whether a fresh copy from GitHub works as it is at atmosolitaire.com, at the top of a site, and as its beta, in a
folder in there: in the engines of Chrome, Firefox and Safari it's opened and played a little, and everything it fetches
is watched.

    python3 tools/Claude/fresh-copy.py                 the main branch
    python3 tools/Claude/fresh-copy.py claude/decks    another one, once it's pushed
"""
import argparse, shutil, subprocess
from playwright.sync_api import sync_playwright
from game import PHONE, ROOT, serve, temporary


def play(browser, site, folder, prefix):
    """Open the game that's in a folder of the site, its themes, a deal, a hint and the Daily Deal: what went wrong, and a
    line about it. prefix: what everything that it keeps should begin with."""
    page = browser.new_page(viewport={'width': PHONE[0], 'height': PHONE[1]})
    asked, wrong = [], []
    page.on('response', lambda r: (asked.append(r.url), r.status >= 400 and wrong.append(f'{r.status}: {r.url}')))
    page.on('requestfailed', lambda r: wrong.append(f"couldn't fetch {r.url}"))
    page.on('pageerror', lambda e: wrong.append(str(e)))
    page.on('console', lambda m: m.type == 'error' and wrong.append(m.text))
    page.goto(f'{site}{folder}')
    page.wait_for_selector('#btn-play')
    page.wait_for_function("document.getElementById('bg').children.length")
    page.click('#btn-themes')
    page.wait_for_timeout(1000)
    page.click('#dlg-themes [data-close]')
    page.click('#btn-play')
    page.wait_for_selector('#board:not(.empty)')
    page.wait_for_timeout(2800)
    page.click('#btn-hint')
    page.wait_for_selector('.pointed', timeout=20000)
    page.click('#btn-new')
    page.click('#dlg-new [data-deal=daily]')
    page.wait_for_timeout(3500)
    wrong += [f'outside its folder: {u}' for u in asked if u.startswith(site) and not u.startswith(f'{site}{folder}')]
    wrong += [f'another site: {u}' for u in asked if u.startswith('http') and not u.startswith(site)]
    theme, keys = page.evaluate('[document.documentElement.dataset.theme, Object.keys(localStorage)]')
    wrong += [f'keeps something under a name that isn\'t its own: {k}' for k in keys if not k.startswith(prefix)]
    page.close()
    return wrong, f'{len(asked)} files fetched, now in {theme}'


args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('branch', nargs='?', default='main')
options = args.parse_args()
folder = temporary()
address = subprocess.run(['git', '-C', str(ROOT), 'remote', 'get-url', 'origin'], check=True, capture_output=True, text=True).stdout.strip()
subprocess.run(['git', 'clone', '-q', '--depth', '1', '--branch', options.branch, address, str(folder / 'site')], check=True)
shutil.copytree(folder / 'site', folder / 'solitaire')
shutil.move(folder / 'solitaire', folder / 'site' / 'beta' / 'solitaire')
problems = 0
with sync_playwright() as playwright:
    for engine in ('chromium', 'firefox', 'webkit'):
        browser = getattr(playwright, engine).launch()
        for place, prefix in (('', 'atmospheric.'), ('beta/solitaire/', 'atmospheric.beta.')):
            wrong, about = play(browser, serve(folder / 'site'), place, prefix)
            problems += len(wrong)
            print(f"{engine:10s}{place or 'the game':17s}{about}; {'no problems' if not wrong else ''}")
            for w in wrong:
                print(f'  {w}')
        browser.close()
raise SystemExit(bool(problems))
