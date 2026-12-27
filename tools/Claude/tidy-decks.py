#!/usr/bin/env python3
"""Tidies the drawings in decks/ after writing some: numbers without needless zeros (1.500 becomes 1.5), then
Prettier. What they look like stays the same.

    python3 tools/Claude/tidy-decks.py
"""
import re, subprocess
from game import ROOT

for file in sorted((ROOT / 'decks').glob('*.js')):
    text = file.read_text()
    tidy = re.sub(r'(\d*\.\d*?[1-9])0+(?=\D)', r'\1', text)
    tidy = re.sub(r'(\d)\.0+(?=\D)', r'\1', tidy)
    if tidy != text:
        file.write_text(tidy)
        print(f'tidied {file.name}')
subprocess.run(['npx', 'prettier@3', '--write', 'decks/*.js'], cwd=ROOT, check=True, capture_output=True)
