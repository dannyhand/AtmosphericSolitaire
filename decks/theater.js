// Theater: the curtain under its valance, with the two masks on it, twice. The court is
// a nutcracker, a ballerina and the conductor, and the shells of the footlights go
// around the aces.
import letters from './letters/stage.js';
import { SOFT, around, back, both, hat, ribbon, shape, star, twoWay } from './kit.js';

// the light along each suit's left side
const SHINE = [
  'M-1.5-9.5L-7.8-.9Q-8.4 0-7.8 .9L-3.5 6.7',
  'M-4-9.7C-7.8-9.9-10.7-7.6-10.7-4C-10.7 .5-7 5-3.3 8',
  'M-2-9C-4.7-5.2-10.3-1.5-10.3 3.6C-10.3 5.7-9 7.1-7.5 7.1',
  'M-1.8-11.6C-3.4-10.7-3.9-9-3.3-7.2M-7.2-.6C-9.5-.9-10.9 .6-10.9 2.5C-10.9 4.2-9.8 5.6-8.2 5.9',
];

// ---------------- the court ----------------
const EPAULETTE =
  '<g class="k-gold"><path class="k-edge" style="stroke-width:1.6" fill="currentColor" d="M10.5 100.5C10.5 93 17 89 26.5 90.5L29 99.5C27 101.5 12.5 102.5 10.5 100.5Z"/><path class="k-line" style="stroke-width:1.7" d="M13 104V108.5M17 104.5V109.5M21 104.5V109.5M25 104V108.5"/></g>';
const ARMS = ribbon([
  [37.5, 70, 2.9],
  [28.5, 67, 2.4],
  [22.5, 58.5, 2.1],
  [27, 48, 1.8],
  [37.5, 42.5, 1.2],
]);
const HAIR =
  '<path d="M36 53C30 47.5 20 49.5 18.5 57.5C11 58.5 8 67 13.5 72C10.5 79 16.5 86 24 84.5L34 84Z"/><g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.6" d="M25 57C21.5 58.5 19.5 61.5 20 65M20.5 71C18 72.5 17 75 17.5 77.5"/></g>';

const COURTS = {
  // a nutcracker
  11: (put) =>
    `<path class="k-soft" d="M31 58C24 62 23 76 26.5 88H61.5C65 76 64 62 57 58Z"/><path d="M19 119.5L17.5 99C17.5 93 22 89.5 28 89.5H60C66 89.5 70.5 93 70.5 99L69 119.5Z"/>${both(EPAULETTE)}` +
    '<path class="k-edge" d="M30 57.5H58V80C58 85 55 88.5 51 88.5H37C33 88.5 30 85 30 80Z"/><path class="k-edge" d="M35.5 86.5H52.5C53 94 49.5 99.5 44 101.5C38.5 99.5 35 94 35.5 86.5Z"/>' +
    `<g class="k-cut">${both('<circle cx="37" cy="66" r="3.9"/><path class="k-line" style="stroke-width:1.7" d="M33 60.3Q37 58 40.5 60.5"/><circle class="k-soft" cx="33.7" cy="73" r="2.3"/>')}` +
    '<path d="M44 73.5C41 70.5 35 71.5 31.5 77C35.5 78.5 41 78.5 44 75.7C47 78.5 52.5 78.5 56.5 77C53 71.5 47 70.5 44 73.5Z"/><rect x="34.5" y="79.5" width="19" height="8" rx="1.5"/><path class="k-line k-soft" style="stroke-width:1.5" d="M40 91.5L41.5 96M48 91.5L46.5 96"/>' +
    `<path class="k-line" style="stroke-width:1.7" d="M33 91L30 119M55 91L58 119"/>${put(44, 111, 12.5)}</g>` +
    `<path d="M35.8 80.8H38.8V83H35.8ZM39.7 80.8H43.5V83H39.7ZM44.5 80.8H48.3V83H44.5ZM49.2 80.8H52.2V83H49.2ZM35.8 84H38.8V86.2H35.8ZM39.7 84H43.5V86.2H39.7ZM44.5 84H48.3V86.2H44.5ZM49.2 84H52.2V86.2H49.2Z"/><circle cx="37.8" cy="65.3" r="1.5"/><circle cx="51.8" cy="65.3" r="1.5"/>${hat(11, 44, 59, 0.92)}`,
  // a ballerina
  12: (put) =>
    '<path d="M45 91C52 93 60 98 65 104C60.5 107.5 53 109.5 45.5 109.5L45 106.5C50 105.5 54.5 104.3 57.5 102.5C53 99 47 97 42 96Z"/><path d="M39.8 90C40 100 41 108 41.7 113.5L43.3 119.5C43.7 120.2 44.5 120.2 44.8 119.5L46.3 113.5C47 108 48 100 48.2 90Z"/>' +
    '<path class="k-soft" d="M10 88C8 94 14 99.5 21 98C25 102.5 33 102.5 37 99C41 102.5 47 102.5 51 99C55 102.5 63 102.5 67 98C74 99.5 80 94 78 88Z"/>' +
    '<path class="k-edge" d="M44 79.5C62 79.5 79 83 79 88.5C79 92.5 74.5 95 69.5 94C66 97 60.5 97 57.5 95C54 98 48 98 44 95.5C40 98 34 98 30.5 95C27.5 97 22 97 18.5 94C13.5 95 9 92.5 9 88.5C9 83 26 79.5 44 79.5Z"/>' +
    `<path class="k-edge" d="M36 69.5C38.5 68 41.5 67.5 42 65H46C46.5 67.5 49.5 68 52 69.5C52 75 48.8 77 48.8 82H39.2C39.2 77 36 75 36 69.5Z"/>${both(`<path class="k-edge" d="${ARMS}"/>`)}` +
    '<circle cx="44" cy="50.5" r="3.8"/><circle class="k-edge" cx="44" cy="59" r="7.3"/>' +
    `<g class="k-cut"><path class="k-line" style="stroke-width:1.5" d="M39 59.5Q41 61.5 43 59.5M45 59.5Q47 61.5 49 59.5"/><path class="k-line" style="stroke-width:1.3" d="M42.5 63.3Q44 64.5 45.5 63.3M41.5 112L46.3 114.5M46.5 111.5L42 115"/><path class="k-line k-soft" style="stroke-width:1.4" d="M18 88L25 85M70 88L63 85M27.5 91L32.5 86.5M60.5 91L55.5 86.5"/>${put(44, 89.7, 9.3)}</g>${hat(12, 44, 55.5, 0.5)}`,
  // the conductor
  13: (put) =>
    '<path class="k-line" style="stroke-width:1.9" d="M75.5 92L83.5 61.5"/>' +
    '<path d="M12 119.5C12 104 20 95 32 91.5H56C61 93 65 95.5 68.5 99L71.5 93.5L80 97L73.5 113L73 119.5Z"/><circle class="k-edge" cx="76" cy="91" r="5"/>' +
    `${both(HAIR)}<path class="k-edge" d="M30 58C34 54.5 54 54.5 58 58V74C58 84 52.5 91 44 91S30 84 30 74Z"/>` +
    '<g class="k-cut"><path d="M34.5 92.8L44 119.5L53.5 92.8C50.5 95.3 37.5 95.3 34.5 92.8Z"/><path class="k-line" d="M33.5 68.5Q37 71.5 40.5 68.5M47.5 68.5Q51 71.5 54.5 68.5"/><path class="k-line" style="stroke-width:1.7" d="M32.5 62.5Q36.5 59.5 40.5 61.8M55.5 62.5Q51.5 59.5 47.5 61.8"/><path class="k-line" style="stroke-width:1.6" d="M42.5 73.5Q44 75.5 45.5 73.5"/>' +
    `<path d="M44 78C40.5 74.5 34 75.5 30.5 82C35 84.5 41 84 44 80.7C47 84 53 84.5 57.5 82C54 75.5 47.5 74.5 44 78Z"/>${put(25, 109.5, 12)}</g>` +
    '<path class="k-line k-soft" style="stroke-width:1.5" d="M44 103V108"/><g class="k-gold"><path class="k-edge" style="stroke-width:1.4" fill="currentColor" d="M44 97C40.5 93.5 36.5 93 35.5 94.5V100.5C36.5 102 40.5 101 44 98.5C47.5 101 51.5 102 52.5 100.5V94.5C51.5 93 47.5 93.5 44 97Z"/></g>' +
    hat(13, 44, 58, 0.92),
};

// ---------------- the back ----------------
const [CREAM, GOLD, DARK] = ['#fff0d2', '#f3c766', '#5a0f1f'];
/** One of the two masks around 0,0: its colour, its shadow and what's cut out of it. */
const mask = (colour, shade, holes) =>
  `<path d="M-11-11C-4-8.5 4-8.5 11-11C12.5-1 10 11 0 15.5C-10 11-12.5-1-11-11Z" fill="${colour}" stroke="${shade}" stroke-width="1" stroke-linejoin="round"/><path d="${holes}" fill="${DARK}"/>`;
const COMEDY = mask(
  CREAM,
  '#b8863a',
  'M-8-2C-7-6-3-6-1.7-2C-3.5-3.7-6-3.7-8-2ZM8-2C7-6 3-6 1.7-2C3.5-3.7 6-3.7 8-2ZM-7 3C-4 5 4 5 7 3C6 10 3 12 0 12S-6 10-7 3Z'
);
const TRAGEDY = mask(
  '#f2b8a0',
  '#a3513f',
  'M-8.5-3L-2-5.5C-2-2-4 0-6-.5C-7.5-.8-8.5-1.8-8.5-3ZM8.5-3L2-5.5C2-2 4 0 6-.5C7.5-.8 8.5-1.8 8.5-3ZM-6 11C-5.5 5.5-3 3.5 0 3.5S5.5 5.5 6 11C3.5 8.3-3.5 8.3-6 11Z'
);
/** A swag of the valance: `wide` across from x, with its folds and its fringe. */
const swag = (x, wide) =>
  `<path d="M${x} 3H${x + wide}V8C${x + wide - 4} 19 ${x + 4} 19 ${x} 8Z" fill="#c22a42"/><path d="M${x + 3} 5C${x + 7} 12 ${x + wide - 7} 12 ${x + wide - 3} 5M${x + 6} 4C${x + 9} 8 ${x + wide - 9} 8 ${x + wide - 6} 4" fill="none" stroke="#7c1428" stroke-width="1"/>` +
  `<path d="M${x} 8C${x + 4} 19 ${x + wide - 4} 19 ${x + wide} 8" fill="none" stroke="#a4742a" stroke-width="4.4" stroke-dasharray=".9 .7"/><path d="M${x} 7.5C${x + 4} 18.3 ${x + wide - 4} 18.3 ${x + wide} 7.5" fill="none" stroke="${GOLD}" stroke-width="2.4"/>`;
/** What hangs between two of them. */
const tassel = (x) =>
  `<path d="M${x - 2.6} 5H${x + 2.6}L${x + 2} 9.5H${x - 2}Z" fill="${GOLD}"/><path d="M${x - 2} 10H${x + 2}L${x + 3} 17.5H${x - 3}Z" fill="#e0a63c"/><path d="M${x - 1} 11L${x - 1.3} 17M${x + 1} 11L${x + 1.3} 17" stroke="#9a6a1c" stroke-width=".6"/>`;

export default {
  colours: {
    face: '#32111d',
    red: '#ff8a8a',
    back: '#a81f35',
    line: GOLD,
    emblem: CREAM,
    gold: '#f7cf6b',
    edge: '#96606a',
  },
  art: {
    // (its thin lines a little bolder, for small cards)
    letters: { ...letters, bold: 1 },
    // soft ones with a light on them
    pip: (suit) =>
      `${shape(SOFT, suit)}<g class="k-cut"><path class="k-line" style="stroke-width:1.8" d="${SHINE[suit]}"/></g>`,
    // the shells of the footlights
    ace: () =>
      `<g opacity=".5">${around(12, '<path d="M0-24.5L-7.6-31.5A9.3 9.3 0 0 1 7.6-31.5Z"/>')}</g><g class="k-cut">${around(12, '<path class="k-line" style="stroke-width:1" d="M0-26.5V-34M-.8-26.5L-3.7-32.8M.8-26.5L3.7-32.8"/>')}</g>`,
    // a nutcracker, a ballerina and the conductor
    court: (rank, put) => COURTS[rank](put),
    // the curtain
    back: (c) =>
      back(
        c,
        '<ellipse cx="44" cy="64" rx="37" ry="42" fill="#ffe2a0" opacity=".13"/><ellipse cx="44" cy="64" rx="29" ry="34" fill="#ffe2a0" opacity=".13"/>' +
          twoWay(
            `<path d="M20 42C14 46 13 52 17 56S14 63 10.5 62M68 45C74 49 75 54 71 57.5S72 63 76 62" fill="none" stroke="${GOLD}" stroke-width="2" stroke-linecap="round"/>` +
              `<g transform="translate(57.5 43.5) rotate(11) scale(1.08)">${TRAGEDY}</g><g transform="translate(32 40) rotate(-11) scale(1.18)">${COMEDY}</g>`
          ) +
          `<path d="M13 64H75" stroke="${GOLD}" stroke-width="1.3"/><circle cx="44" cy="64" r="7" fill="${DARK}" stroke="${GOLD}" stroke-width="1.3"/><path d="${star(4, 5.6, 1.7)}" transform="translate(44 64)" fill="${GOLD}"/>` +
          twoWay(
            `${swag(5, 26)}${swag(31, 26)}${swag(57, 26)}${tassel(31)}${tassel(57)}${tassel(5)}${tassel(83)}<path d="M5 5H83" stroke="${GOLD}" stroke-width="1.6"/>`,
            'valance'
          ),
        {
          field: 'url(#folds)',
          defs: '<linearGradient id="folds" gradientUnits="userSpaceOnUse" x1="5" y1="0" x2="14.75" y2="0" spreadMethod="repeat"><stop stop-color="#7a1426"/><stop offset=".4" stop-color="#b8243c"/><stop offset=".55" stop-color="#d23a50"/><stop offset=".75" stop-color="#a81f35"/><stop offset="1" stop-color="#7a1426"/></linearGradient>',
        }
      ),
  },
};
