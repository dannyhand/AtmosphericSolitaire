// Stone: a wall of blocks with old signs on them, around a gate with light in it. The court is
// a block with a tree on it, a sphinx and a great stone head, the suits are blocks as well,
// and the signs go around the aces.
import letters from './letters/chiselled.js';
import { SOFT, back, both, hat, outline, shape, twoWay } from './kit.js';

// the lettering's 8 looks like an hourglass, and its J like a tick: so these two have shapes of their own
const OWN = {
  8: [
    16.5,
    'M8.2-22.6L14.7-16.5L11-11.7L16-5.7L8.2 .5L.4-5.7L5.4-11.7L1.7-16.5ZM8.2-18.5L5.7-16.2L8.2-13.7L10.7-16.2ZM8.2-9.4L4.5-5.7L8.2-3L11.9-5.7Z',
  ],
  J: [
    14.2,
    'M3.6-22.2L13.7-21.7L13.2-18.4L11.3-18.7L11.4-5.8L8.7-.7L4.6 .5L1.2-1.4L.2-6.3L3.6-7L4.4-3.9L5.7-3.1L7.3-4.2L7.9-6.8L7.7-18.6L3.8-18.3Z',
  ],
};

// ---------------- the suits and the aces ----------------
// how deep the blocks are: the front is drawn up to the left, and the sides from there to the lower right
const DEEP = 1.5;
// the suits, as blocks of stone: the front, and those of their sides that can be seen from there
const SUITS = SOFT.map((d) => {
  const points = outline(d, 4);
  // each side that can be seen: from the edge of the front to that of the back
  const sides = points.map(([x, y], i) => {
    const [bx, by] = points.at(i - 1);
    const seen = y - by - (x - bx) > 0.05;
    /** A corner, on the front (-1) or the back (1). */
    const at = (px, py, way) => `${(px + way * DEEP).toFixed(1)} ${(py + way * DEEP).toFixed(1)}`;
    return seen ? `M${at(bx, by, -1)}L${at(x, y, -1)}L${at(x, y, 1)}L${at(bx, by, 1)}Z` : '';
  });
  return `<path opacity=".48" d="${sides.join('')}"/><path class="k-edge" style="stroke-width:1.1" transform="translate(-${DEEP} -${DEEP})" d="${d}"/>`;
});
// the signs, each about 7 across around 0,0
const SIGNS = [
  'M-3.2-3.2H3.2V3.2H-3.2ZM0-3.2V3.2M-3.2 0H3.2',
  'M0-3.6L3.7 3H-3.7ZM0-.9V1.2',
  'M0 .3C1.3-1.2 2.5 .6 1 1.7C-1.5 3-3.5-.6-1.7-2.6C.6-5 4.3-2.5 3.8 1',
  'M0 3.5V-3.5M-2.8-.8L0-3.5L2.8-.8M-2.5 3.5H2.5',
  'M-3.5-1.6Q-1.75-3.5 0-1.6T3.5-1.6M-3.5 1.8Q-1.75-.1 0 1.8T3.5 1.8',
  'M-3.9 0L0-3L3.9 0L0 3ZM0 0h.1',
];
// the signs around an ace
const RING = Array.from({ length: 12 }, (_, i) => {
  const a = (i * Math.PI) / 6;
  return `<path transform="translate(${(Math.sin(a) * 31).toFixed(1)} ${(-Math.cos(a) * 31).toFixed(1)}) scale(1.05)" d="${SIGNS[(i * 5) % 6]}"/>`;
}).join('');

// ---------------- the court ----------------
/** Something on one of the block's faces: it leans the way that face does, to the left (-1) or right. */
const carved = (side, drawing) =>
  `<g transform="translate(44 88) matrix(1 ${side * -0.5} 0 1 0 0)">${drawing}</g>`;
const COURTS = {
  // a block with grass and a tree on it
  11: (put) =>
    `<path class="k-edge" d="M44 62L72 76V104L44 118L16 104V76Z"/><g class="k-cut"><path opacity=".22" d="M16 76L44 90V118L16 104Z"/><path opacity=".44" d="M72 76L44 90V118L72 104Z"/><path class="k-line" style="stroke-width:1.5" d="M44 90V118"/><path class="k-line k-soft" style="stroke-width:1.2" d="M16.5 88L23 91.5V97M34 103.5V108L43 112.5M71.5 88L65 91.5V97M54 103.5V108L45 112.5"/>` +
    `${carved(-1, '<circle cx="-14" cy="13" r="3.7"/>')}${carved(1, '<circle cx="14" cy="13" r="3.7"/>')}<path class="k-line" style="stroke-width:1.9" d="M38 102.5L44 106L50 102.5"/></g>${carved(-1, '<circle cx="-13" cy="12" r="1.3"/>')}${carved(1, '<circle cx="15" cy="12" r="1.3"/>')}` +
    '<path class="k-edge" style="stroke-width:1.5" d="M44 62L72 76V81L68.5 79.5L65.5 84L61.5 82.5L58 88L53.5 86L50 91L46.5 89.5L44 95L40.5 89.5L37 91.5L33.5 86L29.5 87.5L26.5 82L22.5 83.5L19.5 79.5L16 81V76Z"/>' +
    `<path class="k-edge" d="M27.7 60H32.3L33.5 78.5H26.5Z"/><path class="k-edge" d="M30 38.5C34.5 38.5 37 41 37.5 43.8C41.5 43.5 44.5 46.5 44 50.5C46.5 53.5 45 58.5 41 59.5C39.5 63 34.5 64.5 30 62.5C25.5 64.5 20.5 63 19 59.5C15 58.5 13.5 53.5 16 50.5C15.5 46.5 18.5 43.5 22.5 43.8C23 41 25.5 38.5 30 38.5Z"/><g class="k-cut">${put(30, 52, 12.5)}</g>${hat(11, 54, 79, 0.86, 3)}`,
  // a sphinx
  12: (put) =>
    '<path class="k-soft" opacity=".55" d="M43 101L65 62L86 101Z"/><path class="k-edge" d="M29 92C40 87 51 89.5 58 92C65 87.5 77 90 79.5 100V113H22C22 105 24 97 29 92Z"/><path class="k-line" style="stroke-width:3" d="M79 106C84 104 84.5 98 81 96"/><path class="k-edge" d="M35 100L13 103.5C8.5 104.3 6.5 107.5 7 113H38Z"/><path class="k-edge" d="M4 112.5H84V119.5H4Z"/>' +
    '<path class="k-edge" d="M32 54C44 54 47.5 64 48.5 76C49 84 50.5 90 53 95C46 99.5 38 97.5 32 97.5S18 99.5 11 95C13.5 90 15 84 15.5 76C16.5 64 20 54 32 54Z"/>' +
    `<g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.5" d="M17 72.5L22 71.5M16.3 78.5L22 77.5M15.3 84.5L23 83.5M13.8 90L25 89.5M47 72.5L42 71.5M47.7 78.5L42 77.5M48.7 84.5L41 83.5M50.2 90L39 89.5"/></g><path class="k-edge" d="M32 60.5C39 60.5 43 65.5 43 72.5C43 80.5 38 87 32 87S21 80.5 21 72.5C21 65.5 25 60.5 32 60.5Z"/>` +
    `<g class="k-cut"><path class="k-line" style="stroke-width:2" d="M24.3 73Q27.5 76.5 30.5 73M33.5 73Q36.5 76.5 39.7 73"/><path class="k-line" style="stroke-width:1.3" d="M24.5 73.5L22.9 75M26.2 75L25.4 76.9M39.5 73.5L41.1 75M37.8 75L38.6 76.9"/><path class="k-line" style="stroke-width:1.6" d="M29.3 80.5Q32 82.7 34.7 80.5"/><path class="k-line k-soft" style="stroke-width:1.5" d="M64.5 112C61 105 64 97.5 71 95.5M10 109.5V113M13.5 109.5V113M24 115.8H40M50 115.8H70"/>${put(51, 104.7, 11.5)}</g>${hat(12, 32, 60, 0.84)}`,
  // a stone head
  13: (put) =>
    `${both('<path class="k-edge" d="M26 66C21.5 66 19.5 69.5 20 74L22 93C22.5 97 26.5 97 27.5 93Z"/>')}<path class="k-edge" d="M31 53H57C61 53 63.5 55 63.8 59L66 86C66.5 96 64 104.5 58.5 109.5V119.5H29.5V109.5C24 104.5 21.5 96 22 86L24.2 59C24.5 55 27 53 31 53Z"/>` +
    '<g class="k-cut"><path opacity=".18" d="M46 53H57C61 53 63.5 55 63.8 59L66 86C66.5 96 64 104.5 58.5 109.5V119.5H46Z"/><path d="M27.5 75C31 71.5 37.5 71.5 41.5 74.5L41 81C36.5 83.5 31 83.3 27.5 80.5ZM60.5 75C57 71.5 50.5 71.5 46.5 74.5L47 81C51.5 83.5 57 83.3 60.5 80.5Z"/></g><circle cx="35.5" cy="78" r="2.7"/><circle cx="52.5" cy="78" r="2.7"/>' +
    `<path class="k-edge" style="stroke-width:1.7" d="M40.5 71H47.5L49.5 92C50.5 95.5 49 97.5 46.5 97.5H41.5C39 97.5 37.5 95.5 38.5 92Z"/><path class="k-edge" style="stroke-width:1.7" d="M25.5 69C32 65.5 39.5 66 44 69.5C48.5 66 56 65.5 62.5 69V73.5C56 71 49 71.5 44 74.5C39 71.5 32 71 25.5 73.5Z"/>` +
    `<g class="k-cut"><path d="M33 103.5C37 101 41 101.5 44 102.5C47 101.5 51 101 55 103.5C51.5 106.5 36.5 106.5 33 103.5Z"/><path class="k-line k-soft" style="stroke-width:1.2" d="M27 87L30 90.5L28 94M61 98L58 95.5V91.5M31 58L34 61.5"/>${put(44, 113.2, 9.5)}</g>${hat(13, 44, 56, 0.88)}`,
};

// ---------------- the back ----------------
const [W, H, E] = [8.7, 5, 9.5];
/** A block whose nearest corner (of its top) is at x, y: `kind` says what's on it. */
const block = (x, y, kind) => {
  const top = { grass: '#8aa856', water: '#7fb2ec' }[kind] ?? '#bdb4a4';
  /** A point of it. */
  const p = (dx, dy) => `${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}`;
  return (
    `<path fill="${top}" d="M${p(0, 0)}L${p(-W, -H)}L${p(0, -2 * H)}L${p(W, -H)}Z"/><path fill="#8d8576" d="M${p(0, 0)}L${p(-W, -H)}L${p(-W, E - H)}L${p(0, E)}Z"/><path fill="#696255" d="M${p(0, 0)}L${p(W, -H)}L${p(W, E - H)}L${p(0, E)}Z"/>` +
    (kind === 'grass'
      ? `<path fill="#6d8a3f" d="M${p(-W, -H)}L${p(0, 0)}L${p(W, -H)}L${p(W, 1.5 - H)}L${p(5, 0)}L${p(3, -0.5)}L${p(0, 2.2)}L${p(-3, 0)}L${p(-5.5, -0.8)}L${p(-W, 2 - H)}Z"/>`
      : '') +
    (kind === 'water'
      ? `<path stroke="#d6eaff" stroke-width=".7" stroke-linecap="round" d="M${p(-3, -5.5)}h3.5M${p(1, -3.8)}h3"/>`
      : '') +
    (typeof kind === 'number'
      ? `<g transform="translate(${(x + (kind % 2 ? W / 2 : -W / 2)).toFixed(1)} ${(y + E / 2 - H / 2).toFixed(1)}) matrix(1 ${kind % 2 ? -0.575 : 0.575} 0 1 0 0) scale(.82)"><path d="${SIGNS[kind % 6]}" fill="none" stroke="#ffcf6e" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></g>`
      : '')
  );
};
// the wall, from behind to the front: what's special in it, by row and place
const SPECIAL = {
  '0,1': 'grass',
  '0,4': 2,
  '1,2': 1,
  '1,3': 'grass',
  '1,5': 0,
  '2,0': 'grass',
  '2,3': 4,
  '2,4': 'water',
  '3,1': 5,
  '3,2': 'water',
  '3,4': 'grass',
  '4,0': 3,
  '4,2': 2,
  '4,5': 'grass',
};
// the wall: rows of blocks, a few of them with a sign
const WALL = Array.from({ length: 5 }, (_, row) =>
  Array.from({ length: 6 }, (_, i) =>
    block(0.5 + i * W * 2 + (row % 2) * W, 9 + row * (H + E), SPECIAL[`${row},${i}`])
  ).join('')
).join('');

export default {
  colours: {
    face: '#36332e',
    ink: '#f5f1e8',
    red: '#ffa088',
    back: '#4a4743',
    line: '#f2c46d',
    emblem: '#9ec7f2',
    gold: '#f2c46d',
    edge: '#a89f8d',
  },
  art: {
    letters: { ...letters, ...OWN, bold: 0.7 },
    // blocks
    pip: (suit, place) => (place === 'court' ? shape(SOFT, suit) : `<g class="pip">${SUITS[suit]}</g>`),
    // the signs
    ace: () => `<g class="k-line" opacity=".6" style="stroke-width:1.4">${RING}</g>`,
    // a block, a sphinx and a stone head
    court: (rank, put) => COURTS[rank](put),
    // the wall and the gate
    back: (c) =>
      back(
        c,
        twoWay(`<rect x="3" y="3" width="82" height="61" fill="#5a544a"/>${WALL}`, 'wall') +
          '<path d="M3 57.5H85V70.5H3Z" fill="#8d8576"/><path d="M3 57.5H85V59.3H3Z" fill="#bdb4a4"/><path d="M3 68.7H85V70.5H3Z" fill="#bdb4a4"/>' +
          twoWay(
            `<g fill="none" stroke="#ffcf6e" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path transform="translate(10.5 64) scale(.9)" d="${SIGNS[0]}"/><path transform="translate(20 64) scale(.9)" d="${SIGNS[1]}"/></g>`,
            'signs'
          ) +
          `<circle cx="44" cy="64" r="18" fill="#696255"/><g stroke="#4a4437" stroke-width="1">${Array.from({ length: 12 }, (_, i) => `<path transform="translate(44 64) rotate(${i * 30 + 15})" d="M0-18V-12.5"/>`).join('')}</g><circle cx="44" cy="64" r="18" fill="none" stroke="#bdb4a4" stroke-width="1.2"/><circle cx="44" cy="64" r="12.5" fill="url(#light)" stroke="#4a4437" stroke-width="1"/>` +
          twoWay(
            '<path d="M44 64C46.5 60 41 57.5 38.5 60.5C35 65 39.5 72 46 71" fill="none" stroke="#a5661a" stroke-width="1.7" stroke-linecap="round"/>',
            'spiral'
          ),
        {
          defs: '<radialGradient id="light"><stop stop-color="#fff3cf"/><stop offset=".6" stop-color="#ffd67d"/><stop offset="1" stop-color="#eda53c"/></radialGradient>',
        }
      ),
  },
};
