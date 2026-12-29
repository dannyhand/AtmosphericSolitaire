// Theater: the curtain under its valance, with the two masks on it, twice. The court is
// a pair of opera glasses, a panda who dances and the lion who conducts, and the shells of
// the footlights go around the aces.
import letters from './letters/stage.js';
import { SOFT, around, back, both, hat, ribbon, shape, star, twoWay, wavy } from './kit.js';

// the light along each suit's left side
const SHINE = [
  'M-1.5-9.5L-7.8-.9Q-8.4 0-7.8 .9L-3.5 6.7',
  'M-4-9.7C-7.8-9.9-10.7-7.6-10.7-4C-10.7 .5-7 5-3.3 8',
  'M-2-9C-4.7-5.2-10.3-1.5-10.3 3.6C-10.3 5.7-9 7.1-7.5 7.1',
  'M-1.8-11.6C-3.4-10.7-3.9-9-3.3-7.2M-7.2-.6C-9.5-.9-10.9 .6-10.9 2.5C-10.9 4.2-9.8 5.6-8.2 5.9',
];

// ---------------- the court ----------------
// a panda's own black, on every card
const BLACK = '#32111d';
const ARMS = ribbon([
  [38, 80, 3.6],
  [26, 77, 3.3],
  [15.5, 65, 3.1],
  [18, 49, 2.9],
  [33, 41.4, 2.5],
]);
const MANE = wavy(23.5, 1.9, 14);

const COURTS = {
  // opera glasses, and a ticket
  11: (put) =>
    `<g transform="rotate(-9 38 108)"><path class="k-edge" d="M14 98H62V103A3.4 3.4 0 0 0 62 109.6V118H14V109.6A3.4 3.4 0 0 0 14 103Z"/><g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.4" stroke-dasharray="2 2.6" d="M23.5 100V117M52.5 100V117"/>${put(38, 108.6, 12)}</g></g>` +
    '<g class="k-gold"><path class="k-edge" fill="currentColor" d="M67.6 88L73 86.4L79 112.6C79.8 116 78.6 118.8 76.4 119.3S72.4 117.8 71.8 114.6Z"/></g>' +
    '<path class="k-edge" d="M35 70.5H53V84.5H35Z"/><g class="k-gold"><path class="k-edge" style="stroke-width:1.5" fill="currentColor" d="M40.4 66.4H47.6V89H40.4Z"/></g><path class="k-cut k-line" style="stroke-width:1.1" d="M41 72.2H47M41 75.8H47M41 79.4H47M41 83H47"/>' +
    both(
      '<path class="k-edge" d="M12.4 66.6C15 62.6 20 60.4 26 60.4S37 62.6 39.6 66.6L41 78C41 86.6 34.4 93.4 26 93.4S11 86.6 11 78Z"/><g class="k-gold"><circle class="k-edge" style="stroke-width:1.6" fill="currentColor" cx="26" cy="78" r="14.4"/></g><circle class="k-cut" cx="26" cy="78" r="11.4"/><path class="k-line k-soft" style="stroke-width:1.5" d="M17.8 76.4C18.4 73.2 20.6 70.6 23.6 69.8"/>'
    ) +
    `<circle cx="28.2" cy="78.6" r="5.6"/><circle cx="62.2" cy="78.6" r="5.6"/><g class="k-cut"><circle cx="29.4" cy="78.8" r="3.2"/><circle cx="63.4" cy="78.8" r="3.2"/></g><circle cx="30.6" cy="77.4" r="1.2"/><circle cx="64.6" cy="77.4" r="1.2"/>${hat(11, 42, 62, 1.02, -3)}`,
  // a panda who dances
  12: (put) =>
    `<g class="k-line" style="stroke-width:1.7;fill:${BLACK}"><path d="M47 92C54 94 61 98 66 103.4C67.4 106 65.6 108.6 63 108.4C57.6 110 51 110.6 45.6 110L45 105.4C49.4 105 53.4 104.4 56.4 103.2C52.6 100.6 47 99 42.6 98Z"/><path d="M38.6 91C38.8 100 39.8 107 40.8 112L42.8 118.6C43.2 119.8 44.8 119.8 45.2 118.6L47.2 112C48.2 107 49.2 100 49.4 91Z"/></g>` +
    '<path class="k-soft" d="M9 91C7 97 13 102.5 20 101C24 105.5 32 105.5 36.5 102C40.7 105.5 47.3 105.5 51.5 102C56 105.5 64 105.5 68 101C75 102.5 81 97 79 91Z"/>' +
    '<path class="k-edge" d="M44 83C62 83 80 86.4 80 91.6C80 95.6 75.4 98 70.4 97C66.8 100 61.2 100 58 98C54.4 101 48 101 44 98.6C40 101 33.6 101 30 98C26.8 100 21.2 100 17.6 97C12.6 98 8 95.6 8 91.6C8 86.4 26 83 44 83Z"/>' +
    `${both(`<path class="k-line" style="stroke-width:1.7;fill:${BLACK}" d="${ARMS}"/>`)}<path class="k-edge" d="M34.5 75H53.5C53.5 80 51 82 51 86H37C37 82 34.5 80 34.5 75Z"/>` +
    `${both(`<circle class="k-line" style="stroke-width:1.7;fill:${BLACK}" cx="31.6" cy="54.6" r="4.9"/>`)}` +
    '<path class="k-line k-cut" style="stroke-width:4.4" d="M44 51.4C52.4 51.4 58.4 56.8 58.4 64.4C58.4 72.4 52 77 44 77S29.6 72.4 29.6 64.4C29.6 56.8 35.6 51.4 44 51.4Z"/><path class="k-line" style="stroke-width:1.9;fill:#fffaf6" d="M44 51.4C52.4 51.4 58.4 56.8 58.4 64.4C58.4 72.4 52 77 44 77S29.6 72.4 29.6 64.4C29.6 56.8 35.6 51.4 44 51.4Z"/>' +
    `<g style="color:${BLACK}">${both('<path d="M40.8 62.4C41 66 38 69.6 35 69.4C32.2 69.2 31.6 65.8 33.4 63.2C35.4 60.2 40.6 58.6 40.8 62.4Z"/>')}<path d="M41.4 67.6C41.4 66.4 46.6 66.4 46.6 67.6C46.6 69.4 45 70.4 44 70.4S41.4 69.4 41.4 67.6Z"/><path class="k-line" style="stroke-width:1.3" d="M44 70.4V71.6M40.8 72Q42.6 73.6 44 71.6Q45.4 73.6 47.2 72"/></g>` +
    '<path fill="none" stroke="#fffaf6" stroke-width="1.4" stroke-linecap="round" d="M34.8 65.2Q36.4 67 38.4 65.2M49.6 65.2Q51.6 67 53.2 65.2"/>' +
    both('<ellipse opacity=".5" cx="33.6" cy="71.4" rx="2.1" ry="1.5"/>') +
    `<g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.4" d="M17 91.2L24.5 88.2M71 91.2L63.5 88.2M27 94.4L32.5 89.8M61 94.4L55.5 89.8"/>${put(44, 92.9, 8)}</g>${hat(12, 44, 53.8, 0.6)}`,
  // the lion who conducts
  13: (put) =>
    '<path class="k-line" style="stroke-width:1.9" d="M75.5 92L83.5 61.5"/>' +
    '<path d="M10 119.5C10 106 19 98 32 95H56C62 96 66 98 69 101L71.5 94.5L80 98L74.5 113L74 119.5Z"/><circle class="k-edge" cx="76" cy="92" r="5.4"/><path class="k-cut k-line" style="stroke-width:1.2" d="M74.4 95.4V92.6M77.6 95.4V92.6"/>' +
    '<path class="k-cut" d="M33 94L44 119.5L55 94Z"/>' +
    `<g transform="translate(44 75.4)"><path class="k-edge" d="${MANE}"/><g class="k-cut">${around(14, '<path class="k-line k-soft" style="stroke-width:1.5" d="M0-17.4V-21"/>', 12.86, 372.86)}</g></g>` +
    both(
      '<circle class="k-edge" cx="29.6" cy="62.6" r="5.2"/><circle class="k-cut k-soft" cx="30" cy="63" r="2.4"/>'
    ) +
    '<path class="k-edge" d="M44 60C53 60 58.6 66 58.6 74.6C58.6 84.6 52.4 92 44 92S29.4 84.6 29.4 74.6C29.4 66 35 60 44 60Z"/>' +
    `<g class="k-cut">${both('<path class="k-line" d="M33.6 71.4Q36.8 74.4 40 71.4"/><path class="k-line" style="stroke-width:1.7" d="M32.6 66.2Q36.4 63.4 40 65.4"/><path class="k-line k-soft" style="stroke-width:1.9" d="M35 81.4h.1M37.6 84h.1M33.4 84.4h.1"/>')}<path d="M39 76.6C39 75.4 49 75.4 49 76.6C49 79.2 45.8 81.6 44 81.6S39 79.2 39 76.6Z"/><path class="k-line" style="stroke-width:1.7" d="M44 81.6V83.8M38.4 84.6Q41.4 88 44 83.8Q46.6 88 49.6 84.6"/>${put(23, 110, 12)}</g>` +
    '<g class="k-gold"><path class="k-edge" style="stroke-width:1.4" fill="currentColor" d="M44 104C40.5 100.5 36.5 100 35.5 101.5V107.5C36.5 109 40.5 108 44 105.5C47.5 108 51.5 109 52.5 107.5V101.5C51.5 100 47.5 100.5 44 104Z"/></g><path class="k-line k-soft" style="stroke-width:1.5" d="M44 111h.1M44 115h.1"/>' +
    hat(13, 44, 57.6, 0.92),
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
    // opera glasses, a panda and a lion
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
