# Working on Atmospheric Solitaire

Notes for Claude (and anyone new). Every file opens with a comment saying what it
does, and every function has one too. **`TOOLS.md` is the manual for `tools/` and
`tests/`**: read it before running either, and keep it up to date in the same PR when
one changes or a new one is added.

**Keep the scripts you make.** One that could be useful in a later session goes in
`tools/Claude/`, or in `tools/` if a person might use it too, tidied up, with a line in
`TOOLS.md`. And look there before writing a new one.

## The project

- Sixteen kinds of solitaire, from Klondike to Aces Up, in front of living, animated
  scenes, in English, Spanish, Filipino and Vietnamese. Plain HTML, CSS and ES modules: no framework and
  no build step. It's a website, and apps for Android, Windows, macOS and Linux made of the same files: see
  [The Android app](#the-android-app) and [The desktop apps](#the-desktop-apps).
- It's Danny's own game, with the themes of another one of his,
  [Lettersphere](https://github.com/dannyhand/Lettersphere). That's still changing,
  often in another Claude session at the same time: read it from here, but don't
  change it.
- **More games will be built from this one** once it's finished, so keep it easy to
  take apart: see [Making another game from it](#making-another-game-from-it).
- **Its address is atmosolitaire.com.** Danny tries out a version in its beta first,
  atmosolitaire.com/beta/solitaire/, which is a copy of the game inside the game's own folder:
  see [On the server](#on-the-server). So:
  - **Every address in the code is relative** (`js/app.js`, or
    `new URL('../img/...', import.meta.url)`), never `/js/app.js`: the beta isn't
    at the top of the site.
  - Only what's for search engines, link previews and the server names
    `https://atmosolitaire.com/`: the top of `index.html`, `robots.txt`, `sitemap.xml`
    and `.htaccess`. Whole addresses are needed there. (And the link to the privacy page, which isn't in the apps.)
  - **To a browser the two are one site**, so they share its localStorage and its caches.
    Everything goes through `Store` in `js/storage.js`, which starts each key with
    `atmospheric.`, or with `atmospheric.beta.` in the beta, and `sw.js` keeps to its own
    folder and its own copies. `BETA` in both says which one it is.
- The game is live, and the repo is public: write everything in it for anybody to read.

## How it fits together

| File | What |
|---|---|
| `index.html`, `css/` | The page and its styles: `game.css`, `games.css` for what's special about some games and for choosing one, and `help.css` |
| `js/app.js` | Starts the game; the theme on the screen; going between the menu and the table; buttons, pop-ups, options |
| `js/menu.js` | The menu's card and what its buttons say; the statistics table |
| `js/counting.js`, `js/global-stats.js`, `api/` | Global Stats, what everybody has played together: counting this player's deals and sending that, the page that shows it, and the server's part, in PHP. See [Global Stats](#global-stats) |
| `js/calendar.js` | The calendar of the Daily Deals: the days won, those of earlier days, and how many days in a row |
| `js/game-picker.js` | The page for choosing a game |
| `js/help.js` | Help: the overview of the games, the basics, and each game's rules |
| `js/i18n.js`, `js/i18n/` | Every text, a file for each language, and how the code and the page ask for them |
| `js/theme-selector.js` | The theme selector |
| `js/theme-shuffle.js` | Theme Shuffle: which theme the next deal gets, and which each game's cards have |
| `js/games/` | The games: a file for each with its rules, and what they share. **[GAMES.md](GAMES.md) says how it all works**, and how to add one |
| `js/games/play.js` | The game being played, whichever it is: choosing one, moves, undo, hints, finishing, winning, statistics |
| `js/games/table.js` | How the cards move, taps and drags |
| `js/games/sway.js` | How a card that's dragged sways. The numbers at its top say how much |
| `js/games/deals.js` | Where decks come from, through a solver in workers |
| `js/games/hints.js`, `js/games/way.js` | What a hint shows, keeping to a way to win, and finding the way back to one; putting such a way in a better order |
| `js/rules.js`, `js/solver.js`, `js/solver-jobs.js` | Klondike's own rules and scoring, and its own solver |
| `js/win-show.js`, `js/sparks.js` | The win show; sparkles |
| `js/deck-maker.js` | Works out each theme's card colours from the theme's own, and that of the main buttons (`--button`): its accent, deep enough for the words on it |
| `js/card-art.js` | Draws the cards, the ghost cards and the backs' patterns |
| `js/decks.js` | What's special about a theme's deck, and fetching the handmade ones |
| `decks/` | The handmade decks, a file for each theme; `kit.js` is what they share, `pixel-kit.js` what those in pixel art do, `letters/` their lettering |
| `js/locks.js`, `js/unlock.js`, `js/purchases.js` | Only in the app from Google Play: which themes are locked, the page of All Themes, and Google's billing |
| `js/native.js`, `js/updates.js` | What only the apps do; looking for a new version of them |
| `native/android/`, `desktop/` | The Android app's screen, in Java; the desktop apps' window, in Rust |
| `js/storage.js`, `js/sound.js`, `js/idle.js` | Settings and saves; sound and vibration; work that can wait |
| `js/backup.js` | Saving all of that to a file, and loading one |
| `themes/` | Lettersphere's scenes, and the themes' names in each language. Made by a tool: see below |
| `img/themes/` | The theme selector's pictures. Made by a tool too |
| `icon.svg`, `favicon.svg` | The icon (Seaside's beach, behind a spade cut out of a card), and a simpler one for a browser's tab. They're written so plainly that every program can draw them, not only browsers: `icon.svg` says how. `tools/make-images.py` makes `favicon.ico` and the pictures in `img/` from them |
| `sw.js`, `js/offline.js` | The copy of the game on the player's device, to play it without a connection, and how a new version gets there |
| `manifest.webmanifest` | What phones and computers need to install it as an app: its name there is Solitaire |
| `privacy/` | The privacy page, in every language. Google wants one, with a link in the game (in the options). **If the game ever sends anything anywhere, change it first** |
| `.htaccess`, `robots.txt`, `sitemap.xml` | For the web server, and for search engines: see [On the server](#on-the-server) |
| `.github/workflows/release.yml` | Makes a release with the zip for the website and all the apps, when a version's tag is pushed |
| `img/link-preview.jpg`, `img/screenshots/` | The picture that goes with a shared link, and those that show the game before it's installed. `tools/make-images.py` makes them too |

- **Two screens, one scene.** `#menu` and `#table` take turns over the scene
  (`#bg`), which stays put. `goTo()` in `js/app.js` turns one over to the other.
- **The banner on the menu** leads to atmos.cards, the page with all of Danny's games. It has Lettersphere's name, and is drawn in
  `index.html`, like that game's icon and in its own blue in every theme but High contrast, Monochrome, Color-safe and Night Red: those have
  colours of their own, and something from their cards beside the words (`css/game.css`). The scene shows through
  the blue a little, and more so in the themes where the words stay readable then: `TOOLS.md` says how to find out for a new one.
  The app from Google Play has no banner: see [The Android app](#the-android-app). On a short
  screen the buttons are lower, and the menu's card takes what they leave. So when something on the
  menu gets higher, so does `--others` there (and with the banner, `--banner`). On a phone on its side the menu has two columns. There
  the banner is only a badge in the corner, so that the card has the room (it looked bad under it).
- **Back can come at any moment.** The table has an entry in the browser's history,
  so Back goes to the menu, and loading the page again stays at the table. It can
  happen in the middle of a deal, a win or a turn: `Game.leave()` has to cope with
  all of them, and `python3 tests/play.py leaving` tries them.
- **There may be no game.** Nothing is dealt until the player gets to the table, so
  `Game.S` can be null. `Game.R` is always there: the rules of the chosen game.
- **Each game keeps its place** when the player goes to another one: it's saved under a key
  of its own, as `keptAs()` in `js/games/play.js` says. Its moves are kept with it, as a few numbers each,
  and made again from the deal on, so that they can still be taken back (`pastOf` in `js/games/kit.js`).
  The statistics are apart too, also for each choice there is for a game (Draw 1 and Draw 3, or Spider's suits).
- **Three of them share a place** with the one they're like: Double Klondike with Klondike, Eight Off with FreeCell, and
  Russian Solitaire with Yukon (`kin` in their files). In the picker they're one more button beside Draw 1 and Draw 3, and in
  the statistics one more column. For everything else they're games of their own, with their own file, saved game, Daily
  Deal and section in Help. A place shows the game that was chosen there last.
- **Every word that players see is in `js/i18n/`**, and nowhere else. The code asks for it with
  `tr('menu.play')`, and what stands in `index.html` is marked with `data-i18n`: `js/i18n.js`
  explains it. The rules of the games know no language: what they have to say is a text's key.
- **A game's instructions are there too**, under its id, and `how` in its own file lists what
  they're about. Change them together with what the rules do. `tests/games.mjs` checks the
  numbers in the English, and `tests/texts.mjs` that the other languages have the same.
- **The language** is the one chosen in the options, or else the device's, or else English.
  Outfit has no Vietnamese letters, so that has Lexend, which looks much like it (`:lang(vi)` in `css/game.css`).
  Changing it changes the page at once. So a text that the code writes by itself, and doesn't
  mark with `data-i18n`, has to be written again then: see `languages` in `js/app.js`.
- **Every deal can be won**, unless the player turns "Winnable deals only" off. The solver
  works out the next one ahead, in a worker, and if it isn't ready in time an easy one stands
  in: `takeDeal()` in `js/games/deals.js`. If it finds none, the game has some of its own
  (`spares` in its file): it's never just any deal. Baby Mode has only easy ones.
- **The calendar keeps nothing of its own**: a day was won if the statistics have a score for it (`stats.daily`, under its date
  and the kind of game), and any day's Daily Deal is worked out from its date, the same for everybody. So **what a Daily Deal
  is made from can never change** (the text that `daily` in `js/games/jobs.js` makes a seed of, the shuffling, and which decks the
  solver finds winnable): players would get other cards for the same day. The days in a row count a win in any game, and one won later closes the gap.
- **A deal that wasn't started yet is swapped** when it doesn't suit the options any more: one that
  may not be winnable, say, when "Winnable deals only" is turned on. But a Daily Deal and the same
  deal again stay, as the player asked for those: `suits()` in `js/games/play.js`.
- **A saved game that isn't whole is thrown away** (`isWhole` in `js/games/kit.js`), as one that can't be read
  would keep the page from ever starting again. So if a game's state gets another part, or loses one, players lose
  the game they're in, unless `keptGame()` in `js/games/play.js` turns the old kind into the new one.
- **No tap is lost, and none counts twice.** What the player does next doesn't wait until a complete run has left
  the table (`catchUp` in `js/games/play.js`). A tap means the card that lies there, not one that's passing over it
  on its way, and a double tap means one card (`listen` in `js/games/table.js`).
- **What's on its way goes over the other cards**, in every game, and what left last over all the rest: `lift()` in
  `js/games/table.js`. That includes a card that's let go, whether it has a new place or goes back (`letGo()`).
- **Hints keep to a way**: the solver finds a whole way to win at once, and the next hints go on
  along it for as long as the player does (`js/games/hints.js`). When it was asked anew for every
  hint, they went round in circles, in Spider with four suits nearly always. A way to win is kept with the game
  (`way`, next to `notes`), so the hints still know it when the game is opened again.
  - If it knows no way to win, it tries taking a card back from a foundation (the solver never does that by itself), and then
    a pop-up (`askBack` in `js/app.js`) offers to take back as many moves as it takes to win again: `back` in `js/games/jobs.js` finds
    out how many. "Show a hint anyway" shows a step forward that nothing takes back, and it isn't asked again until there was a sure way.
  - **The deck comes last**: what can be done on the table is shown before the deck (`deckLast` in `js/games/way.js`).
  - **A tap on what a hint shows does what it shows**, also when that card would go somewhere else by itself (`asHinted` in `js/games/play.js`).
- **A card that's dragged hangs from the finger**: it turns around the spot where it was taken, and leans by how fast and which way the
  finger goes. Where it's let go is still worked out as if it hung straight (`from` in `js/games/table.js`). When it hangs still,
  nothing runs any more until the next move.
- **A hint stays lit** until a card is picked up, the deck is used, or anything else changes the cards (`showHint` and
  `endHint` in `js/games/table.js`): it flashes for two seconds, glows for five, and so on. Danny couldn't find the
  card in time when it only flashed once. `flash()` is for a card that can't go anywhere, and is over in a second.
- **The backup is a file that anybody can change** (`js/backup.js`), so only what the game could have written itself is taken
  from it. Something new that's kept has to be added there, with a check of its own: `keys` in `makeBackup()` says what goes in,
  and `readBackup()` what comes out. After loading one, `Store` keeps nothing more until the page has started again.
- **The scenes load last.** They're nearly all of the game's size, so
  `themes/js/backgrounds.js` is imported on its own, and the menu works before it's there
  (and without it). Nothing else may import it.
- **Decks are fetched when they're needed**: `index.html` asks for the one from last time,
  `prepareNext()` in `js/app.js` for the next deal's, and the theme selector for those near
  the view. Until one is here (or if it can't be had) its theme wears the automatic deck,
  but each of these waits a moment first, so that it's hardly ever seen.
- **`index.html` lists every module the game starts with**, to have them all fetched at once.
  `tests/rules.mjs` fails when one is missing from the list.
- **The game saves itself on the player's device** (`sw.js`), and starts from there the next time:
  twice as fast as on a good phone line, six times as fast as on a slow one, and also without any.
  Only on the website: to try it here, open the page with `#saved` at the end of its address.
  - **What tells the players' devices that there's a new version is the version in `index.html`.**
    Without another number there, it takes them a day to notice.
  - **Which files are new is in `files.json`**, which only the website's zip has (`tools/website.py` makes it). With it a
    new version is there in some 3 seconds, and without it, when every file is asked for, in 20 or more:
    `tools/Claude/update-time.py` measures that. The page then loads itself again on the menu, or at the table as long as nobody
    has touched anything (`quiet` in `js/app.js`). It looks when it's opened, and when the player comes back to it.
  - **A version that changes `sw.js` is still fetched by the old one**, in the old way. The new one begins when the game has been closed.
  - **Safari keeps scripts in memory, and mixes old ones with new ones** when the page loads itself again, which can keep the game from
    starting. So `js/offline.js` has it forget those that changed first. Only its engine shows that: `tests/offline.py --browser webkit`.
  - **The beta is different**: there everything comes from the server, so that an upload shows at once,
    also without another number. Its copy is only for playing without a connection.
  - `sw.js` finds the files by itself, by following the addresses in them. One that the code puts
    together, as in `../decks/${id}.js`, has to be named in `REST` in `js/offline.js`. And no address
    may name a file that isn't there, not even in a comment: a version like that is never taken.
    `tests/rules.mjs` checks both, and `tests/offline.py` tries out all the rest.
  - If the game ever goes to another address, as Lettersphere did, let the server redirect everything
    from the old one. `sw.js` sees that, and lets the players go there.
- **Lengths on the board are in points**: a card is 44 x 64, and `--u` is the px in
  one. `sizeBoard()` in `js/games/table.js` works them out, clear of the bar and of a
  phone's notch.
- **Theme Shuffle** (the switch on the menu) is on until it's turned off, as in
  Lettersphere. Every deal gets another theme, and none comes back before all have been
  seen; High contrast, Monochrome, Color-safe and Night Red are never in it. A theme belongs
  to the cards that were dealt in it: going back to a game brings its theme back too. And
  each game starts in Seaside, from when it's first chosen until its second deal. A new
  player starts there too, on or off (`DEFAULT_THEME` in `js/storage.js`; its colours
  are in `index.html` and `css/game.css` too, for the first moment). So **the theme on
  the screen isn't always the one in Settings**: ask `Shuffle.shown()`.
- **Favorites** are the themes with a heart, in the theme selector. With "Shuffle only these", Theme Shuffle keeps to them, the four for
  seeing well too if they have one, and the menu shows a heart beside its switch. Without any it goes through all of them.

## Global Stats

Everybody's deals, won, abandoned and the rest, for today, this week, this month and all time. Only numbers are sent, and the
server (`api/index.php`, whose top says what's in a message) adds them to the totals of their day and forgets them.

- **Nothing that could tell players apart may ever be sent or kept**: no ID, no name, no list of deals. The device itself says
  whether its player is new today, this week, this month or ever (`first`), so that they can be counted without one. Something
  more that's sent goes on the privacy page first, in every language, and in `tools/play-store.md` (Data safety).
- **A deal counts from its first move**, and its end only counts when its start did (`S.counted` in `js/games/play.js`). It's
  abandoned when another one is dealt in its place, as in the statistics. One that's still waiting is neither won nor abandoned, so the
  win rate is of those that are over.
- **The most popular theme** is one that players chose, or shuffled among their favorites. With plain Theme Shuffle it says nothing, so that's counted
  as `shuffle` (`picked()` in `js/theme-shuffle.js`).
- **Nothing waits for it.** What can't be sent stays on the device for the next time. A message has a random key, and the server
  counts it once however often it comes.
- **The database is in `/var/lib/atmospheric-solitaire/`** on the server, outside the website, so that an upload can't touch it. The beta has one of
  its own in there.
- **Nothing is counted where the game is being worked on**, but with `#test-global` at the end of the address. **No test may ever send
  anything to the real server**: the apps would (`Native.isApp`), so a test that plays as one has to answer for `https://atmosolitaire.com/api/` itself, as `open_page` in `tests/play.py` does.
- A new kind of game goes in `KINDS` at the top of `api/index.php` too, or the server leaves it out: `tests/rules.mjs` says so.
- The apps call the live server, so **an older app can talk to a newer server and the other way around**. What one doesn't know
  of the other it leaves out.

## Rules to keep

- **Every function has a comment** in plain English that says what it's for, tests and
  tools too. `python3 tools/uncommented.py` must end with "0 without a comment". And a constant that it takes
  a longer function to work out, as in many decks, has a line above it that says what it is.
- **A name in `css/` must not be one of the themes' own**: Lettersphere once began to use `--glow` too, and hints didn't glow in 56 themes.
  `tests/rules.mjs` looks for that, and `tests/play.py themes` for the glow itself. Run both after every import.
- **Never edit `themes/` by hand**: the next sync replaces it. A change to a scene
  goes in Lettersphere, then gets synced. If the themes start needing another of
  Lettersphere's own files, give it a small one in `tools/theme-stand-ins/`.
- **Nothing from anybody else's game** may be added: no art, fonts, texts, sounds
  or way of scoring. (Fonts with an open license are fine, with a credit in the
  README.)
- **Keep the animations** as they are: the deal, the two-way card flips, the sway of a dragged card and the
  drawn cards lying loosely (`js/games/table.js`), the win show, the menu's swaying card
  and the turn between the menu and the table.
- Every suit must be readable on every theme, with dark and light cards.
  `tests/rules.mjs` checks it.
- Dark themes have dark cards; "Light cards on dark themes" is an option. Every
  theme is open from the start, but for the app from Google Play: see [The Android app](#the-android-app).
- Every text must be readable in every theme, High contrast most of all: there
  `--surface-2` would be the colour of the text (see `css/game.css`).
  `tests/play.py reading` checks it.
- Less motion (the option, or the device's setting) must leave everything working:
  ask `Motion.reduced`.
- **Text for players** is short and plain, and goes into the file of every language. Always a whole
  sentence, never a piece of one, as other languages put their words in another order. Where
  Lettersphere has a word for something in another language (`js/i18n/` there), use the same one.
- Comments say why, and stay true.
- Format with Prettier (the settings are Lettersphere's):
  `npx prettier@3 --write js css tests tools decks index.html sw.js manifest.webmanifest`.

## Speed

**Whenever something might make the game slower, test it in a browser slowed down 4
times** (about a mid-range phone of 2020), as Lettersphere does:
`python3 tools/speed.py --against main`. The screen should stay near 60 frames per
second, and nothing should hold the page up for long. What has mattered so far:

- **Let the browser move things by itself**: `el.animate()` with only `transform` and
  `opacity`. Changing styles at every frame is for what follows a finger.
- **Start as few animations as possible while others are running.** Starting one can hold up
  everything on the screen for up to 50 ms. So a card's flip is one animation, not two
  (`flip()` in `js/games/table.js`), and the win show makes nearly all of its own at the start,
  each to begin when it's its turn.
- **Nothing inside a card may `inherit`** something that isn't inherited by itself, such
  as `border-radius`: the browser then works out the inside again at every step of the
  card's way, which took 10 times as long.
- **No animated filters**: they're slow on phones, and crash the browser that stands in for
  Safari in the tests. A card's glow is a shadow that fades in and out.
- **SVG pictures in CSS are slow to make**, as each is a page of its own. The cards share
  one; those of the theme selector are drawn in the page instead.
- What's needed soon is made while nothing is going on (`js/idle.js`): the next deal's
  scene, the selector's decks, and the next winnable deal. (When the solver started on that
  one right away, it held up the cards of this one, although it's in a worker.)
- **A deck's shapes are worked out once**, as constants in its file, and not by the functions
  that draw a card: those run for all 52 when a deal changes the theme. (Lighthouse's stripes
  weren't at first, and held up the page for a second.)

## Screen sizes

**Check every change to what players see at these, in every language** (Spanish words run
longer), with nothing cut off or overlapping. They're CSS pixels (width x height), which is what browser dev tools
use, not a screen's real pixel count. Lettersphere is checked at the same ones.

| Size | What |
|---|---|
| 256 x 560 | the narrowest we allow |
| 280 x 653 | Galaxy Fold, folded |
| 390 x 844 | iPhone |
| **412 x 883** | **Android phone: our main size** |
| 740 x 360 | phone on its side |
| 768 x 1024 and 820 x 1180 | tablet, upright |
| 1024 x 768 | tablet on its side |
| 1280 x 800 | laptop |
| 1920 x 1080 | desktop |

`tests/play.py` and `tests/play-games.py` check all of them, and save pictures with `--pictures`.
A browser's bars take some of these, so `tests/play.py windows` tries the menu at many heights in between.
**Look at the pictures too**: a mirrored card and a dark smudge behind the title
both passed every check. `tools/Claude/languages.py` puts every screen with words on it side by
side, in all languages.

## Making a handmade deck

Every theme has an automatic deck, until it's given its own: `decks/<theme id>.js`, with its
id added to `HANDMADE` in `js/decks.js`. All have one now, and `node tools/sync-themes.mjs --list`
names any new ones. The comments in `js/decks.js` and `js/card-art.js` say what a deck can have, and
`decks/kit.js` has what they share, such as `both()` for a character's two sides, `ribbon()` for a
tail, `slice()` for a suit in stripes, `within()` for a pattern on one, and `pixels()` and `dots()` for pixel art (`tools/Claude/pixel_art.py` helps to draw that, and `decks/pixel-kit.js` has the
suits and the court's panel for it). `seaside.js` is a good one
to start from.

What they have in common, so that they're one family:

- **The back** shows the theme's world, and is the same upside down: draw half of it and use
  `twoWay()`. The top 14 of its 128 units must look good by themselves, as they're all that
  shows of a hidden card in a column.
- **The court** are characters from that world, one creature or thing for each rank: the jack
  has the feathered cap, the queen the tiara and the king the crown (`hat()`), all in gold.
  Each has its suit's symbol somewhere on it. Nothing of it, hat included, reaches into the
  card's top 36 units, which is what shows of a covered card. **Nobody comes twice**: every
  deck's first lines say who is in its court (`head -4 decks/*.js`). And **anybody must see at once
  who or what it is**: Treasure's first jack was a mole, and Danny had to ask.
  And **no people**: Lettersphere's scenes have animals in their place (all but the paintings on Pharaoh's
  walls), so a dancer is a panda here and the detective a hound. (Danny is fine with the ones that are there: Castle's knight,
  and the simple figures of Monochrome and Color-safe.)
- **An ornament** around the aces, which the ghost cards have too.
- **Lettering** from `decks/letters/` that suits the theme, and that can be read on a card 34 px
  wide, as on the narrowest phone: `tools/Claude/font-sheet.py` shows fonts at that size. (In one,
  the J looked like a 1 there, and the 10 like an 18. In another, the Q's short tail was under
  the next card, which made it a 0.) The same goes for the suits' symbols: `pip()` is told when one
  is for the corner, so that it can be plainer there.
- **One colour for a card**: the suit's, besides gold and the card's own colour. So it works in
  red and black, and with Light cards on. Spades and clubs are black there, so look at the court
  that way too: in black, a round head on a stick or a rag doll looks like a caricature of a person,
  and so does a suit with a mouth. Such a face is golden instead, with lines in a dark brown that
  stays the same on every card (Lava Lamp's flower), or white with an outline in the suit's colour
  (Haunted's ghost, Mardi Gras's opossum).
- **Its shapes are worked out once**, as constants, and not again for each card:
  `tests/play.py decks` says when putting the 52 together takes too long.

**High contrast, Monochrome, Color-safe and Night Red have simple decks**, on purpose, and don't
follow all of this. What counts there is what the theme is for: ranks and suits as large and bright
as can be in the first, no colours in the second, signs that can be told apart by their shapes alone
in the third, and as little light as possible in the last.

Tidy it with `tools/Claude/tidy-decks.py`, and look at it with `tools/deck-sheet.py`: as it is,
`--close`, `--court` and `--light`. Then run `tests/rules.mjs`, `tests/play.py decks` and
`tools/Claude/suits-clear.py` (a heart is wider at the top than a spade, so it can run into a mouth
or a hat where the spade doesn't), and look at it at every size with `tools/Claude/deck-sizes.py`:
that's how ranks were found that the next card hid.

Lettersphere's Gallery shows the decks too, from files that `tools/export-cards.mjs` makes. When a deck has
changed, or there's a new one, tell Danny that they can be made again there.

## The Android app

It follows Lettersphere's: the game's files inside Capacitor, made by `tools/android.py`, which the release runs.
No Android project is kept in the repo.

- **The game asks `Native.isApp`** (`js/native.js`) where the app differs: it doesn't save itself with `sw.js`, as its
  files are there already; Back closes the pop-up on top, then goes to the menu, and asks there before leaving; the
  phone's bars get the theme's colours, and its own vibrations are used.
- **There are two apps.** The `.apk` on GitHub looks for new versions there (`js/updates.js`). The `.aab` is for Google
  Play, which has new versions of its own: `PLAY_BUILD` is true in that one, and it doesn't mention GitHub's.
- **No link in the app from Google Play may lead to a page with donation links**, also not by way of another page: Google turns
  apps down for that. GitHub, dannyhand.us and atmos.cards have some or lead there, so with `PLAY_BUILD` the options and Help have
  "Danny Hand" in place of the first two, the menu has no banner, and the privacy policy opens as `privacy/?store`, without links.
  A new link has to be left out there too: `tests/play.py store` goes through every page and pop-up, and names any but the policy.
- **It sells one thing, All Themes** (a one-time purchase, `all_themes`), and nothing else has a price: no hints, no undo, no
  ads. 25 themes are open and the 74 that cost a token in Lettersphere (`premium` in `themes/js/themes.js`) are locked, as is every
  new one with that mark. `js/locks.js` says which, and everybody asks `isOpen()`. The website and all the other apps have no
  locks and never load `js/unlock.js` and `js/purchases.js`.
  - **Theme Shuffle goes through every theme, locked or not** (Danny wants it so). A lock only keeps a theme from being chosen, and
    from being shuffled with "Shuffle only these", as one heart would choose it then.
  - **Never lock a theme that was open**: `OPEN` in `tests/play.py` lists those. What was bought stays open for good, and isn't in a backup.
  - Google's billing is a plugin that `tools/android.py` puts into the `.aab` alone. `tools/play-store.md` says how the product is set up.
  - When the number of themes changes, so do the numbers in `tools/play-store.md`: `tests/texts.mjs` says so.
- **The banner can come back there** once the other games are on Google Play: put the address in `PLAY_GAMES_URL` (`js/native.js`).
  Then **keep the words "More games" on it** (`menu.moreGames`), and the banner out of the table: Google counts a small banner
  for one's own other game as an ad, but not a way to more games in the main menu. The game's page there says "No ads".
- **The game's page on Google Play**: `tools/play-store.py` makes its pictures, and `tools/play-store.md` has its texts.
- **The app's ID, `us.dannyhand.solitaire`, and its key can never change**: phones would take it for another app.
- **Its number for Android comes from the version** (v0.2.5 is 205), so every release needs a higher version, and no part
  of it goes over 99.
- **The game lies behind the phone's bars**, so whatever touches the edge of the screen keeps clear with
  `--safe-top`, `--safe-bottom` or `env(safe-area-inset-...)`. In a browser those are nearly always 0.
- `tests/play.py app` tries all of that in a browser with a stand-in for the phone. It can't show what a real one does:
  `tools/android.py out --test` makes an app that Danny can put on his beside the real one.
- A plugin that the game gets goes in `PLUGINS` in `tools/android.py`.
- **A new file or folder that isn't part of the game** has to be left out in `tools/app-files.mjs` (for all the apps) and
  `tools/website.py`.

## The desktop apps

For Windows, macOS and Linux, again as Lettersphere has them: the game's files in a window of Tauri's. `tools/desktop.py`
makes them, `desktop/` is what's ours in them, and `TOOLS.md` says more.

- **`Native.isApp` is true there too.** `Native.isDesktop` tells them from the Android app, and `Native.platform` says which it is.
- **A page can't open a link or fill the screen by itself there**: `desktop/shim.js` asks the program to
  (`desktop/src-tauri/src/main.rs`). A link to another site needs nothing special in the game, as the shim sees every click.
- **They look for new versions on GitHub**, like the `.apk`: `js/updates.js` knows a system's files by the `-windows`, `-macos`
  or `-linux` in their names, so don't change those.
- **The ID, `us.dannyhand.solitaire`, can never change here either**: the saved games are kept under it.
- They use the web view of the system: Edge's on Windows, and Safari's engine on macOS and Linux. So `tests/play.py --browser webkit`
  counts for two of the three.
- The sounds need GStreamer on Linux: the packages ask for it, and the `.AppImage` has it inside.
- The `.AppImage` can't look for new versions through a proxy: the network library of Ubuntu 22.04, which it's made on, crashes there
  (all else works). A newer Ubuntu in `release.yml` would mend that, but then the app wouldn't start on older systems.
- They aren't signed, so Windows and macOS warn when one is opened for the first time. `desktop/PORTABLE.txt` tells players what to do.

## Making another game from it

- **Another kind of solitaire** needs one file in `js/games/`, a line in its `index.js`, and its
  texts in `js/i18n/`: [GAMES.md](GAMES.md#a-games-own-file) says what's in it. The picker, Help,
  the statistics and the tests find it there.
- **For any other card game**, nearly as they are: the page and its styles, `app.js`, `menu.js`, `calendar.js`,
  `game-picker.js`, `help.js`, `theme-selector.js`, `theme-shuffle.js`, `deck-maker.js`,
  `card-art.js`, `decks.js`, `win-show.js`, `sparks.js`, `sound.js`, `storage.js`, `idle.js`,
  `offline.js` with `sw.js`, `i18n.js` with `i18n/`, `themes/`, `decks/`, and everything in `tools/`. In `js/games/`, `table.js`, `sway.js`, `arrange.js` and
  `miniature.js` know nothing about solitaire but its piles.
- Give a game with a page of its own another `PREFIX` in `js/storage.js`: games at one address
  share one localStorage. And an icon of its own: draw another `icon.svg` and
  `favicon.svg`, and run `tools/make-images.py`. Its name is at the top of `index.html`, in
  `manifest.webmanifest`, `tools/website.py`, `tools/android.py` (with the app's ID), `tools/desktop.py`, `desktop/` (also with the ID) and `release.yml`, and its address at the top of
  `index.html`, in `.htaccess`, `robots.txt`, `sitemap.xml` and `tests/server.py`. And think about
  where the banner on its menu should lead (`index.html`).

## Planned

What Danny wants next (30 December 2026), when he says so. Strike off what's done:

- Playing without touch or a mouse: the arrow keys and a controller. (Lettersphere has `js/controller.js`.)
- A relaxed mode, without the clock, the score and the moves.
- Something to collect: a win in a theme keeps its jack, queen and king, in a scrapbook.
- Sharing a deal: a link that deals a friend the same cards.
- More sounds.

## How changes go in

- Work on a branch from `main` and open a pull request. Danny merges it, and raises the
  version when a new one goes out (it's at the top of `index.html`, Options shows it, and it's what
  makes players' devices fetch the new one). Don't change it yourself. He pushes a tag with it,
  which makes the release, and uploads that, the beta first (README.md).
- Commits: author "Claude" <noreply@anthropic.com>, ending with
  `Co-Authored-By: Claude <noreply@anthropic.com>`.
- PR descriptions: what changed, why, and how it was tested. If it's built on
  another PR that isn't merged yet, say so at the top.
- Before opening one, run the tests, `tools/uncommented.py`, `tools/speed.py` when it
  might be slower, and the browser tests in Safari's and Firefox's engines too when
  the page or its styles changed. (`tools/Claude/all-tests.py` runs all of the tests on a copy, in the
  background.) When how cards are tapped or moved changed, also `tools/Claude/play-through.py`,
  `tools/Claude/monkey.py` and `tools/Claude/lost-taps.py`. When `.htaccess` changed, `tests/server.py`.

## On the server

It's Danny's own: Debian, with Apache. The game is in `/var/www/html/solitaire/`, which is a site of
its own there (`/etc/apache2/sites-available/atmosolitaire.com.conf`, with a certificate from certbot),
and the beta in `beta/solitaire/` inside that folder. (Danny does it all from his phone, where copying a
whole folder is easiest: the same `solitaire` folder from the zip goes into `beta/`, and then into
`/var/www/html/`.) README.md says how a new version gets there.

- **What belongs there** is the zip that `tools/website.py` makes: everything but what's only for
  working on the game.
- **`.htaccess` has all the settings**, and goes along in the zip, so it's in both folders and has to
  work in both. Its comments say what each is for. `python3 tests/server.py` tries them on an Apache
  of its own, and `python3 tests/server.py beta` (or `live`) looks at the real one: run that after
  an upload.
- The folder is inside the one of dannyhand.us, so the game would also open at dannyhand.us/solitaire.
  `.htaccess` sends that on to atmosolitaire.com, and www too: with two addresses, a player would seem
  to lose the games saved at the other.
- It has to be HTTPS, or the game can't save itself on the device.
- The server only speaks HTTP/1.1, as PHP runs inside Apache there and HTTP/2 doesn't go with that. It
  matters little: with HTTP/2 the menu of a first visit would be there half a second earlier on a
  phone, and after that the game comes from the device.
- Before a release, run `tools/Claude/fresh-copy.py`, and share the link somewhere after the first
  one, to see its preview.
