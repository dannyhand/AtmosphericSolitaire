// Tavern: a round table by candlelight, seen from the rafters, between two counters full of
// mugs. The court is a foaming mug, a lute and a barrel, the suits are carved out of wood,
// and the aces lie on the end of a barrel.
import letters from './letters/alehouse.js';
import { SOFT, around, back, both, hat, outline, shape, smooth, star, twoWay, within } from './kit.js';

// small, the lettering's K looks like an H, and its J like a 1: so these two have shapes of their own
const OWN = {
  J: [
    14.5,
    'M4.2-21L7.8-22.6L12.8-20.8L11.7-18.3V-6C11.7-1.8 9.5 .6 6.2 .6C3.4 .6 1.2-.8 0-3.2L2.7-7L5.2-5.6L4.6-3.9C5.2-3.3 6-3.2 6.6-3.5C7.3-4 7.6-5 7.6-6.5V-18L4.8-18.7Z',
  ],
  K: [
    18.2,
    'M.2-21.3L3.2-22.7L7.4-20.8L6.4-18.5V-3.8L7.6-1.3L3.7 .8L.2-1.2L2-3.8V-18.3ZM6.2-11.3L11.3-18.3L10-20.2L13.4-22.7L17.6-20.6L15.4-18.2L9.8-10.8ZM7.8-13L14.2-4.2L18-2.4L14 .8L10.2-1.7L6-8.5V-11.5Z',
  ],
};

// ---------------- the suits and the aces ----------------
// where the knot in the wood is, on each
const KNOTS = [
  [1.5, 1],
  [-3.5, -2.5],
  [3.5, 1.5],
  [0.5, 1.5],
];
// the suits, carved out of wood, with its grain and a knot
const SUITS = SOFT.map((d, suit) => {
  const [kx, ky] = KNOTS[suit];
  const points = outline(d);
  // the grain runs up and down, and makes way for the knot
  const grain = Array.from({ length: 15 }, (_, i) => -17.5 + i * 2.5).map((x) =>
    Array.from({ length: 62 }, (_, k) => {
      const y = -15.5 + k * 0.5;
      const near = Math.exp(-(((y - ky) / 6) ** 2) - Math.abs(x - kx) / 7);
      return [x + Math.sign(x - kx || 1) * 3.4 * near + 0.35 * Math.sin(y * 0.3 + x), y];
    })
  );
  const ring = Array.from({ length: 25 }, (_, i) => [
    kx + Math.sin((i * Math.PI) / 12) * 1.9,
    ky - Math.cos((i * Math.PI) / 12) * 3,
  ]);
  return `<path class="pip" d="${d}"/><g class="k-cut k-line"><path opacity=".36" style="stroke-width:.85" d="${within(points, grain)}"/><path opacity=".5" style="stroke-width:1.1" d="${within(points, [ring])}"/></g>`;
});
/** A line straight up and down across the barrel's end, at x. */
const board = (x) =>
  `M${x} ${(-Math.sqrt(31 ** 2 - x ** 2)).toFixed(1)}V${Math.sqrt(31 ** 2 - x ** 2).toFixed(1)}`;

// ---------------- the court ----------------
const LUTE = smooth([
  [37.2, 62],
  [41.5, 68],
  [49.5, 78],
  [56, 90],
  [57, 102],
  [50, 112],
  [34, 117],
  [18, 112],
  [11, 102],
  [12, 90],
  [18.5, 78],
  [26.5, 68],
  [30.8, 62],
]);
const COURTS = {
  // a mug
  11: (put) =>
    '<path class="k-edge" fill-rule="evenodd" d="M57 73H68C75.5 73 80 78 80 85V96C80 103 75.5 108 68 108H57ZM57 80V101H67C70.5 101 73 99 73 95.5V85.5C73 82 70.5 80 67 80Z"/><path class="k-edge" d="M17.5 66H61.5L59.5 115.5C59.3 118 57.5 119.5 55 119.5H24C21.5 119.5 19.7 118 19.5 115.5Z"/>' +
    `<g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.3" d="M28.5 82V108M50.5 82V108"/><path class="k-line" style="stroke-width:1.5" d="M18 79H61M19 111.5H60"/><circle cx="33" cy="88.5" r="3.5"/><circle cx="46" cy="88.5" r="3.5"/><path class="k-line" style="stroke-width:1.9" d="M35.5 95.5Q39.5 99.2 43.5 95.5"/>${put(39.5, 104.8, 10.5)}</g><circle cx="34" cy="87.5" r="1.25"/><circle cx="47" cy="87.5" r="1.25"/>` +
    `<path class="k-edge" d="M13.5 66C13 60.5 17.5 57 22 58C24 53.5 30 52 34 55C38 51.5 45 51.5 48 55.5C53 53.5 58.5 56 59 60C63.5 60.5 66 64.5 65 68.5C64 72.5 60 74 56.5 72.5C54 75.5 49.5 75.5 47 73C44 76 39.5 75.5 37 73C34 75.7 30.5 75.7 27.8 74.2V80C27.8 84 22 84 22 80V74C21.4 73.7 20.9 73.4 20.5 73C16.5 74 13.5 70.5 13.5 66Z"/><path class="k-cut k-line k-soft" style="stroke-width:1.3" d="M22.5 63C24.5 61 27 61 29 62.5M46.5 61.5C48.5 60 51.5 60.5 53 62.5M36.5 66.5C38 65.5 40.5 65.5 42 67"/>${hat(11, 39.5, 58.8, 0.89, -3)}`,
  // a lute
  12: (put) =>
    `<g transform="translate(1.5 0) rotate(42 34 92)"><path class="k-edge" d="M30.8 68V35.5H41.5C44 35.5 44 30 41.5 30H33C31 30 30.8 31 30.8 33ZM30.8 68H37.2V35H30.8Z"/><path class="k-line" style="stroke-width:1.8" d="M38 27.3V38.2M41.7 27.3V38.2"/><path class="k-edge" d="${LUTE}"/>` +
    '<g class="k-cut"><path class="k-line" style="stroke-width:1.2" d="M31.5 41H36.5M31.5 46H36.5M31.5 51.5H36.5M31.5 57.5H36.5"/><path class="k-line k-soft" style="stroke-width:1" d="M15.5 91C14 98 16 105.5 21.5 109.5M52.5 91C54 98 52 105.5 46.5 109.5"/><circle cx="34" cy="99" r="9.3"/><path class="k-line" style="stroke-width:2" d="M27.5 112.5H40.5"/></g></g>' +
    `${put(30.8, 97.2, 11.5)}<g class="k-cut" transform="rotate(14 41 83)"><path class="k-line" style="stroke-width:2" d="M31 82Q34.5 85.8 37.7 82M43.3 82Q46.5 85.8 50 82"/><path class="k-line" style="stroke-width:1.3" d="M31.2 82.5L29.5 84M33 84.2L32.2 86.2M49.8 82.5L51.5 84M48 84.2L48.8 86.2"/><path class="k-line" style="stroke-width:1.6" d="M38 88.3Q40.5 90.3 43 88.3"/></g><path class="k-line k-soft" style="stroke-width:1.7" d="M62.5 97V86L70.5 84V95M77 71V62.5"/><g class="k-soft"><ellipse cx="60.5" cy="97.3" rx="2.7" ry="2.1"/><ellipse cx="68.5" cy="95.3" rx="2.7" ry="2.1"/><ellipse cx="75" cy="71.3" rx="2.7" ry="2.1"/></g>${hat(12, 33, 73, 0.86, -9)}`,
  // a barrel
  13: (put) =>
    '<path class="k-edge" d="M23 62C14.5 78 14.5 104 23 119.5H65C73.5 104 73.5 78 65 62Z"/><ellipse class="k-edge" cx="44" cy="62" rx="21" ry="4.5"/><g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.3" d="M30.5 68C26.5 81 26.5 103 30.5 119M57.5 68C61.5 81 61.5 103 57.5 119"/><path class="k-line" style="stroke-width:1.5" d="M20.3 69.5C33 74 55 74 67.7 69.5M18.5 75.5C32 80.5 56 80.5 69.5 75.5M18.7 107.5C32 112 56 112 69.3 107.5M20.9 114C33 118.3 55 118.3 67.1 114"/>' +
    `<circle cx="35.5" cy="85.5" r="4"/><circle cx="52.5" cy="85.5" r="4"/><path d="M44 93.3C41 89.6 33.5 89.9 28.5 95.6C34 99.3 41 98.8 44 96.1C47 98.8 54 99.3 59.5 95.6C54.5 89.9 47 89.6 44 93.3Z"/>${put(44, 104.5, 10)}</g><circle cx="36.3" cy="86.1" r="2.1"/><circle cx="51.7" cy="86.1" r="2.1"/><g class="k-cut"><circle cx="24" cy="73.2" r=".9"/><circle cx="64" cy="73.2" r=".9"/><circle cx="24" cy="112.3" r=".9"/><circle cx="64" cy="112.3" r=".9"/></g>${hat(13, 44, 63.5, 1.12)}`,
};

// ---------------- the back ----------------
/** A mug from above: its handle towards `deg`, and foam in it. */
const mug = (x, y, r, deg, colour) =>
  `<g transform="translate(${x} ${y}) rotate(${deg})"><path d="M${r - 1}-1.6H${r + 3.2}V1.6H${r - 1}" fill="none" stroke="#2c1a0f" stroke-width="2.6" stroke-linejoin="round"/><path d="M${r - 1}-1.6H${r + 3.2}V1.6H${r - 1}" fill="none" stroke="${colour}" stroke-width="1.3" stroke-linejoin="round"/><circle r="${r}" fill="${colour}" stroke="#2c1a0f" stroke-width=".9"/><circle r="${(r * 0.76).toFixed(1)}" fill="#fff1d6"/><path d="M-1.9-.6a1.1 1.1 0 0 1 2 0M.3 1.5a1 1 0 0 1 1.8-.4" fill="none" stroke="#dcb984" stroke-width=".7" stroke-linecap="round"/></g>`;
/** A stool from above. */
const stool = (x, y) =>
  `<g transform="translate(${x} ${y})"><circle r="7" fill="#8f5a2f" stroke="#2c1a0f" stroke-width=".9"/><circle r="5.3" fill="none" stroke="#b97a45" stroke-width=".8"/><path d="M-3.5-2.5C-1-3.5 2-3.3 4-2M-4 1C-1 0 2 .3 4.3 1.5M-2.5 3.7C-.5 3 1.5 3.2 3 3.8" fill="none" stroke="#6d4220" stroke-width=".7" stroke-linecap="round"/></g>`;
// the rug: rings of cloth, from the outside in
const RUG = [
  [37, '#a83f33'],
  [34.6, '#ecd3a6'],
  [32.2, '#4b83a0'],
  [29.8, '#a83f33'],
  [27.4, '#f0a040'],
];

export default {
  colours: {
    face: '#33221a',
    ink: '#fdf0de',
    red: '#ff9a7d',
    back: '#38261b',
    line: '#f0a040',
    emblem: '#8ecbe8',
    gold: '#ffc05c',
    edge: '#bd8f62',
  },
  art: {
    letters: { ...letters, ...OWN },
    // carved out of wood
    pip: (suit, place) => (place === 'court' ? shape(SOFT, suit) : SUITS[suit]),
    // the end of a barrel
    ace: () =>
      `<g class="k-line"><circle r="35" opacity=".7" style="stroke-width:2"/><circle r="31" opacity=".5" style="stroke-width:1"/><path opacity=".3" style="stroke-width:1" d="${[-23, -11.5, 0, 11.5, 23].map(board).join('')}"/></g><g class="k-cut">${around(12, '<circle cy="-35" r=".9"/>')}</g>`,
    // a mug, a lute and a barrel
    court: (rank, put) => COURTS[rank](put),
    // the tavern from above
    back: (c) =>
      back(
        c,
        twoWay(
          `<rect x="3" y="3" width="82" height="61.2" fill="#6b4729"/><path d="M14.5 17V64.2M24.3 17V64.2M34.1 17V64.2M44 17V64.2M53.9 17V64.2M63.7 17V64.2M73.5 17V64.2" stroke="#50331d" stroke-width=".8"/><path d="M5 34H14.5M24.3 26H34.1M53.9 23H63.7M73.5 41H83M14.5 52H24.3" stroke="#50331d" stroke-width=".8"/>`,
          'floor'
        ) +
          `<g fill="none" stroke-width="2.6">${RUG.map(([r, colour]) => `<circle cx="44" cy="64" r="${r}" stroke="${colour}"/>`).join('')}</g><g fill="none" stroke="#2c1a0f" stroke-width="2.6" stroke-dasharray=".7 2.3" opacity=".3">${RUG.map(([r]) => `<circle cx="44" cy="64" r="${r}"/>`).join('')}</g>` +
          twoWay(stool(17.5, 36.5) + stool(70.5, 36.5), 'stools') +
          '<circle cx="44" cy="64" r="25.5" fill="#b0763f" stroke="#2c1a0f" stroke-width="1.2"/><path d="M27 48V80M38 40V88M50 40V88M61 48V80" stroke="#8f5a2f" stroke-width=".8"/><circle cx="44" cy="64" r="23.3" fill="none" stroke="#d29a5e" stroke-width=".9"/><circle cx="44" cy="64" r="17" fill="#ffd98a" opacity=".22"/><circle cx="44" cy="64" r="11" fill="#ffd98a" opacity=".3"/>' +
          twoWay(
            mug(33.5, 50.5, 5.3, 200, '#8f5a2f') +
              '<circle cx="55.5" cy="50.5" r="7" fill="#7fa3b5" stroke="#2c1a0f" stroke-width=".9"/><circle cx="55.5" cy="50.5" r="5.2" fill="#a9c6d3"/><path d="M51.8 53L58 46.8C60 48.5 60.3 51 59.5 53.2Z" fill="#ffcf5a" stroke="#c98a1e" stroke-width=".6" stroke-linejoin="round"/><circle cx="56.8" cy="51.3" r=".9" fill="#d99a28"/><circle cx="58.3" cy="49" r=".6" fill="#d99a28"/><g transform="translate(26.5 62) rotate(-18)"><rect x="-2.7" y="-2.7" width="5.4" height="5.4" rx="1.1" fill="#fff6e2" stroke="#2c1a0f" stroke-width=".7"/><path d="M-1.2-1.2h.01M0 0h.01M1.2 1.2h.01" stroke="#a83f33" stroke-width="1.1" stroke-linecap="round"/></g>',
            'meal'
          ) +
          `<circle cx="44" cy="64" r="5" fill="#d9b27a" stroke="#2c1a0f" stroke-width=".8"/><circle cx="44" cy="64" r="3.2" fill="#fff6df"/><path d="${star(4, 6.5, 1.7)}" transform="translate(44 64)" fill="#ff9d2e"/><path d="${star(4, 3.5, 1.1)}" transform="translate(44 64)" fill="#fff0b8"/>` +
          twoWay(
            `<path d="M3 18.5H85V21H3Z" fill="#2c1a0f" opacity=".45"/><path d="M3 3H85V18H3Z" fill="#96602f"/><path d="M3 7.5H40M46 7.5H85M3 14H22M28 14H85" stroke="#7b4c22" stroke-width=".7"/><path d="M3 18H85" stroke="#ffc978" stroke-width="1.3"/>${[11, 24, 37, 50, 63, 76].map((x, i) => mug(x, 11, 4.9, [20, -25, 35, 0, -30, 25][i], i % 2 ? '#7fa3b5' : '#74451f')).join('')}`,
            'bar'
          )
      ),
  },
};
