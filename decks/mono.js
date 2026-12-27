// Monochrome: cut out of black and grey paper with a ruler and compasses. The jack is made of
// triangles, the queen of circles and the king of squares, the suits of the same shapes, two
// halves of a ring that don't meet go around the aces, and the back is a floor of tiles.
import letters from './letters/geometric.js';
import { back, round } from './kit.js';

// ---------------- the suits and the aces ----------------
// only circles and straight lines
const SUITS = [
  'M0-14.5L11.2 0L0 14.5L-11.2 0Z',
  'M0 13.8L-11.4 2.4A8.06 8.06 0 0 1 0-9A8.06 8.06 0 0 1 11.4 2.4Z',
  'M0-14L-11.4-2.6A8.06 8.06 0 0 0-1.5 10L-5.5 14H5.5L1.5 10A8.06 8.06 0 0 0 11.4-2.6Z',
  'M0-14.5A6.7 6.7 0 0 0-5.2-3.6A6.7 6.7 0 1 0-1.2 7L-5.5 14H5.5L1.2 7A6.7 6.7 0 1 0 5.2-3.6A6.7 6.7 0 0 0 0-14.5Z',
];

// ---------------- the court ----------------
// the light and the dark side of every face, and its eyes
const COURTS = {
  // of triangles
  11: (put) =>
    '<path d="M44 76L77 120H11Z"/><path class="k-soft" d="M55 40L78 46L60 57Z"/><path d="M22 63L55 38.5L66 63Z"/><g class="k-cut"><path d="M29 65H59L44 91Z"/></g><path class="k-soft" d="M44 65H59L44 91Z"/><path d="M35 69.5H41L38 74.5ZM47 69.5H53L50 74.5Z"/>' +
    `<g class="k-cut">${put(44, 107, 18)}</g>`,
  // of circles
  12: (put) =>
    '<circle class="k-soft" cx="44" cy="70" r="22"/><path d="M12 120A32 32 0 0 1 76 120Z"/><circle cx="44" cy="43" r="5"/><circle cx="32.5" cy="45.5" r="4"/><circle cx="55.5" cy="45.5" r="4"/><g class="k-cut"><circle cx="44" cy="71" r="15"/></g><path class="k-soft" d="M44 56A15 15 0 0 1 44 86Z"/><circle cx="38" cy="70" r="2.7"/><circle cx="50" cy="70" r="2.7"/>' +
    `<g class="k-cut">${put(44, 106, 18)}</g>`,
  // of squares
  13: (put) =>
    '<path d="M12 94H76V120H12Z"/><path d="M26 58V40H34V48H40V40H48V48H54V40H62V58Z"/><g class="k-cut"><path d="M29 60H59V90H29Z"/></g><path class="k-soft" d="M44 60H59V90H44Z"/><path d="M34 66H39.5V71.5H34ZM48.5 66H54V71.5H48.5ZM29 78H59V90H53V97H35V90H29Z"/>' +
    `<g class="k-cut"><path d="M40 80.5H48V83.5H40Z"/>${put(44, 108.5, 18)}</g>`,
};

// ---------------- the back ----------------
const S = 19.7; // how large a tile is
const [INK, DARK, GREY, LIGHT, WHITE] = ['#161616', '#5a5a5a', '#a3a3a3', '#dcdcdc', '#ffffff'];
/** A tile in this column and row: its colour, and what's on it in another one, turned by `deg`. */
const tile = (col, row, ground, drawing, colour, deg = 0) =>
  `<g mask="url(#tile)" transform="translate(${(44 + (col - 2) * S).toFixed(1)} ${(64 + (row - 3) * S).toFixed(1)})"><path d="M-1-1H21V21H-1Z" fill="${ground}"/><path d="${drawing}" fill="${colour}" transform="rotate(${deg} ${S / 2} ${S / 2})"/></g>`;
// What's on them goes on past their edges, where it's cut off. A tile is cut a little too large at the
// right and at the bottom, under its neighbours, and the lower half exactly in the middle: that way
// nothing shines through between two of them. (Masks cut a tile as a whole, clip paths each shape.)
const CUTS =
  '<mask id="tile"><path d="M0 0H20.5V20.5H0Z" fill="#fff"/></mask><mask id="lower" maskUnits="userSpaceOnUse" x="0" y="60" width="88" height="68"><path d="M0 64H88V128H0Z" fill="#fff"/></mask>';
const QUARTER = `M-1-1H${S}V0A${S} ${S} 0 0 1 0 ${S}H-1Z`;
const HALF = `M0-1H${S}V0A${S / 2} ${S / 2} 0 0 1 0 0Z`;
const CORNER = `M-1-1H${S + 1}L-1 ${S + 1}Z`;
const DISC = round(S / 2, S / 2, 6.5);
const BARS = 'M-1-1H4V21H-1ZM8-1H12V21H8ZM16-1H21V21H16Z';
const ARCS = `M-1-1H6V0A6 6 0 0 1 0 6H-1ZM-1 10H0A10 10 0 0 0 10 0V-1H14V0A14 14 0 0 1 0 14H-1ZM-1 18H0A18 18 0 0 0 18 0V-1H${S}V0A${S} ${S} 0 0 1 0 ${S}H-1Z`;
const TILES = [
  tile(0, 0, LIGHT, QUARTER, INK),
  tile(1, 0, DARK, HALF, WHITE),
  tile(2, 0, WHITE, BARS, INK),
  tile(3, 0, GREY, QUARTER, WHITE, 90),
  tile(0, 1, INK, DISC, WHITE),
  tile(1, 1, WHITE, ARCS, DARK, 180),
  tile(2, 1, INK, CORNER, GREY),
  tile(3, 1, LIGHT, HALF, INK, 90),
  tile(0, 2, GREY, CORNER, WHITE, 270),
  tile(1, 2, INK, QUARTER, LIGHT, 90),
  tile(2, 2, WHITE, QUARTER, INK, 180),
  tile(3, 2, DARK, DISC, WHITE),
].join('');

export default {
  colours: {
    face: '#ffffff',
    ink: '#111111',
    red: '#111111',
    back: '#ffffff',
    line: '#161616',
    emblem: '#a3a3a3',
    gold: '#8a8a8a',
    edge: '#c2c2c2',
  },
  art: {
    letters,
    // (hearts and diamonds are only outlines here: js/decks.js)
    pip: (suit) => `<path class="pip" d="${SUITS[suit]}"/>`,
    // a ring cut in two, and one half moved in
    ace: () =>
      `<path d="${[
        [36, 33.5],
        [31, 28.5],
      ]
        .map(
          ([far, near]) => `M0-${far}A${far} ${far} 0 0 1 0 ${far}V${near}A${near} ${near} 0 0 0 0-${near}Z`
        )
        .join('')}${[
        [33.5, 31],
        [28.5, 26],
      ]
        .map(
          ([far, near]) => `M0-${far}A${far} ${far} 0 0 0 0 ${far}V${near}A${near} ${near} 0 0 1 0-${near}Z`
        )
        .join('')}"/>`,
    // triangles, circles and squares
    court: (rank, put) => COURTS[rank](put),
    // the floor
    back: (c) =>
      back(
        c,
        `<g id="floor">${TILES}</g><g mask="url(#lower)"><use href="#floor" transform="rotate(180 44 64)"/></g>`,
        { defs: CUTS }
      ),
  },
};
