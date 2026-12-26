#!/usr/bin/env python3
"""Functions without a comment. Every one should have a line in plain English that says what it's for.
(From Lettersphere, with only the languages that this repo uses.)

    python3 tools/uncommented.py               the whole repo
    python3 tools/uncommented.py js/game.js    only these files or folders

What counts as a comment: one on the lines right above, one at the end of the function's own first
line, or a Python docstring. Functions without a name, such as the ones in `cards.forEach((c) => ...)`,
don't need one. themes/ is left out: it comes from Lettersphere.
"""
import argparse, pathlib, re, subprocess

ROOT = pathlib.Path(__file__).resolve().parent.parent
KEYWORDS = set('if for while switch catch return function else do try with new typeof await super'.split())

# How a function with a name starts: the pattern's first group is the name.
JS = [re.compile(p) for p in (
    r'^\s*(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)\s*\(',
    r'^\s*(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:\([^()]*(?:\([^()]*\)[^()]*)*\)|[A-Za-z_$][\w$]*)\s*=>',
    r'^\s*(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s+)?function',
    r'^\s+(?:static\s+|async\s+|get\s+|set\s+|\*\s*)*([A-Za-z_$][\w$]*)\s*\([^)]*\)\s*\{\s*(?://.*)?$',
    r'^\s+([A-Za-z_$][\w$]*)\s*:\s*(?:async\s*)?(?:\([^()]*\)|[A-Za-z_$][\w$]*)\s*=>',
    r'^(on[a-z]+)\s*=\s*',
)]
PY = [re.compile(p) for p in (r'^\s*(?:async\s+)?def\s+([A-Za-z_]\w*)\s*\(', r'^\s*([A-Za-z_]\w*)\s*=\s*lambda\b')]
STARTS = {'.js': JS, '.mjs': JS, '.html': JS, '.py': PY}


def is_comment(line, python):
    """Is this line (the end of) a comment?"""
    s = line.strip()
    return s.startswith('#') if python else s.endswith('*/') or s.startswith('//')


def has_comment(lines, i, python):
    """Does the function that starts on line i have one?"""
    line = lines[i]
    after = line.split('=>')[-1] if '=>' in line else line
    if re.search(r'\s#\s' if python else r'(?<![:\'"`])//|/\*', after):
        return True
    if python and line.lstrip().startswith(('def ', 'async ')):
        end = i
        while not lines[end].rstrip().endswith(':') and end < len(lines) - 1:
            end += 1  # (its arguments may take several lines)
        if next((n.strip() for n in lines[end + 1:] if n.strip()), '').startswith('"""'):
            return True
    up = i - 1
    while up >= 0 and (not lines[up].strip() or lines[up].lstrip().startswith('@')):
        up -= 1  # (past empty lines and decorators)
    return up >= 0 and is_comment(lines[up], python)


def missing(file):
    """The functions in a file that have no comment: [(line number, the line), ...]."""
    python = file.suffix == '.py'
    lines = file.read_text(encoding='utf8').split('\n')
    found = []
    inside = False  # in a comment that takes several lines, or a script in quotes
    script = file.suffix != '.html'  # (in a page, only what's between its script tags)
    for i, line in enumerate(lines):
        text = line.strip()
        if file.suffix == '.html' and re.match(r'</?script', text):
            script = text.startswith('<script') and '</script>' not in text
        if not script:
            continue
        if python:
            if len(re.findall(r'"""|\'\'\'', text)) % 2:
                inside = not inside
                continue
        elif inside or text.startswith(('/*', '//')):
            inside = '*/' not in text and not text.startswith('//')
            continue
        name = None if inside else next((m[1] for m in (p.match(line) for p in STARTS[file.suffix]) if m), None)
        if name and name not in KEYWORDS and not has_comment(lines, i, python):
            found.append((i + 1, text[:100]))
    return found


def main():
    """List them, file by file, and end with how many there are."""
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument('files', nargs='*', help='only these files or folders')
    asked = args.parse_args().files
    for name in asked:
        if not (ROOT / name).exists():
            args.error(f'{name} is not in the repo')
    names = subprocess.run(['git', '-C', str(ROOT), 'ls-files', '--cached', '--others', '--exclude-standard', '--', *asked],
                           capture_output=True, text=True, check=True).stdout.split('\n')
    total = 0
    for name in names:
        file = ROOT / name
        if file.suffix not in STARTS or name.startswith('themes/') or not file.is_file():
            continue
        found = missing(file)
        total += len(found)
        if found:
            print(f'{name}: {len(found)}')
            print('\n'.join(f'  {n:5d}  {line}' for n, line in found))
    print(f'{total} without a comment')


if __name__ == '__main__':
    main()
