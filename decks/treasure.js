// Treasure: the dragon keeps an eye on you, among its scales and its coins. The court is a
// treasure map, a genie who is a rhino and a chest with teeth, the suits are cut stones, and coins lie
// around the aces.
import letters from './letters/hoard.js';
import { SOFT, around, back, both, hat, ribbon, round, shape, twoWay } from './kit.js';

// ---------------- the suits ----------------
// the flat top of each stone, and the edges between its sides
const TABLES = [
  'M0-8.5L6.3 0L0 8.5L-6.3 0Z',
  'M0-3.5C1.5-6.5 4-7.3 6-6.8C8.3-6.2 8.8-3.8 8-1.5C6.5 2.5 3 5.5 0 8.3C-3 5.5-6.5 2.5-8-1.5C-8.8-3.8-8.3-6.2-6-6.8C-4-7.3-1.5-6.5 0-3.5Z',
  'M0-9C2.5-5 7.8-1.8 7.8 2.8C7.8 5.3 5.8 5.8 4.5 5.3L0 1.5L-4.5 5.3C-5.8 5.8-7.8 5.3-7.8 2.8C-7.8-1.8-2.5-5 0-9Z',
  'M0-11.8C2.8-11.8 3.8-9.3 3.2-7.3L0-1.5L-3.2-7.3C-3.8-9.3-2.8-11.8 0-11.8ZM-7.5 .2C-5.5 .2-3.8 1.2-2.2 2.3L-4.8 5.5C-6.3 7-10.7 6-10.7 3.2C-10.7 1.3-9.3 .2-7.5 .2ZM7.5 .2C5.5 .2 3.8 1.2 2.2 2.3L4.8 5.5C6.3 7 10.7 6 10.7 3.2C10.7 1.3 9.3 .2 7.5 .2Z',
];
const FACETS = [
  'M0-8.5V-15M6.3 0H11.5M0 8.5V15M-6.3 0H-11.5',
  'M0-3.5V-9M8-1.5L14-2.8M0 8.3V14M-8-1.5L-14-2.8',
  'M0-9V-14.5M7.8 2.3L13.6 3.2M-7.8 2.3L-13.6 3.2',
  'M0-11.8V-14.2M10.7 3.3L13.7 4.3M-10.7 3.3L-13.7 4.3',
];

// ---------------- the court ----------------
// the map: torn along its sides, and rolled up at both ends
const SHEET =
  'M17.5 63H70.5L69.5 71L72 73.5L69.8 76.5L71 88L68.5 90L71.5 93.5L70 103L71 113H17L18.2 105L15.8 102.5L18.5 99L17.2 86L19.5 83L16.8 79.5L18.3 71Z';
/** One of its rolled ends, around the height y: `way` says to which side the paper goes, 1 down and -1 up. */
const ROLL = (y, way) =>
  `<path class="k-edge" d="M16 ${y - 5.5}H72C75.5 ${y - 5.5} 78 ${y - 3} 78 ${y}S75.5 ${y + 5.5} 72 ${y + 5.5}H16C12.5 ${y + 5.5} 10 ${y + 3} 10 ${y}S12.5 ${y - 5.5} 16 ${y - 5.5}Z"/>` +
  `<g class="k-cut">${both(`<path class="k-line" style="stroke-width:1.4" d="M16.5 ${y - 2.6 * way}C13.8 ${y - 2.6 * way} 12.9 ${y + 0.3 * way} 14.2 ${y + 1.5 * way}C15.6 ${y + 2.7 * way} 18 ${y + 1.6 * way} 17.3 ${y - 0.1 * way}"/>`)}<path class="k-line k-soft" style="stroke-width:1.3" d="M22 ${y + 1.8 * way}H66"/></g>`;
// the way to the treasure
const TRAIL = 'M24.5 97C26.5 104.5 34 106 38 101.5C40.5 98.5 42.5 96 46.5 97.5';
const GENIE_ARM =
  '<path class="k-edge" d="M30.5 72C24.5 74 20.5 79 20.5 85C22.5 91.5 32 92.5 41 91C47 90.3 50 88.5 49 86C44 84.5 36 87 29.5 86C29.5 83 31.5 80 34 78.5Z"/>';
// it comes out of the lamp's spout
const SMOKE = ribbon([
  [44, 90, 12.5],
  [47, 98, 8.5],
  [39, 103, 5.2],
  [28.5, 99.5, 3.2],
  [20.5, 97.5, 2],
  [17, 102, 1],
]);
const LAMP =
  'M14.5 101.5C19 99.5 25 102 29.5 106C33 109 36.5 109.3 40 107.8C44 106 47.5 105.5 48.5 104C48.5 102.5 53.5 102.5 53.5 104C54.5 105.5 58 106 62 108C66 105.5 73 105 76 108.5C78.5 112.5 73 116.5 65.5 115.3C62 116.5 59 117 56.5 117.2L60 119.5H41L44.5 117.2C36 116.5 29.5 113.5 25 109C21.5 105.5 18.5 104 14.5 103.5Z';
const TEETH = [15, 24.7, 34.4, 44.1, 53.8, 63.5]
  .map((x) => `M${x} 79.5L${x + 4.8} 87.5L${x + 9.7} 79.5Z`)
  .join('');

const COURTS = {
  // a treasure map
  11: (put) =>
    `<path class="k-edge" d="${SHEET}"/>` +
    `<g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.3" d="M22 91.5L26.5 84.5L29.5 88.5L33 82.5L38.5 91.5M24.5 87.5L26.5 88.5L28 86.5M31 86.5L33 87.5L35 86"/><path class="k-line" style="stroke-width:2.2;stroke-dasharray:.1 4.3" d="${TRAIL}"/>` +
    `<circle cx="35.5" cy="76" r="3.2"/><circle cx="52.5" cy="76" r="3.2"/><path class="k-line" style="stroke-width:1.8" d="M39.5 81.5Q44 85.5 48.5 81.5"/>${put(58.5, 97, 16)}</g><circle cx="36.5" cy="75" r="1.1"/><circle cx="53.5" cy="75" r="1.1"/>` +
    `${ROLL(64, 1)}${ROLL(113, -1)}${hat(11, 43, 61.8, 0.98, -4)}`,
  // a genie, who is a rhino
  12: (put) =>
    `<g class="k-gold"><path fill="currentColor" d="${LAMP}"/></g><g class="k-cut"><ellipse cx="69.5" cy="110.6" rx="3.2" ry="1.9"/><path class="k-line k-soft" style="stroke-width:1.4" d="M40 111.5C46 113.5 55 113.5 61 111.5"/></g><path class="k-edge" d="${SMOKE}"/>` +
    '<path class="k-edge" d="M31.5 70.5C36 69 39.5 68 40.5 65.5H47.5C48.5 68 52 69 56.5 70.5C61 76 60 86 57 91C53 97 35 97 31 91C28 86 27 76 31.5 70.5Z"/>' +
    both(
      '<path class="k-edge" d="M35 55C30 53.6 27 49.6 27.4 44.4C32.4 44.6 36.6 47.6 37.6 52.4Z"/><path class="k-cut k-soft" d="M33.8 52.2C31.6 51 30.4 49.4 30 47.2C32.4 48 34.2 49.6 34.8 51.6Z"/>'
    ) +
    '<path class="k-edge" d="M44 49.4C51 49.4 54.4 53 54.6 58C54.8 60.6 57 62.4 57 66C57 71 51.4 73.4 44 73.4S31 71 31 66C31 62.4 33.2 60.6 33.4 58C33.6 53 37 49.4 44 49.4Z"/>' +
    `${both(GENIE_ARM)}<g class="k-gold"><path class="k-edge" style="stroke-width:1.5" fill="currentColor" d="M39.4 66.4C41 62.6 42.6 58.6 44 53.4C45.4 58.6 47 62.6 48.6 66.4C46 68 42 68 39.4 66.4Z"/></g><g class="k-cut">${both('<path class="k-line" style="stroke-width:1.8" d="M34.8 59.4Q37 62 39.4 59.6M35.2 60L33.6 61.2"/><path class="k-line" style="stroke-width:2" d="M35.6 66.8L36.2 66"/>')}<path class="k-line" style="stroke-width:1.6" d="M40 70.2Q44 72.2 48 70.2"/>${put(44, 79.1, 7.6)}</g>${hat(12, 44, 51, 0.62)}`,
  // a chest with teeth
  13: (put) =>
    '<path class="k-edge" d="M10.5 76V71C10.5 61.5 17.5 56.5 26 56.5H62C70.5 56.5 77.5 61.5 77.5 71V76C77.5 78.5 76 80 74 80H14C12 80 10.5 78.5 10.5 76Z"/><g class="k-cut"><path d="M12 79.5H76L74.5 95H13.5Z"/></g>' +
    '<g class="k-gold"><path fill="currentColor" d="M14 96C16 91 22 88.5 28 90C33 86.5 39 86.5 43 89.5C49 86 56 86.5 60 90C66 88 72.5 91 74 96Z"/></g><g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.3" d="M24.5 93.5Q28 91 31.5 93.5M40 92.5Q43.5 90 47 92.5M56 93.5Q59.5 91 63 93.5"/></g>' +
    `<path d="${TEETH}"/><path class="k-edge" d="M12 94.5H76C77.5 94.5 78.3 95.5 78 97L75.5 116.5C75.3 118.5 74 119.5 72 119.5H16C14 119.5 12.7 118.5 12.5 116.5L10 97C9.7 95.5 10.5 94.5 12 94.5Z"/>` +
    '<g class="k-gold"><path class="k-line" style="stroke-width:3;stroke-linecap:butt" d="M21.5 57.5V79M66.5 57.5V79M20.5 95.5V118.5M67.5 95.5V118.5"/><path class="k-edge" style="stroke-width:1.6" fill="currentColor" d="M37.5 98.5H50.5C51.5 98.5 52.5 99.5 52.5 100.5V110.5C52.5 114.5 48 117 44 117.5C40 117 35.5 114.5 35.5 110.5V100.5C35.5 99.5 36.5 98.5 37.5 98.5Z"/></g>' +
    `<g class="k-cut"><circle cx="34" cy="68.5" r="4.6"/><circle cx="54" cy="68.5" r="4.6"/><path class="k-line" d="M28 61.5L37.5 63.5M60 61.5L50.5 63.5"/>${put(44, 107.5, 11.5)}</g><circle cx="35" cy="69" r="1.9"/><circle cx="53" cy="69" r="1.9"/>${hat(13, 44, 58, 0.96)}`,
};

// ---------------- the back ----------------
/** A row of scales from y down, `odd` ones half a scale further. */
const scales = (y, odd, green, shine) =>
  Array.from({ length: 9 }, (_, i) => {
    const x = (odd ? -1 : 4.5) + i * 11;
    return `<path d="M${x - 6} ${y - 5}H${x + 6}V${y + 1.5}C${x + 6} ${y + 5.5} ${x + 3} ${y + 9} ${x} ${y + 11.5}C${x - 3} ${y + 9} ${x - 6} ${y + 5.5} ${x - 6} ${y + 1.5}Z" fill="${green}" stroke="#123524" stroke-width=".9"/><path d="M${x} ${y + 9}V${y + 2}" stroke="${shine}" stroke-width="1.1" stroke-linecap="round"/>`;
  }).join('');
// drawn from the eye outwards, so that each row lies on the next
const SCALES = [60, 51.5, 43, 34.5, 26, 17.5]
  .map((y, i) => [y, i % 2, ['#2f7d46', '#3a8f4e'][i % 2]])
  .reverse()
  .map(([y, odd, green]) => scales(y - 8, odd, green, '#7fc46a'))
  .reverse()
  .join('');
/** A gold coin around x, y. */
const coin = (x, y, r = 4.6) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffc934" stroke="#a8691a" stroke-width=".9"/><circle cx="${x}" cy="${y}" r="${r * 0.62}" fill="none" stroke="#d9962a" stroke-width=".9"/><path d="M${x - r * 0.55} ${y - r * 0.55}A${r * 0.78} ${r * 0.78} 0 0 1 ${x + r * 0.2} ${y - r * 0.75}" fill="none" stroke="#fff3b8" stroke-width=".9" stroke-linecap="round"/>`;
const HOARD = [
  ...Array.from({ length: 10 }, (_, i) => coin(5.5 + i * 8.6, 11.3)),
  ...Array.from({ length: 11 }, (_, i) => coin(1.5 + i * 8.6, 6.3)),
].join('');

export default {
  colours: {
    face: '#2d2219',
    red: '#ff8b70',
    back: '#1d5a38',
    line: '#ffb52e',
    emblem: '#ffe23f',
    gold: '#ffca45',
    edge: '#a37a3c',
  },
  art: {
    letters,
    // cut stones
    pip: (suit) =>
      `${shape(SOFT, suit)}<g class="k-cut"><path opacity=".34" fill-rule="evenodd" d="${SOFT[suit]}${TABLES[suit]}"/><path class="k-line k-soft" style="stroke-width:1.1" d="${FACETS[suit]}"/></g>`,
    // coins
    ace: () =>
      `<g opacity=".5">${around(14, '<circle cy="-30.2" r="5.8"/>')}</g><g class="k-cut">${around(14, '<circle class="k-line k-soft" style="stroke-width:1.1" cy="-30.2" r="3.5"/>')}</g>`,
    // a map, a rhino and a chest
    court: (rank, put) => COURTS[rank](put),
    // the dragon's eye
    back: (c) =>
      back(
        c,
        twoWay(SCALES) +
          '<path d="M7 64C18 47 32 40.5 44 40.5S70 47 81 64C70 81 56 87.5 44 87.5S18 81 7 64Z" fill="#1a4a2e" stroke="#0e2a1b" stroke-width="1.6"/><path d="M11 64C21 50 33 44.5 44 44.5S67 50 77 64C67 78 55 83.5 44 83.5S21 78 11 64Z" fill="url(#eye)" stroke="#5c2a08" stroke-width="1.3"/>' +
          `<g transform="translate(44 64)" stroke="#a84a0c" stroke-opacity=".55" stroke-width=".8" stroke-linecap="round">${around(28, (i) => `<path d="M0-${i % 2 ? 11 : 12.5}V-${i % 2 ? 16 : 17.5}"/>`)}</g>` +
          '<path d="M44 45.5C48.5 52 50 58 50 64S48.5 76 44 82.5C39.5 76 38 70 38 64S39.5 52 44 45.5Z" fill="#1b0d06"/><path d="M34.5 54.5C35.5 52.5 37 51 38.5 50.3" stroke="#fff6cf" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M53.5 73.5C52.5 75.5 51 77 49.5 77.7" stroke="#fff6cf" stroke-width="2.6" stroke-linecap="round" fill="none"/>' +
          twoWay(HOARD, 'hoard'),
        {
          defs: '<radialGradient id="eye" gradientUnits="userSpaceOnUse" cx="44" cy="64" r="32"><stop stop-color="#ffe45c"/><stop offset=".5" stop-color="#ffb02e"/><stop offset="1" stop-color="#d4581a"/></radialGradient>',
        }
      ),
  },
};
