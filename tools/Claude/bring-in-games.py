#!/usr/bin/env python3
"""Brings the games in js/games/ into the real game: steps 1 to 5 of GAMES.md. Klondike runs on the new table and
the new game loop then, and the other games are there, but nothing on the menu leads to them yet (step 6).

    python3 tools/Claude/bring-in-games.py /tmp/together    in a copy of the repo, to try it out
    python3 tools/Claude/bring-in-games.py --here           in the repo itself: once, when the time has come

In the copy, all the tests and tools work as they do here:

    cd /tmp/together
    node tests/rules.mjs && python3 tests/play.py
    python3 tools/Claude/film.py draw uncover glow deal win --against main     does it still look the same, dot by dot?

It stops when it doesn't find what it's to replace, as the page may have changed since. It has done its work, and can
go, when the games are in.
"""
import argparse, os, pathlib, re, shutil

ROOT = pathlib.Path(__file__).resolve().parents[2]


def replace(file, *pairs):
    """Replace each first text of a pair by the second one, once."""
    text = file.read_text(encoding='utf8')
    for old, new in pairs:
        if old not in text:
            raise SystemExit(f'{file.name} has changed: there is no longer\n\n{old}')
        text = text.replace(old, new, 1)
    file.write_text(text, encoding='utf8')


def modules(root):
    """The modules that the page starts with, as tests/rules.mjs counts them."""
    needed = set()

    def follow(file):
        """Add one, and all that it imports."""
        if file in needed:
            return
        needed.add(file)
        for found in re.finditer(r"^(?:import|export)\b[^;]*?'(\.[^']+)'", (root / file).read_text(encoding='utf8'), re.M):
            follow(os.path.normpath(os.path.join(os.path.dirname(file), found[1])))

    follow('js/app.js')
    follow('decks/kit.js')
    return sorted(needed, key=lambda f: (f != 'js/app.js', f))


def bring_in(root):
    """The steps, in this folder."""
    js = root / 'js'
    # 1. the new table and game loop
    replace(js / 'win-show.js', ("from './board.js'", "from './games/table.js'"))
    replace(js / 'app.js',
            ("import { makeBoard, drawArt, sizeBoard, dealing, isClear } from './board.js';\nimport * as Game from './game.js';",
             "import { drawArt, sizeBoard, dealing, isClear } from './games/table.js';\nimport * as Game from './games/play.js';"),
            ('makeBoard();\n', ''),
            ("sizeBoard();\naddEventListener('resize', sizeBoard);\nGame.start(page);", "Game.start(page);\naddEventListener('resize', sizeBoard);"),
            ("await import('./board.js')", "await import('./games/table.js')"),
            # 2. what the page says about a game
            ('Game.stats[S.draw]', 'Game.statsOf(S)'),
            ('`Draw ${S.draw}: ${st.won} won of ${st.played}.`', '`${Game.titleOf(Game.R, S.option)}: ${st.won} won of ${st.played}.`'))
    replace(js / 'menu.js',
            ("import { stats, inProgress, waiting, today, S } from './game.js';",
             "import { chosenFor, stats, inProgress, waiting, titleOf, today, R, S } from './games/play.js';\nimport { kindOf } from './games/index.js';"),
            ("  const draw = Settings.get('draw');\n  const [play", '  const [play'),
            ("  const which = waiting() && S.daily ? 'Daily Deal' : `Draw ${waiting() ? S.draw : draw}`;",
             """  const which =
    waiting() && S.daily
      ? 'Daily Deal'
      : titleOf(R, waiting() ? S.option : chosenFor()).replace('Klondike, ', '');"""),
            ('stats.daily[`${today()}-${draw}`]', 'stats.daily[`${today()}-${kindOf(R, chosenFor())}`]'),
            ("import { Settings } from './storage.js';\n", ''))
    # 4. what nothing asks for any more
    for name in ('js/board.js', 'js/game.js', 'js/deals.js', 'js/solver-worker.js', 'js/games/try.js', 'games.html'):
        (root / name).unlink()
    # 3. the page: the new styles, and all the modules it starts with now
    page = root / 'index.html'
    replace(page, ('href="css/game.css" />\n', 'href="css/game.css" />\n    <link rel="stylesheet" href="css/games.css" />\n'))
    links = re.compile(r'(?:    <link rel="modulepreload" href="[^"]+" />\n)+')
    text = page.read_text(encoding='utf8')
    page.write_text(links.sub(''.join(f'    <link rel="modulepreload" href="{m}" />\n' for m in modules(root)), text, count=1), encoding='utf8')
    # 5. the old test, which asks the table where its columns are
    replace(root / 'tests/play.py', ('{ x: g.tabX(i), y: g.tabY }', 'g.tab[i]'))


def main():
    """Make the copy, unless it's for real."""
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument('folder', nargs='?', type=pathlib.Path, help='for the copy: a folder that is not there yet')
    args.add_argument('--here', action='store_true', help='in the repo itself')
    options = args.parse_args()
    if options.here == bool(options.folder):
        args.error('either a folder for a copy, or --here')
    if options.folder and options.folder.exists():
        args.error(f'{options.folder} is there already')
    root = ROOT if options.here else pathlib.Path(shutil.copytree(ROOT, options.folder))
    bring_in(root)
    print(f'Done in {root}')


if __name__ == '__main__':
    main()
