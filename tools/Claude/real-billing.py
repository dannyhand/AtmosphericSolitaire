#!/usr/bin/env python3
"""Does js/purchases.js get along with the real billing plugin? The tests have a stand-in for all of it
(tools/Claude/store-stand-in.js). This one takes the plugin that tools/android.py puts into the app, from npm, and stands in
only for what's under it: Android's side, with Google's answers. For after a change to js/purchases.js, or a new version
of the plugin.

    python3 tools/Claude/real-billing.py

It says ok or FAIL for each thing that a player can do. Real money, and Google itself, can only be tried in an app from a
testing track: tools/play-store.md says how.
"""
import re, subprocess, sys
from playwright.sync_api import sync_playwright
from game import ROOT, serve, temporary

BILLING = re.search(r"^BILLING = '(.+?)'", (ROOT / 'tools/android.py').read_text(encoding='utf8'), re.M)[1]
# What Android's side of the plugin answers (src/android/cc/fovea/PurchasePlugin.java). `google` says how it all goes
ANDROID = """
  const google = (window.google = { bought: [], answer: 'buy', reached: true, asked: [], ...window.google });
  // a purchase, as Google tells about it. state: 1 for paid, 2 for not yet
  google.purchase = (state, acknowledged = false) => ({ productIds: ['all_themes'], orderId: state === 1 ? 'GPA.1' : '', purchaseToken: 'token',
    purchaseTime: Date.now(), getPurchaseState: state, acknowledged, autoRenewing: false, quantity: 1, packageName: 'x', receipt: '{}', signature: '' });
  let listen;
  // tell the plugin what there is
  google.tell = (type) => listen({ type, data: { purchases: google.bought } });
  const does = {
    // the plugin wants to hear about purchases
    setListener: (ok) => (listen = ok),
    // connect to Google Play
    init: (ok, fail) => (google.reached ? ok() : fail('6777001|No connection')),
    // the products and their prices
    getAvailableProducts: (ok) => ok([{ productId: 'all_themes', title: 'All Themes', name: 'All Themes', description: '', product_format: 'v12.0', product_type: 'inapp',
      offers: [{ offer_id: null, offer_token: 'offer', formatted_price: '$2.99', price_amount_micros: 2990000, price_currency_code: 'USD' }] }]),
    // what this account has bought
    getPurchases: (ok) => (google.tell('setPurchases'), ok()),
    // Google's own page to pay on
    buy(ok, fail) {
      if (google.answer === 'cancel') return fail('6777006|Cancelled');
      if (google.answer === 'fail') return fail('6777003|Something went wrong');
      google.bought = [google.purchase(google.answer === 'later' ? 2 : 1)];
      ok();
      google.tell('purchasesUpdated');
    },
    // the game has given what was bought
    acknowledgePurchase: (ok) => ((google.bought = [google.purchase(1, true)]), ok()),
    // the country of the account
    getStorefront: (ok) => ok('US'),
  };
  window.module = { exports: {} };
  // what the plugin asks Android with
  window.cordova = { platformId: 'android', exec(ok, fail, plugin, what, about) {
    google.asked.push(what);
    setTimeout(() => (does[what] ?? (() => {}))(ok, fail, about), 100);
  } };
"""
problems = 0


def check(ok, what):
    """Print whether something is as it should be."""
    global problems
    problems += not ok
    print(('ok   ' if ok else 'FAIL ') + what, flush=True)


folder = temporary()
with sync_playwright() as p:
    # (npm's own pack, so that nothing of it runs)
    pack = subprocess.run(['npm', 'pack', BILLING, '--silent'], cwd=folder, capture_output=True, text=True, check=True).stdout.split()[-1]
    subprocess.run(['tar', 'xzf', pack], cwd=folder, check=True)
    plugin = (folder / 'package/www/store.js').read_text(encoding='utf8')
    print(f'with {pack}')
    browser, address = p.chromium.launch(), serve(ROOT)

    def start(**how):
        """The game as in the app from Google Play, with the plugin and a Google that behaves like this. (Seaside, no shuffling)"""
        page = browser.new_context(viewport=dict(width=412, height=883)).new_page()
        page.errors = []
        page.on('pageerror', lambda e: page.errors.append(str(e)))
        script = (ROOT / 'js/native.js').read_text(encoding='utf8').replace('PLAY_BUILD = false', 'PLAY_BUILD = true')
        page.route(re.compile(r'/js/native\.js$'), lambda route: route.fulfill(body=script, content_type='text/javascript'))
        page.add_init_script("localStorage['atmospheric.settings'] ??= JSON.stringify({ theme: 'seaside', themeShuffle: false, sound: false });")
        page.add_init_script(f"window.google = {{ {', '.join(f'{k}: {v}' for k, v in how.items())} }};" + ANDROID + plugin + ';window.CdvPurchase = CdvPurchase;')
        page.goto(address + '#test')
        page.wait_for_function('window.game')
        page.wait_for_timeout(1500)
        return page

    def tap(page, button):
        """Open the page of All Themes for Meadow, if it isn't open, and press a button there. Gives what it says then."""
        if not page.is_visible('#dlg-unlock'):
            page.click('#btn-themes')
            page.click('[data-theme="meadow"]')
        page.click(button)
        page.wait_for_timeout(1200)
        return page.evaluate("document.getElementById('unlock-note').textContent")

    def owns(page):
        """Is All Themes unlocked?"""
        return page.evaluate("localStorage['atmospheric.allThemes'] === 'true'")

    def end(page):
        """The end of a page."""
        check(not page.errors, f'no errors {page.errors or ""}')
        page.context.close()

    page = start()
    page.click('#btn-themes')
    check(page.inner_text('#all-themes-price') == '$2.99' and not owns(page), 'the price is there')
    page.click('#dlg-themes [data-close]')
    page.evaluate("google.answer = 'cancel'")
    check(tap(page, '#btn-unlock') == '' and not owns(page) and page.is_enabled('#btn-unlock'), 'changing one’s mind')
    page.evaluate("google.answer = 'fail'")
    said = tap(page, '#btn-unlock')
    check('didn’t go through' in said and not owns(page), f'a purchase that fails: {said!r}')
    said = tap(page, '#btn-restore')
    check('nothing to restore' in said and not owns(page), f'nothing to restore: {said!r}')
    page.evaluate("google.answer = 'buy'")
    tap(page, '#btn-unlock')
    check(owns(page) and page.evaluate('document.documentElement.dataset.theme') == 'meadow', 'buying it')
    check(page.evaluate("google.asked.includes('acknowledgePurchase')"), "Google is told that it was given (or else the player gets the money back)")
    end(page)

    page = start(answer="'later'")
    said = tap(page, '#btn-unlock')
    check('still waiting' in said and not owns(page) and page.is_disabled('#btn-unlock'), f'paying later: {said!r}')
    page.evaluate("(google.bought = [google.purchase(1)], google.tell('purchasesUpdated'))")
    page.wait_for_timeout(1000)
    check(owns(page) and page.evaluate("google.asked.includes('acknowledgePurchase')"), 'and it unlocks when the money is there')
    end(page)

    # (the state a purchase is in, on another phone: 1 is paid)
    bought = "[{ productIds: ['all_themes'], orderId: 'GPA.1', purchaseToken: 'token', getPurchaseState: %s, acknowledged: %s }]"
    for state, done, expected, name in ((1, 'true', True, 'another phone has it by itself'), (1, 'false', True, 'so does one where the app closed too soon'), (2, 'false', False, "but not one that isn't paid yet")):
        page = start(bought=bought % (state, done))
        check(owns(page) == expected, name)
        end(page)

    page = start(reached='false')
    said = tap(page, '#btn-restore')
    check('can’t be reached' in said and page.is_disabled('#btn-unlock'), f'no connection: {said!r}')
    page.evaluate('google.reached = true')
    page.wait_for_timeout(20000)
    check(page.inner_text('#btn-unlock').endswith('$2.99') and page.is_enabled('#btn-unlock'), 'and the price comes when there is one again')
    end(page)
    browser.close()

sys.exit(1 if problems else 0)
