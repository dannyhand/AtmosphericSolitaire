"""Tries out Global Stats: the server part (api/index.php) with a PHP of this computer, and the game in a browser with it.

  python3 tests/global.py                    everything (about three minutes)
  python3 tests/global.py server             only these parts: server, game, apps, page
  python3 tests/global.py --browser webkit   in Safari's engine (or firefox)
  python3 tests/global.py page --pictures DIR    also saves pictures of the page, at every size in every language
  python3 tests/global.py --serve            serves the game with made-up totals, to look at it: it says where

Needs PHP with SQLite (sudo apt install php-cli php-sqlite3) besides what tests/play.py needs. The numbers go to a folder of
their own, and never to the real server. TOOLS.md says more.
"""
import argparse, datetime, itertools, json, os, pathlib, random, re, signal, socket, sqlite3, subprocess, sys, tempfile, time, urllib.error, urllib.request
from playwright.sync_api import sync_playwright
from fits import TOO_SMALL

ROOT = pathlib.Path(__file__).resolve().parent.parent
SIZES = [(256, 560), (280, 653), (390, 844), (412, 883), (740, 360), (768, 1024), (820, 1180), (1024, 768), (1280, 800), (1920, 1080)]  # (as in tests/play.py)
LANGUAGES = ['en-US', *sorted(f.stem for f in (ROOT / 'js' / 'i18n').glob('*.js') if f.stem != 'en-US')]
KINDS = re.findall(r"'([\w-]+)'", re.search(r'const KINDS = \[(.*?)\]', (ROOT / 'api' / 'index.php').read_text(encoding='utf8'), re.S)[1])
THEMES = re.findall(r"^\s*theme\('([\w-]+)'", (ROOT / 'themes' / 'js' / 'themes.js').read_text(encoding='utf8'), re.M)
TODAY = int(time.time() // 86400)
problems = []


def check(ok, what):
    """Print whether something is as it should be, and remember it if it isn't."""
    print(('ok   ' if ok else 'FAIL ') + what, flush=True)
    if not ok:
        problems.append(what)


# ---------------- a server of our own ----------------
site = pathlib.Path(tempfile.mkdtemp(prefix='global-site-'))
data = pathlib.Path(tempfile.mkdtemp(prefix='global-data-'))
for part in ROOT.iterdir():  # (the game, and its beta in beta/solitaire/, as on the website)
    if not part.name.startswith('.'):
        (site / part.name).symlink_to(part)
(site / 'beta').mkdir()
(site / 'beta' / 'solitaire').symlink_to(ROOT)


def serve(folder=data):
    """A PHP that serves all of that, and keeps the numbers in this folder. Gives it and its address."""
    with socket.socket() as s:
        s.bind(('127.0.0.1', 0))
        port = s.getsockname()[1]
    php = subprocess.Popen(['php', '-S', f'127.0.0.1:{port}', '-t', str(site)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                           env={**os.environ, 'ATMOSPHERIC_DATA': str(folder), 'PHP_CLI_SERVER_WORKERS': '6'}, start_new_session=True)
    for _ in range(100):
        try:
            socket.create_connection(('127.0.0.1', port), 1).close()
            break
        except OSError:
            time.sleep(0.1)
    return php, f'http://127.0.0.1:{port}'


def stop(php):
    """Stop such a server, with its helpers."""
    os.killpg(php.pid, 15)
    php.wait()


def database(name='global'):
    """Its numbers, to look into them or to change them."""
    return sqlite3.connect(data / f'{name}.sqlite', isolation_level=None)


def clear():
    """Start again from nothing."""
    for name in ('global', 'global-beta'):
        (data / f'{name}.json').unlink(missing_ok=True)
        if (data / f'{name}.sqlite').exists():
            db = database(name)
            for table in ('counts', 'messages', 'senders'):
                db.execute(f'DELETE FROM {table}')
            db.close()


def post(body, origin='https://atmosolitaire.com', where='/api/', base=None):
    """Send something to the server. Gives the status of its answer, and who may read that."""
    ask = urllib.request.Request((base or URL) + where, body.encode() if isinstance(body, str) else json.dumps(body).encode(), {'Content-Type': 'text/plain', **({'Origin': origin} if origin else {})})
    try:
        with urllib.request.urlopen(ask) as answer:
            return answer.status, answer.headers['Access-Control-Allow-Origin']
    except urllib.error.HTTPError as error:
        return error.code, error.headers['Access-Control-Allow-Origin']


def message(*deals):
    """A message about these deals."""
    return {'key': f'{random.getrandbits(128):032x}', 'deals': list(deals)}


def totals(where='/api/', fresh=True):
    """What the server says. fresh: without waiting until its last answer is too old."""
    if fresh:
        for kept in data.glob('*.json'):
            kept.unlink()
    with urllib.request.urlopen(URL + where) as answer:
        return json.load(answer)


# ---------------- the parts ----------------
def server():
    """What the server counts, and what it turns away."""
    clear()
    nothing = totals()
    check(nothing == {period: {} for period in ('day', 'week', 'month', 'all')}, f'nothing at first {nothing}')
    begun = dict(what='started', kind='3', ago=5, theme='reef', first=['day', 'week', 'month', 'all'])
    won = dict(what='won', kind='3', ago=0, time=300, moves=120, hints=0, undos=0, daily=True)
    first = message(begun, won)
    status, readers = post(first)
    check((status, readers) == (200, 'https://atmosolitaire.com'), f'a message is taken {status} {readers}')
    want = dict(started={'3': 1}, theme={'reef': 1}, players=dict(day=1, week=1, month=1, all=1), won={'3': 1}, time={'3': 300}, winTime={'3': 300}, moves={'3': 120}, clean={'3': 1}, daily={'3': 1})
    now = totals()
    check(all(now[period] == want for period in now), f'and counted {now["all"]}')
    check(post(first)[0] == 200 and totals() == now, 'the same one again is fine, but counts once')
    post(message(dict(won, hints=2, undos=3, daily=False), dict(what='left', kind='spider-4', time=60, moves=9)))
    now = totals()['all']
    check(now['won']['3'] == 2 and now['clean'] == {'3': 1} and now['daily'] == {'3': 1} and now['hints'] == {'3': 2} and now['undos'] == {'3': 3}, 'hints, moves taken back and a deal without them')
    check(now['left'] == {'spider-4': 1} and now['winTime'] == {'3': 600} and now['time'] == {'3': 600, 'spider-4': 60}, 'a deal that was left')

    before = totals()
    odd = message(dict(begun, kind='poker'), dict(begun, what='lost'), 'text', 5, None, [], dict(kind=['3'], what='started'), {})
    check(post(odd)[0] == 200 and totals() == before, "what it doesn't know is left out")
    post(message(dict(begun, theme="x'; DROP TABLE counts", first='all')))
    check(totals()['all']['theme'] == {'reef': 1} and totals()['all']['started']['3'] == 2, 'so is a theme that there isn\'t')
    clear()
    post(message(dict(won, time=1e99, moves=-5, hints='many', undos=10**9)))
    now = totals()['all']
    check(now['time'] == {'3': 21600} and now['undos'] == {'3': 5000} and 'moves' not in now and 'hints' not in now, f'numbers that can\'t be are made smaller {now}')
    for what, body in (('no JSON', 'hello'), ('nothing', ''), ('no deals', {'key': 'a' * 32, 'deals': []}), ('a short key', {'key': 'a', 'deals': [won]}), ('no key', {'deals': [won]}), ('too many', message(*[won] * 51)), ('too long', {**message(won), 'more': 'x' * 30000}), ('a list', [won])):
        check(post(body)[0] == 400, f'turned away: {what}')
    for site_, want in (('https://localhost', 200), ('tauri://localhost', 200), ('http://tauri.localhost', 200), (URL, 200), ('https://example.com', 403), ('null', 403), (None, 403)):
        status, readers = post(message(won), site_)
        check(status == want and readers == (site_ if want == 200 else None), f'from {site_}: {status}')

    clear()
    post(message(dict(begun, ago=86400, first=[])))
    days = dict(database().execute("SELECT day, n FROM counts WHERE what = 'started'").fetchall())
    check(days == {TODAY - 1: 1}, 'one from yesterday counts for yesterday')
    post(message(dict(begun, ago=10**9), dict(begun, ago=-500)))
    days = dict(database().execute("SELECT day, n FROM counts WHERE what = 'started'").fetchall())
    check(days == {TODAY - 31: 1, TODAY - 1: 1, TODAY: 1}, 'one from years ago counts as a month old, and none is from tomorrow')
    # every day of more than a year has one: the periods must have as many as they have days
    database().execute('DELETE FROM counts')
    database().executemany("INSERT INTO counts VALUES (?, 'started', 'golf', 1)", [(TODAY - i,) for i in range(400)])
    date = datetime.datetime.fromtimestamp(time.time(), datetime.timezone.utc)
    now = {period: counts['started']['golf'] for period, counts in totals().items()}
    check(now == dict(day=1, week=date.weekday() + 1, month=date.day, all=400), f'today, this week (from Monday), this month and all time {now}')
    post(message(dict(begun)))
    check('3' not in totals(fresh=False)['all']['started'], 'the totals are kept for a moment')
    os.utime(data / 'global.json', (time.time() - 40, time.time() - 40))
    check(totals(fresh=False)['all']['started'].get('3') == 1, 'and then added up again')

    clear()
    statuses = [post(message(*[dict(what='left', kind='golf')] * 50))[0] for _ in range(7)]
    check(statuses == [200] * 6 + [429] and totals()['all']['left'] == {'golf': 300}, f'no floods from one address {statuses}')
    # (read by another program: if this one closes the file, SQLite loses its locks on it)
    text = subprocess.run(['cat', *data.iterdir()], check=True, stdout=subprocess.PIPE).stdout
    check(b'127.0.0.1' not in text, "nobody's internet address is kept")
    database().execute('UPDATE senders SET t = t - 601')
    check(post(message(won))[0] == 200 and database().execute('SELECT COUNT(*) FROM senders').fetchone()[0] == 1, 'ten minutes later it takes more, and has forgotten the ones before')
    clear()
    post(message(won), where='/beta/solitaire/api/')
    check(totals()['all'] == {} and totals('/beta/solitaire/api/')['all']['won'] == {'3': 1}, 'the beta has totals of its own')
    php, other = serve(data / 'nowhere')
    check(post(message(won), base=other)[0] == 503, 'it says so when its folder is missing')
    stop(php)


def open_game(settings=None, path='/#test-global', size=(412, 883), before=None, **saved):
    """The game on its menu, with these settings and whatever else is saved."""
    context = browser.new_context(viewport={'width': size[0], 'height': size[1]})
    # (nothing may ever get to the real one from here)
    context.route('https://atmosolitaire.com/**', lambda route: route.fulfill(status=500))
    prefix = 'atmospheric.beta.' if 'beta' in path else 'atmospheric.'
    everything = {f'{prefix}settings': {'sound': False, 'reduceMotion': True, **(settings or {})}, **{prefix + k.replace('_', '.'): v for k, v in saved.items()}}
    context.add_init_script('if (!sessionStorage.seeded) { sessionStorage.seeded = 1; for (const [k, v] of Object.entries(%s)) localStorage.setItem(k, JSON.stringify(v)); }' % json.dumps(everything))
    page = context.new_page()
    page.errors = []
    page.on('pageerror', lambda e: page.errors.append(str(e)))
    if before:
        before(page)
    page.goto(URL + path)
    page.wait_for_function('window.game')
    return page


def deal(page):
    """Go to the table, wait for the cards, and use the deck, which begins the game."""
    if page.is_visible('#menu'):
        page.click('#btn-play')
    page.wait_for_function("game.Game.S && !game.Game.S.started && !game.Game.busy() && document.getElementById('menu').hidden", timeout=60000)
    page.evaluate('game.Game.drawFromDeck()')
    page.wait_for_function('game.Game.S.started')


def line(page):
    """What's waiting to be sent: what of which game."""
    return page.evaluate("(({ waiting, sending }) => [...(sending?.deals ?? []), ...waiting].map((d) => `${d.what} ${d.kind}`))({ waiting: [], ...JSON.parse(localStorage.getItem('atmospheric.global')) })")


def sent(page, prefix='atmospheric.'):
    """Wait until everything was sent."""
    page.wait_for_function(f"(() => {{ const g = JSON.parse(localStorage.getItem('{prefix}global')); return g && !g.waiting.length && !g.sending; }})()", timeout=20000)


# Win the game on the table: every card in its place, but for one
NEARLY = '''() => { const { S } = game.Game; Object.assign(S, { stock: [], waste: [], up: Array(52).fill(true),
  found: [0, 1, 2, 3].map((s) => Array.from({ length: s ? 13 : 12 }, (_, r) => s * 13 + r)), tab: [[12], [], [], [], [], [], []] });
  game.board.render(S, { instant: true }); game.Game.move({ pile: 'tab', i: 0, j: 0 }, { pile: 'found', i: 0 }); }'''


def game():
    """A player's deals, from the first move to the server."""
    clear()
    page = open_game({'draw': 3})
    page.wait_for_timeout(400)
    check(totals()['all'] == {} and line(page) == [], 'opening the game sends nothing')
    deal(page)
    check(line(page) == ['started 3'], f'a deal counts from its first move {line(page)}')
    sent(page)
    now = totals()
    check(all(now[p] == dict(started={'3': 1}, theme={'shuffle': 1}, players=dict(day=1, week=1, month=1, all=1)) for p in now), f"it's at the server, with a new player {now['all']}")
    page.evaluate('game.Game.undo()')
    page.evaluate('game.Game.drawFromDeck()')
    page.evaluate('game.Game.hint()')
    page.wait_for_function('game.Game.S.counted.hints === 1 || document.querySelector("#dlg-back[open]")', timeout=60000)
    page.evaluate('game.Game.S.time = 77')
    page.evaluate(NEARLY)
    page.wait_for_function('game.Game.S.won')
    sent(page)
    now = totals()['all']
    check(now['won'] == {'3': 1} and now['winTime'] == {'3': 77} and now['undos'] == {'3': 1} and now['hints'] == {'3': 1} and 'clean' not in now and 'left' not in now, f'a win, with a hint and a move taken back {now}')
    page.wait_for_selector('#dlg-won[open]')
    page.evaluate("document.getElementById('dlg-won').close()")
    page.evaluate("game.Game.newGame('new')")
    deal(page)
    page.evaluate("game.Game.newGame('again')")  # (the same deal from the start: the one before is over)
    deal(page)
    sent(page)
    now = totals()['all']
    check(now['started'] == {'3': 3} and now['left'] == {'3': 1} and now['won'] == {'3': 1}, 'a win is never left too, and a deal that was begun again is')
    check(now['players'] == dict(day=1, week=1, month=1, all=1), 'still the same player')

    # the option, and a theme that the player chose
    page.evaluate("game.pickTheme('reef')")
    page.evaluate("game.Settings.set('globalStats', false)")
    page.evaluate("game.Game.newGame('new')")
    deal(page)
    check(line(page) == [], 'turned off, nothing is counted')
    page.evaluate("game.Settings.set('globalStats', true)")
    page.evaluate("game.Game.newGame('new')")
    deal(page)
    sent(page)
    now = totals()['all']
    check(now['started'] == {'3': 4} and now['left'] == {'3': 1}, 'and a deal that began then has no end either, when it\'s on again')
    check(now['theme'] == {'shuffle': 3, 'reef': 1}, f'a chosen theme {now["theme"]}')
    page.evaluate("game.Shuffle.like('forest', true); game.Settings.set('onlyFavorites', true); game.Shuffle.turn(true)")
    page.evaluate("game.Game.newGame('new')")
    deal(page)
    sent(page)
    check(totals()['all']['theme'].get('forest') == 1, 'one from the favorites counts as chosen too')

    # no connection
    had = totals()['all']['started']['3']
    page.context.route('**/api/', lambda route: route.abort())
    for _ in range(2):
        page.evaluate("game.Game.newGame('new')")
        deal(page)
    page.wait_for_timeout(3500)
    check(len(line(page)) == 4 and totals()['all']['started']['3'] == had, f'without a connection they wait {line(page)}')
    page.reload()
    page.wait_for_function('window.game')
    page.wait_for_timeout(3500)
    check(len(line(page)) == 4, 'also when the game is opened again')
    page.context.unroute('**/api/')
    page.evaluate("dispatchEvent(new Event('online'))")
    sent(page)
    check(totals()['all']['started']['3'] == had + 2, 'and go when it\'s back')
    # the answer gets lost, so the game sends it again
    page.context.route('**/api/', lambda route: (route.fetch(), route.abort()))
    page.click('#btn-play') if page.is_visible('#menu') else None
    page.wait_for_function("document.getElementById('menu').hidden && !game.Game.busy()")
    page.evaluate("game.Game.newGame('new')")
    deal(page)
    page.wait_for_timeout(3500)
    lost = line(page)
    page.context.unroute('**/api/')
    page.evaluate("dispatchEvent(new Event('online'))")
    sent(page)
    check(len(lost) == 2 and totals()['all']['started']['3'] == had + 3, f'a message whose answer was lost counts once {lost}')
    check(not page.errors, f'no errors {page.errors or ""}')
    page.context.close()

    # somebody who was here before: today, or last month
    for days, want in ((0, {}), (1, None), (40, dict(day=1, week=1, month=1))):
        clear()
        then = datetime.datetime.fromtimestamp(time.time() - days * 86400, datetime.timezone.utc)
        then_day = TODAY - days
        page = open_game(**{'global': dict(seen=dict(day=then_day, week=then_day - then.weekday(), month=then_day - then.day + 1))})
        deal(page)
        sent(page)
        today = datetime.datetime.fromtimestamp(time.time(), datetime.timezone.utc)
        if want is None:  # (yesterday may have been in another week or month)
            want = {'day': 1, **({'week': 1} if today.weekday() == 0 else {}), **({'month': 1} if today.day == 1 else {})}
        check(totals()['all'].get('players', {}) == want, f'a player from {days} days ago {want}')
        page.context.close()

    # a game from before there was this: it began uncounted
    clear()
    page = open_game()
    deal(page)
    page.evaluate('delete game.Game.S.counted')
    page.evaluate('game.Game.S.time = 5')
    sent(page)
    page.evaluate("game.Game.newGame('new')")
    deal(page)
    sent(page)
    check('left' not in totals()['all'], 'a game from before this was counted has no end either')
    page.context.close()
    clear()
    page = open_game(path='/beta/solitaire/#test-global')
    deal(page)
    sent(page, 'atmospheric.beta.')
    check(totals()['all'] == {} and totals('/beta/solitaire/api/')['all']['started'] == {'3': 1}, "the beta's deals stay apart")
    page.context.close()
    page = open_game(path='/#test')
    deal(page)
    check(page.evaluate("localStorage.getItem('atmospheric.global')") is None, 'nothing is counted where the game is being worked on')
    page.context.close()


def apps():
    """The apps send to the website, and the files aren't there in them."""
    asked = []

    def real(route):
        """Stands in for the real server."""
        asked.append((route.request.method, route.request.url, route.request.post_data))
        route.fulfill(status=200, body='{"day":{},"week":{},"month":{},"all":{}}' if route.request.method == 'GET' else '{"ok":true}', headers={'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json'})

    def in_app(page):
        """An app around the game, as in tests/play.py, but with no plugins."""
        page.add_init_script("""
          /** It is one. */ const yes = () => true;
          /** ...and for Android. */ const android = () => 'android';
          /** There are no plugins. */ const none = () => null;
          window.Capacitor = { isNativePlatform: yes, getPlatform: android, registerPlugin: none, Plugins: {} };""")
        page.context.route('https://atmosolitaire.com/**', real)

    page = open_game({'updateCheck': False}, '/#test', before=in_app)
    deal(page)
    sent(page)
    check([(how, where) for how, where, _ in asked] == [('POST', 'https://atmosolitaire.com/api/')], f'an app sends to the website {asked}')
    told = json.loads(asked[0][2])
    check(set(told) == {'key', 'deals'} and set(told['deals'][0]) == {'what', 'kind', 'ago', 'theme', 'first'}, f'and nothing but what the privacy page says {told}')
    page.context.close()
    out = pathlib.Path(tempfile.mkdtemp()) / 'app'
    subprocess.run(['node', 'tools/app-files.mjs', str(out)], cwd=ROOT, check=True, stdout=subprocess.DEVNULL)
    check(not (out / 'api').exists() and (out / 'js' / 'counting.js').exists(), "the server's part isn't in the apps")


def fill():
    """Made-up totals: many deals of every game, in every theme."""
    clear()
    totals()  # (makes the database)
    luck = random.Random(4)
    rows = []
    for back in (0, 1, 9, 40):
        for i, kind in enumerate(KINDS):
            n = luck.randint(20, 4000) * (9 if i < 3 else 1)
            won = int(n * luck.uniform(0.15, 0.9))
            left = int((n - won) * 0.8)
            rows += [(TODAY - back, *row) for row in (('started', kind, n), ('won', kind, won), ('left', kind, left), ('time', kind, n * 260), ('winTime', kind, won * 310), ('moves', kind, n * 113), ('hints', kind, n // 3), ('undos', kind, n * 2), ('clean', kind, won // 4), ('daily', kind, won // 9))]
        rows += [(TODAY - back, 'theme', theme, luck.randint(1, 900)) for theme in THEMES] + [(TODAY - back, 'theme', 'shuffle', 20000)]
        rows += [(TODAY - back, 'players', period, 1234) for period in ('day', 'week', 'month', 'all')]
    database().executemany('INSERT INTO counts VALUES (?, ?, ?, ?)', rows)
    (data / 'global.json').unlink()  # (the server would give the answer from before for a while)


# Does everything fit in the sheet, with nothing cut off or over something else?
FITS = '''() => { const d = document.getElementById('dlg-global'), r = d.getBoundingClientRect(), bad = [];
  if (r.left < -1 || r.right > innerWidth + 1 || r.top < 0 || r.bottom > innerHeight + 1) bad.push('the sheet is off the screen');
  if (d.scrollWidth > d.clientWidth + 1) bad.push('it scrolls sideways');
  const range = document.createRange();
  // where the words of an element are
  const words = (el) => { range.selectNodeContents(el); return [...range.getClientRects()]; };
  for (const row of d.querySelectorAll('tr, li')) { const [a, b] = row.children, right = row.getBoundingClientRect().right;
    const [name, value] = [words(a), words(b)];
    if (value.some((v) => v.right > right + 1)) bad.push(`"${row.textContent}" is cut off`);
    if (name.some((n) => value.some((v) => n.right > v.left && n.top < v.bottom - 2 && n.bottom > v.top + 2))) bad.push(`"${row.textContent}" runs into itself`); }
  return bad; }'''


def page():
    """The page with everybody's numbers, at every size in every language."""
    fill()
    for language, size in itertools.product(LANGUAGES, SIZES):
        name = f'{size[0]}x{size[1]}-{language}'
        page = open_game({'language': language}, size=size)
        page.click('#btn-stats')
        bad = page.evaluate(TOO_SMALL, '#dlg-stats')
        page.click('#btn-global')
        page.wait_for_selector('#global-body ol + h3')
        bad += page.evaluate(FITS) + page.evaluate(TOO_SMALL, '#dlg-global')
        if options.pictures:
            options.pictures.mkdir(parents=True, exist_ok=True)
            page.screenshot(path=options.pictures / f'{name}.png')
            page.evaluate("document.querySelector('#global-body h3').scrollIntoView()")
            page.screenshot(path=options.pictures / f'{name}-games.png')
            page.evaluate("document.querySelector('#dlg-global .row').scrollIntoView()")
            page.screenshot(path=options.pictures / f'{name}-end.png')
        check(not bad and not page.errors, f'{name}: everything fits {bad or ""} {page.errors or ""}')
        page.context.close()
    page = open_game()
    page.click('#btn-stats')
    page.click('#btn-global')
    page.wait_for_selector('#global-body ol')
    # a row of the table, by its words
    row = lambda what: page.inner_text(f'#global-body tr:has-text("{what}") td')
    everything = totals()
    for period, which in (('All time', 'all'), ('Today', 'day'), ('This week', 'week'), ('This month', 'month')):
        page.click(f'#global-periods button:text-is("{period}")')
        now = everything[which]
        won, left = sum(now['won'].values()), sum(now['left'].values())
        want = [f"{sum(now['started'].values()):,}", f'{won:,}', f'{left:,}', f'{won / (won + left):.0%}', f"{now['players'][which]:,}"]
        got = [row(what) for what in ('Deals started', 'Deals won', 'Deals abandoned', 'Win rate', 'Players')]
        check(got == want and page.get_attribute(f'[data-period="{which}"]', 'aria-pressed') == 'true', f'{period}: {got}')
    best = max((n, t) for t, n in everything['month']['theme'].items() if t != 'shuffle')
    check(row('Most popular theme') == page.evaluate('(t) => game.tr(`theme.${t}`)', best[1]), f"the most popular theme: {row('Most popular theme')}")
    check(page.inner_text('#global-body ol:last-of-type li:first-child span') == 'Theme Shuffle', 'Theme Shuffle is in the list of themes, on its own')
    check(page.locator('#global-body ol').nth(0).locator('li').count() == len(KINDS), f'all {len(KINDS)} kinds of games are in the list')
    # the switch
    page.click('#dlg-global [role=switch]')
    check(page.evaluate("game.Settings.get('globalStats')") is False, 'its switch turns the counting off')
    page.click('#dlg-global [data-close]')
    check(page.is_visible('#dlg-stats'), 'closing it goes back to the statistics')
    # no connection: what was there stays, and without anything it says so
    page.context.route('**/api/', lambda route: route.abort())
    page.click('#btn-global')
    page.wait_for_timeout(300)
    check(page.is_visible('#global-body ol'), 'without a connection the last numbers stay')
    page.reload()
    page.wait_for_function('window.game')
    page.click('#btn-stats')
    page.click('#btn-global')
    page.wait_for_selector('#global-body button')
    check('reached' in page.inner_text('#global-body'), 'and without any it says so')
    page.context.unroute('**/api/')
    page.click('#global-body button')
    page.wait_for_selector('#global-body ol')
    check(not page.errors, f'trying again works {page.errors or ""}')
    page.context.close()
    clear()
    page = open_game()
    page.click('#btn-stats')
    page.click('#btn-global')
    page.wait_for_selector('#global-body table')
    check(page.inner_text('#global-body ol + *, #global-body h3 + .note').strip() == 'Nothing yet' and 'NaN' not in page.inner_text('#global-body'), 'before anybody has played')
    page.context.close()


PARTS = {'server': server, 'game': game, 'apps': apps, 'page': page}
parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
parser.add_argument('parts', nargs='*', help=', '.join(PARTS))
parser.add_argument('--browser', default='chromium', choices=['chromium', 'webkit', 'firefox'])
parser.add_argument('--pictures', type=pathlib.Path)
parser.add_argument('--serve', action='store_true')
options = parser.parse_args()
for part in options.parts:
    if part not in PARTS:
        parser.error(f'there is no part {part}')
signal.signal(signal.SIGTERM, lambda *_: sys.exit(1))  # (or its PHP would go on without it)
php, URL = serve()
try:
    if options.serve:
        fill()
        print(f'{URL}/#test-global (Ctrl+C stops it)')
        php.wait()
    with sync_playwright() as p:
        browser = getattr(p, options.browser).launch()
        for name in options.parts or PARTS:
            print(f'--- {name}', flush=True)
            PARTS[name]()
        browser.close()
finally:
    stop(php)
print(f'\n{len(problems)} problems' if problems else '\nAll good')
sys.exit(bool(problems))
