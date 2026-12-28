// Canyon: a river between walls of red rock, seen from high above. The court is an armadillo, a
// coyote howling at the moon and a bighorn ram, the suits are cut from layers of rock, and the
// lines of a hiking map go around the aces.
import letters from './letters/western.js';
import {
  SOFT,
  back,
  both,
  hat,
  outline,
  ribbon,
  round,
  shape,
  smooth,
  stamp,
  twoWay,
  within,
} from './kit.js';

// ---------------- the suits and the aces ----------------
/** A line between two layers of rock, at the height `y`: what's to the right of a crack has sunk a little. */
const seam = (y) => {
  const crack = 3.5 - y * 0.28;
  /** The part from one x to another, so much lower. */
  const side = (from, to, low) =>
    Array.from(
      { length: Math.max(2, Math.ceil((to - from) * 2)) },
      (_, i, all = Math.max(2, Math.ceil((to - from) * 2))) => {
        const x = from + ((to - from) * i) / (all - 1);
        return [x, y + low + 0.7 * Math.sin(x * 0.33 + y) + 0.3 * Math.sin(x * 0.9)];
      }
    );
  return [side(-16, crack - 0.3, 0), side(crack + 0.3, 16, 1.7)];
};
const [THICK, THIN, CRACK] = [
  [-11, -3.5, 5, 12].flatMap(seam),
  [-7.3, 0.8, 8.6].flatMap(seam),
  [Array.from({ length: 60 }, (_, i) => [3.5 + (15 - i * 0.5) * 0.28, -15 + i * 0.5])],
];
// the suits, with the layers of the rock they're cut from
const SUITS = SOFT.map((d) => {
  const points = outline(d);
  return `<path class="pip" d="${d}"/><g class="k-cut k-line"><path opacity=".26" style="stroke-width:2.3;stroke-linecap:butt" d="${within(points, THICK)}"/><path opacity=".42" style="stroke-width:.8;stroke-linecap:butt" d="${within(points, THIN)}"/><path opacity=".42" style="stroke-width:.7" d="${within(points, CRACK)}"/></g>`;
});
/** One of the map's lines: a ring that's never quite round, and less so further out. */
const height = (r, deep) =>
  smooth(
    Array.from({ length: 20 }, (_, i) => {
      const a = (i * Math.PI) / 10;
      const far = r + deep * (Math.sin(i * 1.9 + 0.6) + 0.6 * Math.sin(i * 0.95 + 2));
      return [Math.sin(a) * far, -Math.cos(a) * far];
    })
  );

// ---------------- the court ----------------
const HORN = [
  [40, 66, 6.5],
  [29.5, 57.5, 6.8],
  [16.5, 59.5, 6.5],
  [9.5, 71.5, 6],
  [12, 85, 5.2],
  [22, 90.5, 4],
  [28.5, 84, 2.6],
  [25.5, 77.5, 0.8],
];
// the ridges across it
const RIDGES =
  'M33 53L29.5 63.5M25.5 50.8L25 62.5M18 52L20.5 63.5M11.5 56L16.5 66M5.5 62.5L13.5 70M3.5 70.5L14 74.5M3.8 78.5L14.5 78.5M7 86.5L15.5 81.8M13.5 92L18 84.5M21.5 94.5L22 86.5';
const COURTS = {
  // an armadillo
  11: (put) =>
    `<g transform="matrix(-.95 0 0 .95 85.8 6)"><circle class="k-soft" cx="66" cy="51" r="8.5"/><path class="k-line k-soft" style="stroke-width:1.5" d="M6 118.8H82"/><path class="k-edge" d="${ribbon(
      [
        [17, 102, 5],
        [9.5, 107, 3.6],
        [5.5, 113, 2.2],
        [3, 117, 0.7],
      ]
    )}"/><path class="k-edge" d="M19 104H31V115C31 118.8 28.5 118.8 25 118.8H18C16 118.8 16 116 18 115.5H19ZM47 104H58V115.5H61C63 116 63 118.8 61 118.8H50C47.5 118.8 47 118 47 115Z"/>` +
    '<path class="k-edge" d="M62 92C55 85 53.5 76.5 55.5 70C62 73.5 66.5 80 67.5 87Z"/><path class="k-edge" d="M66 90C62.5 82 63.5 74.5 67.5 69.5C71.5 74.5 73 82 71.5 89Z"/>' +
    '<path class="k-edge" d="M56 95C57.5 87.5 65 84 71.5 87C78 90 83 97.5 85.8 104C87 107 85 109 82 108.7C75 108 65.5 110.5 60 107C56 104 55 99.5 56 95Z"/><path class="k-edge" d="M9 107C5.5 82 17 61 36.5 61C54 61 63.5 77.5 62.5 101C62.3 105 61 107.5 58 108.5C44 111.5 24 111.5 13 109.5C10.5 109 9.3 108.5 9 107Z"/>' +
    `<g class="k-cut"><path class="k-line" style="stroke-width:1.5" d="M33 61.5C28.5 76 28.5 95 31.5 110.3M38.5 61.3C35 76 35 95 37 110.5M44 62.5C42 77 42 95 42.5 110.4M49.5 66C48.8 79 48.7 95 48 110"/><path class="k-line k-soft" style="stroke-width:1.3" d="M53.5 77h.1M57 84h.1M53.5 88h.1M58 94h.1M53.5 99h.1M57.5 103h.1M14 84h.1M19.5 76h.1M25 69.5h.1M12.5 95h.1M24.5 80h.1M14 103.5h.1M25.5 104h.1"/><circle cx="72" cy="96" r="3.3"/><path class="k-line" style="stroke-width:1.5" d="M73 104.3Q77.5 105.5 81.5 103"/><circle cx="84" cy="105" r="1.5"/>${put(19.5, 92, 13)}</g><circle cx="73" cy="95" r="1.2"/></g>${hat(11, 15.8, 92.5, 0.61, -22)}`,
  // a coyote
  12: (put) =>
    '<circle class="k-soft" cx="27" cy="60" r="18.5"/><path class="k-line k-soft" style="stroke-width:1.5" d="M8 118.8H80"/><path class="k-edge" d="M60 119C68 119.5 78 117 81.5 109C83.5 103 82 96 77.5 91C78 98 74.5 104 66 106.5Z"/>' +
    '<path class="k-edge" d="M47.5 62C54.5 61.5 60 62.5 64.5 66.5C60.5 71 55 72.5 49 72Z"/><path class="k-edge" d="M28.5 38.2C31.5 38 34.5 41 38.5 45.5C44 49.5 50.5 53 53 60.5C54.5 66 54 70.5 57 77C63 86 69.5 96 69.5 108C69.5 113 68 119.3 64 119.3H31C27 119.3 27 115.5 31 115C32.5 108 31 101 29 95C26.5 87 28 78 31.5 71C31 65 27 60 23.5 55.5C21.5 52.5 21 49.5 22 47.5C24.5 50 27 52.5 30 53.5C29 49.5 26.5 45.5 25.5 42.5C25 40.5 26.5 38.5 28.5 38.2Z"/>' +
    `<g class="k-cut"><path class="k-line" style="stroke-width:1.9" d="M38 53.5Q40.5 57.3 44.5 56"/><path class="k-line" style="stroke-width:1.3" d="M38.5 54.5L36.5 56M40.7 56.3L39.7 58.5"/><circle cx="28" cy="40.5" r="1.9"/><path class="k-line k-soft" style="stroke-width:1.5" d="M56 116C50 108 50.5 97 58.5 91.5M31 86L34.5 89.5L36 84.5L40 88.5L41.5 83M38.5 115V119M43 115V119"/>${put(42, 100, 13.5)}</g>${hat(12, 47, 53.3, 0.56, 38)}`,
  // a bighorn ram
  13: (put) =>
    `<path class="k-edge" d="M16 119.5C16 106 28 97 44 97S72 106 72 119.5Z"/>${both(`<path class="k-edge" d="M35 77C30 73.5 24.5 73.5 20.5 76.5C24 81 30 82 35 81.5Z"/><path class="k-edge" d="${ribbon(HORN)}"/><path class="k-cut k-line" opacity=".5" style="stroke-width:1.3" d="${RIDGES}"/>`)}` +
    '<path class="k-edge" d="M44 61C53 61 58 67 57.5 75.5C57 82 54.5 86 53.5 92C52.8 98.5 50 103 44 103S35.2 98.5 34.5 92C33.5 86 31 82 30.5 75.5C30 67 35 61 44 61Z"/><g class="k-cut"><circle cx="37" cy="76" r="3.9"/><circle cx="51" cy="76" r="3.9"/><path class="k-line" style="stroke-width:1.9" d="M32.5 69.8L40.5 72M55.5 69.8L47.5 72"/><path d="M39.5 90.5C41 89 47 89 48.5 90.5C48 93.5 46 95 44 95S40 93.5 39.5 90.5Z"/><path class="k-line" style="stroke-width:1.5" d="M44 95V97M39.5 98.5Q44 101 48.5 98.5"/>' +
    `<path class="k-line k-soft" style="stroke-width:1.3" d="M22 112L25 115L27 111M66 112L63 115L61 111M29 105.5L31.5 108.5M59 105.5L56.5 108.5"/>${put(44, 111.3, 12)}</g><circle cx="38" cy="76.8" r="1.9"/><circle cx="50" cy="76.8" r="1.9"/>${hat(13, 44, 65, 0.9)}`,
};

// ---------------- the back ----------------
const RIVER = 'M30 1C30 22 66 26 66 44C66 58 22 70 22 84C22 102 58 106 58 127';
// the layers, from the rim down to the water: how wide, and in which colour
const LAYERS = [
  [96, '#5d2a49'],
  [88, '#74334e'],
  [84, '#682d4b'],
  [74, '#93404b'],
  [66, '#b04f43'],
  [62, '#a04645'],
  [53, '#c9653f'],
  [45, '#de8145'],
  [41, '#d0733f'],
  [33, '#f1a659'],
  [25, '#ffc987'],
  [18, '#2a8f8c'],
  [15, '#45cfc0'],
];
/** A bush: a few round tufts. */
const bush = (x, y, r) =>
  round(x, y, r) + round(x + r * 1.2, y + r * 0.5, r * 0.8) + round(x - r * 1.1, y + r * 0.6, r * 0.7);

export default {
  colours: {
    face: '#3b1c2f',
    ink: '#fff0ea',
    red: '#ff9b78',
    back: '#5d2a49',
    line: '#4fdccb',
    emblem: '#ffb454',
    gold: '#ffc15e',
    edge: '#d98a6a',
  },
  art: {
    letters,
    // layers of rock
    pip: (suit, place) => (place === 'court' ? shape(SOFT, suit) : SUITS[suit]),
    // a map's lines
    ace: () =>
      `<g class="k-line" style="stroke-width:1"><path opacity=".8" d="${height(25.8, 0.6)}"/><path opacity=".6" d="${height(28.3, 1.1)}"/><path opacity=".45" d="${height(30.8, 1.6)}"/><path opacity=".3" d="${height(33.2, 2.1)}"/></g>`,
    // an armadillo, a coyote and a ram
    court: (rank, put) => COURTS[rank](put),
    // the river, with a canoe on it
    back: (c) =>
      back(
        c,
        `<g fill="none">${LAYERS.map(([w, colour]) => `<path d="${RIVER}" stroke="#2c1226" stroke-width="${w + 1.2}" opacity=".45"/><path d="${RIVER}" stroke="${colour}" stroke-width="${w}"/>`).join('')}</g>` +
          twoWay(
            `<path d="M28 6C28.5 17 38 24 47 28.5M33.5 5C34.5 14.5 42 20 50 24.5M61 33C64.5 36.5 66.5 40 66 44.5M65.5 51C62 56 57 59 52 61.5" stroke="#d6fff8" stroke-width=".9" stroke-linecap="round" stroke-dasharray="6 4 2.5 5" fill="none" opacity=".85"/><path d="${bush(12, 21, 2.3)}${bush(76, 14, 2.5)}${bush(81.5, 37, 2.2)}${bush(35, 41.5, 2.1)}${bush(8, 46, 2.5)}${bush(52, 10, 1.7)}" fill="#1f4f4d"/><path d="${bush(12.4, 20.4, 1.5)}${bush(76.4, 13.3, 1.7)}${bush(81.9, 36.3, 1.4)}${bush(35.4, 40.9, 1.3)}${bush(8.4, 45.3, 1.7)}${bush(52.4, 9.5, 1.1)}" fill="#3a7d74"/>`,
            'banks'
          ) +
          `<g transform="translate(44 64) rotate(-30)"><path d="M-14 0C-8-5.5 8-5.5 14 0C8 5.5-8 5.5-14 0Z" fill="#fff0ea" stroke="#3b1c2f" stroke-width="1.2"/><path d="M-10.5 0C-6-3.3 6-3.3 10.5 0C6 3.3-6 3.3-10.5 0Z" fill="#8c3b46"/><path d="M-4.5-3V3M4.5-3V3" stroke="#ffc987" stroke-width="1.7"/><path d="M-7 6.5L7-6.5" stroke="#3b1c2f" stroke-width="1.2" stroke-linecap="round"/><path d="${stamp('M-1.3 0C-1.7-2.5-1.2-4 0-4.5C1.2-4 1.7-2.5 1.3 0Z', 6, -5.6, 47, 1)}${stamp('M-1.3 0C-1.7-2.5-1.2-4 0-4.5C1.2-4 1.7-2.5 1.3 0Z', -6, 5.6, 227, 1)}" fill="#ffc15e" stroke="#3b1c2f" stroke-width=".7"/></g>`
      ),
  },
};
