// What the decks in pixel art share: the suits in squares, the panel that a jack, queen or king is in, and the arrow of an
// empty deck. (tools/Claude/pixel_art.py helps to draw such a character.)
import { dots, pixels } from './kit.js';

/** A drawing in rows of characters, as a list of them. */
export const rowsOf = (text) => text.trim().split('\n');

// ---------------- suits ----------------
// diamonds, hearts, spades and clubs, each a list of rows, 17 wide
export const SUITS = [
  '........#........ .......###....... ......#####...... .....#######..... ....#########.... ...###########... ..#############.. .###############. .###############. .###############. ..#############.. ...###########... ....#########.... .....#######..... ......#####...... .......###....... ........#........',
  '...###.....###... .#####...#####.. .#######.#######. ################# ################# ################# ################# ################# .###############. .###############. ..#############.. ...###########... ....#########.... .....#######..... ......#####...... .......###....... ........#........',
  '........#........ .......###....... ......#####...... .....#######..... ....#########.... ...###########... ..#############.. .###############. ################# ################# ################# ################# .######.#.######. ..####..#..####.. .......###....... .......###....... ......#####...... .....#######.....',
  '......#####...... .....#######..... .....#######..... .....#######..... .....#######..... ......#####...... ..####.###.####.. .######.#.######. ################# ################# ################# .######.#.######. ..####..#..####.. .......###....... .......###....... ......#####...... .....#######.....',
].map((rows) => rows.split(' '));

// the arrow of an empty deck
export const AGAIN = dots(
  Array.from({ length: 23 }, (_, j) =>
    Array.from({ length: 23 }, (_, i) => {
      const [x, y] = [i - 11, j - 11];
      const far = Math.hypot(x, y);
      const ring = far > 7.4 && far < 10.6 && !(x > 0 && y < 1 && y > -7);
      return ring || (x > 2 && y <= -4 && y > -11 && x + y > -1 && x < 11) ? '#' : '.';
    }).join('')
  ),
  2,
  21,
  41
);

// ---------------- the court ----------------
// the suits in squares as big as those of the court
const SMALL = [
  '....#.... ...###... ..#####.. .#######. ######### .#######. ..#####.. ...###... ....#....',
  '.##...##. ####.#### ######### ######### ######### .#######. ..#####.. ...###... ....#....',
  '....#.... ...###... ..#####.. .#######. ######### ######### .##.#.##. ....#.... ...###...',
  '...###... ...###... ...###... .##.#.##. ######### ######### .##.#.##. ....#.... ...###...',
].map((rows) => rows.split(' '));
// What the characters stand for. #: the suit's colour, +: half of it, o: the card's own, g: gold, f: half of that
const PAINTS = {
  '+': 'class="k-soft"',
  '#': '',
  o: 'class="k-cut" fill="currentColor"',
  g: 'class="k-gold" fill="currentColor"',
  f: 'class="k-gold k-soft" fill="currentColor"',
};
/**
 * A character of the court in the panel, from its rows (40 wide, 47 high): a function that puts a suit on it, with
 * its top left corner at x, y. The suit is cut out, or `dark` on a light place.
 */
export function portrait(text, x, y, dark = false) {
  const start = `<g transform="translate(10 39.9) scale(1.7)">${pixels(rowsOf(text), PAINTS)}`;
  return (which) => `${start}<path${dark ? '' : ' class="k-cut"'} d="${dots(SMALL[which], 1, x, y)}"/></g>`;
}
