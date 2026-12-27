// Potion Shop: two flasks bubbling under a beam hung with herbs, around a magic
// circle. The court is a bottle, a crystal ball and a cauldron, all wide awake or
// nearly, and the aces lie in a circle of moons and stars.
import letters from './letters/witchy.js';
import { SOFT, around, back, hat, shape, star, twoWay } from './kit.js';

/** A circle as a path, so many can be one drawing. */
const round = (x, y, r) =>
  `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const MOON = 'M1.5-3.5A3.7 3.7 0 1 0 1.5 3.5A4.5 4.5 0 0 1 1.5-3.5Z';
const SIGNS = around(8, (i) =>
  i % 2
    ? `<path d="${MOON}" transform="translate(0 -29.8) rotate(${i * -45 + 20})"/>`
    : `<path d="${star(4, 4, 1.2)}" transform="translate(0 -29.8)"/>`
);

const COURTS = {
  // a bottle
  11: (put) =>
    '<rect class="k-soft" x="37.5" y="50" width="13" height="9" rx="2"/><path fill="currentColor" fill-opacity=".22" d="M38 58V72.5C27.5 76 20.5 85 20.5 95C20.5 108 31 118 44 118S67.5 108 67.5 95C67.5 85 60.5 76 50 72.5V58Z"/>' +
    '<path d="M21.2 90.5C27 86.5 32.5 94 39 90.5S52 86.5 57 90S64 91.5 66.8 89C69.5 106 58 118 44 118S18.5 106 21.2 90.5Z"/>' +
    '<path class="k-line" style="stroke-width:2.6" d="M38 58V72.5C27.5 76 20.5 85 20.5 95C20.5 108 31 118 44 118S67.5 108 67.5 95C67.5 85 60.5 76 50 72.5V58"/><path class="k-line" style="stroke-width:3.6" d="M35.5 58H52.5"/>' +
    `<path class="k-line" style="stroke-width:1.2" d="${round(31, 84, 1.8)}${round(57.5, 82.5, 2.3)}${round(52.5, 77, 1.3)}"/>` +
    `<g class="k-cut"><circle cx="35.5" cy="99.5" r="3.2"/><circle cx="52.5" cy="99.5" r="3.2"/><path d="M39.5 104.5H48.5C48.5 108.5 46.5 110.3 44 110.3S39.5 108.5 39.5 104.5Z"/></g><circle cx="36.5" cy="98.5" r="1.1"/><circle cx="53.5" cy="98.5" r="1.1"/>${put(43.5, 80.5, 13)}${hat(11, 44, 52, 0.78, -5)}`,
  // a crystal ball
  12: (put) =>
    `<g class="k-soft"><path d="${star(4, 5, 1.3)}" transform="translate(15.5 61)"/><path d="${star(4, 4, 1)}" transform="translate(73.5 56)"/><path d="${star(4, 3, 0.8)}" transform="translate(76 70)"/><path d="${star(4, 3, 0.8)}" transform="translate(13 73)"/></g>` +
    '<path d="M22 118.5C22.5 113 28 111.5 31 107H57C60 111.5 65.5 113 66 118.5Z"/><path class="k-edge" d="M26 101H62C62 105.5 59.5 108.5 56 108.5H32C28.5 108.5 26 105.5 26 101Z"/><circle class="k-edge" cx="44" cy="80.5" r="24.5"/>' +
    '<g class="k-cut"><path class="k-line" d="M31 81Q35 85 39 81M49 81Q53 85 57 81M31.5 81.5L29 83.3M34.3 83.3L33.3 86M56.5 81.5L59 83.3M53.7 83.3L54.7 86"/><path class="k-line" style="stroke-width:1.7" d="M40.5 88.5Q44 91.5 47.5 88.5"/><path class="k-line k-soft" style="stroke-width:2" d="M25.5 78C26 71 29.5 65.5 34.5 62.5"/><path class="k-soft" d="M30 91.5h.1M58 91.5h.1" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path class="k-line k-soft" style="stroke-width:1.3" d="M36 98.5C41 100.5 48 100.5 53 98.3"/>' +
    `${put(44, 71, 14)}</g>${hat(12, 44, 59.5, 0.95)}`,
  // a cauldron
  13: (put) =>
    `<g class="k-soft"><circle cx="24.5" cy="70" r="5.5"/><circle cx="64" cy="70" r="5"/><circle cx="54.5" cy="66" r="7.5"/><circle cx="34" cy="66.5" r="7"/><circle cx="44" cy="67" r="8"/></g><path class="k-line" style="stroke-width:1.3" d="${round(18, 58, 2.5)}${round(69.5, 56, 3)}${round(73.5, 64, 1.5)}${round(14.5, 65, 1.4)}"/>` +
    '<path class="k-line" style="stroke-width:3.2" d="M17.5 85C10 83 9.5 94.5 17 95.5M70.5 85C78 83 78.5 94.5 71 95.5"/><path class="k-line" style="stroke-width:5" d="M29 112L25 117.5M59 112L63 117.5"/>' +
    '<path d="M18 79C12.5 95 18 115.5 32.5 117.5H55.5C70 115.5 75.5 95 70 79Z"/><rect class="k-edge" x="12.5" y="72.5" width="63" height="8.5" rx="4.2"/>' +
    `<g class="k-cut"><circle cx="34" cy="89.5" r="3.6"/><circle cx="54" cy="89.5" r="3.6"/><path d="M37 94.5H51C51 99 48 101.3 44 101.3S37 99 37 94.5Z"/><path class="k-line k-soft" style="stroke-width:2" d="M21.5 88C20.5 96 23 104 27 109"/>${put(44, 109.8, 12)}</g>` +
    `<path d="M40 94.5V97.3H43V94.5Z"/><circle cx="35.1" cy="88.4" r="1.2"/><circle cx="55.1" cy="88.4" r="1.2"/>${hat(13, 44, 62.5, 0.95)}`,
};

/** A flask for the back, standing on 0,0: `size` times 30 high, with this in it. */
const flask = (x, y, size, colour, light) =>
  `<g transform="translate(${x} ${y}) scale(${size})"><circle cy="-10" r="17" fill="${colour}" opacity=".18"/><path d="M-3-28V-18.5C-8-16.5-11-13-11-9C-11-3-6.5 0 0 0S11-3 11-9C11-13 8-16.5 3-18.5V-28Z" fill="#dffcf0" fill-opacity=".25"/><path d="M-10.3-11C-6.5-13-4-9.5 0-11S6.5-13 10.3-11C11.5-3.5 7-.8 0-.8S-11.5-3.5-10.3-11Z" fill="${colour}"/><path d="M-7.5-8.5C-4-10 -2-7 1-8.3" fill="none" stroke="${light}" stroke-width="1.2" stroke-linecap="round" opacity=".8"/><g fill="${light}"><circle cx="-4" cy="-4.5" r="1.2"/><circle cx="3.5" cy="-6" r="1.6"/><circle cx="1" cy="-14.5" r="1"/><circle cx="-1" cy="-19" r=".8"/></g><path d="M-3-28V-18.5C-8-16.5-11-13-11-9C-11-3-6.5 0 0 0S11-3 11-9C11-13 8-16.5 3-18.5V-28" fill="none" stroke="#dffcf0" stroke-width="1.1"/><path d="M-4.3-28H4.3" stroke="#dffcf0" stroke-width="1.5" stroke-linecap="round"/><path d="M-2.5-28.3L-2-32H2L2.5-28.3Z" fill="#b98552"/><path d="M6-15.5C8.3-13.8 9.3-11.5 9.2-9" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".8"/></g>`;
/** A bunch of herbs hanging from the beam at x. */
const herbs = (x, leaf, flower) =>
  `<g transform="translate(${x} 11)"><path d="M0-2V3M0 3C-2.5 6-3.5 9-4.5 13M0 3C-.8 7-1 10-1.2 15M0 3C1 7 1.5 10 2 14.5M0 3C2.5 6 3.8 9 5 12.5" fill="none" stroke="${leaf}" stroke-width="1.1" stroke-linecap="round"/><path d="M-1.6 2H1.6V4.2H-1.6Z" fill="#e6c17a"/><path d="M-4 10.5L-5 14.5M-1.1 11.5L-1.3 16.5M1.8 11.5L2.2 16M4.3 10L5.6 14" stroke="${flower}" stroke-width="2.6" stroke-linecap="round"/></g>`;

export default {
  colours: {
    face: '#19342f',
    red: '#ff86a4',
    back: '#12453c',
    line: '#8df0a0',
    emblem: '#f58be0',
    gold: '#ffd36e',
    edge: '#577f75',
  },
  art: {
    letters,
    // soft ones
    pip: (suit) => shape(SOFT, suit),
    // a magic circle
    ace: () =>
      `<g opacity=".55"><path class="k-line" style="stroke-width:1.2" d="${round(0, 0, 35)}${round(0, 0, 24.8)}"/>${SIGNS}</g>`,
    // a bottle, a crystal ball and a cauldron
    court: (rank, put) => COURTS[rank](put),
    // flasks, herbs, and a magic circle where the halves meet
    back: (c) =>
      back(
        c,
        twoWay(
          '<path d="M5 5H83V10.5H5Z" fill="#4d2f55"/><path d="M5 10.5H83" stroke="#2c1a33" stroke-width="1.2"/><path d="M5 7H30M36 8.3H60M66 6.8H83" stroke="#7a4f86" stroke-width=".6"/>' +
            herbs(16.5, '#5fae72', '#b48cff') +
            herbs(71.5, '#5fae72', '#f58be0') +
            `<path d="M30.5 10.5V15.5M58 10.5V17.5" stroke="#e6c17a" stroke-width=".6"/><path d="${MOON}" transform="translate(30.5 19) scale(1.05)" fill="#ffd36e"/><path d="${star(5, 3.4, 1.4)}" transform="translate(58 20.5)" fill="#ffd36e"/>` +
            flask(44, 48.5, 1.08, '#4fe08a', '#d5ffe0') +
            flask(19, 57, 0.72, '#f27ad8', '#ffe0f8') +
            flask(69.5, 57, 0.72, '#8f7bff', '#e4deff') +
            '<path d="M5 57.3H30M58 57.3H83" stroke="#4d2f55" stroke-width="1.8"/>'
        ) +
          '<circle cx="44" cy="64" r="14.5" fill="#0f2c29"/><g fill="none" stroke="#ffd36e"><circle cx="44" cy="64" r="14.5" stroke-width="1.1"/><circle cx="44" cy="64" r="11.5" stroke-width=".6"/></g>' +
          `<g transform="translate(44 64)"><path d="${star(8, 11.3, 7.5)}" fill="none" stroke="#f58be0" stroke-width=".9" stroke-linejoin="round"/><path d="${star(4, 7, 2)}" fill="#ffd36e"/><path d="${star(4, 4.5, 1.6, 45)}" fill="#fff1c9"/></g><rect x="5.5" y="5.5" width="77" height="117" rx="3.5" fill="none" stroke="#2c1a33" stroke-width="1"/>`,
        {
          field: 'url(#wall)',
          defs: '<linearGradient id="wall" x2="0" y2="1"><stop stop-color="#0f3a33"/><stop offset=".5" stop-color="#1d6a58"/><stop offset="1" stop-color="#0f3a33"/></linearGradient>',
        }
      ),
  },
};
