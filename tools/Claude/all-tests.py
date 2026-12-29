#!/usr/bin/env python3
"""Runs every test there is on a copy of the last commit, so that the files here can be changed meanwhile: those of `npm test`,
which are in Chromium, and then both browser tests in Safari's and Firefox's engines too. For before a pull request, in the
background, as it takes hours.

    python3 tools/Claude/all-tests.py /tmp/tests                          all of it, one after the other
    python3 tools/Claude/all-tests.py /tmp/tests --only webkit firefox    only in these (chromium, webkit, firefox)
    python3 tools/Claude/all-tests.py /tmp/tests --version my-branch      another version than the last commit

What each prints goes into a file of its own in that folder, and summary.txt says how they ended. When one fails, the others go
on, and the lines that begin with FAIL in its file say where to look.
"""
import argparse, json, pathlib, subprocess, sys, time
from game import ROOT, temporary

# what there is to run: engine -> commands
ENGINES = {'chromium': json.loads((ROOT / 'package.json').read_text(encoding='utf8'))['scripts']['test'].split(' && ')}
for name in ('webkit', 'firefox'):
    ENGINES[name] = [f'python3 tests/{test}.py --browser {name}' for test in ('play', 'play-games')]

args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('out', type=pathlib.Path)
args.add_argument('--only', nargs='+', choices=list(ENGINES), default=list(ENGINES))
args.add_argument('--version', default='HEAD')
options = args.parse_args()
options.out.mkdir(parents=True, exist_ok=True)


def say(line):
    """Print this with the time, and write it into the summary."""
    line = f'{time.strftime("%H:%M")} {line}'
    print(line, flush=True)
    with (options.out / 'summary.txt').open('a', encoding='utf8') as file:
        file.write(f'{line}\n')


def run(engine, command):
    """Run one of the tests. Is all well?"""
    out = options.out / f'{pathlib.Path(command.split()[1]).stem}-{engine}.txt'
    start = time.time()
    with out.open('w', encoding='utf8') as file:
        code = subprocess.run(command.split(), cwd=folder, stdout=file, stderr=subprocess.STDOUT).returncode
    say(f'{"FAIL" if code else "ok  "} {command}, after {(time.time() - start) / 60:.0f} minutes{f": see {out}" if code else ""}')
    return not code


# (a copy that git knows, as one of the tests asks it which files belong to the game)
commit = subprocess.run(['git', '-C', str(ROOT), 'rev-parse', options.version], check=True, capture_output=True, text=True).stdout.strip()
folder = temporary() / 'game'
subprocess.run(['git', 'clone', '-q', '--no-checkout', str(ROOT), str(folder)], check=True)
subprocess.run(['git', '-C', str(folder), 'checkout', '-q', commit], check=True)
say(f'the tests of {commit[:7]}')
bad = [command for engine in options.only for command in ENGINES[engine] if not run(engine, command)]
say(f'{len(bad)} of them failed' if bad else 'All good.')
sys.exit(bool(bad))
