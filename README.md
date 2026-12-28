<p align="center">
  <img src="icon.svg" width="128" height="128" alt="The game's icon: a beach behind a spade cut out of a card">
</p>

<h1 align="center">Atmospheric Solitaire</h1>

Solitaire in front of living, animated scenes: Klondike, Spider, FreeCell, Yukon, TriPeaks, Pyramid, Golf, Monte Carlo and Aces Up. It's in English and Spanish, runs in a web browser, can be installed as an app, and plays without a connection. It's plain HTML, CSS and JavaScript, with no build step.

**Play it at [atmosolitaire.com](https://atmosolitaire.com)**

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

## Updating the themes

After each Lettersphere update:

```sh
node tools/sync-themes.mjs
python3 tools/theme-previews.py
```

The first brings the scenes in, and the second makes the theme selector's pictures. [TOOLS.md](TOOLS.md) explains both, and the tests.

## Releasing

1. Raise the version in `index.html` (say `v0.2.0`), commit and push. It's how players' devices notice a new version.
2. `git tag v0.2.0 && git push origin v0.2.0`. GitHub runs the tests, and puts `AtmosphericSolitaire-v0.2.0-web.zip` on the release.
3. On the server, unzip that into the beta, and try it at [atmosolitaire.com/beta](https://atmosolitaire.com/beta/). It keeps its own saved games.

   ```sh
   sudo unzip -o AtmosphericSolitaire-v0.2.0-web.zip -d /var/www/html/solitaire/beta
   ```

4. When it's good, copy the beta to the game's folder. (`-c` leaves alone what hasn't changed, so players don't fetch it again.)

   ```sh
   sudo rsync -rc /var/www/html/solitaire/beta/ /var/www/html/solitaire/
   ```

## Credits

- Card sound: ["card-slide" by bapttx](https://freesound.org/s/843344/) (Freesound), CC0 1.0
- Font: [Outfit](https://github.com/Outfitio/Outfit-Fonts), SIL Open Font License (`fonts/outfit-LICENSE.txt`)
- Lettering on the cards, drawn from fonts with the same license: Fredoka, Philosopher, Abril Fatface, Lilita One, Josefin Sans, Bree Serif, Architects Daughter, Quicksand, Merienda, Sansita, Mystery Quest, Righteous, Cinzel, Oxanium, Nunito, Kanit, Alfa Slab One, Milonga, Gochi Hand, Rakkas, Shrikhand, Ribeye, Spicy Rice, Bigshot One, Almendra, Piedra, Limelight, Ranchers, Gugi, Galindo, Jersey 25, Germania One, Racing Sans One, Tilt Neon, Saira Stencil One, Bungee Inline, Rozha One, K2D, Oleo Script, Grandstander, Cherry Bomb One, Corben, Caveat Brush, Arima, Foldit, Amarante, Bubblegum Sans, Federo, Overlock, Titan One, Yeseva One, Galada, Caesar Dressing, Anton, Lemon, Rye, New Rocker, Cabin Sketch, Carter One, Skranji, Courier Prime, Aldrich, Itim, Stardos Stencil, Kaushan Script, Atkinson Hyperlegible, Spartan, Overpass and Comfortaa (all on [Google Fonts](https://fonts.google.com))
