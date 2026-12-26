# Atmospheric Solitaire

Klondike solitaire in front of living, animated scenes. It runs in a web browser: plain HTML, CSS and JavaScript, with no build step.

The game engine started in [Awesome Solitaire](https://github.com/dannyhand/AwesomeSolitaire), and the scenes come from [Lettersphere](https://github.com/dannyhand/Lettersphere).

## Running

Serve the folder and open it (modules don't load from a plain file):

```sh
python3 -m http.server
```

## Updating the themes

After each Lettersphere update:

```sh
node tools/sync-themes.mjs            # the newest from GitHub
node tools/sync-themes.mjs ../Lettersphere   # or from a copy on this computer
node tools/sync-themes.mjs --check    # only say whether there's anything new
```

It replaces `themes/`, says what's new, and notes the version in `themes/source.json`. A new theme gets a deck in its own colours straight away. Add `--list` to see which themes don't have a handmade deck yet.

## Tests

```sh
node tests/rules.mjs     # rules, solver, and that every deck can be read
python3 tests/play.py    # plays it in a browser (needs Playwright)
```

## Credits

- Card sound: ["card-slide" by bapttx](https://freesound.org/s/843344/) (Freesound), CC0 1.0
- Font: [Outfit](https://github.com/Outfitio/Outfit-Fonts), SIL Open Font License (`fonts/outfit-LICENSE.txt`)
