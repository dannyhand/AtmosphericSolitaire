<p align="center">
  <img src="icon.svg" width="128" height="128" alt="The game's icon: a beach behind a spade cut out of a card">
</p>

<h1 align="center">Atmospheric Solitaire</h1>

Solitaire in front of living, animated scenes: sixteen kinds of it, from Klondike, Spider and FreeCell to Forty Thieves, Canfield and Black Hole. It's in English, Spanish, Filipino and Vietnamese, runs in a web browser, can be installed as an app, and plays without a connection. It's plain HTML, CSS and JavaScript, with no build step.

**Play it at [atmosolitaire.com](https://atmosolitaire.com)**

For Android: get the newest `.apk` from [Releases](https://github.com/dannyhand/AtmosphericSolitaire/releases), or [add it to Obtainium](https://apps.obtainium.imranr.dev/redirect?r=obtainium://app/%7B%22id%22%3A%22us.dannyhand.solitaire%22%2C%22url%22%3A%22https%3A%2F%2Fgithub.com%2Fdannyhand%2FAtmosphericSolitaire%22%2C%22author%22%3A%22dannyhand%22%2C%22name%22%3A%22Atmospheric%20Solitaire%22%7D).

For Windows, macOS and Linux: installers and portable zips are at [Releases](https://github.com/dannyhand/AtmosphericSolitaire/releases).

The scenes come from [Lettersphere](https://github.com/dannyhand/Lettersphere).

## Running

Serve the folder and open it (modules don't load from a plain file):

```sh
python3 -m http.server
```

## The games

Each game's rules are in a file of its own in `js/games/`. [GAMES.md](GAMES.md) says how it all works, and how to add another one.

## Languages

Every text is in `js/i18n/`, with a file for each language. For another one, see the first lines of `js/i18n.js`.

## Global Stats

What everybody has played together: the button is in Statistics. `api/index.php` adds it up, with PHP and SQLite, and keeps only totals. Once, on the server, it needs a folder outside the website:

```sh
sudo apt install php-sqlite3
sudo install -d -o www-data -g www-data -m 750 /var/lib/atmospheric-solitaire
```

Without it the game works the same, and only Global Stats can't be reached. The beta counts apart.

## Updating the themes

After each Lettersphere update:

```sh
node tools/sync-themes.mjs
python3 tools/theme-previews.py
```

The first brings the scenes in, and the second makes the theme selector's pictures. [TOOLS.md](TOOLS.md) explains both, and the tests.

## Releasing

1. Raise the version at the top of `index.html` (say `v0.2.0`), commit and push. It's how players' devices notice a new version.
2. `git tag v0.2.0 && git push origin v0.2.0`. GitHub runs the tests, and puts `AtmosphericSolitaire-v0.2.0-web.zip` on the release, and some minutes later `AtmosphericSolitaire-v0.2.0-android.apk` and the desktop apps.
3. Copy the zip's `solitaire` folder into `/var/www/html/solitaire/beta/` on the server, and try it at [atmosolitaire.com/beta/solitaire](https://atmosolitaire.com/beta/solitaire/). It keeps its own saved games.
4. When it's good, make it the game, on the server:

   ```sh
   cp -r /var/www/html/solitaire/beta/solitaire /var/www/html/
   ```

The Android app is the game's files inside [Capacitor](https://capacitorjs.com/), made by `tools/android.py`. To sign it, the repo needs the secrets `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD` and `KEY_PASSWORD` (key alias `android`). The `.aab` for Google Play is on the Actions run's page, under Artifacts.

The desktop apps are the same files in a [Tauri](https://tauri.app/) window (`desktop/`), made by `tools/desktop.py`. They aren't signed, so Windows and macOS warn the first time one is opened. `desktop/PORTABLE.txt` says what to do then.

## Credits

- Card sound: ["card-slide" by bapttx](https://freesound.org/s/843344/) (Freesound), CC0 1.0
- Font: [Outfit](https://github.com/Outfitio/Outfit-Fonts), SIL Open Font License (`fonts/outfit-LICENSE.txt`), and [Lexend](https://github.com/googlefonts/lexend) for Vietnamese (`fonts/lexend-LICENSE.txt`)
- Lettering on the cards, drawn from fonts with the same license: Fredoka, Philosopher, Abril Fatface, Lilita One, Josefin Sans, Bree Serif, Architects Daughter, Quicksand, Merienda, Sansita, Mystery Quest, Righteous, Cinzel, Oxanium, Nunito, Kanit, Alfa Slab One, Milonga, Gochi Hand, Rakkas, Shrikhand, Ribeye, Spicy Rice, Bigshot One, Almendra, Piedra, Limelight, Ranchers, Gugi, Galindo, Jersey 10, Jersey 25, Germania One, Racing Sans One, Tilt Neon, Saira Stencil One, Bungee Inline, Rozha One, K2D, Oleo Script, Grandstander, Cherry Bomb One, Corben, Caveat Brush, Arima, Foldit, Amarante, Bubblegum Sans, Federo, Overlock, Titan One, Yeseva One, Galada, Caesar Dressing, Anton, Lemon, Rye, New Rocker, Cabin Sketch, Carter One, Skranji, Courier Prime, Aldrich, Itim, Stardos Stencil, Kaushan Script, Atkinson Hyperlegible, Spartan, Overpass, Comfortaa, Sriracha, Rammetto One, Marko One, Chelsea Market, Dosis, Old Standard TT, Gorditas, Caprasimo, Aladin, DynaPuff, Creepster, Ceviche One, Lobster, Holtwood One SC, Caudex, National Park, Jersey 15, Baloo 2, Paytone One, Mogra, Fugaz One, Bungee, Risque, Arbutus and Lobster Two (all on [Google Fonts](https://fonts.google.com))
