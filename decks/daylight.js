// Daylight: two kites above the clouds, around the sun. The court is a kite, a cloud
// that rains suits and the sun in sunglasses, and sunbeams go around the aces.
import letters from './letters/airy.js';
import { SOFT, around, back, hat, shape, twoWay } from './kit.js';

// a bow on a kite's tail, around 0,0
const BOW =
  'M0 0C-2-3.8-5.4-3.8-5.4-1.6V1.6C-5.4 3.8-2 3.8 0 0ZM0 0C2-3.8 5.4-3.8 5.4-1.6V1.6C5.4 3.8 2 3.8 0 0Z';
const COURTS = {
  // a kite
  11: (put) =>
    '<path class="k-line k-soft" style="stroke-width:1.3" d="M30 79C24 92 15 100 11 119"/>' +
    `<path class="k-line" style="stroke-width:1.7" d="M49.5 108C53 113.5 58 109.5 62 112.5S70 118.5 76 112.5"/><path d="${BOW}" transform="translate(57.5 111) rotate(8)"/><path d="${BOW}" transform="translate(69 115.3) rotate(-4)"/>` +
    '<g transform="rotate(-9 44 78)"><path d="M42 53.5Q44 51.5 46 53.5L66 73.5Q67.8 75.5 66.3 77.8L45.8 107.5Q44 110 42.2 107.5L21.7 77.8Q20.2 75.5 22 73.5Z"/>' +
    '<g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.3" d="M44 57.5L61.8 75.5L44 101.5L26.2 75.5Z"/><circle cx="37" cy="71.5" r="3.2"/><circle cx="51" cy="71.5" r="3.2"/><path class="k-line" d="M39.5 77.5Q44 82 48.5 77.5"/>' +
    `${put(44, 89, 12)}</g><circle cx="37.8" cy="70.6" r="1.2"/><circle cx="51.8" cy="70.6" r="1.2"/>${hat(11, 43, 60, 0.85, 2)}</g>`,
  // a cloud
  12: (put) =>
    `${put(26, 109.5, 12)}${put(44, 112.5, 12)}${put(62, 109.5, 12)}` +
    '<path d="M21 101.5C9.5 101.5 7 88.5 16.5 85C14.5 74 26 68 33 72.5C36.5 61 54 60.5 58 71C67.5 66.5 77 75 73 85C82 88.5 79.5 101.5 68 101.5Z"/>' +
    '<g class="k-cut"><path class="k-line" d="M30.5 83.5Q34.5 87.5 38.5 83.5M49.5 83.5Q53.5 87.5 57.5 83.5M31 84.2L28.8 86M33.8 85.7L32.8 88.3M57 84.2L59.2 86M54.2 85.7L55.2 88.3"/><path class="k-line" style="stroke-width:1.8" d="M40.5 90.5Q44 93.5 47.5 90.5"/><path class="k-soft" d="M27.5 92.5h.1M60.5 92.5h.1" stroke="currentColor" stroke-width="5.5" stroke-linecap="round"/><path class="k-line k-soft" style="stroke-width:1.7" d="M20.5 91C19.5 87 22 84 25 83.5M37 72C40 67.5 45 66 49.5 67"/></g>' +
    hat(12, 45, 67.5, 0.86, 2),
  // the sun
  13: (put) =>
    `<g transform="translate(44 83.5)">${around(8, '<path d="M-3.8-23.5L0-34.5L3.8-23.5Z"/>', 0)}<g class="k-soft">${around(8, '<path d="M-3.2-23.5L0-31L3.2-23.5Z" transform="rotate(22.5)"/>')}</g><circle class="k-edge" r="22"/></g>` +
    '<g class="k-cut"><path d="M24.5 72.5H43V74.5C43 81 39.5 84 35 84S26.5 81 25.8 74.7ZM63.5 72.5H45V74.5C45 81 48.5 84 53 84S61.5 81 62.2 74.7Z"/><path class="k-line" d="M36.5 88.5Q44 93.5 51.5 87.5"/></g><path class="k-line" style="stroke-width:1.5" d="M30.5 79L34 75.5M33.5 80.5L38.5 75.5M50 79L53.5 75.5M53 80.5L58 75.5"/>' +
    `<g class="k-cut">${put(44, 98, 10)}</g>${hat(13, 44, 65, 0.96)}`,
};

// ---------------- the back ----------------
const CLOUD = 'M-13 5C-17.5 5-17.5-1.5-12.5-2C-13-7.5-6-10-3-6.5C-.5-11 7-10 7.5-4.5C12.5-6 16 1.5 12 5Z';
/** Clouds hanging down from the top edge, each this wide; `y` is where they end. */
const hanging = (y, wide, from) =>
  `M0 0V${y}${Array.from({ length: Math.ceil(95 / wide) }, (_, i) => `${i ? '' : `L${from} ${y}`}a${wide / 2} ${wide * 0.32} 0 0 0 ${wide} 0`).join('')}V0Z`;

export default {
  colours: { red: '#d9302f', back: '#4b86f0', line: '#ffffff', emblem: '#ffc93c', gold: '#ffb020' },
  art: {
    letters,
    // soft ones
    pip: (suit) => shape(SOFT, suit),
    // sunbeams, long and short
    ace: () =>
      `<g opacity=".5">${around(12, '<path d="M-2.7-26L0-35L2.7-26Z"/>')}<path d="${Array.from({ length: 12 }, (_, i) => `M${(Math.sin(((i + 0.5) * Math.PI) / 6) * 29).toFixed(1)} ${(-Math.cos(((i + 0.5) * Math.PI) / 6) * 29).toFixed(1)}h.1`).join('')}" class="k-line" style="stroke-width:3"/></g>`,
    // a kite, a cloud and the sun
    court: (rank, put) => COURTS[rank](put),
    // the sun, with a kite above it and one below, and clouds
    back: (c) =>
      back(
        c,
        twoWay(
          `<path d="${hanging(6.3, 9.5, -2)}" fill="#bcd5ff"/><path d="${hanging(5, 9.5, -6.75)}" fill="#fff"/>` +
            `<path d="${CLOUD}" transform="translate(66 33)" fill="#fff"/><path d="${CLOUD}" transform="translate(68 51) scale(.62)" fill="#dbe8ff"/><path d="${CLOUD}" transform="translate(13 59) scale(.7)" fill="#dbe8ff"/>` +
            '<path d="M33.5 47C36 54 23 52.5 20 58.5S25 68 14.5 74" fill="none" stroke="#fff" stroke-width="1.1"/>' +
            [
              [28.5, 52.3, 14, '#ffd84f'],
              [20, 58.5, 70, '#ff6b5e'],
              [20.5, 67.5, 40, '#57d3c0'],
            ]
              .map(
                ([x, y, deg, colour]) =>
                  `<path d="${BOW}" transform="translate(${x} ${y}) rotate(${deg})" fill="${colour}"/>`
              )
              .join('') +
            '<g transform="translate(27 30) rotate(-20)"><path d="M0-15L11.5 0H0Z" fill="#ffd84f"/><path d="M0-15L-11.5 0H0Z" fill="#ff6b5e"/><path d="M0 18.5L11.5 0H0Z" fill="#ff8f4a"/><path d="M0 18.5L-11.5 0H0Z" fill="#57d3c0"/><path d="M0-15V18.5M-11.5 0H11.5" stroke="#fff" stroke-width="1"/><path d="M0-15L11.5 0L0 18.5L-11.5 0Z" fill="none" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/></g>'
        ) +
          `<g transform="translate(44 64)"><circle r="21" fill="url(#shine)"/>${around(12, '<path d="M-2-10.5L0-17L2-10.5Z" fill="#ffd84f"/>')}<circle r="10.5" fill="#ffbf26"/><circle r="7.3" fill="#ffd95c"/></g>`,
        {
          field: 'url(#sky)',
          defs: '<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#3b76ea"/><stop offset=".5" stop-color="#83b3ff"/><stop offset="1" stop-color="#3b76ea"/></linearGradient><radialGradient id="shine"><stop offset=".3" stop-color="#fff3c4" stop-opacity=".9"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>',
        }
      ),
  },
};
