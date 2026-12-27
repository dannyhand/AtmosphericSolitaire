// Plum: a plum cut in half, in a wreath of leaves, under branches full of them. The court is a
// plum, a jar of jam and a badger who comes for the ones that fell. The suits are as ripe as
// plums, and still on their twig, and plums and leaves go around the aces.
import letters from './letters/crate.js';
import { SOFT, around, back, both, hat, round, shape, stamp, twoWay } from './kit.js';

// ---------------- the suits and the aces ----------------
// the crease and the shine of each
const SKIN = [
  ['M2-13.3C6.5-6 6.5 4.5 1.5 12.5', 'M-6.5-1.5C-6-4-4.5-6.5-3-8.5'],
  ['M.5-7.5C5.5-3 6.5 5 1.5 12', 'M-10-1.5C-10.5-5-9-8-6-8.8'],
  ['M1.5-13C6.5-7 7.5 1.5 3.5 7.5', 'M-9.5 2.5C-9.5-.5-7-3.5-4.5-6'],
  ['M1.5-13.8C5.5-8 6-1.5 3 5.5', 'M-10 3.5C-10.3 1-8.8-1-6.8-1.5'],
];
// where the twig is
const TOPS = [-14, -8, -14, -14.3];
/** A suit as ripe as a plum. In the middle of a card it still has its twig, with a leaf. */
const ripe = (suit, place) => {
  const y = TOPS[suit];
  const twig = `<path class="k-line" style="stroke-width:1.7" d="M0 ${y + 0.5}C-.3 ${y - 2} .5 ${y - 4} 2 ${y - 5.5}"/><path d="${stamp(LEAF, 0.4, y - 2.2, 66, 0.85)}"/><path class="k-cut k-line k-soft" style="stroke-width:.8" d="${stamp('M0-1.5L0-10.5', 0.4, y - 2.2, 66, 0.85)}"/>`;
  return `${place === 'middle' ? twig : ''}${shape(SOFT, suit)}<g class="k-cut k-line" opacity=".45"><path style="stroke-width:1.25" d="${SKIN[suit][0]}"/><path style="stroke-width:1.9" d="${SKIN[suit][1]}"/></g>`;
};
const LEAF = 'M0 0C-3.2-1-5-4.5-4-8C-3.2-10.5-1.2-12 0-14C1.2-12 3.2-10.5 4-8C5-4.5 3.2-1 0 0Z';

/** A place on the ring around the aces: `deg` from the top, `r` far. */
const place = (deg, r) => [Math.sin((deg * Math.PI) / 180) * r, -Math.cos((deg * Math.PI) / 180) * r];
// half of the wreath: a branch that grows up on the right, with leaves on both sides and three plums
const BRANCH =
  `<path class="k-line" opacity=".5" style="stroke-width:1.1" d="M-1.5 31.3A31.3 31.3 0 0 0 ${place(46, 31.3)
    .map((v) => v.toFixed(1))
    .join(' ')}"/>` +
  `<path opacity=".46" d="${[172, 154, 138, 118, 99, 80, 62, 46].map((deg, i) => stamp(LEAF, ...place(deg, 31.3), deg - 90 + (i % 2 ? 42 : -42), 0.6)).join('')}"/>` +
  `<path opacity=".85" d="${[145, 108, 71].map((deg, i) => round(...place(deg, i % 2 ? 28.5 : 33.5), 3.1)).join('')}"/>`;

// ---------------- the court ----------------
const COURTS = {
  // a plum
  11: (put) =>
    '<path class="k-line" style="stroke-width:3" d="M44 68C43.5 62 41 57.5 36.5 54"/><path class="k-edge" d="M38 57C30 63.5 16 62 6 50.5C15 44.5 32 45.5 38 57Z"/><g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.3" d="M11.5 51.5C20 51.5 29 53 35 56.5M18 51.7L21 48.5M24.5 52.7L28 49.5M19.5 52L23 56.5M26 53.2L29.5 57.5"/></g><path class="k-edge" d="M44 68C56 60.5 75.5 66.5 75.5 89C75.5 108 61 119.5 44 119.5S12.5 108 12.5 89C12.5 66.5 32 60.5 44 68Z"/>' +
    `<g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.7" d="M45 69.5C60 73 68.5 92 60.5 110M19 89.5C19 81.5 22.5 76 28 73.5"/><circle cx="34" cy="89.5" r="3.9"/><circle cx="51" cy="89.5" r="3.9"/><path class="k-line" style="stroke-width:1.9" d="M38 97Q42.5 101 47 97"/>${put(42.5, 109, 12)}</g><circle cx="35.1" cy="88.4" r="1.4"/><circle cx="52.1" cy="88.4" r="1.4"/>${hat(11, 51.5, 67.5, 1.02, 5)}`,
  // a jar of jam
  12: (put) =>
    '<path class="k-edge" d="M19 72H69V111C69 117 66 119.5 60.5 119.5H27.5C22 119.5 19 117 19 111Z"/><path class="k-cut" opacity=".2" d="M19 79C24 77 28 81 33 79S42 77 46 79S56 81 60 79S66 77.5 69 79V111C69 117 66 119.5 60.5 119.5H27.5C22 119.5 19 117 19 111Z"/>' +
    '<path class="k-edge" d="M17 65C22 57.5 32 55 44 55S66 57.5 71 65L74 75L67.5 72L62 78L56 73L50 79L44 73.5L38 79L32 73L26 78L20.5 72L14 75Z"/><g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.3" d="M26 58.5L23.5 74M35 56L34 74M53 56L54 74M62 58.5L64.5 74M44 55.5V73"/><path class="k-line" style="stroke-width:1.7" d="M17.5 65.5C30 70.5 58 70.5 70.5 65.5"/></g><g class="k-gold"><path class="k-edge" fill="currentColor" style="stroke-width:1.3" d="M44 68.5C40 63 33 63 33.5 68.5C34 73.5 41 72.5 44 69.5C47 72.5 54 73.5 54.5 68.5C55 63 48 63 44 68.5Z"/></g>' +
    `<g class="k-cut"><path class="k-line" style="stroke-width:2" d="M30.5 85Q34 88.8 37.3 85M50.7 85Q54 88.8 57.5 85"/><path class="k-line" style="stroke-width:1.3" d="M30.7 85.5L29 87M32.6 87.2L31.8 89.2M57.3 85.5L59 87M55.4 87.2L56.2 89.2"/><path class="k-line" style="stroke-width:1.6" d="M41.3 90.8Q44 93 46.7 90.8"/><path d="M33.5 97H54.5C56 97 57 98 57 99.5V112.5C57 114 56 115 54.5 115H33.5C32 115 31 114 31 112.5V99.5C31 98 32 97 33.5 97Z"/></g>${put(44, 106, 14)}<path class="k-line k-soft" style="stroke-width:1" d="M34 99.8H54M34 112.2H54"/>${hat(12, 44, 58.5, 0.92)}`,
  // a badger
  13: (put) =>
    `${both('<path class="k-edge" d="M29 63C26 58 19 57.5 16.5 62C14.5 66.5 17.5 71.5 23 72Z"/><path class="k-cut" opacity=".5" d="M25.5 64C24 61.5 21 61 19.7 63.2C18.7 65.5 20.2 68 23 68.5Z"/>')}<path class="k-edge" d="M11 119.5C11 106 23 97.5 44 97.5S77 106 77 119.5Z"/><path class="k-cut k-line k-soft" style="stroke-width:1.5" d="M19.5 110L22.5 113.5L25 109M68.5 110L65.5 113.5L63 109M28.5 116L31 119M59.5 116L57 119"/>` +
    '<path class="k-edge" d="M44 57.5C58 57.5 68 65 69 77C69.5 84 66.5 89 61.5 91L58 95.5C54.5 99.5 50.5 102.5 44 102.5S33.5 99.5 30 95.5L26.5 91C21.5 89 18.5 84 19 77C20 65 30 57.5 44 57.5Z"/>' +
    `<g class="k-cut">${both('<path d="M39 57.8C31 58.7 26.5 65 26 73C25.6 81 29.5 89.5 38 93.5C38.8 89 38.6 84 38.5 79C38.4 72 40 64 39 57.8Z"/>')}<path d="M38 92.5C40 90 48 90 50 92.5C50 96 47 98.3 44 98.3S38 96 38 92.5Z"/>${put(44, 111.5, 12)}</g><circle cx="33" cy="77.5" r="3.7"/><circle cx="55" cy="77.5" r="3.7"/><g class="k-cut"><circle cx="33.7" cy="78" r="1.9"/><circle cx="54.3" cy="78" r="1.9"/></g>${hat(13, 44, 61.5, 1.05)}`,
};

// ---------------- the back ----------------
/** A plum around x, y: its colour, the shade in its crease and the light on it. */
const plum = (x, y, r, turn, [colour, shade, light]) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${r / 10})"><circle r="10" fill="${colour}" stroke="#150d1f" stroke-width="1.1"/><path d="M0-10C4.5-5 5 4 2.5 9.5" fill="none" stroke="${shade}" stroke-width="1.5"/><path d="M-6.8-2.8C-6.4-5.5-4.9-7-2.8-7.7" fill="none" stroke="${light}" stroke-width="1.9" stroke-linecap="round"/></g>`;
const KINDS = [
  ['#7d2c78', '#561a55', '#d58acb'],
  ['#5a3fae', '#3c277f', '#b3a0f5'],
  ['#a13468', '#702048', '#f09ec0'],
  ['#40419b', '#2a2a70', '#9aa3ee'],
];
/** A leaf of the back. */
const leaf = (x, y, deg, size, colour = '#3f7d62') =>
  `<path d="${stamp(LEAF, x, y, deg, size)}" fill="${colour}" stroke="#150d1f" stroke-width=".7"/><path d="${stamp('M0-1L0-12M0-4L-2.4-6.5M0-4L2.4-6.5M0-7.5L-2-9.5M0-7.5L2-9.5', x, y, deg, size)}" fill="none" stroke="#8cc4a6" stroke-width=".5" stroke-linecap="round" opacity=".8"/>`;
/** A row of plums, `n` of them, along the edge. */
const row = (y, r, from, step, n, first) =>
  Array.from({ length: n }, (_, i) =>
    plum(
      (from + i * step).toFixed(1),
      (y + (i % 2) * 1.3).toFixed(1),
      r,
      ((i * 53) % 60) - 30,
      KINDS[(i * 3 + first) % 4]
    )
  ).join('');

export default {
  colours: {
    face: '#21172c',
    ink: '#f4eefb',
    red: '#ff8fab',
    back: '#2a1c3b',
    line: '#c27dff',
    emblem: '#ffb84d',
    gold: '#ffcf6b',
    edge: '#9a77c4',
  },
  art: {
    letters,
    // ripe
    pip: (suit, place) => (place === 'court' ? shape(SOFT, suit) : ripe(suit, place)),
    // a wreath that's open at the top, where the twig is
    ace: () => `${BRANCH}<g transform="scale(-1 1)">${BRANCH}</g>`,
    // a plum, a jar of jam and a badger
    court: (rank, put) => COURTS[rank](put),
    // half a plum, and whole ones above it
    back: (c) =>
      back(
        c,
        '<circle cx="44" cy="64" r="36" fill="#c27dff" opacity=".1"/><circle cx="44" cy="64" r="29" fill="#c27dff" opacity=".12"/>' +
          twoWay(
            `${Array.from({ length: 7 }, (_, i) => {
              const deg = -90 + (i * 180) / 7;
              const a = (deg * Math.PI) / 180;
              return leaf(
                44 + Math.sin(a) * 15,
                64 - Math.cos(a) * 15,
                deg + 12,
                1.05,
                i % 2 ? '#3f7d62' : '#54967a'
              );
            }).join(
              ''
            )}<path d="M10 44h.1M78 50h.1M20 38h.1M69 36h.1M8 58h.1M80 62h.1M31 35h.1" stroke="#ffe3a0" stroke-width="1.4" stroke-linecap="round" opacity=".9"/>`,
            'leaves'
          ) +
          '<ellipse cx="44" cy="64" rx="17" ry="18.5" fill="#7d3aa8" stroke="#150d1f" stroke-width="1.2"/><ellipse cx="44" cy="64" rx="14.3" ry="15.8" fill="#ffb04a"/><ellipse cx="44" cy="64" rx="10.5" ry="12" fill="#ffd07a"/><g stroke="#ffb04a" stroke-width=".9" stroke-linecap="round" opacity=".9" transform="translate(44 64)">' +
          around(16, '<path d="M0-8.5V-11"/>') +
          '</g><ellipse cx="44" cy="64" rx="6.3" ry="7.6" fill="#8f4a2b" stroke="#5e2c17" stroke-width="1"/>' +
          twoWay(
            '<path d="M41 59.5h.01M45.5 58.8h.01M43.3 61.7h.01M40.3 63h.01M47 61.8h.01" stroke="#5e2c17" stroke-width="1.3" stroke-linecap="round"/>',
            'stone'
          ) +
          twoWay(
            `${leaf(9, 17, 165, 1.05)}${leaf(25, 19, 200, 1, '#54967a')}${leaf(40, 19, 172, 0.95)}${leaf(56, 19, 195, 1.05, '#54967a')}${leaf(72, 19, 168, 1)}${row(17.5, 6.7, 4, 13.3, 7, 1)}${row(8, 7.6, 10.5, 13.4, 6, 0)}`,
            'branch'
          )
      ),
  },
};
