#!/usr/bin/env python3
"""What .htaccess has the web server do: is the game at one address only, does it come compressed, and does the server
know when a browser has a file already? Are all files there? Does Global Stats have its folder?

    python3 tests/server.py           on an Apache of its own, with the game and its beta (sudo apt install apache2 libapache2-mod-php php-sqlite3)
    python3 tests/server.py beta      the real beta, once it's uploaded
    python3 tests/server.py live      the real game

On the real ones, the files have to be as they are here: go to the version that's up there first (git checkout v0.1.0).
"""
import argparse, atexit, base64, concurrent.futures, hashlib, http.client, json, pathlib, shutil, socket, subprocess, sys, tempfile, time, zlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
from website import files, sums

GAME, OLD = 'atmosolitaire.com', 'dannyhand.us'
BETA = '/beta/solitaire/'
MODULES = pathlib.Path('/usr/lib/apache2/modules')
# a server like the real one: the game's folder has a site of its own, and is inside the other one's
CONFIG = """
ServerRoot {base}
ServerName localhost
PidFile {base}/pid
ErrorLog {base}/errors
Listen 127.0.0.1:{port}
{modules}
TypesConfig /etc/mime.types
User www-data
Group www-data
<Directory {base}/html>
  AllowOverride All
</Directory>
SetEnv ATMOSPHERIC_DATA {base}/data
<FilesMatch "[.]php$">
  SetHandler application/x-httpd-php
</FilesMatch>
<VirtualHost *:{port}>
  ServerName {old}
  DocumentRoot {base}/html
</VirtualHost>
<VirtualHost *:{port}>
  ServerName {game}
  ServerAlias www.{game}
  DocumentRoot {base}/html/solitaire
</VirtualHost>
"""
problems = []


def check(ok, what):
    """Note whether something is as it should be."""
    print('ok  ' if ok else 'FAIL', what, flush=True)
    if not ok:
        problems.append(what)


def start():
    """Start an Apache of our own, with the game and its beta on it, and give its port. It stops when the test ends."""
    base = pathlib.Path(tempfile.mkdtemp(prefix='atmospheric-apache-'))
    atexit.register(shutil.rmtree, base, ignore_errors=True)
    for place in ('/', BETA):
        for f in files():
            to = base / f'html/solitaire{place}{f}'
            to.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy(ROOT / f, to)
        (base / f'html/solitaire{place}files.json').write_text(sums(ROOT, files()))
    base.chmod(0o755)
    with socket.socket() as s:
        s.bind(('127.0.0.1', 0))
        port = s.getsockname()[1]
    (base / 'data').mkdir()
    shutil.chown(base / 'data', 'www-data', 'www-data')
    php = next(iter(MODULES.glob('libphp*.so')), None) or sys.exit('This needs PHP inside Apache: sudo apt install libapache2-mod-php php-sqlite3')
    modules = [f'LoadModule php_module {php}'] + [f'LoadModule {m}_module {MODULES}/mod_{m}.so' for m in 'mpm_prefork authz_core env mime dir rewrite headers deflate filter'.split()]
    (base / 'config').write_text(CONFIG.format(base=base, port=port, modules='\n'.join(modules), old=OLD, game=GAME))
    server = subprocess.Popen(['apache2', '-DFOREGROUND', '-f', str(base / 'config')], start_new_session=True)
    atexit.register(server.wait)
    atexit.register(server.terminate)
    for _ in range(100):
        try:
            socket.create_connection(('127.0.0.1', port), 1).close()
            return port
        except OSError:
            time.sleep(0.1)
    sys.exit('Apache did not start: is it installed? (sudo apt install apache2)')


def ask(host, path, secure=True, **headers):
    """Ask for a page or a file, as a browser does: the answer's number, what it says about it, its content, and how many
    bytes were sent for that."""
    if port:
        line = http.client.HTTPConnection('127.0.0.1', port, timeout=20)
    else:
        line = (http.client.HTTPSConnection if secure else http.client.HTTPConnection)(host, timeout=20)
    line.request('GET', path, headers={'Host': host, 'Accept-Encoding': 'gzip', **{k.replace('_', '-'): v for k, v in headers.items()}})
    answer = line.getresponse()
    sent = content = answer.read()
    line.close()
    if answer.headers['Content-Encoding'] == 'gzip':
        content = zlib.decompress(sent, 31)
    return answer.status, answer.headers, content, len(sent)


def one_address():
    """Whoever goes to another address of the game is sent on to the same page at its own."""
    print('\nOne address')
    for host, path, to in [
        (OLD, f'/solitaire{folder}', folder),
        (OLD, f'/solitaire{folder}js/app.js?a=1', f'{folder}js/app.js?a=1'),
        (f'www.{GAME}', folder, folder),
        (f'www.{GAME}', f'{folder}js/app.js?a=1', f'{folder}js/app.js?a=1'),
    ]:
        status, headers, *_ = ask(host, path)
        check((status, headers['Location']) == (301, f'https://{GAME}{to}'), f'{host}{path} leads to {GAME}{to}')
    if not port:
        for host in (GAME, f'www.{GAME}'):
            status, headers, *_ = ask(host, folder, secure=False)
            check(status in (301, 302) and headers['Location'].startswith('https://'), f'http://{host}{folder} leads to https')


def every_file():
    """Every file is there, whole, in the right way, and isn't sent again to somebody who has it."""
    print('\nThe files')
    small = ('.html', '.js', '.css', '.svg', '.webmanifest')  # (those that are text)
    kinds = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2'}
    wrong = {what: [] for what in ('there, and as they are here', 'said to be what they are', 'compressed, where that helps', 'asked for each time, so that old and new ones are never mixed', 'not sent again when they are the same', 'known by what is in them, not by when they were uploaded')}
    ours = [f for f in files() if f != '.htaccess' and not f.endswith('.php')]  # (those aren't sent, but run)
    all_sent = sent_again = 0

    def look(f):
        """Ask for one file, then again as a browser that has it."""
        path = folder + ('' if f == 'index.html' else f)
        first = ask(GAME, path)
        return f, first, ask(GAME, path, If_None_Match=first[1]['ETag'] or 'none')

    with concurrent.futures.ThreadPoolExecutor(6) as pool:
        for f, (status, headers, content, sent), (then, _, _, again) in pool.map(look, ours):
            suffix = pathlib.Path(f).suffix
            is_wrong = [
                status != 200 or content != (ROOT / f).read_bytes(),
                kinds.get(suffix) and headers.get_content_type() != kinds[suffix],
                suffix in small and headers['Content-Encoding'] != 'gzip',
                headers['Cache-Control'] != 'no-cache',
                then != 304,
                (headers['ETag'] or '').strip('"').removesuffix('-gzip') != base64.b64encode(hashlib.sha1(content).digest()).decode(),
            ]
            for what, yes in zip(wrong, is_wrong):
                if yes:
                    wrong[what].append(f)
            all_sent += sent
            sent_again += again
    for what, which in wrong.items():
        check(not which, f'all {len(ours)} are {what}' + (f'. {len(which)} not: {", ".join(which[:8])}' if which else ''))
    status, _, content, _ = ask(GAME, f'{folder}files.json')
    check(status == 200 and json.loads(content) == json.loads(sums(ROOT, files())), 'files.json is there, and goes with them (or a new version comes slowly)')
    print(f'     {all_sent / 1e6:.1f} MB for all of them, and {sent_again / 1e6:.1f} MB when nothing is new')


def searching():
    """Search engines list the game, and leave the beta out."""
    print('\nSearch engines')
    _, headers, page, _ = ask(GAME, folder)
    check((headers['X-Robots-Tag'] == 'noindex') == (folder == BETA), 'leave the beta out' if folder == BETA else 'may list the game')
    check(f'rel="canonical" href="https://{GAME}/"'.encode() in page, "and know the game's address")


def counting():
    """Global Stats has its totals, and only takes deals from the game."""
    print('\nGlobal Stats')
    status, headers, content, _ = ask(GAME, f'{folder}api/')
    why = {404: ". api/index.php isn't there", 503: ". Its folder isn't there, or Apache may not write in it: README.md says how to make it"}.get(status, '')
    check(status == 200 and set(json.loads(content)) == {'day', 'week', 'month', 'all'}, f'has its totals ({status}){why}')
    check(content.startswith(b'{'), 'and nobody sees its code')
    check(ask(GAME, f'{folder}api/', Origin='https://localhost')[1]['Access-Control-Allow-Origin'] == 'https://localhost', 'also for the apps')


args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('which', nargs='?', choices=('live', 'beta'))
options = args.parse_args()
port = None if options.which else start()  # our own Apache's, or None for the real one
for folder in {'live': ['/'], 'beta': [BETA]}.get(options.which, ['/', BETA]):
    print(f'\n======== {GAME}{folder}')
    one_address()
    every_file()
    searching()
    counting()
print('\nAll good.' if not problems else '\nProblems:\n  ' + '\n  '.join(problems))
sys.exit(bool(problems))
