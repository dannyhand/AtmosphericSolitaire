// Alleycat, in pixel art like its scene: an orange cat in front of a brick wall, twice,
// as on a court card. The court is a kitten, a queen and a tomcat.
import { back } from './kit.js';

/** Rows of characters as paths, one for each kind of character in `paints`: { '#': 'its attributes' }. Spaces and dots are empty. */
function pixels(rows, paints) {
  return Object.entries(paints)
    .map(([ch, attributes]) => {
      let d = '';
      rows.forEach((row, y) => {
        for (let x = 0; x < row.length; x++) {
          if (row[x] !== ch) continue;
          let n = 1;
          while (row[x + n] === ch) n++;
          // (a little over the next one, so no light shows between them)
          d += `M${x} ${y}h${n + 0.04}v1.04h-${n + 0.04}z`;
          x += n - 1;
        }
      });
      return d && `<path ${attributes} d="${d}"/>`;
    })
    .join('');
}
/** The path of one kind of pixel, `size` big, with the first at x, y. */
function dots(rows, size, x = 0, y = 0) {
  // a number, as short as it can be written
  const f = (v) => +v.toFixed(2);
  return rows
    .flatMap((row, j) =>
      [...row.matchAll(/#+/g)].map(
        (m) =>
          `M${f(x + m.index * size)} ${f(y + j * size)}h${f(m[0].length * size)}v${f(size * 1.03)}h${f(-m[0].length * size)}z`
      )
    )
    .join('');
}

// ---------------- ranks and suits ----------------
const RANKS = {
  A: '.###. #...# #...# ##### #...# #...# #...#',
  2: '.###. #...# ....# ...#. ..#.. .#... #####',
  3: '####. ....# ....# .###. ....# ....# ####.',
  4: '#..#. #..#. #..#. ##### ...#. ...#. ...#.',
  5: '##### #.... ####. ....# ....# #...# .###.',
  6: '.###. #.... #.... ####. #...# #...# .###.',
  7: '##### ....# ...#. ...#. ..#.. ..#.. ..#..',
  8: '.###. #...# #...# .###. #...# #...# .###.',
  9: '.###. #...# #...# .#### ....# ....# .###.',
  0: '.###. #...# #...# #...# #...# #...# .###.',
  J: '..### ...#. ...#. ...#. #..#. #..#. .##..',
  Q: '.###. #...# #...# #...# #.#.# #..#. .##.#',
  K: '#...# #..#. #.#.. ##... #.#.. #..#. #...#',
  1: '.#. ##. .#. .#. .#. .#. ###',
};
// the ranks, put together from squares
const letters = Object.fromEntries(
  Object.entries(RANKS).map(([rank, rows]) => {
    const list = rows.split(' ');
    return [rank, [(list[0].length + 1) * 3.15, dots(list, 3.15, 0, -22)]];
  })
);
// the suits, from squares too
const SUITS = [
  '.....#..... ....###.... ...#####... ..#######.. .#########. ########### .#########. ..#######.. ...#####... ....###.... .....#.....',
  '..##...##.. .####.####. ########### ########### ########### .#########. ..#######.. ...#####... ....###.... .....#.....',
  '.....#..... ....###.... ...#####... ..#######.. .#########. ########### ########### .###.#.###. .....#..... ....###.... ...#####...',
  '....###.... ...#####... ...#####... ....###.... .###.#.###. ########### ########### .###.#.###. .....#..... ....###.... ...#####...',
].map((rows) => {
  const list = rows.split(' ');
  return dots(list, 2.6, -14.3, -1.3 * list.length);
});

// the arrow of an empty deck
const AGAIN = dots(
  '......##..... ......###.... ...#######... ..#########.. .#########... ###...###.... ##....##..... ##........... ##........##. ##........##. ###......###. .##########.. ..########... ....####.....'.split(
    ' '
  ),
  3.2,
  24.4,
  41.6
);

// ---------------- the court ----------------
// #: the suit's colour, +: half of it, o: the card's own, g: gold
const KITTEN = `
...............gg...........
..............ggg...........
.....gggggggg.gg............
....gggggggggg..............
...gggggggggggg.............
...############.....##......
...##........##.....####....
..####......####.....###....
..##############......##....
.################.....##....
.################.....##....
.##ooo######ooo##.....##....
.##o#o######o#o##....###....
.##ooo######ooo##....##.....
.#######oo#######...###.....
.####o##oo##o####...##......
..####oo##oo####...###......
...############...###.......
....##########...####.......
....############.####.......
...#################........
...#################........
...################.........
...###############..........
...###############..........
...###############..........
...####.######.####.........
...####o######o####.........`;
const QUEEN = `
.............g..............
.......g.....g.....g........
.......gg...ggg...gg........
.......ggg.ggggg.ggg........
.......ggggggggggggg........
....##.ggggggggggggg.##.....
....####...........####.....
....######.......######.....
....###################.....
...#####################....
...#####################....
..###o###o#######o###o###...
..####ooo#########ooo####...
.###########################
..##########ooo##########...
.############o##############
...######o##o#o##o######....
....######oo###oo######.....
.....#################......
.......gggggggggggggg.......
......+++++++gg+++++++......
.....#######.gg.#######.....
....#####################...
....######################..
....#######################.
....#######################.
....#######################.
....######.#########.######.
....######o#########o######.`;
const TOM = `
......g.......g.......g.....
......gg.....ggg.....gg.....
......ggg...ggggg...ggg.....
......gggg.ggggggg.gggg.....
......ggggggggggggggggg.....
...##.ggggggggggggggggg.##..
...####...............####..
...######...+++++...######..
...#######..+++++..#######..
..############+############.
..############+############.
.#+++#######################
.####ooooo#######ooooo######
.#+++o##oo#######o##oo###+++
.####o##oo#######o##oo######
.#############o#############
.##+++######ooooo######+++##
..############o############.
..####+++##o##o##o##+++####.
...#########oo#oo#########..
....#####################...
...#######################..
..#########################.
..+++###################+++.
..#########################.
..+++###################+++.
..#########################.
..+++###################+++.
..#######.#########.#######.
..#######o#########o#######.`;
// the suits in pixels as big as the cats', for their chests
const SMALL = [
  '...#... ..###.. .#####. ####### .#####. ..###.. ...#...',
  '.##.##. ####### ####### .#####. ..###.. ...#...',
  '...#... ..###.. .#####. ####### ##.#.## ...#... ..###..',
  '..###.. ..###.. ##.#.## ####### ##.#.## ...#... ..###..',
].map((rows) => rows.split(' '));
/** A cat in the panel, as a function that puts a suit at this place on it. */
function cat(rows, x, y) {
  const list = rows.trim().split('\n');
  const paints = {
    '+': 'class="k-soft"',
    '#': '',
    o: 'class="k-cut" fill="currentColor"',
    g: 'class="k-gold" fill="currentColor"',
  };
  const start = `<g transform="translate(16 ${111.4 - 2.05 * list.length}) scale(2.05)">${pixels(list, paints)}`;
  return (suit) => `${start}<path class="k-cut" d="${dots(SMALL[suit], 1, x, y)}"/></g>`;
}
const COURTS = { 11: cat(KITTEN, 6, 19), 12: cat(QUEEN, 12, 21), 13: cat(TOM, 11, 21.5) };

// a square frame with its corners stepped, for around the aces
const FRAME = dots(
  Array.from({ length: 29 }, (_, j) =>
    Array.from({ length: 29 }, (_, i) => {
      const [x, y] = [i - 14, j - 14];
      const far = Math.hypot(x, y);
      return (far > 13.1 && far < 14.4 && (x + y) % 2 === 0) || (far > 11.5 && far < 12.5) ? '#' : '.';
    }).join('')
  ),
  2.2,
  -31.9,
  -31.9
);

// ---------------- the back ----------------
// half of a cat's head and neck, down to the middle column: the other half is its mirror image
// o: orange, d: its stripes, p: pink, w: white, e: its eyes, k: black
const HALF_A_CAT = `
...o.........
..ooo........
..opoo.......
..oppoo......
..oppooooodod
..oooooooodod
.oooooooooood
.oooooooooooo
.oooeeeeooooo
.ooeekkeeoooo
ddoeekkeeoooo
.oooeeeeowwpp
ddoooooowwwwp
.oooooowwwwwk
.oooooowwkwwk
..oooooowwkkw
...oooooowwww
....ooooooooo
....ooooooooo
...oodooooooo
...ooodoooooo
...oodooooooo
...ooodoooooo`;
/** The back's 39 x 59 pixels, like a court card: the cat, and the same upside down. */
function wall() {
  const W = 39;
  const H = 59;
  const grid = Array.from({ length: H }, () => Array(W).fill('b'));
  // paint a block, and its twin
  const block = (x, y, w, h, ch) => {
    for (let j = y; j < y + h; j++)
      for (let i = x; i < x + w; i++) {
        grid[j][i] = ch;
        grid[H - 1 - j][W - 1 - i] = ch;
      }
  };
  // bricks, with the joints between them; a few are lighter
  for (let y = 0; y < 30; y++)
    for (let x = 0; x < W; x++) {
      const row = Math.floor(y / 4);
      const along = x + (row % 2) * 4;
      if (y % 4 === 3 || along % 8 === 7) block(x, y, 1, 1, 'j');
      else if ((Math.floor(along / 8) * 5 + row * 3) % 7 === 0) block(x, y, 1, 1, 'l');
    }
  // a neon tube all around
  block(2, 2, 35, 1, 'n');
  block(2, 2, 1, 28, 'n');
  block(36, 2, 1, 28, 'n');
  block(2, 2, 1, 1, 'b');
  block(36, 2, 1, 1, 'b');
  // the cat
  HALF_A_CAT.trim()
    .split('\n')
    .forEach((row, j) =>
      [...row].forEach((ch, i) => {
        if (ch === '.') return;
        block(7 + i, 5 + j, 1, 1, ch);
        block(31 - i, 5 + j, 1, 1, ch);
      })
    );
  for (const [y, from] of [
    [18, 4],
    [21, 4],
  ]) {
    block(from, y, 3, 1, 'w');
    block(38 - from - 2, y, 3, 1, 'w');
  }
  // its collar, with a bell
  block(9, 27, 21, 5, 'c');
  block(9, 27, 21, 1, 'C');
  for (const [x, y, w, h] of [
    [17, 26, 5, 7],
    [16, 27, 7, 5],
  ])
    block(x, y, w, h, 'g');
  block(17, 29, 5, 1, 'k');
  return grid.map((row) => row.join(''));
}

export default {
  colours: {
    face: '#1b1e2b',
    red: '#ff5d8f',
    back: '#241a3d',
    line: '#6b5a99',
    emblem: '#3fe0d0',
    gold: '#ffcf5c',
    edge: '#5a5f73',
  },
  art: {
    letters,
    // the suits in pixels
    pip: (suit) => `<path class="pip" d="${SUITS[suit]}"/>`,
    // a square frame with its corners stepped
    ace: () => `<path class="k-soft" d="${FRAME}"/>`,
    // three cats
    court: (rank, put, suit) => COURTS[rank](suit),
    // the arrow in pixels
    recycle: () => `<path d="${AGAIN}"/>`,
    // the orange cat on a brick wall, twice. (pixels() draws everything a little too far to the right and down. Half of
    // that is taken off here, so that it's as much on all sides, and the back is the same upside down)
    back: (c) =>
      back(
        c,
        `<g transform="translate(4.96 4.96) scale(2)">${pixels(wall(), { b: 'fill="#33254f"', l: 'fill="#3f2f60"', j: 'fill="#22183a"', n: 'fill="#ff4f9a"', o: 'fill="#f2913d"', d: 'fill="#c4622a"', p: 'fill="#ff9db0"', w: 'fill="#fff3e0"', e: 'fill="#57e6c9"', k: 'fill="#1d1430"', c: 'fill="#2fbfb4"', C: 'fill="#7df0e2"', g: 'fill="#ffcf5c"' })}</g>`
      ),
  },
};
