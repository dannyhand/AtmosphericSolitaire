// Emerald Jig: a rainbow that ends in a pot of gold, over green hills, under a string of flags. The court is a hare with
// a tin whistle, a harp and the wren, who is king of all the birds in the old story. A knot without an end is cut out of
// the suits, and a braid without one goes around the aces.
import letters from './letters/jig.js';
import { SOFT, back, hat, ribbon, shape, stamp, twoWay } from './kit.js';

// ---------------- the suits and the aces ----------------
/** A knot with three points: three half circles, each from one point to the next. d: half as far as the points are. */
const KNOT = (() => {
  const d = 3.7;
  const r = (d * Math.sqrt(3)).toFixed(2);
  // the i-th point, the first one up
  const at = (i) => {
    const a = (i * 2 * Math.PI) / 3;
    return `${(Math.sin(a) * 2 * d).toFixed(2)} ${(-Math.cos(a) * 2 * d).toFixed(2)}`;
  };
  return [0, 1, 2].map((i) => `M${at(i)}A${r} ${r} 0 0 0 ${at(i + 1)}`).join('');
})();
const MIDDLES = [0.4, -0.6, 2, 1.4]; // how far down it is on each suit
const SIZES = [0.78, 1, 0.96, 0.84];
/** A suit with that knot in it. */
const knotted = (suit) =>
  `${shape(SOFT, suit)}<path class="k-cut k-line" style="stroke-width:${(1.7 / SIZES[suit]).toFixed(2)}" transform="translate(0 ${MIDDLES[suit]}) scale(${SIZES[suit]})" d="${KNOT}"/>`;
/** A strand of the braid, which goes in and out `n` times: from one part of the way round to another (0 to 1). */
const strand = (side, from = 0, to = 1, n = 9) =>
  Array.from({ length: Math.ceil((to - from) * 180) + 1 }, (_, i) => {
    const a = (from + ((to - from) * i) / Math.ceil((to - from) * 180)) * Math.PI * 2;
    const far = 31.4 + side * 3.4 * Math.sin(a * n);
    return `${i ? 'L' : 'M'}${(Math.sin(a) * far).toFixed(1)} ${(-Math.cos(a) * far).toFixed(1)}`;
  }).join('');
/** This path as a strand that goes over what's there. `longer`: the same with a little more at its ends, to hide where it's joined. */
const over = (d, longer = d) =>
  `<path class="k-cut k-line" style="stroke-width:4.8;stroke-linecap:butt" d="${d}"/><path class="k-line" style="stroke-width:2.5;stroke-linecap:butt" d="${longer}"/>`;
const BRAID =
  `<path class="k-line" style="stroke-width:2.5" d="${strand(1)}"/>${over(strand(-1))}` +
  // the first one is over the other at every second crossing
  Array.from({ length: 9 }, (_, i) =>
    over(strand(1, i / 9 - 0.017, i / 9 + 0.017), strand(1, i / 9 - 0.022, i / 9 + 0.022))
  ).join('');

// ---------------- the court ----------------
// a clover with three leaves, about 10 across, its stalk down from 0,0
const LEAF = 'M0 0C-1.6-1.4-4.6-2.8-4.4-5C-4.2-7-1.6-7.4 0-5.6C1.6-7.4 4.2-7 4.4-5C4.6-2.8 1.6-1.4 0 0Z';
const CLOVER = [0, 120, 240].map((deg) => stamp(LEAF, 0, 0, deg)).join('');
/** One of those, this big, with its stalk. */
const clover = (x, y, size, lean = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${lean}) scale(${size})"><path class="k-line" style="stroke-width:1.5" d="M0 0C.4 4 1 7 3 10"/><path class="k-edge" style="stroke-width:1.6" d="${CLOVER}"/></g>`;
const COURTS = {
  // the hare, with his whistle
  11: (put) =>
    // his ears
    '<path class="k-edge" d="M36 67C28.6 62 23 50.6 25.4 39.6C34.4 43 41 54.6 41.6 65Z"/><path class="k-edge" d="M46.6 65C47.2 54.6 54.4 44 64 41C65.8 51.6 60 62.4 52 67Z"/><path class="k-cut" d="M35.4 61.6C31.4 57 28.6 50.4 28.4 45C33 48.6 36.6 55 37.6 61.6ZM50.8 61.6C51.8 55.6 55.8 49.6 60.8 46.2C61 51.4 57.8 57.6 53.4 61.6Z"/>' +
    // his waistcoat
    '<path class="k-edge" d="M19 120C18 108 24.4 97.6 34 94H54C63.6 97.6 70 108 69 120Z"/><path class="k-gold" d="M34 96.4L44 108L54 96.4L57 97.8L48 120H40L31 97.8Z"/>' +
    // his head: narrow above, with round cheeks
    '<path class="k-edge" d="M44 60.4C51.4 60.4 56.8 65.4 57.8 73C58.4 77.6 62 80.4 61.6 86C61 93 54 97 44 97S27 93 26.4 86C26 80.4 29.6 77.6 30.2 73C31.2 65.4 36.6 60.4 44 60.4Z"/>' +
    '<g class="k-cut"><ellipse cx="36.4" cy="74.4" rx="3.5" ry="4.3"/><ellipse cx="51.6" cy="74.4" rx="3.5" ry="4.3"/><path d="M40.2 80.6H47.8C47.8 83.4 46 85 44 85S40.2 83.4 40.2 80.6Z"/><path class="k-line" style="stroke-width:1.4" d="M44 85V88M34.6 85L28.4 83.6M34.6 88L28.8 89M53.4 85L59.6 83.6M53.4 88L59.2 89"/></g><circle cx="37.2" cy="75" r="2.1"/><circle cx="50.8" cy="75" r="2.1"/>' +
    `<g class="k-edge">${hat(11, 44, 62.4, 0.66, 2)}</g>` +
    // the whistle, and his paws on it
    '<path class="k-gold k-edge" d="M41.8 88.4H46.2L47 118H41Z"/><g class="k-cut"><circle cx="44" cy="93" r="1"/><circle cx="44" cy="107" r="1"/><circle cx="44" cy="115" r="1"/></g>' +
    '<path class="k-edge" d="M20 120C17.6 111 24 103 33 99.6C38 97.8 44.6 97.4 46.8 99.8C48.4 102 45.6 104.4 41.6 105C34.6 106.4 30 112 29.6 120Z"/><path class="k-edge" d="M68 120C70.4 114.6 66 109 58.6 107.6C52 106.4 43.6 106.6 41.4 109C40 111.4 43 113.4 47 113.4C53.6 113.6 57.6 116 58.4 120Z"/>' +
    // his tune, with the suit for a note
    `<g class="k-gold k-line" style="stroke-width:1.7"><path d="M12.6 88V77L19.4 75V86"/></g><g class="k-gold"><circle cx="10.6" cy="88.4" r="2.6"/><circle cx="17.4" cy="86.4" r="2.6"/></g>${put(73.4, 87, 14)}`,
  // the harp
  12: (put) =>
    // its strings
    `<g class="k-gold k-line" style="stroke-width:1.2">${[
      [31.4, 69, 109],
      [36, 73.4, 103.6],
      [40.6, 76.4, 98.4],
      [45.2, 77.4, 93.2],
      [49.8, 76.4, 88],
      [54.4, 73.6, 82.8],
    ]
      .map(([x, y0, y1]) => `<path d="M${x} ${y0 - 3}V${y1 + 4}"/>`)
      .join('')}</g>` +
    // the sound box, from the shoulder down to the foot, the pillar and the neck
    '<path class="k-edge" d="M61.6 66.6C67 64.4 73 67.6 72.6 73.4C71 82 47.4 110.6 37.6 117.6C32.4 120.6 26 117.6 26.6 111.4C31.4 103.6 53.6 76.6 61.6 66.6Z"/><path class="k-cut k-line" style="stroke-width:1.4" d="M66 71.6C60 82 44 101.6 32.6 112.8"/>' +
    '<path class="k-edge" d="M20.6 62.6H28.4C24.6 78 24.6 96 31 110.6L25.4 117C16.6 100 16.4 80 20.6 62.6Z"/>' +
    '<path class="k-edge" d="M19 66.4C15 61.6 18.6 55 25 56C31.6 57.2 31.6 66.6 39.6 70.4C48.6 74.4 54.6 62.4 64.6 62.4C72.6 62.6 76.4 69.6 72.4 74.6C70 77.4 66.4 76.6 65.4 73.4C58 70.6 51.4 81.4 40.4 79.4C28.4 77 28.4 66.4 25.4 65.4C23.6 65 22.4 68.4 19 66.4Z"/><g class="k-cut"><circle cx="24" cy="61" r="1.6"/><circle cx="67.8" cy="69.2" r="2"/><path class="k-line" style="stroke-width:1.3" d="M30.6 66.8C34 73.4 40.6 76.6 47.6 74.4C53.4 72.4 57 67.6 62 66.4"/><path class="k-line" style="stroke-width:1.3" d="M23.6 74C22 85 22.6 97 26.4 107"/></g>' +
    // its foot, with the suit, and clover around it
    `<path class="k-edge" d="M14 113H60Q63 113 63 116.4T60 119.8H14Q11 119.8 11 116.4T14 113Z"/>${clover(71, 108, 1.1, -10)}${clover(16, 106, 0.8, 10)}` +
    `<circle class="k-gold k-edge" cx="58.6" cy="101" r="9"/><g class="k-cut">${put(58.6, 101, 13)}</g>` +
    hat(12, 24.6, 57.4, 0.72, -8),
  // the wren
  13: (put) =>
    // his tail, straight up as always
    '<path class="k-edge" d="M60 84C62 72 66.4 61.4 72.6 52.4L79.6 55.6C79.8 67 76.4 80 70 92Z"/><g class="k-cut k-line" style="stroke-width:1.5"><path d="M67.4 66.4L76.4 70M70.4 60.4L78 63.4M65 73L74 77"/></g>' +
    // his legs, on a stone
    '<path class="k-gold k-line" style="stroke-width:2.4" d="M40 104V112M36 113.6L40 111.6L44.4 113.6M52 104V112M48 113.6L52 111.6L56.4 113.6"/><path class="k-soft" d="M16 120C16 115.4 20 113.4 26 113.4H66C72 113.4 75 115.4 75 120Z"/>' +
    // his round body and his head
    '<path class="k-edge" d="M36 57C46 57 52.4 62 54.6 69C64 71.4 74 79 74 90C74 101.6 62 107.6 47.4 107.6C30.6 107.6 19 99.4 18.4 86C18 80 19.4 76 20.4 72C20 63 27 57 36 57Z"/>' +
    '<path class="k-gold k-edge" d="M21.6 68.4L7.6 71.8L21.4 75.6Z"/><g class="k-cut"><path d="M24.6 65.4C31 62 41 62.4 49 69.6C40.6 66.8 31 65 24.6 65.4Z"/><circle cx="31.4" cy="71.6" r="4"/></g><circle cx="30.6" cy="71.8" r="2.3"/>' +
    // his breast, and a wing with stripes
    `<path class="k-cut" d="M21.6 81.6C27.6 79 38 80.6 42 87.6C44.6 93 41.4 101 35 104.2C26.6 101.6 21 94 21.6 81.6Z"/>${put(31.4, 91, 14)}` +
    '<path class="k-cut k-line" style="stroke-width:1.7" d="M48 80C55 77.6 64 80.6 68.6 87C66 95 57 99.4 49 97.6C45 93 45 85 48 80ZM52 81.6C50.6 86 50.8 91.6 52.6 96.4M57.6 82C56.4 86 56.8 90.6 58.6 94.4M63 84.4C62.2 87 62.6 89.6 63.6 91.6"/>' +
    `${clover(77, 104, 0.95, 12)}${hat(13, 36, 59.8, 0.84, -4)}`,
};

// ---------------- the back ----------------
const BANDS = ['#f0605a', '#ff9f45', '#ffdd55', '#63c96a', '#4aa8e8', '#9a6fe0'];
// clovers in the grass: [x, y, size, turned by]
const GROWN = [
  [10, 55, 0.62, -10],
  [20, 60, 0.5, 20],
  [31, 55.6, 0.44, 0],
  [57, 60.4, 0.5, -16],
  [81, 60, 0.5, 24],
  [44, 59.4, 0.4, 40],
]
  .map(([x, y, size, deg]) => stamp(CLOVER.replace(/Z/g, 'Z '), x, y, deg, size))
  .join('');
// flags on a string, in three colours
const FLAGS = Array.from(
  { length: 9 },
  (_, i) =>
    `<path d="M${(1.6 + i * 9.6).toFixed(1)} 6.8h8l-4 8.2z" fill="${['#39b26b', '#fffaf0', '#ff9a3f'][i % 3]}"/>`
).join('');
// a tail of light on the pot
const SHINE = ribbon([
  [-6.6, -1, 0.2],
  [-6.2, 4, 0.9],
  [-3.6, 7.4, 0.2],
]);

export default {
  colours: {
    face: '#0f3a2a',
    ink: '#f5ffea',
    red: '#ffb066',
    back: '#2a7f56',
    line: '#ffcf4a',
    emblem: '#ff9d4a',
    gold: '#ffd24f',
    edge: '#5cae80',
  },
  art: {
    letters: { ...letters, bold: 0.9 },
    // a knot cut out
    pip: (suit, place) => (place === 'middle' ? knotted(suit) : shape(SOFT, suit)),
    // a braid
    ace: () => `<g opacity=".7">${BRAID}</g>`,
    // a hare, a harp and the wren
    court: (rank, put) => COURTS[rank](put),
    // the rainbow and the pot of gold
    back: (c) =>
      back(
        c,
        twoWay(
          '<path d="M3 3H85V65H3Z" fill="url(#sky)"/>' +
            // cliffs and the sea
            '<path d="M3 38C10 36.6 14 37 17 39L20 47H3Z" fill="#4a7f7c"/><path d="M3 45H85V56H3Z" fill="#5fb0ad"/><path d="M50 47H60M66 49H76M36 48.4H42" stroke="#c9ece2" stroke-width=".7" stroke-linecap="round"/>' +
            // the rainbow
            BANDS.map(
              (fill, i) =>
                `<path d="M${(14.6 + i * 2.6).toFixed(1)} 56V46A${(27.4 - i * 2.6).toFixed(1)} ${(27.4 - i * 2.6).toFixed(1)} 0 0 1 ${(69.4 - i * 2.6).toFixed(1)} 46V56" fill="none" stroke="${fill}" stroke-width="2.9"/>`
            ).join('') +
            // the hills
            '<path d="M3 53C14 46 28 46.6 40 52S68 53 85 47V66H3Z" fill="#3fa365"/><path d="M3 59C20 52 40 54 52 57.6S76 58 85 54V66H3Z" fill="#2c8a53"/>' +
            // a cloud where it starts
            '<path d="M6 43C3 43 2 38 6 37.4C6 33 12.6 31.6 14.8 35C17.6 31.4 24 33 24 37.6C28 37 30.4 42.4 26.6 44.4C22 46.2 10 46 6 43Z" fill="#fff" opacity=".96"/><path d="M62 24C60 24 59.4 21 62 20.6C62 17.6 66.4 16.8 68 19C70 16.6 74 17.8 74 20.8C77 20.6 78.2 24 75.8 25C72.6 26 65 26 62 24Z" fill="#fff" opacity=".8"/>' +
            `<path d="${GROWN}" fill="#7fd48c"/>` +
            // the pot where it ends
            `<g transform="translate(63 51.6)"><g fill="#ffd24f" stroke="#c98a1c" stroke-width=".6"><circle cx="-5.4" cy="-6.6" r="2.7"/><circle cx="5.4" cy="-6.6" r="2.7"/><circle cx="-1.8" cy="-8.4" r="2.7"/><circle cx="2.4" cy="-8.8" r="2.7"/><circle cx="0" cy="-6" r="2.7"/></g><path d="M-9.6-5.4H9.6V-2.6H-9.6Z" fill="#33403f"/><path d="M-8.6-2.8H8.6C11 4 8 10.4 0 10.4S-11 4-8.6-2.8Z" fill="#1f2928"/><path d="${SHINE}" fill="#7d8f8b"/><path d="${stamp(CLOVER.replace(/Z/g, 'Z '), 1, 4, 0, 0.62)}" fill="#5fd07c"/></g>` +
            // the flags
            '<path d="M3 6.8H85" fill="none" stroke="#f7eccb" stroke-width=".8"/>' +
            FLAGS,
          'coast'
        ) +
          // a wall of stones between the two
          '<path d="M3 60.6H85V67.4H3Z" fill="#6f8482"/><g fill="#a5b8b3">' +
          twoWay(
            '<path d="M5.6 61.4h8.4v2.2h-8.4zM15 61.4h10v2.2h-10zM26 61.4h7v2.2h-7zM34 61.4h9.6v2.2h-9.6zM44.6 61.4h8v2.2h-8zM53.6 61.4h10.4v2.2h-10.4zM65 61.4h7.4v2.2h-7.4zM73.4 61.4h11v2.2h-11z"/>',
            'stones'
          ) +
          '</g>',
        {
          defs: '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#1f6f7a"/><stop offset=".7" stop-color="#7fc6bd"/><stop offset="1" stop-color="#d9efc4"/></linearGradient>',
        }
      ),
  },
};
