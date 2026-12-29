// Lava Lamp: a lamp with a base at both ends, in front of the wallpaper of the 1970s. The court is a
// television, a flower in sunglasses and the lamp itself, the suits lie inside each other like the
// circles on the wall, and wax goes round the aces.
import letters from './letters/groovy.js';
import { SOFT, around, back, both, hat, round, shape, smooth, twoWay } from './kit.js';

// ---------------- the suits and the aces ----------------
// a spade without its stem, to lie inside a whole one
const BLADE =
  'M0-15.2C1.5-15.2 2.3-13.4 3.4-12C6.6-7.9 14.2-3.4 14.2 3.9C14.2 8.7 10.8 11 7.5 11C4.4 11 1.8 9.3 0 6.8C-1.8 9.3-4.4 11-7.5 11C-10.8 11-14.2 8.7-14.2 3.9C-14.2-3.4-6.6-7.9-3.4-12C-2.3-13.4-1.5-15.2 0-15.2Z';
/** A shape inside itself, twice: `sizes` for the gap, the one in it, and the hole in that. They get smaller towards 0,y. */
const nested = (d, y, sizes) =>
  sizes
    .map(
      (size, i) =>
        `<path${i % 2 ? '' : ' class="k-cut"'} transform="translate(0 ${(y - y * size).toFixed(2)}) scale(${size})" d="${d}"/>`
    )
    .join('');
const LOBES = [
  [0, -8.3],
  [-7.6, 2.6],
  [7.6, 2.6],
];
/** A circle of this size in each of the club's three leaves. */
const lobes = (r) => LOBES.map(([x, y]) => round(x, y, r)).join('');
const INSIDES = [
  nested(SOFT[0], 0, [0.72, 0.52, 0.25]),
  nested(SOFT[1], -1.6, [0.74, 0.53, 0.26]),
  nested(BLADE, 1.2, [0.7, 0.49, 0.22]),
  `<path class="k-cut" d="${lobes(4.6)}"/><path d="${lobes(2.9)}"/><path class="k-cut" d="${lobes(1.1)}"/>`,
];
// the wax around an ace: a thin ring with blobs in it, each [where on the ring, in degrees, and how fat]
const BLOBS = [
  [8, 5.4],
  [47, 2.7],
  [84, 4.4],
  [124, 5.6],
  [165, 2.9],
  [200, 4.8],
  [243, 5.7],
  [282, 2.8],
  [318, 4.3],
];
const WAX = [1, -1]
  .map((side) =>
    smooth(
      Array.from({ length: 90 }, (_, i) => {
        const deg = i * 4 * side;
        // (a blob gets thinner on both sides of its middle, until there's only the ring)
        const half = BLOBS.reduce((sum, [at, fat]) => {
          const far = ((((((deg - at) % 360) + 540) % 360) - 180) * Math.PI * 29.6) / 180;
          return sum + (fat - 0.7) * Math.exp(-((far / fat) ** 4));
        }, 0.7);
        const a = (deg * Math.PI) / 180;
        const r = 29.6 + side * half;
        return [Math.sin(a) * r, -Math.cos(a) * r];
      })
    )
  )
  .join('');
// a gleam on the fat ones, and drops that have come loose
const GLEAMS = BLOBS.filter(([, fat]) => fat > 4)
  .map(([at, fat]) => {
    const a = (at * Math.PI) / 180;
    const [x, y] = [Math.sin(a) * 29.6, -Math.cos(a) * 29.6];
    const r = fat * 0.52;
    return `M${(x - r).toFixed(1)} ${(y + 0.3).toFixed(1)}A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(x - 0.2).toFixed(1)} ${(y - r).toFixed(1)}`;
  })
  .join('');
const DROPS =
  round(23.4, -26.2, 1.6) +
  round(-32.6, -14.6, 1.4) +
  round(14.6, 20.2, 1.3) +
  round(-2.6, 34.4, 1.5) +
  round(-18.6, 17.6, 1.2);
const RING = `<path d="${WAX}${DROPS}"/><path class="k-cut k-line" style="stroke-width:1.4" d="${GLEAMS}"/>`;

// ---------------- the court ----------------
const PETAL =
  'M0-9C-6.4-11.6-9.2-18.6-6.6-23C-4.8-26-1.8-26.6 0-24.4C1.8-26.6 4.8-26 6.6-23C9.2-18.6 6.4-11.6 0-9Z';
const LENS =
  'M0 5.6C-1.2 5.6-6.2 2-6.2-1.7C-6.2-4-4.6-5.4-2.9-5.4C-1.6-5.4-.6-4.8 0-3.7C.6-4.8 1.6-5.4 2.9-5.4C4.6-5.4 6.2-4 6.2-1.7C6.2 2 1.2 5.6 0 5.6Z';
const GLASS =
  'M34.4 64.5C31.4 71 25.4 78.6 25.4 87.4C25.4 92.4 27 97 29 100.8H59C61 97 62.6 92.4 62.6 87.4C62.6 78.6 56.6 71 53.6 64.5Z';
const COURTS = {
  // a television with rabbit ears
  11: (put) =>
    '<path class="k-line" style="stroke-width:2" d="M28.6 60L18.4 44.6M32 60L46.6 42.4"/><circle cx="18" cy="44" r="2.6"/><circle cx="47" cy="42" r="2.6"/><path class="k-edge" d="M22 66C22 56.4 38.6 56.4 38.6 66Z"/>' +
    both('<path d="M23.4 104H31L24.6 119.5H18.6Z"/>') +
    '<rect class="k-edge" x="13.5" y="63.5" width="61" height="45.5" rx="7.5"/>' +
    '<g class="k-cut"><path d="M19 75C19.2 71.4 20.8 70 24.4 69.6C33 68.7 42 68.7 50.6 69.6C54.2 70 55.8 71.4 56 75C56.7 82.6 56.7 89.8 56 97.4C55.8 101 54.2 102.4 50.6 102.8C42 103.7 33 103.7 24.4 102.8C20.8 102.4 19.2 101 19 97.4C18.3 89.8 18.3 82.6 19 75Z"/>' +
    `${put(65.4, 77.4, 12)}<circle cx="65.4" cy="89.4" r="3.9"/><path class="k-line" style="stroke-width:1.7" d="M61.4 97.4H69.4M61.4 101.4H69.4"/></g>` +
    '<path class="k-line" style="stroke-width:1.5" d="M65.4 89.6L67 86.8"/><path class="k-soft" d="M23.6 74.4C25 73.4 30 73 34 73L27.4 84.4H22.8C22.8 81 23 77 23.6 74.4Z" opacity=".25"/>' +
    '<ellipse cx="30.4" cy="82.6" rx="3.7" ry="5.1"/><ellipse cx="44.6" cy="82.6" rx="3.7" ry="5.1"/><g class="k-cut"><circle cx="31.7" cy="80.4" r="1.4"/><circle cx="45.9" cy="80.4" r="1.4"/></g><path d="M31.2 91.4H43.8C43.2 96 40.6 98.4 37.5 98.4S31.8 96 31.2 91.4Z"/><g class="k-soft"><ellipse cx="25" cy="91.4" rx="3" ry="1.9"/><ellipse cx="50" cy="91.4" rx="3" ry="1.9"/></g>' +
    hat(11, 58.4, 65.4, 0.8, 3),
  // a flower in sunglasses
  12: (put) =>
    '<path class="k-line" style="stroke-width:4" d="M44 92V116"/>' +
    both(
      '<path class="k-edge" d="M43 118.6C35 119.8 26 117.8 20.6 112C17.4 108.6 15 104 13.4 98.6C20.4 99.4 28 101 33.6 105.4C38 109 41.6 113.4 43 118.6Z"/><path class="k-cut k-line k-soft" style="stroke-width:1.5" d="M20.4 104.4C28 107.4 34.4 111.4 38.6 116"/>'
    ) +
    `<g transform="translate(44 77.6)">${around(9, `<path class="k-edge" style="stroke-width:1.9" d="${PETAL}"/><path class="k-cut k-line k-soft" style="stroke-width:1.5" d="M0-14.6V-19"/>`)}</g>` +
    // (her face is gold, so that it's neither black on light cards nor on dark ones)
    '<circle class="k-gold k-edge" fill="currentColor" cx="44" cy="77.6" r="14"/><path class="k-cut k-line" style="stroke-width:3.4" d="M34.4 73.4Q44 71.6 53.6 73.4"/>' +
    [37.2, 50.8]
      .map(
        (x) =>
          `<g transform="translate(${x} 76.6)"><path class="k-cut" transform="translate(0 .1) scale(1.3)" d="${LENS}"/><path d="${LENS}"/><path class="k-cut k-line" style="stroke-width:1.3" d="M-3.2-.6L-1.5-3.2"/></g>`
      )
      .join('') +
    '<path class="k-cut k-line" style="stroke-width:2.2" d="M39.2 85.6Q44 89.4 48.8 85.6"/>' +
    '<path class="k-gold k-line" style="stroke-width:2.3" stroke-dasharray="0 3.05" d="M28.4 89.4C32 98.4 37.6 102.4 44 102.8C50.4 102.4 56 98.4 59.6 89.4"/>' +
    `<circle class="k-edge" cx="44" cy="110.6" r="8.2"/><g class="k-cut">${put(44, 110.6, 11)}</g>${hat(12, 44, 56.4, 0.8)}`,
  // the lava lamp
  13: (put) =>
    `<path class="k-edge" d="${GLASS}"/><path class="k-cut" d="${GLASS}"/>` +
    // the wax: some of it still hangs from the top, and some of it is warm enough to go up
    '<path d="M35 65.4H53C52 69.4 48.4 69.4 47.4 72C46.6 74.4 42.2 74.6 41.4 72.2C40.4 69.4 36.2 69.6 35 65.4Z"/><path d="M29 100.4C27.6 97.4 26.8 95.4 26.4 93.4C31 92 33.6 95.8 38 95.6C42.4 95.4 44.6 92.6 49 93.4C53.4 94.2 56.6 96.8 61.2 94.8C60.6 96.8 60 98.6 59 100.4Z"/>' +
    `<path d="${round(31.8, 80.2, 2.1)}${round(55, 76.6, 2.7)}${round(56.4, 88.4, 1.7)}${round(33, 90, 1.3)}"/>${put(44, 84.4, 16.6)}` +
    `<path class="k-line" d="${GLASS}"/>` +
    '<path class="k-edge" d="M37.4 55.6H50.6L54.8 65.4H33.2Z"/><path class="k-cut k-line k-soft" style="stroke-width:1.3" d="M35.6 62.4H52.4"/>' +
    '<path class="k-edge" d="M30.4 101.6H57.6C59.4 109 62.4 114.6 66.4 119.5H21.6C25.6 114.6 28.6 109 30.4 101.6Z"/><path class="k-edge" d="M26.4 98.6H61.6C63 98.6 64 99.5 64 100.8S63 103 61.6 103H26.4C25 103 24 102.1 24 100.8S25 98.6 26.4 98.6Z"/>' +
    '<g class="k-cut"><path class="k-line" style="stroke-width:1.9" d="M34 110Q36.8 106.4 39.6 110M48.4 110Q51.2 106.4 54 110"/><path d="M44 113.4C42.6 111.6 39.4 111.4 37.6 113C36.4 114.2 34.6 114.4 33 113.6C34.6 117 40.6 117.6 44 115C47.4 117.6 53.4 117 55 113.6C53.4 114.4 51.6 114.2 50.4 113C48.6 111.4 45.4 111.6 44 113.4Z"/></g>' +
    hat(13, 44, 57, 0.8),
};

// ---------------- the back ----------------
/** A pattern of rings around x, y, each [how big, its colour]. */
const target = (x, y, rings) =>
  rings.map(([r, colour]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${colour}"/>`).join('');
/** The same rings in all these places. */
const targets = (xs, ys, rings) => ys.flatMap((y) => xs.map((x) => target(x, y, rings))).join('');
const WALL =
  targets(
    [18, 44, 70],
    [12, 38, 64, 90, 116],
    [
      [12, '#a8562f'],
      [9.4, '#7c2453'],
      [6.8, '#5b1843'],
      [4.4, '#c06a34'],
      [2, '#7c2453'],
    ]
  ) +
  targets(
    [5, 31, 57, 83],
    [-1, 25, 51, 77, 103, 129],
    [
      [5.6, '#8c3f38'],
      [3.6, '#5b1843'],
      [1.7, '#c06a34'],
    ]
  );
const LAMP = 'M30.4 20C24 32 20 47 20 64S24 96 30.4 108H57.6C64 96 68 81 68 64S64 32 57.6 20Z';
/** A blob of wax with a light in it, and maybe a gleam. */
const blob = (x, y, r) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#warm)"/>${r > 3 ? `<path d="M${x - r * 0.6} ${y - r * 0.05}A${r * 0.6} ${r * 0.6} 0 0 1 ${x} ${y - r * 0.6}" fill="none" stroke="#ffd9a8" stroke-width="1" stroke-linecap="round" opacity=".8"/>` : ''}`;

export default {
  colours: {
    face: '#3d1030',
    ink: '#fff0e4',
    red: '#ff7d5e',
    back: '#4a1438',
    line: '#ffa552',
    emblem: '#ff5c86',
    gold: '#ffbf4d',
    edge: '#d0713f',
  },
  art: {
    letters,
    // each inside itself, like the circles on the wall
    pip: (suit, place) => shape(SOFT, suit) + (place === 'middle' ? INSIDES[suit] : ''),
    // wax that goes round
    ace: () => RING,
    // a television, a flower and the lamp
    court: (rank, put) => COURTS[rank](put),
    // a lamp with a base at both ends
    back: (c) =>
      back(
        c,
        `${WALL}<path d="${LAMP}" fill="url(#glass)"/>` +
          twoWay(
            // the wax at this end, and what has come loose from it
            `<path d="M30.4 20H57.6C59.6 23.8 61.4 28 62.8 32.4C58.6 30.4 55.4 31.4 53 34.8C50.4 38.4 46.4 38.2 44.4 34.6C42.4 31 38.4 29.4 34 31.8C31 33.4 28 33.6 25 33C26.4 28.4 28.2 24 30.4 20Z" fill="url(#wax)"/>${blob(33.4, 43, 4.6)}${blob(55.4, 44.6, 3.4)}${blob(47.4, 42, 1.7)}${blob(27.6, 53, 2)}${blob(61, 54, 2.6)}`
          ) +
          // the big one in the middle
          '<path d="M34 57C37 52.6 43 52.4 48 55.4C52 57.8 56.4 57.6 57 62C57.6 66.6 57 68.4 54 71C51 75.4 45 75.6 40 72.6C36 70.2 31.6 70.4 31 66C30.4 61.4 31 59.6 34 57Z" fill="url(#big)"/>' +
          `<path d="${LAMP}" fill="none" stroke="#2c0a28" stroke-width="1.6"/>` +
          twoWay(
            '<path d="M27.6 36C25 44 23.6 53 23.6 62" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".4"/><path d="M30.6 27.6L29.4 30.8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".5"/>' +
              // its base, with small holes for the light
              '<path d="M35 4H53L60.4 18.4H27.6Z" fill="url(#copper)"/><path d="M26.6 18H61.4C62.6 18 63.4 18.7 63.4 19.7S62.6 21.4 61.4 21.4H26.6C25.4 21.4 24.6 20.7 24.6 19.7S25.4 18 26.6 18Z" fill="url(#copper)"/><path d="M26.4 21H61.6" stroke="#ffd9a8" stroke-width=".9" stroke-linecap="round"/><path d="M31.4 14.6H31.5M36.4 14.6H36.5M41.4 14.6H41.5M46.5 14.6H46.6M51.5 14.6H51.6M56.5 14.6H56.6" stroke="#ffe9a8" stroke-width="1.9" stroke-linecap="round"/><path d="M33.8 9.4H54.2" stroke="#ffd9a8" stroke-width=".8" opacity=".7"/>',
            'base'
          ),
        {
          defs:
            '<linearGradient id="glass" x2="0" y2="1"><stop stop-color="#a03c22"/><stop offset=".28" stop-color="#6a1636"/><stop offset=".5" stop-color="#360d44"/><stop offset=".72" stop-color="#6a1636"/><stop offset="1" stop-color="#a03c22"/></linearGradient>' +
            '<linearGradient id="wax" x2="0" y2="1"><stop stop-color="#ffc05a"/><stop offset=".5" stop-color="#ff7a45"/><stop offset="1" stop-color="#ff2f6a"/></linearGradient>' +
            '<radialGradient id="warm"><stop stop-color="#ff8f4d"/><stop offset=".55" stop-color="#ff5a55"/><stop offset="1" stop-color="#fb2468"/></radialGradient>' +
            '<radialGradient id="big"><stop stop-color="#ff9a50"/><stop offset=".5" stop-color="#ff5e55"/><stop offset="1" stop-color="#fb2468"/></radialGradient>' +
            '<linearGradient id="copper"><stop stop-color="#6b2f2b"/><stop offset=".28" stop-color="#ffc48c"/><stop offset=".45" stop-color="#c26a3d"/><stop offset=".8" stop-color="#6b2f2b"/><stop offset="1" stop-color="#8f4630"/></linearGradient>',
        }
      ),
  },
};
