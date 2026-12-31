// Chart Table: an old chart with a compass rose in the middle of it, land at both ends and a ship
// on its way from one to the other. The court is an inkwell with its quill, an hourglass and the
// compass, the suits are islands on the chart, and the aces lie on a compass rose.
import letters from './letters/charted.js';
import { SOFT, around, back, both, hat, shape, star, twoWay } from './kit.js';

// ---------------- the suits and the aces ----------------
/** A mountain as on an old chart, around x, y: its two sides, and lines down the one in the shade. */
const range = (x, y, k) =>
  `<path transform="translate(${x} ${y}) scale(${k})" d="M-5.4 3.4C-3.4 1-1.6-2.2-.4-4C1.6-2 3.6 1.2 5.6 3.4M-.4-4C.4-2 1.8-.6 .2 2.2M1.7-1.6C2.4-.4 3.2 .6 2.7 2.4"/>`;
// those on each of the islands
const RANGES = [
  range(0, -2.4, 1) + range(0.2, 6, 0.72),
  range(-6, -2.8, 0.74) + range(3.6, -3.4, 0.96),
  range(-5.2, 4.2, 0.74) + range(3.9, 3, 0.9),
  range(0, -7.2, 0.82) + range(-7.4, 2.8, 0.74) + range(7.2, 2.8, 0.74),
];
/** A suit as an island: water along its coast, and mountains on it. */
const island = (suit) =>
  `<g transform="scale(.9)"><path class="k-line" style="stroke-width:7" opacity=".32" d="${SOFT[suit]}"/><path class="k-cut k-line" style="stroke-width:3.8" d="${SOFT[suit]}"/>${shape(SOFT, suit)}</g><g class="k-cut k-line" style="stroke-width:1.25">${RANGES[suit]}</g>`;
/** A point of a compass rose as it looks out from behind an ace, one half of it in the light: how far it goes, from where, and how wide. */
const ray = (far, near, wide) =>
  `<path opacity=".85" d="M0-${far}L-${wide}-${near}H0Z"/><path opacity=".38" d="M0-${far}L${wide}-${near}H0Z"/>`;

// ---------------- the court ----------------
// the lines on what's of brass, and on the sand: the same on every card
const BROWN = '#4a2716';
const GLASS =
  'M31 64H57C58.6 75 57 82 47.4 88.4C57 95 58.6 102 57 113H31C29.4 102 31 95 40.6 88.4C31 82 29.4 75 31 64Z';
const COURTS = {
  // an inkwell, with a quill at its side
  11: (put) =>
    '<g transform="translate(1.2 0) rotate(-6 18 90)"><path class="k-edge" d="M17.2 94H20L20.6 112.6L18.6 119.6L16.8 112.6Z"/><path class="k-edge" d="M18.6 99C12.4 97.6 8.8 93 8.2 87.6L11.6 87.8L7.6 83.4C5.6 71 8 55 19.6 41.6C27 52.6 29.8 63.4 28.6 74.4L24.8 76.8L28 78.6C26.8 87.6 23.6 95.6 18.6 99Z"/><g class="k-cut k-line"><path style="stroke-width:1.5" d="M18.6 97.6C17.2 82 17.4 66 20 50"/><path class="k-soft" style="stroke-width:1" d="M17.4 80L11.6 74M17.4 72L11.4 65.6M18 64L13.4 58.4M18 84L24.6 72M18 76L25.4 63M18.8 67L24.4 57.4"/></g></g>' +
    '<path class="k-edge" d="M41 71H61V80.6C73 84 80 92.6 80 103V113C80 116.6 77.1 119.5 73.5 119.5H28.5C24.9 119.5 22 116.6 22 113V103C22 92.6 29 84 41 80.6Z"/><path class="k-edge" d="M38.5 66.5H63.5C65.4 66.5 67 68.1 67 70S65.4 73.5 63.5 73.5H38.5C36.6 73.5 35 71.9 35 70S36.6 66.5 38.5 66.5Z"/>' +
    `<g class="k-cut"><circle cx="42.4" cy="90.4" r="4"/><circle cx="59.6" cy="90.4" r="4"/><path class="k-line" style="stroke-width:1.9" d="M46.6 96.6Q51 100.4 55.4 96.6"/><path class="k-line k-soft" style="stroke-width:1.6" d="M27.6 104.6C27.6 97.4 31 91.8 35.6 88.6"/>${put(51, 109.4, 12.5)}</g><circle cx="43.3" cy="89.7" r="1.7"/><circle cx="60.5" cy="89.7" r="1.7"/>${hat(11, 51, 68.4, 0.95, -3)}`,
  // an hourglass: it's the sand that looks at you
  12: (put) =>
    `${both('<path class="k-edge" d="M20.6 64H25.4C24.6 71 27.4 74 27.4 78S25 84 25 88.4S27.4 95 27.4 99S24.6 106 25.4 113H20.6C21.4 106 18.6 103 18.6 99S21 93 21 88.4S18.6 82 18.6 78S21.4 71 20.6 64Z"/>')}` +
    `<path opacity=".2" d="${GLASS}"/><g class="k-gold"><path d="M31.4 68.6C36 66.8 40 69.6 44 68.4S52.4 67 56.6 68.6C57 76.4 53.6 82.6 45 87.4H43C34.4 82.6 31 76.4 31.4 68.6Z"/><path d="M43.3 87H44.7V94.2H43.3ZM32.4 112C36 109.8 40 108.6 44 108.6S52 109.8 55.6 112Z"/></g><path class="k-line" style="stroke-width:2.2" d="${GLASS}"/>` +
    '<path class="k-edge" d="M18 57.6H70C71.8 57.6 73.2 59 73.2 60.8S71.8 64 70 64H18C16.2 64 14.8 62.6 14.8 60.8S16.2 57.6 18 57.6ZM18 113.1H70C71.8 113.1 73.2 114.5 73.2 116.3S71.8 119.5 70 119.5H18C16.2 119.5 14.8 118.1 14.8 116.3S16.2 113.1 18 113.1Z"/>' +
    `<path class="k-line" style="stroke-width:1.8;stroke:${BROWN}" d="M35.6 72.6Q38.2 75.6 40.8 72.6M47.2 72.6Q49.8 75.6 52.4 72.6M41.4 78.4Q44 80.6 46.6 78.4"/>${put(44, 101.4, 11.4)}${hat(12, 44, 60.4, 0.88)}`,
  // the compass
  13: (put) =>
    '<circle class="k-edge" cx="44" cy="90" r="29.5"/><circle class="k-cut" cx="44" cy="90" r="25.2"/><circle class="k-gold" cx="44" cy="90" r="24"/>' +
    `<g fill="${BROWN}" transform="translate(44 90)"><path opacity=".28" d="${star(4, 21.4, 5.4)}${star(4, 15.4, 5.4, 45)}"/><circle class="k-line" opacity=".7" style="stroke:${BROWN};stroke-width:1.9;stroke-dasharray:.9 1.754" r="21.96"/></g>` +
    `<g fill="${BROWN}"><circle cx="32.6" cy="83.8" r="4.2"/><circle cx="55.4" cy="83.8" r="4.2"/><path class="k-line" style="stroke-width:1.9;stroke:${BROWN}" d="M38.8 95.6Q44 99 49.2 95.6"/></g><g class="k-gold"><circle cx="33.7" cy="82.7" r="1.6"/><circle cx="56.5" cy="82.7" r="1.6"/></g><circle class="k-cut" cx="44" cy="107.9" r="6.5"/>${put(44, 107.8, 9.2)}` +
    `<g transform="translate(44 84.2) rotate(24)"><path d="M0-12.4L3.9 0H-3.9Z"/><path class="k-cut" d="M0 8.8L3.9 0H-3.9Z"/><path class="k-line" style="stroke-width:1.1;stroke:${BROWN}" d="M0-12.4L3.9 0L0 8.8L-3.9 0Z"/><circle fill="${BROWN}" r="1.3"/></g>${hat(13, 44, 63.4, 1.08)}`,
};

// ---------------- the back ----------------
// the coast at one end, and the island before it
const COAST =
  'M3 3H64C63 10 58 12 59 16.5C60 21 53 22 47 20.5C41 19 39 24 40 28C41 33 35 35 30 33C25 31.4 23 34 23 38.5C23 44 16 45.6 12 43C9 41 5.6 42 3 45Z';
const ISLE =
  'M60 35C64 32.4 71 33 74 36.4C76.6 39.6 75.6 44.4 71.6 46.8C66.6 49.4 60.6 48.2 58.4 44.4C56.6 41.2 57 37 60 35Z';
/** A mountain as on an old chart, its foot at x, y. */
const peak = (x, y, k = 1) =>
  `<path transform="translate(${x} ${y}) scale(${k})" d="M-5 0C-3-2.4-1.4-5.6 0-7C1.6-5 3-2 5 0Z" fill="#c78f4e"/><path transform="translate(${x} ${y}) scale(${k})" d="M-5 0C-3-2.4-1.4-5.6 0-7C1.6-5 3-2 5 0M0-7C.6-4.6 2-3-.2 0M1.4-4.6C2-3 3-2 2.4 0" fill="none" stroke="#6a4322" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round"/>`;
/** A tree on it. */
const tree = (x, y) =>
  `<path d="M${x} ${y}V${y - 2}" stroke="#6a4322" stroke-width=".8"/><circle cx="${x}" cy="${y - 2.9}" r="1.6" fill="#7f9a55" stroke="#4e6a3c" stroke-width=".5"/>`;
/** A point of the compass rose, half of it in the light: how far it goes, how wide it is, and its colours. */
const point = (far, wide, one, other) =>
  `<path d="M0 0L${-wide} ${-wide}L0 ${-far}Z" fill="${one}"/><path d="M0 0L${wide} ${-wide}L0 ${-far}Z" fill="${other}"/><path d="M0 0L${-wide} ${-wide}L0 ${-far}L${wide} ${-wide}Z" fill="none" stroke="#5a3719" stroke-width=".6" stroke-linejoin="round"/>`;

export default {
  colours: {
    face: '#2c2017',
    ink: '#f9edd7',
    red: '#ff9873',
    back: '#d9b97f',
    line: '#6a4322',
    emblem: '#3b7f90',
    gold: '#efb95c',
    edge: '#9a7549',
  },
  art: {
    letters,
    // islands
    pip: (suit, place) => (place === 'middle' ? island(suit) : shape(SOFT, suit)),
    // a compass rose
    ace: () =>
      `<circle class="k-line" style="stroke-width:1.3" opacity=".45" r="26.6"/>${around(4, ray(31.5, 21.5, 4), 45, 405)}${around(4, ray(36, 21.5, 5.4))}`,
    // an inkwell, an hourglass and the compass
    court: (rank, put) => COURTS[rank](put),
    // the chart
    back: (c) =>
      back(
        c,
        // the lines to steer by
        `<g transform="translate(44 64)" stroke="#9a6a35" stroke-width=".5" opacity=".6">${around(16, '<path d="M0-15V-90"/>')}</g>` +
          twoWay(
            `<path d="${COAST}" fill="none" stroke="#6fa9a8" stroke-width="5" opacity=".35"/><path d="${COAST}" fill="none" stroke="#6fa9a8" stroke-width="2.6" opacity=".5"/><path d="${COAST}" fill="#dfa95c" stroke="#6a4322" stroke-width="1" stroke-linejoin="round"/>` +
              `<path d="${ISLE}" fill="none" stroke="#6fa9a8" stroke-width="5" opacity=".35"/><path d="${ISLE}" fill="none" stroke="#6fa9a8" stroke-width="2.6" opacity=".5"/><path d="${ISLE}" fill="#dfa95c" stroke="#6a4322" stroke-width="1"/>` +
              `${peak(27, 21.6)}${peak(20, 25.6, 1.15)}${peak(34, 26, 0.9)}${peak(64.4, 42, 0.85)}${peak(69, 44.6, 0.9)}${tree(15, 34)}${tree(19.6, 36.6)}${tree(14.4, 39)}${tree(26.4, 29.6)}${tree(46, 17.6)}${tree(51, 18.4)}${tree(61.6, 46.4)}` +
              // the town
              '<path d="M36.6 17.6V15L38.6 13.2L40.6 15V17.6ZM41 16.4V13.8L43 12L45 13.8V16.4ZM51.4 14.4V12L53.4 10.4L55.4 12V14.4Z" fill="#c55a3c" stroke="#6a4322" stroke-width=".6" stroke-linejoin="round"/>' +
              // the way there, and the ship on it
              '<path d="M42 30C44.4 35.6 49.6 32.6 51.6 36.4C52.8 38.8 53.4 40.2 55.4 40.4" fill="none" stroke="#3b7f90" stroke-width="1.2" stroke-linecap="round" stroke-dasharray="2.4 2.4"/><g transform="translate(-2.4 .6)" stroke="#6a4322" stroke-width=".7" stroke-linejoin="round"><path d="M64 25.6H75.6C75 28 73.6 29.6 71.4 29.6H67.4C65.4 29.6 64.4 28 64 25.6Z" fill="#a4592f"/><path d="M69.6 25V16.6C73.4 18 75.6 21.4 75.4 25ZM68.6 25V18.6C66 20 64.6 22.4 64.6 25Z" fill="#fbf0d4"/></g>',
            'land'
          ) +
          // the rose
          `<g transform="translate(44 64)"><circle r="16.4" fill="#ecd4a0" stroke="#5a3719" stroke-width="1"/><circle r="14.4" fill="none" stroke="#5a3719" stroke-width=".6"/><circle r="15.4" fill="none" stroke="#5a3719" stroke-width="1.3" stroke-dasharray="1.6 1.625"/>${around(4, point(13.6, 2.6, '#f6e7c3', '#3b7f90'), 45, 405)}${around(4, point(21, 3.5, '#f6e7c3', '#c0482f'))}<circle r="1.8" fill="#efb95c" stroke="#5a3719" stroke-width=".6"/></g>` +
          // where it was folded
          '<path d="M3 64H25M63 64H85" stroke="#8f6331" stroke-width=".6" opacity=".5"/>' +
          // the border
          twoWay(
            '<path d="M7 8.5H79.5V119.5" fill="none" stroke="#6a4322" stroke-width="3"/><g fill="none" stroke="#f3e2ba" stroke-width="1.8"><path d="M16.39 8.5H79.5" stroke-dasharray="7.889"/><path d="M79.5 15.9V119.5" stroke-dasharray="7.4"/></g>',
            'border'
          ) +
          '<rect x="3" y="3" width="82" height="122" fill="url(#old)"/>',
        {
          field: 'url(#paper)',
          defs: '<radialGradient id="paper" gradientUnits="userSpaceOnUse" cx="44" cy="64" r="72"><stop stop-color="#f3dfae"/><stop offset="1" stop-color="#d3ac6c"/></radialGradient><radialGradient id="old" gradientUnits="userSpaceOnUse" cx="44" cy="64" r="78"><stop offset=".62" stop-color="#6b3d16" stop-opacity="0"/><stop offset="1" stop-color="#6b3d16" stop-opacity=".5"/></radialGradient>',
        }
      ),
  },
};
