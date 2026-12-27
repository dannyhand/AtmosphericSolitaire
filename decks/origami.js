// Origami: two paper cranes around a star, on red paper with a pattern of hemp leaves. The court
// is a paper boat, a pinwheel and an elephant, and the suits, the ranks and the ring around
// the aces are folded too.
import letters from './letters/folded.js';
import { around, back, both, hat, round, twoWay } from './kit.js';

// ---------------- the ranks ----------------
// The lettering's own J could be a T, its Q an O, its K an H, and its 0 has a strip across, which makes
// an N of it on a small card. These are folded more plainly.
const RANKS = {
  ...letters,
  faint: 0.74,
  J: [17.5, 'M10.7-4.2V-22.2H16V-4.2L10.7 0ZM.9-5V-10H6.1V-5Z', 'M5.1 0L.9-5H10.7V0Z'],
  Q: [
    22,
    'M1.1-5V-18.3L6.3-22.6V-5ZM14.6-5V-17.6H19.8V-5ZM10.2-9.2H15.7L22.3 .7H16.8Z',
    'M6.3-17.6V-22.6H15.6L19.8-17.6ZM5.3 0L1.1-5H14.6V0Z',
  ],
  K: [22, 'M1.3 0V-22.6H6.5V0ZM8.8-9.6L13-14.6L21.8 0H14.7Z', 'M6.5-6.9V-14.4L13.3-22.6H20.2Z'],
  0: [
    19,
    'M1.1-5V-17.9L6.3-22.2V-5ZM12.7 0V-17.2H17.9V-4.1Z',
    'M6.3-17.2V-22.2H13.7L17.9-17.2ZM5.3 0L1.1-5H12.7V0Z',
  ],
};

// ---------------- the suits ----------------
/** A corner of the club's leaves: six around x, y, and only the right half (1) or the left one (-1). */
const leaf = (x, y, side) => {
  /** The i-th of the six. */
  const at = (i) =>
    `${(x + side * Math.sin((i * Math.PI) / 3) * 7.6).toFixed(1)} ${(y - Math.cos((i * Math.PI) / 3) * 7.6).toFixed(1)}`;
  return `M${at(0)}L${at(1)}L${at(2)}L${at(3)}Z`;
};
// the paper of each, from the side that lies in the shade to the one in the light
const SUITS = [
  ['M0-15.5L11.5 0L0 5Z', 'M0 15.5L-11.5 0L0 5ZM0 5L11.5 0L0 15.5Z', 'M0-15.5L-11.5 0L0 5Z'],
  [
    'M0-7L14.5-2.5L0 14.5Z',
    'M0-7L-14.5-2.5L0 14.5ZM0-7L4.5-12.5H10.5L14.5-7.5V-2.5Z',
    'M0-7L-4.5-12.5H-10.5L-14.5-7.5V-2.5Z',
  ],
  [
    'M0 3L13.5 1.5V7L9 10.5H4L0 5.5ZM0 5.5L5 15.5H0Z',
    'M0-16L13.5 1.5L0 3ZM0 3L-13.5 1.5V7L-9 10.5H-4L0 5.5ZM0 5.5L-5 15.5H0Z',
    'M0-16L-13.5 1.5L0 3Z',
  ],
  [
    `${leaf(0, -8.2, 1)}${leaf(7, 3.4, 1)}M0 2.5L5 15.5H0Z`,
    `${leaf(7, 3.4, -1)}${leaf(-7, 3.4, 1)}M0 2.5L-5 15.5H0Z`,
    `${leaf(0, -8.2, -1)}${leaf(-7, 3.4, -1)}`,
  ],
].map((papers) => papers.map((d, i) => `<path opacity="${[1, 0.8, 0.6][i]}" d="${d}"/>`).join(''));

// ---------------- the court ----------------
/** Paper with its folds: what it all looks like, and the parts where the light falls, more or less. */
const folded = (whole, ...lit) =>
  `<path class="k-edge" d="${whole}"/><g class="k-cut">${lit.map(([d, much]) => `<path opacity="${much}" d="${d}"/>`).join('')}</g>`;
const EAR = folded(
  'M30 61L6.5 56.5L4 83L16.5 97L30 87Z',
  ['M30 61L6.5 56.5L13 79Z', 0.36],
  ['M6.5 56.5L4 83L13 79Z', 0.18],
  ['M13 79L16.5 97L30 87Z', 0.24]
);
const VANE = 'M0 0L-6.5-31L15.5-23Z';
const BEND = 'M0 0L15.5-23L18-8.5Z';

const COURTS = {
  // a paper boat
  11: (put) =>
    '<path class="k-soft" d="M6 113L15.5 106L25 113L34.5 106L44 113L53.5 106L63 113L72.5 106L82 113V120H6Z"/>' +
    `${folded('M44 57L63 89H25Z', ['M44 57L25 89H44Z', 0.32])}${folded('M4.5 80L30 87H58L83.5 80L67 110H21Z', ['M4.5 80L30 87L21 110Z', 0.32], ['M83.5 80L58 87L67 110Z', 0.16])}` +
    `<g class="k-cut"><circle cx="35.5" cy="95.5" r="3.2"/><circle cx="52.5" cy="95.5" r="3.2"/><path class="k-line" style="stroke-width:1.8" d="M40 101Q44 104.5 48 101"/>${put(44, 77.3, 11.5)}</g><circle cx="36.5" cy="94.5" r="1.1"/><circle cx="53.5" cy="94.5" r="1.1"/><path class="k-line k-soft" style="stroke-width:1.8;stroke-linejoin:miter" d="M9 119L18.5 112L28 119M60 119L69.5 112L79 119"/>${hat(11, 44, 64, 0.98, -3)}`,
  // a pinwheel
  12: (put) =>
    `<path d="M42.2 84H45.8V119.5H42.2Z"/><g transform="translate(44 80)">${around(4, `<path class="k-edge" d="${BEND}"/><path class="k-edge" d="${VANE}"/><g class="k-cut"><path opacity=".36" d="${BEND}"/></g>`, 0, 360)}</g>` +
    `<g class="k-cut">${[
      [65, 83.5],
      [40.5, 101],
      [23, 76.5],
    ]
      .map(([x, y]) => put(x, y, 9.5))
      .join('')}</g><circle class="k-edge" cx="44" cy="80" r="12"/>` +
    `<g class="k-cut">${both('<path class="k-line" style="stroke-width:2.2" d="M35 78.5Q38.5 82 42 78.5"/><path class="k-line" style="stroke-width:1.3" d="M35.2 79L33.5 80.5M37.2 80.5L36.3 82.7"/>')}<path class="k-line" style="stroke-width:1.7" d="M41 85.5Q44 88 47 85.5"/></g>${hat(12, 44, 70.5, 0.76)}`,
  // an elephant
  13: (put) =>
    `${both(EAR)}${folded('M36.5 92H51.5L49.5 108L58 119.5H41.5L38.5 108Z', ['M44 92H51.5L49.5 108L44 113Z', 0.2], ['M49.5 108L58 119.5H41.5L44 113Z', 0.4])}` +
    `<g class="k-gold">${both('<path class="k-edge" style="stroke-width:1.5" fill="currentColor" d="M29.5 88L36.5 91L27 107.5Z"/>')}</g>${folded('M30 57H58L64.5 79L54 97H34L23.5 79Z', ['M30 57L23.5 79L34 97L38 78Z', 0.3], ['M58 57L64.5 79L54 97L50 78Z', 0.14])}` +
    `<g class="k-cut"><circle cx="34.5" cy="80" r="3.7"/><circle cx="53.5" cy="80" r="3.7"/>${put(44, 70.5, 12.5)}<path class="k-line k-soft" style="stroke-width:1.2" d="M39.5 97.5H48.5M40.5 102H48M41 106.5H47.5"/></g><circle cx="35.3" cy="80.5" r="2"/><circle cx="52.7" cy="80.5" r="2"/>${hat(13, 44, 59, 0.92)}`,
};

// ---------------- the back ----------------
// hemp leaves: the old pattern of six-pointed stars, drawn for one triangle and its neighbour upside down
const HEMP = (() => {
  const [w, h] = [15, 13];
  let d = '';
  for (let row = -1; row < 9; row++)
    for (let i = -1; i < 13; i++) {
      const up = (row + i) % 2 === 0;
      const x = 44 + (i - 5.5) * (w / 2);
      const y = 64 + (row - 4) * h - h / 2;
      const [tip, foot] = up ? [y, y + h] : [y + h, y];
      const middle = foot + (tip - foot) / 3;
      const p = [`${x} ${tip}`, `${x + w / 2} ${foot}`, `${x - w / 2} ${foot}`];
      d += `M${p[0]}L${p[1]}L${p[2]}Z${p.map((c) => `M${x} ${middle.toFixed(1)}L${c}`).join('')}`;
    }
  return d;
})();
/** A paper crane that flies to the left, in the tones of its paper: dark, middle and light. */
const crane = ([dark, middle, light]) =>
  `<g stroke="${dark}" stroke-width=".5" stroke-linejoin="round"><path d="M4 3L22-13L9 7Z" fill="${dark}"/><path d="M-3 2L4-23L8 5Z" fill="${dark}"/><path d="M-6 3L-19-12L-10 7Z" fill="${middle}"/><path d="M-19-12L-25.5-7L-17-9.2Z" fill="${dark}"/><path d="M-10 7L-6 3L4 3L9 7L0 12Z" fill="${middle}"/><path d="M-5 4L-13-19L4 3Z" fill="${light}"/><path d="M0 12L-10 7L-1 5Z" fill="${light}"/><path d="M-13-19L-5 4L-1 4Z" fill="${middle}"/></g>`;
const [GOLD, BLUE, TEAL, CREAM] = [
  ['#c98a1e', '#efb542', '#ffd982'],
  ['#223a80', '#34509f', '#6d8bd6'],
  ['#14766c', '#27a093', '#71d2c5'],
  ['#d9c7a4', '#f3e8d2', '#fffaf0'],
];

export default {
  colours: {
    face: '#fffdf8',
    ink: '#2a2833',
    red: '#d0243b',
    back: '#c9243b',
    line: '#d7263d',
    emblem: '#e8ab34',
    gold: '#e5a62c',
    edge: '#dccaa9',
  },
  art: {
    letters: RANKS,
    // folded
    pip: (suit) => `<g class="pip">${SUITS[suit]}</g>`,
    // a ring of folded paper
    ace: () =>
      `<g opacity=".6">${around(12, '<path d="M0-36L6.8-27.5L0-24Z"/>')}</g><g opacity=".3">${around(12, '<path d="M0-36L-6.8-27.5L0-24Z"/>')}</g>`,
    // a boat, a pinwheel and an elephant
    court: (rank, put) => COURTS[rank](put),
    // the cranes
    back: (c) =>
      back(
        c,
        `<path d="${HEMP}" fill="none" stroke="#ff8f98" stroke-width=".6" opacity=".6"/>` +
          twoWay(
            `<g transform="translate(38 37) scale(1.15)">${crane(BLUE)}</g><g transform="translate(70 47) scale(.5)">${crane(CREAM)}</g><g transform="translate(13 58) scale(.42)">${crane(TEAL)}</g>`,
            'cranes'
          ) +
          `<g transform="translate(44 64)"><circle r="13" fill="#b01c32"/>${[GOLD, CREAM].map(([, dark, light], i) => around(4, `<path d="M0-14L4.7-5.5L0 0Z" fill="${dark}"/><path d="M0-14L-4.7-5.5L0 0Z" fill="${light}"/>`, 45 - i * 45, 405 - i * 45)).join('')}<path d="${round(0, 0, 2.2)}" fill="${BLUE[1]}"/></g>` +
          twoWay(
            `<path d="M3 3H85V8H3Z" fill="#9c1329"/>${Array.from({ length: 9 }, (_, i) => {
              const [x, paper] = [4 + i * 10, [GOLD, BLUE, CREAM, TEAL][i % 4]];
              return `<path d="M${x - 5} 4H${x}V14.5Z" fill="${paper[2]}"/><path d="M${x + 5} 4H${x}V14.5Z" fill="${paper[1]}"/>`;
            }).join('')}<path d="M3 3H85V5H3Z" fill="#fffaf0"/>`,
            'edge'
          )
      ),
  },
};
