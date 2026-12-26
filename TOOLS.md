# Tools

What's in `tools/` and `tests/`, and when to use it. Run everything from the
repo's own folder.

| When | Run |
|---|---|
| Lettersphere was updated | `node tools/sync-themes.mjs`, then `python3 tools/theme-previews.py` |
| Is there anything new in Lettersphere? | `node tools/sync-themes.mjs --check` |
| Which themes have no handmade deck yet? | `node tools/sync-themes.mjs --list` |
| Something in the game changed | `node tests/rules.mjs`, then `python3 tests/play.py` |
| See every theme and every screen size | `python3 tests/play.py --pictures some-folder` |
| It might be slower now | `python3 tools/speed.py --against main` |
| Code was added | `python3 tools/uncommented.py` |

## What they need

- **Node** 20 or newer, for the `.mjs` ones. Nothing to install with npm.
- **Python 3 with Playwright and Pillow**, for the `.py` ones:

  ```sh
  pip install playwright pillow
  playwright install
  ```

- **git**, for the sync.

---

## sync-themes.mjs: bring in Lettersphere's themes

```sh
node tools/sync-themes.mjs                    # the newest, from GitHub
node tools/sync-themes.mjs ../Lettersphere    # from a copy on this computer
```

Replaces everything in `themes/` with what Lettersphere has now. A copy on this
computer is used just as it is, with changes that aren't committed yet: handy for
trying a scene here before it's finished there.

| Option | What it does |
|---|---|
| `--check` | Changes nothing. Says what differs, and ends with exit code 2 if anything does (0 if not). |
| `--list` | Changes nothing, and doesn't look at Lettersphere. Names the themes that are still on an automatic deck. |

It says which version it found, which themes are new or gone, and how many files
differ. Then:

1. Run `theme-previews.py` (below) for the theme selector's pictures.
2. Run the tests.
3. Commit `themes/` and `img/themes/` together.

**A new theme needs nothing else to work.** It turns up in the theme selector, with
a deck in its own colours. A theme that's gone is dropped: anyone who had it chosen
gets Seaside, like a new player.

**What it copies.** It starts from Lettersphere's `themes.js`, `backgrounds.js` and
`paint-worker.js` and follows their imports, so new scene files there come along by
themselves. The scenes' stylesheets become one file, `themes/themes.css`: without
the parts that style Lettersphere's own pages, but with what `style.css` says about
plain elements, which the scenes rely on (round line ends, for one).
`themes/source.json` notes the version and commit it all came from.

**If it stops**, nothing has been changed, and it says why. The likely reason is
that a scene started using another of Lettersphere's own files: see the next part.
A line starting with `!` is a warning: it finished, but look into it.

### theme-stand-ins/

Three of Lettersphere's files that the scenes ask for, but that belong to its game
and not to the themes. The sync puts these small ones in their place:

| File | What it stands in for |
|---|---|
| `storage.js` | Its settings. The scenes only ask about less motion, so this passes on our own settings. |
| `i18n.js` | Its translations. We show the themes' English names. |
| `native.js` | Its Android and desktop apps. We're a website only. |

To add one, make a file here with the same name as Lettersphere's, holding only what
the scenes use. The sync finds it by itself.

## theme-previews.py: make the theme selector's pictures

```sh
python3 tools/theme-previews.py                 # every theme, a minute or two
python3 tools/theme-previews.py aurora lagoon   # only these
python3 tools/theme-previews.py --missing       # only themes that have none yet
```

Opens the game in a hidden browser, shows each scene, and saves it as
`img/themes/<id>.webp`. The cards on a tile aren't in the picture: the game draws
those, so a change to a deck needs no new pictures.

A picture that comes out nearly the same as the old one is left alone, so running it
without need changes nothing. If a scene changed so little that it's taken for the
same, delete its picture first. A theme that's gone loses its picture.

A theme without a picture still works: its tile shows its background colour.

## speed.py: how smoothly it runs on a slow phone

```sh
python3 tools/speed.py                          # everything, about four minutes
python3 tools/speed.py deal win                 # only these parts
python3 tools/speed.py --themes library,reef    # in these themes, or "all"
python3 tools/speed.py --against main           # and how that branch does
python3 tools/speed.py deal --why               # and what the page is busy with
```

Plays the game in a hidden browser with its processor slowed down 4 times: about a
mid-range Android phone of 2020. It's how Lettersphere is tested too. A line of what it
says:

```
reef   their rain   now   screen 60 fps, 0% late   page 48 fps, 26% late   [61, 55]
```

| What | What it means |
|---|---|
| `screen` | How smoothly things move that the browser moves by itself: the scenes, cards on their way, the win show. This is what players see most. |
| `page` | How often the page itself gets its turn. It matters for what the page does at every frame: a card being dragged, and sparkles. |
| `late` | The share of frames that came over 25 ms after the last one |
| `[61, 55]` | Times the page was held up for over 50 ms (in ms). A tap has to wait that long. |
| `<-- look` | Worth a look. It doesn't have to be wrong. |

The parts: `menu` (at rest, its card, the theme selector, turning to the table and back),
`deal`, `shuffle` (a deal that changes the theme), `play` (drawing and dragging) and `win`.

Two runs of the same thing differ by a few frames per second. So run nothing else at the
time, add `--times 3` for the middle of three runs, and compare with `--against`, which
takes turns between the two versions. A real phone has a graphics chip to draw with, which
isn't used here, so it does better on the screen.

## uncommented.py: functions without a comment

```sh
python3 tools/uncommented.py               # the whole repo
python3 tools/uncommented.py js/game.js    # only these files or folders
```

Lists the functions that have no comment saying what they're for. It should end with
"0 without a comment". Functions without a name don't need one, and `themes/` is
left out.

---

## The tests

### tests/rules.mjs

```sh
node tests/rules.mjs
```

Takes a few seconds and needs no browser. It checks:

- 100,000 random moves against the rules, and that games finish by themselves when
  they can;
- that the solver's deals are whole, and the Daily Deal is the same every time;
- that both suit colours can be read on every theme's cards;
- that our styles and the scenes' share no names. If this fails after a sync,
  rename ours, in `css/game.css`.

### tests/play.py

```sh
python3 tests/play.py                    # everything, about five minutes
python3 tests/play.py menu leaving       # only these parts
python3 tests/play.py --browser webkit   # in Safari's engine (or firefox)
python3 tests/play.py --pictures folder  # also saves pictures
```

Plays the real game in a hidden browser. Each check prints `ok` or `FAIL`, and the
problems are listed again at the end.

| Part | What it checks |
|---|---|
| `animations` | The deal, the flips, the loose drawn cards; undo, hints, the kinds of deal |
| `menu` | The menu, theme selector, options, Daily Deal and statistics |
| `shuffle` | Theme Shuffle: every theme once before any comes back, and what turns it off |
| `leaving` | Going back in the middle of a deal, a turn, finishing and a win |
| `winning` | Finishing, the win show, the next game |
| `loading` | The first moments on a slow line, without the scenes, with less motion; sound |
| `sizes` | The menu, sheets, pop-ups and the longest column there can be, at every screen size |
| `play` | Random taps, drags, undos and reloads at every screen size, checked against the rules |
| `themes` | Every theme shows its scene |

The screen sizes are the ones in `CLAUDE.md`.

With `--pictures` (and the `sizes`, `play`, `winning` and `themes` parts) the folder
gets the board on every theme (`aurora.png`), the menu, its sheets and the board at
every size (`_412x883-menu.png`), and the win show. Look through them after changing
how something looks: the checks don't see everything.

`--browser webkit` is close to Safari but not the same: here it draws no 3D, so
cards turn flat. Try a real iPhone by hand now and then.

The tests and tools reach into the game through `window.game`, which is only there when
the page is opened with `#test` at the end of its address.
