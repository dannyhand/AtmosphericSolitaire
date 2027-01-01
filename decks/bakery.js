// Bakery: a big strawberry cake on a checked cloth, seen from above, between macarons. The court is a croissant, a
// cupcake and the cake on its stand. The suits are biscuits with icing piped along their edge, and a ring of cream goes
// around the aces.
import letters from './letters/iced.js';
import { SOFT, around, back, both, hat, outline, round, shape, stamp, twoWay } from './kit.js';

// ---------------- the suits and the aces ----------------
/** Beads of icing along a closed line of points, about `gap` apart. */
function piped(points, gap, r) {
  const steps = points.map((p, i) => Math.hypot(...p.map((v, j) => v - points.at(i - 1)[j])));
  const all = steps.reduce((sum, v) => sum + v, 0);
  const n = Math.round(all / gap);
  let [d, i, gone] = ['', 0, 0];
  for (let k = 0; k < n; k++) {
    const at = (k / n) * all;
    while (gone + steps[i] < at) gone += steps[i++];
    const t = steps[i] ? (at - gone) / steps[i] : 0;
    const [x, y] = points[i].map((v, j) => points.at(i - 1)[j] + (v - points.at(i - 1)[j]) * t);
    d += round(x, y, r);
  }
  return d;
}
// where the icing goes on each of them: well inside, and not into the feet of the spade and the club
const EDGES = [
  'M0-11.2L8.6 0L0 11.2L-8.6 0Z',
  'M0 11C-3.4 9.4-11 2.2-11-4.2C-11-7.8-8.8-10-6.6-10C-3.8-10-1.4-7.8 0-4.8C1.4-7.8 3.8-10 6.6-10C8.8-10 11-7.8 11-4.2C11 2.2 3.4 9.4 0 11Z',
  'M0-11.2C3.6-5.8 10.6-2.4 10.6 3.4C10.6 6.4 8.6 7.6 6.8 7.6C4 7.6 2 5.6 0 3.2C-2 5.6-4 7.6-6.8 7.6C-8.6 7.6-10.6 6.4-10.6 3.4C-10.6-2.4-3.6-5.8 0-11.2Z',
  'M-2.2-2.2C-4.4-5.4-4.4-11.8 0-11.8S4.4-5.4 2.2-2.2C5.4-.8 11-1.8 11 2.4C11 7.4 3.6 6.8 0 2.6C-3.6 6.8-11 7.4-11 2.4C-11-1.8-5.4-.8-2.2-2.2Z',
].map((d) => piped(outline(d), 3.1, 1));
/** A suit with icing on it. */
const biscuit = (suit) => `${shape(SOFT, suit)}<path class="k-cut" fill="currentColor" d="${EDGES[suit]}"/>`;
const CREAM = around(
  12,
  '<g transform="translate(0 -31.2)"><path d="M0-5C2-5 3.4-4 3.8-2.8C5.2-2 5.6 .2 4.6 1.8C4.6 3.6 2.6 5 .8 4.6C-.8 5.6-3.2 4.8-3.8 3C-5.2 2-5.6 0-4.6-1.6C-4.4-3.6-2-5.2 0-5Z"/><path class="k-cut k-line" style="stroke-width:1" d="M-2.8 1.6C-3.4-1.6 1-3.8 2.8-1.4C4 .8 1.6 2.8 .2 1.8C-.8 1-.2-.4 .8-.4"/></g>'
);

// ---------------- the court ----------------
const SPRINKLES = [
  [30, 78, 30],
  [38, 69, -40],
  [49, 71, 20],
  [57, 73.4, -20],
  [61, 80, 50],
  [27, 85.4, -30],
]
  .map(([x, y, deg]) => stamp('M-1.7-.6L1.7-.6L1.7 .6L-1.7 .6Z', x, y, deg))
  .join('');
/** A strawberry with its point down, as big as `size` says. */
const strawberry = (x, y, size) =>
  `<g transform="translate(${x} ${y}) scale(${size})"><path class="k-edge" d="M0 6.4C-3 5.4-5.6 1-5.2-1.8C-4.8-4.2-2-4.6 0-3.4C2-4.6 4.8-4.2 5.2-1.8C5.6 1 3 5.4 0 6.4Z"/><path class="k-gold" d="M0-2.4L-3.6-2.6L-2-4.4L-3-6.4L0-5.4L3-6.4L2-4.4L3.6-2.6Z"/><g class="k-cut"><path d="M-3-.4h.9v1.2h-.9zM-.4-.8h.9v1.2h-.9zM2.2-.4h.9v1.2h-.9zM-1.7 1.6h.9v1.2h-.9zM.9 1.6h.9v1.2h-.9zM-.4 3.8h.9v1h-.9z"/></g></g>`;
// half of a croissant but for its middle: the tip first
const ROLLS =
  '<path class="k-edge" d="M9 92.6C12.4 88.6 18.4 89.6 20.8 94C23 98.4 20.4 104.4 24.4 110.4C16.4 113.4 9.4 110.6 7.4 104.4C6 100 6.6 95.6 9 92.6Z"/><path class="k-edge" d="M9.4 87C10.4 79.6 16.6 74 22.4 76.6C28 79.4 29.2 87.6 27.4 95C26 100.4 21.4 102.8 16.6 100.4C11.4 97.6 8.6 92.6 9.4 87Z"/><path class="k-edge" d="M17.8 76.4C20 67.4 28 61 34.6 63.6C40.6 66.4 41.6 77 39.6 87.4C38 95 32.4 99.6 26.2 97C19.4 93.6 16 84.6 17.8 76.4Z"/><g class="k-cut k-line" opacity=".6" style="stroke-width:1.5"><path d="M22.6 76.4C23.6 72.6 25.8 70 28.6 68.8M14 85.4C14.8 82.8 16.2 81 18.2 80M11.2 98.4C11.2 96.6 11.8 95.4 12.8 94.4"/></g>';
const COURTS = {
  // the croissant, warm from the oven
  11: (put) =>
    '<g class="k-line k-soft" style="stroke-width:2"><path d="M15.4 66C12.4 62.6 18.4 59.6 15.4 55.6M72.6 66C69.6 62.6 75.6 59.6 72.6 55.6M22.6 60C20.4 57.4 24.8 55 22.6 52M65.6 60C63.4 57.4 67.8 55 65.6 52"/></g>' +
    // one roll of dough over the other, the middle one last
    `<g class="k-gold">${both(ROLLS)}<path class="k-edge" d="M44 59.6C54 59.6 60 67 60 78.4C60 89 54.6 96.4 44 96.4S28 89 28 78.4C28 67 34 59.6 44 59.6Z"/></g>` +
    '<g class="k-cut"><ellipse cx="37" cy="77.6" rx="3.4" ry="4"/><ellipse cx="51" cy="77.6" rx="3.4" ry="4"/></g><g style="color:#4b2811"><circle cx="37.8" cy="78.2" r="2.1"/><circle cx="50.2" cy="78.2" r="2.1"/><path class="k-line" style="stroke-width:1.8" d="M39.6 86.2C42 88.8 46 88.8 48.4 86.2"/></g>' +
    `<g class="k-edge">${hat(11, 45, 62.4, 0.9, -4)}</g>` +
    // the plate it's on, and what it's called
    '<path class="k-line" style="stroke-width:2.4" d="M10 116.6H78"/><path class="k-edge" d="M31.6 102.4H56.4Q59 102.4 59 105V116.8H29V105Q29 102.4 31.6 102.4Z"/>' +
    `<g class="k-cut">${put(44, 109.6, 10.8)}<path d="M33 107H37V108.2H33ZM33 110.6H36V111.8H33ZM51 107H55V108.2H51ZM52 110.6H55V111.8H52Z"/></g>`,
  // the cupcake
  12: (put) =>
    // its paper case
    '<path class="k-edge" d="M21 93H67L61.6 120H26.4Z"/><g class="k-cut k-line" style="stroke-width:1.5" opacity=".75"><path d="M27.6 97L31.4 118M33 97L35.4 105M60.4 97L56.6 118M55 97L52.6 105M36.6 113L37.2 118M51.4 113L50.8 118"/></g>' +
    // the cream, in three turns
    '<path class="k-edge" d="M22.6 98.4C16 98.4 12.8 93.4 14.6 88.8C15.8 85.6 19 84 22 84.2C20.6 78.6 24 74 29 73.6C28.6 67 34 61.4 44 60.6C54 61.4 59.4 67 59 73.6C64 74 67.4 78.6 66 84.2C69 84 72.2 85.6 73.4 88.8C75.2 93.4 72 98.4 65.4 98.4C61.6 100.4 58 99.6 55 97.6C51.6 100.2 47 100.2 44 97.8C41 100.2 36.4 100.2 33 97.6C30 99.6 26.4 100.4 22.6 98.4Z"/>' +
    '<g class="k-cut k-line" style="stroke-width:1.8"><path d="M22.4 84.4C23.6 86.4 26 87.8 28.8 88.2M29.2 73.8C30.6 75.8 33 77 36 77.2M66 84.4C64.8 86.4 62.4 87.8 59.6 88.2M59 73.8C57.6 75.8 55.2 77 52.2 77.2"/></g>' +
    `<path class="k-gold" d="${SPRINKLES}"/>` +
    '<g class="k-cut"><ellipse cx="38.4" cy="83.4" rx="3.2" ry="3.9"/><ellipse cx="50.8" cy="83.4" rx="3.2" ry="3.9"/><path class="k-line" style="stroke-width:1.7" d="M40.8 91.4C42.6 93.8 46.6 93.8 48.4 91.4"/></g><circle cx="39.1" cy="84.2" r="2"/><circle cx="50.1" cy="84.2" r="2"/>' +
    hat(12, 44, 63.4, 0.9) +
    `<circle class="k-cut" cx="44" cy="109" r="7.8"/>${put(44, 109, 11.4)}`,
  // the cake, on its stand
  13: (put) =>
    // the stand
    '<path class="k-gold k-edge" d="M36 110H52L55 118.4H33Z"/><path class="k-gold k-edge" d="M9.6 106H78.4C78.4 110.4 74 112.4 68 112.4H20C14 112.4 9.6 110.4 9.6 106Z"/><path class="k-gold" d="M30 117H58V120H30Z"/>' +
    // the tier below, with its face, and the one on top
    '<path class="k-edge" d="M15 84.6C15 81.6 17 80 20 80H68C71 80 73 81.6 73 84.6V107H15Z"/><path class="k-edge" d="M25 66.6C25 63.6 27 62 30 62H58C61 62 63 63.6 63 66.6V83H25Z"/>' +
    // cream along their edges
    '<path class="k-cut" d="M25 66.6C25 63.6 27 62 30 62H58C61 62 63 63.6 63 66.6V68.6C63 71.4 58.4 71.4 58.4 68.6C58.4 71.8 53.6 71.8 53.6 68.6C53.6 73 48.8 73 48.8 68.6C48.8 71.4 44 71.4 44 68.6C44 72.6 39.2 72.6 39.2 68.6C39.2 71.2 34.4 71.2 34.4 68.6C34.4 72 29.6 72 29.6 68.6C29.6 71.2 25 71.2 25 68.6Z"/><path class="k-cut" d="M15 102.6C17 99.6 21 99.6 22.2 102.6C23.6 99.6 28 99.6 29.4 102.6C30.8 99.6 35.4 99.6 36.8 102.6C38.2 99.6 42.6 99.6 44 102.6C45.4 99.6 49.8 99.6 51.2 102.6C52.6 99.6 57.2 99.6 58.6 102.6C60 99.6 64.4 99.6 65.8 102.6C67 99.6 71 99.6 73 102.6V105H15Z"/>' +
    `${put(44, 77.4, 7.4)}` +
    '<g class="k-cut"><ellipse cx="36.4" cy="88.6" rx="3.2" ry="3.7"/><ellipse cx="51.6" cy="88.6" rx="3.2" ry="3.7"/><path class="k-line" style="stroke-width:1.7" d="M40 93.8C42 96.2 46 96.2 48 93.8"/></g><circle cx="37" cy="89.2" r="1.9"/><circle cx="51" cy="89.2" r="1.9"/>' +
    strawberry(20, 74.6, 1) +
    strawberry(68, 74.6, 1) +
    hat(13, 44, 62, 0.92),
};

// ---------------- the back ----------------
// a turn of cream from the bag, seen from above, about 9 across
const ROSETTE =
  'M0-5C2-5 3.4-4 3.8-2.8C5.2-2 5.6 .2 4.6 1.8C4.6 3.6 2.6 5 .8 4.6C-.8 5.6-3.2 4.8-3.8 3C-5.2 2-5.6 0-4.6-1.6C-4.4-3.6-2-5.2 0-5Z';
/** One of those on the edge of the cake, the i-th of a ring: pink ones and white ones by turns of three. */
const cream = (i) => {
  const [fill, line] = i % 6 < 3 ? ['#f58aac', '#d95582'] : ['#fffaf0', '#e6cdb6'];
  return `<g transform="translate(0 -29.6) rotate(${(i % 12) * 47})"><path d="${ROSETTE}" fill="${fill}"/><path d="M-2.8 1.6C-3.4-1.6 1-3.8 2.8-1.4C4 .8 1.6 2.8 .2 1.8C-.8 1-.2-.4 .8-.4" fill="none" stroke="${line}" stroke-width=".9" stroke-linecap="round"/></g>`;
};
/** A macaron from the side. */
const macaron = (x, y, deg, light, dark) =>
  `<g transform="translate(${x} ${y}) rotate(${deg})"><path d="M-6.6-.8C-6.6-5.6 6.6-5.6 6.6-.8Z" fill="${light}"/><path d="M-6.6 1.4C-6.6 5.4 6.6 5.4 6.6 1.4Z" fill="${dark}"/><rect x="-6.2" y="-1" width="12.4" height="2.6" rx="1.2" fill="#fffaf0"/></g>`;
// a cherry with its stalk
const CHERRY =
  '<path d="M0-2.6C.4-6 2.4-8 5-9" fill="none" stroke="#5f8b3a" stroke-width=".9" stroke-linecap="round"/><path d="M5-9C3-10.4 .8-10 0-8.4C2-7.6 3.8-7.8 5-9Z" fill="#76a84a"/><circle r="3" fill="#d2284f"/><circle cx="-1" cy="-1.1" r=".8" fill="#fff" opacity=".75"/>';

export default {
  colours: {
    face: '#fffdf7',
    ink: '#47242f',
    red: '#cc3265',
    back: '#dfebc4',
    line: '#c93266',
    emblem: '#f58aac',
    gold: '#e39a2d',
  },
  art: {
    letters,
    // biscuits with icing
    pip: (suit, place) => (place === 'middle' ? biscuit(suit) : shape(SOFT, suit)),
    // a ring of cream
    ace: () => `<g opacity=".55">${CREAM}</g>`,
    // a croissant, a cupcake and a cake
    court: (rank, put) => COURTS[rank](put),
    // the cake from above
    back: (c) =>
      back(
        c,
        // the cloth, in checks
        '<path d="M5 5H83V123H5Z" fill="#f7faec"/><path d="M5 5H14.75V123H5ZM24.5 5H34.25V123H24.5ZM53.75 5H63.5V123H53.75ZM73.25 5H83V123H73.25Z" fill="#b9d58a" opacity=".55"/><path d="M5 15.1H83V24.9H5ZM5 34.7H83V44.5H5ZM5 54.3H83V73.7H5ZM5 83.5H83V93.3H5ZM5 103.1H83V112.9H5Z" fill="#b9d58a" opacity=".55"/>' +
          twoWay(
            // a lace edge
            `<path d="M3 3H85V10.4${Array.from({ length: 12 }, () => 'a3.42 3.42 0 0 1-6.84 0').join('')}V3Z" fill="#fffdf7" stroke="#eab9c6" stroke-width=".6"/><path d="${Array.from({ length: 12 }, (_, i) => round(6.4 + i * 6.84, 10.6, 1)).join('')}" fill="#ee86a6"/><path d="M5 6.4H83" stroke="#ee86a6" stroke-width="1.6"/>` +
              macaron(18, 24, -14, '#b49be0', '#9a7fd0') +
              macaron(34, 20.4, 10, '#f7d36b', '#ebbc45') +
              `<g transform="translate(70 26)">${CHERRY}</g><g transform="translate(62.6 23) scale(-1 1)">${CHERRY}</g>`,
            'treats'
          ) +
          // the plate, the cake and what's on it
          '<g transform="translate(44 64)"><circle r="37.4" fill="#fff" stroke="#cfe0e4" stroke-width="1"/><circle r="31" fill="#fbc3d3"/>' +
          // (every second one lies over those beside it)
          around(12, (i) => cream(i * 2)) +
          `<g transform="rotate(15)">${around(12, (i) => cream(i * 2 + 1))}</g>` +
          `<circle r="24.4" fill="#fde0e8"/><path d="${round(0, 0, 24.4)}" fill="none" stroke="#f58aac" stroke-width=".8"/>` +
          // icing in loops, between green and red beads
          around(
            8,
            (i) =>
              `<path d="M0-22.4A12 12 0 0 0 15.8-15.8" fill="none" stroke="#fff" stroke-width="1.3"/><circle cy="-22" r="1.4" fill="${i % 2 ? '#7fae4d' : '#c93266'}"/>`
          ) +
          // slices of strawberry around a flower
          `<g transform="rotate(22.5)">${around(8, '<path d="M0-18.6C2.8-17.6 3.4-14.4 2-12C1.2-10.8-1.2-10.8-2-12C-3.4-14.4-2.8-17.6 0-18.6Z" fill="#e0344e"/><path d="M0-16.8C1.4-16 1.6-14 .8-12.8Q0-12.2-.8-12.8C-1.6-14-1.4-16 0-16.8Z" fill="#ffc2c0"/>')}</g>` +
          around(
            8,
            '<path d="M0-12.6C3.4-9.4 2.6-4 0 0C-2.6-4-3.4-9.4 0-12.6Z" fill="#fff" stroke="#f3a5bb" stroke-width=".6"/>'
          ) +
          '<circle r="3.6" fill="#e0344e"/><circle r="1.5" fill="#ffd35c"/></g>'
      ),
  },
};
