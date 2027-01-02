# Tools

What's in `tools/` and `tests/`, and when to use it. Run everything from the
repo's own folder. `tools/Claude/` is mostly of use to Claude: see
[the last part](#toolsclaude).

| When | Run |
|---|---|
| Lettersphere was updated | `node tools/sync-themes.mjs`, then `python3 tools/theme-previews.py` |
| Is there anything new in Lettersphere? | `node tools/sync-themes.mjs --check` |
| Which themes have no handmade deck yet? | `node tools/sync-themes.mjs --list` |
| See the decks | `python3 tools/deck-sheet.py` |
| A deck changed, and Lettersphere's Gallery should have it too | `node tools/export-cards.mjs ../Lettersphere` |
| A deck needs another lettering | `python3 tools/make-letters.py` |
| The icon was changed (`icon.svg` or `favicon.svg`) | `python3 tools/make-images.py icon` |
| The game doesn't look like its link preview and screenshots any more | `python3 tools/make-images.py preview screenshots` |
| Something in the game changed | `npm test`, or only the tests for what changed: `node tests/rules.mjs` and `python3 tests/play.py` for the page, themes and decks, `node tests/games.mjs` and `python3 tests/play-games.py` for the games, the picker and Help |
| How cards are tapped, dragged or moved changed, or before a release | `python3 tools/Claude/play-through.py --touch`, `python3 tools/Claude/monkey.py` and `python3 tools/Claude/lost-taps.py`, which play for longer |
| How the game is saved and updated changed (`sw.js`, `js/offline.js`) | `python3 tests/offline.py` |
| The server's settings changed (`.htaccess`) | `python3 tests/server.py` |
| Global Stats changed (`api/`, `js/counting.js`, `js/global-stats.js`) | `python3 tests/global.py` |
| A version was uploaded | `python3 tests/server.py beta`, or `live` for the game itself |
| A text changed, or a language was added | `node tools/proofread.mjs --since main` to read it in every language, `node tests/texts.mjs`, then `python3 tools/Claude/languages.py out.png` to see how it looks |
| See every theme and every screen size | `python3 tests/play.py --pictures some-folder` |
| It might be slower now | `python3 tools/speed.py --against main` |
| Code was added | `python3 tools/uncommented.py` |
| Try the Android app on a phone before a release | `python3 tools/android.py out --test`, and with `--play` as the one from Google Play |
| Try the desktop app on this computer | `python3 tools/desktop.py --run` |
| The game doesn't look like its pictures on Google Play any more | `python3 tools/play-store.py some-folder` |
| Make the zip to upload without a release | `python3 tools/website.py` |

## What they need

- **Node** 20 or newer, for the `.mjs` ones. Nothing to install with npm.
- **Python 3 with Playwright and Pillow**, for the `.py` ones:

  ```sh
  pip install playwright pillow
  playwright install
  ```

  When Safari's engine quits as soon as the game loads ("Target page, context or browser has been closed"), and with an older version
  of the game too, it's the computer's own drawing software: put `GALLIUM_DRIVER=softpipe` before the command.

- **git**, for the sync and the zip.
- **Apache**, only for `server.py` without `beta` or `live`: `sudo apt install apache2 libapache2-mod-php php-sqlite3`.
- **PHP with SQLite**, only for `tests/global.py`: `sudo apt install php-cli php-sqlite3`.
- **Java 21, numpy and two parts of Google's Android SDK**, only for `android.py`: the top of that file says
  where they come from.
- **Rust, and what [Tauri asks for](https://tauri.app/start/prerequisites/)**, only for `desktop.py`.
- **npm and two more Python packages**, only for `make-letters.py` and `font-sheet.py`:
  `pip install fonttools brotli`.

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
The themes' names come along in every language that Lettersphere has, as `themes/names/es.js` and so on.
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
| `i18n.js` | Its texts. The scenes only ask for the themes' names, so this passes on our own `tr()`, which finds them in `themes/names/`. |
| `native.js` | Its Android and desktop apps. The themes only say their colours for a phone's bars, so this passes on our own `js/native.js`. |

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

## deck-sheet.py: pictures of the decks

```sh
python3 tools/deck-sheet.py                     # every handmade deck
python3 tools/deck-sheet.py seaside library     # these, handmade or not
python3 tools/deck-sheet.py midnight --light    # with Light cards on
python3 tools/deck-sheet.py midnight --close    # only the back, an ace and the court, very big
python3 tools/deck-sheet.py midnight --court    # the jack, the queen and the king in all four suits
python3 tools/deck-sheet.py midnight --cards 2D 2H 2S 2C    # these cards, as big as those
python3 tools/deck-sheet.py seaside reef --row  # one picture for all, with a row for each: to show a batch
```

One picture for each deck, in front of its scene: the cards big and small, the ghost
cards, and some columns as big as on a phone. It says where it saves them (`--out` for
another folder). For drawing a deck: look at it after every change, up close too.

## export-cards.mjs: the cards for Lettersphere's Gallery

```sh
node tools/export-cards.mjs ../Lettersphere           # every theme, into gallery/cards/
node tools/export-cards.mjs ../Lettersphere --check   # is any of them out of date there?
node tools/export-cards.mjs --out some-folder reef    # only these, anywhere
```

Makes a file of each theme's cards, `<id>-cards.js`: the back, and the ace, jack, queen and king
of every suit. A file works by itself in any project, as the comment at its top says: it has no
stylesheet, and imports nothing. (The game's cards share their code, letters and colours. The
export writes all of it into the file, and makes attributes of the classes in `css/game.css`.)

The files are never changed by hand. After changing a deck, run it again, and open a pull request
in Lettersphere. A deck that uses a new class stops it, and so does one that has a `paper`, until
it's drawn in `PAPERS` there.

`python3 tools/Claude/export-matches.py` compares the exported cards with the game's own.

## make-letters.py: the decks' lettering

```sh
python3 tools/make-letters.py          # all of them
python3 tools/make-letters.py round    # only these
```

Makes the files in `decks/letters/`: the ranks A to K in each lettering, taken from free
fonts and written down as drawings. That way they look the same in every browser, and the
game needs no font files for them. (Circuit draws its own, as a segment display. From a font
made of folded strips, like Origami's, every second strip is written down by itself, so that
it can be lighter. And of a rough one, like Stone's, the dents that nobody can see are left out:
that made its file five times as small.) It's only needed for a new one: give it a line in `SETS`
in the script (any font on [Fontsource](https://fontsource.org) with the SIL Open Font
License), and add the font to the credits in `README.md`.

## make-images.py: the icon, the link preview and the screenshots

```sh
python3 tools/make-images.py                # all of them, in a minute
python3 tools/make-images.py icon           # only the icon, in every size
python3 tools/make-images.py preview        # only the picture that goes with a shared link
python3 tools/make-images.py screenshots    # only those that show the game before it's installed
```

Never change the pictures themselves: they're all made by this.

**The icon** is two drawings: `icon.svg`, and `favicon.svg`, a simpler one with a larger spade that's
clear in a browser's tab. After a change to one of them:

| File | From | What it's for |
|---|---|---|
| `favicon.ico` (16, 32 and 48 px) | `favicon.svg` | Tabs in browsers that don't take an `.svg` |
| `img/apple-touch-icon.png` (180 px) | `icon.svg` | An iPhone's home screen |
| `img/icon-maskable-192.png`, `-512.png` | `icon.svg` | Android's home screen |
| `img/icon-192.png`, `-512.png` | `icon.svg` | Everywhere else, with round corners |
| `desktop/src-tauri/icons/` | `icon.svg`, and `favicon.svg` where it's small | The desktop apps |

Phones cut their own shape out of the middle three, a circle for example, so those fill the whole
square. That's why only the card reaches into the corners of `icon.svg`, and why all of the spade is
within 204 of its middle (of 256): keep to that when you change it.

Browsers aren't the only ones that draw these two. File managers and other apps do as well, and many of
them know much less of SVG: once, some showed an empty card. So they're written in the plainest way
(`icon.svg` says how, and `tests/rules.mjs` checks it). After a change to the spade, run
`python3 tools/Claude/icon-holes.py` first, and look at `tools/Claude/icon-sheet.py` after any change.

**The link preview**, `img/link-preview.jpg`, shows five scenes and a card from each one's deck.
`SLICES` in the script says which. It has to stay under 300 KB, as some apps don't show larger ones.

**The screenshots** in `img/screenshots/` are of real games, always the same ones, played by the
game's own hints. `SCREENSHOTS` in the script says which, and `manifest.webmanifest` lists them too,
with their sizes and what's on them.

## play-store.py: the game's page on Google Play

```sh
python3 tools/play-store.py some-folder            # all the pictures, in two minutes
python3 tools/play-store.py some-folder graphic    # only these: icon, graphic, phone or tablet
```

The icon, the feature graphic, and screenshots for phones and tablets, in the sizes that Google asks for. They show the
app from Google Play, whose menu has no banner. The top of the
script says which themes and games are on them. Danny uploads them in Play Console, so they aren't in the repo.

**`play-store.md` has the texts**, in every language, the answers to Google's questions about the game, and how to set up All Themes, the one
thing for sale. `tests/texts.mjs`
checks their lengths, that every game is named, and the numbers of themes. Change what's there when the game does, and the
privacy page (`privacy/index.html`) too if it ever sends anything.

## speed.py: how smoothly it runs on a slow phone

```sh
python3 tools/speed.py                          # everything, about four minutes
python3 tools/speed.py deal win                 # only these parts
python3 tools/speed.py --themes library,reef    # in these themes, or "all"
python3 tools/speed.py --against main           # and how that branch does (as it is on GitHub)
python3 tools/speed.py deal --why               # and what the page is busy with, most of all in its longest task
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
`pages` (choosing a game, Help, and the calendar), `deal`, `shuffle` (a deal that changes the theme, and choosing
games that do), `play` (drawing and dragging), `saving` (dealing while the game saves itself, as on
a first visit) and `win`. It plays Klondike: `games-speed.py` ([below](#toolsclaude))
does the same for the other games.

Two runs of the same thing differ by a few frames per second. So run nothing else at the
time, add `--times 3` for the middle of three runs, and compare with `--against`, which
takes turns between the two versions. A real phone has a graphics chip to draw with, which
isn't used here, so it does better on the screen.

Add `--sharp 2` after an import that changed `themes/js/slim.js`, or drawings with `--dots`: on an ordinary screen that
does nothing, and on a phone's it paints them at the start of a scene or a win.

## website.py: the zip to upload

```sh
python3 tools/website.py                # in the folder you're in
python3 tools/website.py some/folder    # in that one
```

Puts all that belongs on the website into `AtmosphericSolitaire-v0.1.0-web.zip`, in a folder
`solitaire/` that can be copied to the server as it is: everything but
`tools/`, `tests/`, the `.md` files, `package.json` and the files that start with a dot, apart from
`.htaccess`. What isn't committed yet is in it too. GitHub makes the same zip for every release
(`.github/workflows/release.yml`), and `README.md` says how to upload it.

The zip has one file more than the game: `files.json`, with a sum of what's in each of the others. Players' devices see
from it which files are new, and fetch only those (`sw.js`). **So upload the whole folder**: with files changed by hand
beside an old list, a new version still gets there, but slowly.

The tests ask it for the game's files as well, so a new kind of file that doesn't belong on the
website has to be left out here, in `files()`.

## android.py: the Android app

```sh
python3 tools/android.py out          # what the release makes: an .apk for GitHub and an .aab for Google Play
python3 tools/android.py out --test   # only an .apk to try on a phone
python3 tools/android.py out --test --play    # the same, but as the app from Google Play, with locked themes
```

Puts the game's files in a new Android project (Capacitor's), with our own screen from `native/android/`
and the icons, and builds it. The first time takes a few minutes more, as Gradle has a lot to download.
Nothing of the project stays, unless `--project` gives it a folder.

The `--test` one is called "Solitaire test", and goes on a phone beside the real one, with saved games of
its own. It's signed with a key made for it, in `~/.android/`: on another computer that's another key,
and then the last test has to be removed from the phone before the next one goes on. Without the
real key, which only GitHub has, the other two aren't signed.

With `--play` nothing can really be bought: `tools/Claude/store-stand-in.js` stands in for Google's store there, as in the tests.
Buying works at once and costs nothing, and the themes stay open until the app's data is cleared. The real billing only works in
an app that was installed from Google Play, a testing track included: `tools/play-store.md` says how to set that up.

What the app does differently in the game is in `js/native.js`, and `python3 tests/play.py app` tries it, with a
stand-in for the phone.

## desktop.py: the Windows, macOS and Linux apps

```sh
python3 tools/desktop.py out      # the installers and a portable zip, for the kind of computer it runs on
python3 tools/desktop.py --run    # only the program itself, and starts it
```

The game's files in a window of Tauri's, which uses the web view that the system has. `desktop/` holds what's ours in it:
the window's settings (`src-tauri/tauri.conf.json`), the little that the program does itself (`src-tauri/src/main.rs`),
and `shim.js`, which goes in the page and asks the program to open links and to fill the screen. Each system's app can only
be made on that system, so the release has GitHub do it on all three. To try that without a release, start the workflow by hand
on the branch (Actions > Release > Run workflow): the apps are then on the run's page. The first time takes some ten minutes,
as Rust builds everything the window needs.

`python3 tests/play.py desktop` tries what's different in the game, with a stand-in for the window, and
`tools/Claude/desktop-look.py` the real app, on Linux.

## app-files.mjs: the game's files for the apps

```sh
node tools/app-files.mjs some-folder              # for Android
node tools/app-files.mjs some-folder --desktop    # with desktop/shim.js in the page
```

`android.py` and `desktop.py` run it. It empties the folder first. **A new file or folder that isn't part of the game** has to be
left out in it, as in `website.py`.

## proofread.mjs: the texts in every language

```sh
node tools/proofread.mjs --since main     # what's new or has changed, compared with main as it was last fetched
node tools/proofread.mjs canfield say     # those that belong to these: the part of a text's key before the first dot
node tools/proofread.mjs                  # all of them
node tools/proofread.mjs --list fil       # a numbered list in one language, below the English, to send to somebody who speaks it
```

Prints each text of the game with all the languages below each other, for somebody who speaks them to read over.
They're in `js/i18n/`, and `js/i18n.js` says how they work.

## uncommented.py: functions without a comment

```sh
python3 tools/uncommented.py               # the whole repo
python3 tools/uncommented.py js/games      # only these files or folders
```

Lists the functions that have no comment saying what they're for, also those in the scripts that
the Python files have in quotes. It should end with "0 without a comment". Functions without a name
don't need one, unless the browser or a timer calls them and they take more than three lines. And
`themes/` is left out, as it comes from Lettersphere.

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
- that both suit colours can be read on every theme's cards, and nothing is missing from
  the handmade decks;
- that `index.html` lists all the modules the game starts with, and that all it links to is there.
  If this fails after adding a module, add it there;
- that the icon has nothing in it that only browsers can draw;
- that `export-cards.mjs` can make a whole file of every theme's cards;
- that `sw.js` finds every file of the game, to save it on the device. If this fails, a file is
  missing that some other one names, or `REST` in `js/offline.js` should name one;
- that our styles and the scenes' share no names. If this fails after a sync,
  rename ours, in `css/`.

### tests/texts.mjs

```sh
node tests/texts.mjs
```

Takes a moment and needs no browser. It checks the texts in `js/i18n/`:

- that all of those that the code and the page ask for are there, and none is left over;
- that every other language has all that the English has, with the same names to fill in, the same
  numbers, and a form for one and for more where the English has that;
- that every theme has a name in every language. If this fails after a sync, Lettersphere doesn't have
  it yet.

For another language it needs to know the numbers as words: add them to `WORDS` in it.

### tests/games.mjs

```sh
node tests/games.mjs                 # all of them, about two minutes
node tests/games.mjs spider golf     # only these games
node tests/games.mjs --times 20      # with 20 times as many games and deals, which takes as much longer
```

What `rules.mjs` is for Klondike, for every game, also without a browser. It checks:

- positions made by hand, and 150,000 random moves, together with a referee: `tests/referee.mjs` has the
  rules and the points of every game a second time, written down without looking at the first. It plays
  along, and both have to agree about everything;
- that any saved game can be gone on with, and that one that's damaged in any way isn't;
- that the solver's wins can be played, it wins whatever a simple player does, it never calls a deal lost
  that can be won, and it never takes two positions for the same that aren't;
- the deals: whole, winnable or easy as asked, the same Daily Deal every time (and still those that players had: `DAILY_DECKS`), and what there is when the
  solver finds none or fails;
- that hints win every deal that was made to be won, from its first move, and never go round in circles;
- that the way back to where a game could still be won is found, and that a way to win can be kept;
- that every game has instructions, and that the numbers in them (in English) are what the rules do;
- where every card goes at every screen size, clear of the bar and the other piles.

### tests/play.py

```sh
python3 tests/play.py                    # everything, about five minutes
python3 tests/play.py menu leaving       # only these parts
python3 tests/play.py --browser webkit   # in Safari's engine (or firefox)
python3 tests/play.py --pictures folder  # also saves pictures
python3 tests/play.py sizes --sizes 256x560,740x360 --languages vi    # only at these sizes and in these languages
```

Plays the game in a hidden browser: Klondike, and all of the page but the picker and Help.
Each check prints `ok` or `FAIL`, and the problems are listed again at the end.

| Part | What it checks |
|---|---|
| `animations` | The deal, the flips, the loose drawn cards; undo, hints, the kinds of deal |
| `menu` | The menu, theme selector, options and their links, Daily Deal and statistics |
| `languages` | The device's language or the chosen one; changing it changes every word at once; and no word is written anywhere but in `js/i18n/` |
| `deals` | Winnable deals only, Baby Mode, both off; which deals stay when that changes; and a solver that doesn't answer, or fails |
| `shuffle` | Theme Shuffle: every theme once before any comes back, also after it was off for a while; each game starts in Seaside, and its cards keep the theme they were dealt in |
| `decks` | The handmade decks: the backs are the same upside down, nothing sticks out of a card or from under the next one, no J or Q hangs too low, the 52 cards are put together in a moment, and nobody sees the automatic deck first |
| `leaving` | Going back in the middle of a deal, a turn, finishing and a win |
| `winning` | Finishing, the win show, the next game; a win while Help is open |
| `loading` | The first moments on a slow line, without the scenes, with less motion; sound |
| `favorites` | The hearts in the theme selector: showing only those themes, and Theme Shuffle with only those |
| `backup` | Saving to a file, loading it on another device, saying no, files that are something else or full of nonsense, and no room |
| `calendar` | The calendar of the Daily Deals: the days won, days in a row, going through the months, playing an earlier day's, and weeks that begin on Monday |
| `app` | The Android app, with a stand-in for the phone: Back, leaving, new versions, the phone's bars and vibration |
| `store` | The app from Google Play: every page and pop-up is searched for links to other sites, and only the privacy policy may be there (which then leads nowhere either); that the other versions still have theirs; and how the menu looks without its banner |
| `unlock` | The app from Google Play, with a stand-in for its store: which themes are locked, looking at one, buying All Themes, changing one's mind, paying later, restoring, no store, Theme Shuffle and favorites, all of it at every size in every language; and that the other versions have no locks |
| `desktop` | The desktop apps, with a stand-in for their window: links, full screen, new versions for each system, and no vibration |
| `sway` | A card that's carried: it hangs from the finger by the same spot, leans by how fast and which way that goes, and comes to rest; not with less motion |
| `reading` | Every text of the menu, the pop-ups, the picker and Help can be told from what's behind it, in every theme; which themes have a banner of their own; and that the menu has no colours in Monochrome, and no light but red in Night Red |
| `sizes` | The menu with its banner, sheets, the options' footer, pop-ups, all the short messages and the longest column there can be, with every rank in it readable, at every screen size in every language; and that all is clear of a phone's notch |
| `windows` | The menu in windows of all heights, in every language and with every kind of banner: a browser's bars take some of a phone's screen, and on a computer a window can be anything |
| `play` | Random taps, drags, undos and reloads at every screen size, checked against the rules |
| `themes` | Every theme shows its scene and plays its win, on a screen as sharp as a phone's, and a hint glows in each |

The screen sizes are the ones in `CLAUDE.md`.

With `--pictures` (and the `sizes`, `play`, `winning` and `themes` parts) the folder
gets the board on every theme (`aurora.png`), the menu, its sheets and the board at
every size in every language (`_412x883-es-menu.png`), and the win show. Look through them after changing
how something looks: the checks don't see everything.

`--browser webkit` is close to Safari but not the same: here it draws no 3D, so
cards turn flat. Try a real iPhone by hand now and then.

### tests/play-games.py

```sh
python3 tests/play-games.py                    # everything, about half an hour
python3 tests/play-games.py picker helping     # only these parts
python3 tests/play-games.py --games golf       # only these games
```

The same for the games: from choosing them in the picker to winning them. It has the same
options, `--browser` and `--pictures`, and `--games golf,yukon` keeps to those.

| Part | What it checks |
|---|---|
| `picker` | Choosing a game, at every screen size in every language, also with all of them in progress and the longest texts there can be |
| `helping` | Help opens at the right game, from the menu, the picker and the table; its buttons and links; that nothing is cut off, at every size in every language |
| `statistics` | A column for each kind there is of a game, at every size in every language |
| `notch` | The picker, Help and every game's table are clear of a phone's notch |
| `play` | Taps, drags, undos and reloads in every game at every size, checked against the rules |
| `aiming` | Cards let go not quite where they belong, and a finger that slips in a tap |
| `passing`, `doubling` | A tap on a card that's on its way, and a double tap: which card is meant |
| `holding` | A card that's held while a move is taken back, or while the phone turns |
| `flying` | Cards on their way go over all the others: let go where they can't stay, moved, drawn or taken back. And with less motion, every card of a new deal lies on the ones below it at once |
| `pairs`, `spider`, `canfield`, `hole` | What's special about the games with pairs, and about Spider, Canfield and Black Hole |
| `keeping` | Each game keeps its place, its choices and its statistics while others are played; and games that share a place in the picker |
| `hints` | What glows for a hint, and what's said when no win is sure, when nothing helps, and when a game can't be won any more |
| `wayback` | In every game, when it can't be won any more: going back to where it could be, and keeping the way to win when the game is closed. And tapping what a hint shows |
| `solving`, `winning` | Every game played to its end by hints; the win show; the next deal |
| `finishing` | The Finish button, and that the win counts when the game is left or closed in its last moment |

Both browser tests ask `tests/fits.py` whether every button is big enough for its words. It
measures the words themselves, as browsers don't agree on when something runs over.

### tests/global.py

```sh
python3 tests/global.py                       # about three minutes
python3 tests/global.py server                # only this part: server, game, apps or page
python3 tests/global.py --browser webkit      # in Safari's engine (or firefox)
python3 tests/global.py page --pictures DIR   # also saves pictures, at every size in every language
python3 tests/global.py --serve               # with made-up totals, to look at the page yourself
```

Global Stats, with a PHP of this computer and a database in a folder of its own. Nothing here gets to the real server.

| Part | What it checks |
|---|---|
| `server` | What's counted and when, each message once, what's turned away, no floods from one address, and that no address is kept |
| `game` | A player's deals from the first move to the server: won, abandoned, begun again, without a connection, with an answer that gets lost, turned off, and from before there was this |
| `apps` | The apps send to the website, and nothing but what the privacy page says |
| `page` | The page at every size in every language, its numbers, its switch, and no connection |

### tests/offline.py

```sh
python3 tests/offline.py                     # about two minutes
python3 tests/offline.py --browser webkit    # in Safari's engine (or firefox)
python3 tests/offline.py --moments           # when sw.js changed, and not only a text in it: 4 minutes
```

Plays the game from the copy that it saves on the device (`sw.js` and `js/offline.js`). It runs its
own copy of the site, so it can switch off the connection and upload new versions. It checks:

- that all of the game is saved, and can be played without a connection, with any theme and in any
  language;
- that a new version comes by itself, all of it at once, but never in the middle of a game;
- that only what's new is asked for when the website has its list of sums (`files.json`), and that a list that
  doesn't go with the files does no harm;
- that a page that stayed open looks for a new version when the player comes back to it;
- that nothing changes when an upload goes wrong, and that an upload that's still going on comes
  whole;
- that nothing makes the game load itself again and again;
- that players get to the game's new address if it moves;
- that what the site's other pages save is left alone;
- that the game and its beta, inside the game's own folder, leave each other alone, and that what's
  uploaded to the beta shows at once;
- that the pictures that the manifest and the link preview name are there, in the sizes they say.

`--moments` loads the game at every kind of moment after `sw.js` changed, up to 8 seconds, and checks
that it always comes up. (Once it didn't: in Chrome, the page waited for ever.)

### tests/server.py

```sh
python3 tests/server.py          # on an Apache of its own, which it starts
python3 tests/server.py beta     # the real beta: atmosolitaire.com/beta/solitaire
python3 tests/server.py live     # the real game: atmosolitaire.com
```

What `.htaccess` has the web server do, for the game and its beta. It takes a few seconds, and checks:

- that every file is there, as it is here. So for the real ones, go to the version that's up there
  first: `git checkout v0.1.0`;
- that each comes compressed where that helps, and isn't sent again to a browser that has it. (Apache
  gets that wrong by itself: without a line in `.htaccess`, every player would fetch 1.3 MB a day for
  nothing);
- that a file is known by what's in it, and not by when it was uploaded, so that after an upload,
  players only fetch what's new;
- that dannyhand.us/solitaire, www and http lead to the same page at https://atmosolitaire.com;
- that search engines leave the beta out;
- that Global Stats can be reached and has its folder on the server.

The tests and tools reach into the game through `window.game`, which is only there when
the page is opened with `#test` at the end of its address.

---

## tools/Claude/

Scripts that Claude made for itself and will want again: mostly ways to see and measure
things without a phone in hand. `--help` says more about each. They share `game.py`, which
opens the game in a hidden browser: build new ones on that.

| Script | What it's for |
|---|---|
| `all-tests.py /tmp/tests` | Every test there is, in all three browser engines, on a copy of the last commit, so that the files can be changed meanwhile. In the background, as it takes hours: `summary.txt` in that folder says how it goes. `--only webkit` for one engine. |
| `play-through.py --touch` | Plays whole games like a person, from the picker to the win: with a finger or a mouse, with all the animations, and with what people do in between, such as leaving for the menu or turning the phone. A minute or two for each game. `--size 740x360` and `--browser webkit` for others. |
| `monkey.py --rounds 10` | Taps, drags, keys and buttons in any order, as fast as they come, in all the games and pop-ups: is every card still where it belongs, and does the game never get stuck? `--slow 6` does it with a slowed-down processor. When something's wrong, it says what it did just before. |
| `lost-taps.py russian --rounds 20` | Does every tap and drag do what it should, also when the device is busy? Hundreds of them, in every game or only these. When one does nothing, it shows what the browser saw: where the finger was, which cards lay there and how high, and whether the same works a moment later. For what the tests find only now and then. `--version main` for another version. |
| `store-stand-in.js` | Not a script to run: it stands in for Google Play's store, in `tests/play.py unlock` and in the app of `android.py out --test --play`. `window.standIn` says what happens when something is bought. |
| `real-billing.py` | Does `js/purchases.js` get along with the real billing plugin, and not only with that stand-in? It takes the plugin from npm, and stands in for Google: buying, changing one's mind, paying later, another phone, no connection. For after a change there, or a new version of the plugin. |
| `desktop-look.py some.AppImage look.png` | The real desktop app, on Linux: opens it on a screen that isn't there, plays a little, and says whether there was sound and which link it opened, with pictures. |
| `mistakes.mjs golf` | Would the tests notice a mistake in a game's rules? Makes one after another in a copy, and lists those that they don't notice. For after adding a game. |
| `film.py deal run` | Stills of an animation at exact moments, as one picture: a way to see how it moves. `--against main` says whether every dot is still where it was, for changes that shouldn't show. `--video` also makes a video of it, at its own speed and then four times slower. `--help` lists the films there are, for every game. |
| `games-speed.py spider` | `speed.py` for the other games. `--solver` says how long the solver takes on a slow phone. |
| `odds.mjs golf` | How many of 1,000 random deals can be won, how many are easy, and how long the solver takes. For a new game, and for the table in `GAMES.md`. |
| `tune.mjs forty-thieves` | Looks for better numbers in a game's `rate`, so that the solver wins more deals. For a new game, when `odds.mjs` says that it doesn't win many. |
| `way-back.mjs` | How long it takes to find where a lost game could still be won, and how many moves back that is. For changes to the hints or the solver. |
| `same-answers.mjs` | Does the solver still answer the same as on `main`: Daily Deals, hints and ways to win? For after a change to what the games share that should make no difference. |
| `spare-deals.mjs golf` | Finds a game's own easy deals (`spares` in its file), which it has for when the solver has none to give |
| `phone-page.mjs /tmp/phone` | A small copy of the game with one theme, which Claude can publish as a private page to try on a real phone |
| `try-phone-page.py /tmp/phone` | Does that copy work, before it's published: in each language, all its pages, and every game to a win? |
| `scenes-match.py ../Lettersphere` | After a sync: does every scene look here as it does there? |
| `wins.py out.png meadow glacier` | After a sync: wins as they really go, with the scenes' own effects behind the cards |
| `leaks.py` | Does the game use more and more memory the longer it's played, also when going from game to game? |
| `stress.py` | Does the game make a browser crash? Repeats one action in many short runs, also in another version or without some styles, to find what does it. |
| `update-time.py` | How long it takes on a phone's line until a player sees a new version, and how many files are asked for. For changes to `sw.js`; `--as-now` for an old version that updates itself as the files here do. |
| `first-visit.py` | How long a new player waits on a phone's line, and how much is fetched. And how long it takes the next time, when the game comes from the copy that it saved. |
| `fresh-copy.py main` | Does a fresh copy from GitHub work in three browsers, at the top of a site and as the beta inside it? For before a release. |
| `phones.py out.png menu reef:spider help` | Screens side by side as on a phone, to show how it's coming along. `--across 3` for three in a row, `--language es` for another language. |
| `tables.py out.png scorpion --moves 40` | The tables of any games at all ten sizes, also in the middle of a game, for a left hand (`--left`) or in other themes: for a new game, or when cards lie in other places |
| `languages.py out.png --size 256x560` | Every screen that has words on it, with a row for each language and the longest numbers there can be: do they fit, and do they look right? `--tight` lists the buttons whose words come close to their edges, at every size. `--theme neon` shows them in another theme, `--browser webkit` in another engine. |
| `same-words.py` | Do all the screens still say the same as on `main`, in every language, also to a screen reader? For after moving texts or parts of the page around. |
| `readable.py --themes haunted` | Can every text be read, on the menu, the table and all the pop-ups, whatever the scene has behind it? It measures how far each letter stands out, and lists those that don't enough. `--part '#banner' --style '…' --each` tries out a style on a part of the page first, as [below](#how-much-of-the-scene-the-banner-lets-through). It's Lettersphere's, made to fit. Needs numpy. |
| `every-theme.py out.png '#banner'` | A part of the page in every theme, side by side: whatever a CSS selector finds, on the menu, on the table (`--table`) or after pressing a button. For a change that has to look good in all of them. |
| `windows.py out.png 375x553 --against main` | The menu in windows of any size, side by side, and how it was before. `tests/play.py windows` says whether it all fits; this is for whether it looks good. |
| `deck-sizes.py pics aurora lantern` | These decks on the table at each of the ten sizes, with the longest column and the whole court. `--light` for light cards. |
| `icon-sheet.py out.png` | The icon wherever players see it: as three browser engines and five other programs draw it, in the shapes phones cut, at its smallest, and in the tab of real windows. For after a change to it. |
| `icon-holes.py` | After a change to the spade in the icon: works out the card's larger hole and where its waves stop, and writes that into both drawings |
| `scenes.py out.png haunted pharaoh` | Before drawing a deck: the scenes by themselves, without the game in front, on a screen of any size, or with `--part` only parts of them, up close |
| `font-sheet.py out.png piedra:400 kanit:700` | Fonts to choose a deck's lettering from, at the sizes of real cards |
| `deck-letters.py out.png tavern stone` | The ranks of decks, large and as small as on the narrowest phone: can they all be told apart? |
| `deck-faults.py out.png museum` | When `tests/play.py decks` finds something: the backs, with what isn't the same upside down in magenta, and how near the court comes to the edges |
| `vietnamese-font.py` | Makes `fonts/lexend.woff2`, the font for Vietnamese, from Lexend, with only the letters and weights that the game needs. |
| `export-matches.py` | Do the cards that `tools/export-cards.mjs` makes look the same as the game's, dot by dot? `--browser webkit` or `firefox` for the other engines. |
| `suits-clear.py` | Does the suit on every jack, queen and king stand clear of the rest of the drawing? It measures them all in two minutes, or only the decks it's given. |
| `colour-blind.py out.png table.png` | A picture as people with each kind of colour blindness see it: can the red suits still be told from the black ones? |
| `deck-times.py` | How long putting on each deck takes on a slow phone, and how large its drawings are |
| `compare-decks.py main` | Do the decks still look as they did on another branch, dot by dot? For changes to `decks/kit.js` or `js/card-art.js` that shouldn't show. |
| `contact-sheet.py out.png pics/*.png` | Many pictures as one, to look at together |
| `pixel_art.py picture.png -w 78` | For a deck in pixel art: a picture as rows of characters, which `pixels()` in `decks/kit.js` reads. A script can also draw with it, by putting ovals, lines and shapes on a grid, and hats: its first lines show how. |
| `small-scene.py out.png after-the-rain --win 1.6,2.8` | A scene in pixel art, painted by its own code as small as half a card's back, at any moment of its win and seen from elsewhere (`--over`). `--plain` makes a picture for `pixel_art.py`. |
| `alley-cats.py out.png sit ginger 40 --light '#ff4f9a,#3fe0d0'` | One of Alleycat's cats, drawn by the scene's own code in any size, for that theme's cards: sitting, lying, asleep, walking or looking over an edge. `--parts` prints what each dot is, as rows for `pixel_art.py`. |
| `tidy-decks.py` | After writing drawings in `decks/`: drops needless zeros and formats them |
| `dump-decks.mjs before.txt` | Every drawing of every deck as text. Run it before and after tidying up `decks/`, and compare: nothing should look different. |

### How much of the scene the banner lets through

The blue of the menu's banner is 85% solid, and 70% in the themes that `css/game.css` lists, where the words
can still be read then. After new themes come in, or a scene changes, this says how they'd do at 70%:

```sh
python3 tools/Claude/readable.py --themes haunted,reef --only menu --part '#banner' --each --moments 3 \
  --sizes 412x883,256x560,820x1180,1280x800,1920x1080 --style '#banner { --solid: 70% !important }'
```

A theme can go on the list when its small text has 4.5 or more everywhere, and its name 3 or more. With all
themes it takes about 40 minutes.
