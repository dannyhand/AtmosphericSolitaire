#!/usr/bin/env python3
"""What belongs on the website, as a zip to upload: AtmosphericSolitaire-v0.1.0-web.zip, with the version from index.html.
There's one folder in it, solitaire/, which can be copied to the server as it is. Besides the game's files it has files.json,
which is only made here: a sum of what's in each of them. Players' devices see from that which ones are new (sw.js).

    python3 tools/website.py               makes it in the folder you're in
    python3 tools/website.py some/folder

GitHub makes the same one for every release (.github/workflows/release.yml). README.md says what to do with it.
"""
import base64, hashlib, json, pathlib, re, subprocess, sys, zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent


def belongs(file):
    """Does a file belong there, or is it only for working on the game?"""
    return file == '.htaccess' or not (file.startswith(('tools/', 'tests/', 'native/', 'desktop/', '.')) or file.endswith('.md') or file == 'package.json')


def files():
    """All that belong there, of those that git knows (with what isn't committed yet)."""
    known = subprocess.run(['git', '-C', str(ROOT), 'ls-files', '-co', '--exclude-standard'], capture_output=True, text=True, check=True)
    return sorted(f for f in known.stdout.split('\n') if f and belongs(f) and (ROOT / f).is_file())


def version():
    """The game's version, from the top of index.html: v0.1.0."""
    return re.search(r'name="version" content="(.*?)"', (ROOT / 'index.html').read_text())[1]


def sums(folder, names):
    """What goes in files.json: the names of these files, each with a sum of what's in it. (sw.js works out the same.)"""
    return json.dumps({f: base64.b64encode(hashlib.sha256((folder / f).read_bytes()).digest()[:12]).decode() for f in names if f != '.htaccess'}, separators=(',', ':'))


if __name__ == '__main__':
    to = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '.') / f'AtmosphericSolitaire-{version()}-web.zip'
    ours = files()  # (before there is a zip, or it could end up in itself. git leaves out older ones: .gitignore)
    with zipfile.ZipFile(to, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for f in ours:
            z.write(ROOT / f, f'solitaire/{f}')
        z.writestr('solitaire/files.json', sums(ROOT, ours))
    print(f'{to}: {len(ours)} files, {to.stat().st_size / 1e6:.1f} MB')
