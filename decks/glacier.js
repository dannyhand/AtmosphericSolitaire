// Glacier: an iceberg above still water, and its other half below, around two penguins
// that swim in a ring. The court is a penguin, an orca and a humpback whale, and
// splinters of ice go around the aces.
import letters from './letters/icy.js';
import { around, back, hat, ribbon, twoWay } from './kit.js';

const COURTS = {
  // a penguin
  11: (put) =>
    '<g class="k-gold"><ellipse cx="35" cy="116.5" rx="7.5" ry="3" fill="currentColor"/><ellipse cx="53" cy="116.5" rx="7.5" ry="3" fill="currentColor"/></g>' +
    '<path d="M25 77C16.5 84 12.5 95 14.5 104.5C20.5 103 25.5 97 27 90ZM63 77C71.5 84 75.5 95 73.5 104.5C67.5 103 62.5 97 61 90Z"/>' +
    '<path class="k-edge" d="M44 53C57.5 53 63.5 62.5 64.5 80C66 102 59.5 116.5 44 116.5S22 102 23.5 80C24.5 62.5 30.5 53 44 53Z"/>' +
    '<path class="k-cut" fill="currentColor" d="M44 65.5C40.5 59.5 30.5 60.5 29.5 69C29 74 31.5 77.5 34.5 80.5C29.5 85.5 28 92.5 29 99.5C30.5 108.5 36.5 112.5 44 112.5S57.5 108.5 59 99.5C60 92.5 58.5 85.5 53.5 80.5C56.5 77.5 59 74 58.5 69C57.5 60.5 47.5 59.5 44 65.5Z"/>' +
    `<circle cx="37" cy="70.5" r="2.9"/><circle cx="51" cy="70.5" r="2.9"/><g class="k-gold"><path fill="currentColor" d="M39.5 74.5Q44 72 48.5 74.5Q47 80 44 80.5Q41 80 39.5 74.5Z"/></g>${put(44, 96.5, 19)}<path class="k-cut" fill="currentColor" d="M37.7 69.5a.9 .9 0 1 0 .1 0ZM51.7 69.5a.9 .9 0 1 0 .1 0Z"/>${hat(11, 42.5, 59, 0.88, -5)}`,
  // an orca
  12: (put) =>
    '<path d="M41 68C41.5 58 46 50 54.5 46C53.5 54 55 62 60 70Z"/>' +
    '<path d="M9.5 90C9.5 76 21 66 38 66C50.5 66 59.5 71 66 79.5C68.5 82.7 71 82.5 72.5 79.5C70 76 69 71.5 69.5 67C74 68 77 71 78 75.5C80 71.5 83 70 86.5 70C86.5 78 83 84 77 87.5C71.5 97 61 103.5 45.5 105C26 107 9.5 102 9.5 90Z"/>' +
    '<g class="k-cut"><path d="M10.8 93.5C18 97 25 95.5 33 97C43 99 49 100 55 97.5C57.5 96.5 58.5 92 62.5 91.5C66.5 91.5 66.5 95.5 62 98.5C57 101.8 50 103.3 43 103.6C27 104.3 12.5 101 10.8 93.5Z"/><path class="k-soft" d="M57 72C52 74 50.5 79 54 81.5C58 80.5 60.5 78 61.5 75Z"/><ellipse cx="31" cy="79" rx="6.5" ry="3.5" transform="rotate(-18 31 79)"/><circle cx="21.5" cy="85" r="2.9"/><path class="k-line" style="stroke-width:1.2" d="M19 83.3L16.8 82.5M20 82L18.5 80.2"/></g><circle cx="20.9" cy="85.3" r="1.3"/>' +
    `<path class="k-edge" d="M29.5 95.5C25.5 104 27.5 113 35 119.5C41 113 42 104.5 38 96.5C35.5 93 32 92.5 29.5 95.5Z"/><g class="k-cut">${put(45.5, 84.5, 14.5)}</g>${hat(12, 27, 70.5, 0.72, -26)}`,
  // a humpback whale
  13: (put) =>
    '<g class="k-soft" transform="translate(-4.5 1)"><path d="M42 59C40 55 42 51.5 44.5 48C47 51.5 48.5 55 47 59C46 61.5 43 61.5 42 59ZM33 61.5C30.5 58.5 31 55.5 32 52C35.2 53.7 37.2 56.5 36.9 60C36.5 62.7 34.5 63.2 33 61.5Z"/></g>' +
    '<path d="M84 88C84.5 74 72.5 65.5 57 65.5C41.5 65.5 30.5 71.5 23.5 79C20.5 82 17.5 81.5 16.5 78C19.5 74.5 20.5 70.5 20 66C15.5 66.5 12.5 69 11.5 73C9 69 5.5 68 2.5 68.5C2.5 76.5 6.5 83 12.5 86.5C17 97 28 106.5 47 108C68 109.5 83.5 102 84 88Z"/>' +
    '<g class="k-cut"><path class="k-line" style="stroke-width:1.5" d="M83 89.5C76 91.5 69 91.5 62 88.5"/><path class="k-line k-soft" style="stroke-width:1.5" d="M81.5 95C74 97.5 64 97.5 54 94M78 100C70 102 60 101.5 50.5 98.5M71.5 104.5C64 105.5 56 105 48.5 103"/><path class="k-soft" d="M78 74.5h.1M73 70.5h.1M80.5 80h.1M74.5 78h.1" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><circle cx="60" cy="82" r="3"/></g><circle cx="60.8" cy="82" r="1.4"/>' +
    `<path class="k-edge" d="M49 95C43 101 35 108.5 23.5 116.5C22 118.5 24 119.7 27 119C40 116 51.5 110 56.5 101.5C57.5 97 53.5 93 49 95Z"/><g class="k-cut">${put(42, 83.5, 16)}</g>${hat(13, 63, 68, 0.9, 7)}`,
};

// ---------------- the back ----------------
// the iceberg's facets: a colour for each, and its corners
const ICE = [
  ['#ffffff', '44 21L36 35L40 45Z'],
  ['#d3ebfc', '44 21L40 45L52 47Z'],
  ['#9dcff3', '44 21L52 33L52 47Z'],
  ['#e9f6ff', '36 35L31 31L28 51Z'],
  ['#b4daf6', '36 35L28 51L40 45Z'],
  ['#ffffff', '31 31L22 51L28 51Z'],
  ['#e1f2fd', '52 33L57.5 29.5L62 53Z'],
  ['#84c0ed', '52 33L52 47L62 53Z'],
  ['#a8d4f4', '57.5 29.5L66 46L62 53Z'],
  ['#f2faff', '66 46L73 42.5L72 57Z'],
  ['#74b5e8', '66 46L62 53L72 57Z'],
  ['#a0d0f3', '73 42.5L84 61L72 57Z'],
  ['#d3ebfc', '22 51L14 47.5L18 59Z'],
  ['#8cc5ef', '22 51L18 59L28 51Z'],
  ['#ffffff', '14 47.5L4 64.2L18 59Z'],
  ['#6cb0e6', '28 51L18 59L30 64.2Z'],
  ['#acd6f5', '18 59L4 64.2L30 64.2Z'],
  ['#e1f2fd', '28 51L40 45L46 59Z'],
  ['#93c9f1', '28 51L46 59L30 64.2Z'],
  ['#ffffff', '40 45L52 47L46 59Z'],
  ['#b8dcf7', '52 47L62 53L46 59Z'],
  ['#5ea8e2', '46 59L62 53L60 64.2Z'],
  ['#7ab9ea', '46 59L30 64.2L60 64.2Z'],
  ['#97cbf2', '62 53L72 57L60 64.2Z'],
  ['#5ea8e2', '72 57L84 61V64.2Z'],
  ['#b8dcf7', '72 57L84 64.2L60 64.2Z'],
];
// icicles along the top edge: where each hangs, how wide and how long
const ICICLES = [
  [9, 7, 7],
  [16, 8, 11],
  [23, 6, 6.5],
  [30, 8, 9.5],
  [37, 7, 6],
  [44.5, 8, 11.5],
  [52, 7, 7],
  [59, 7, 9.5],
  [66, 8, 6.5],
  [73, 7, 11],
  [80, 8, 8],
];
// a penguin that swims in the upper half of a circle around 0,0, to the right
const PENGUIN =
  `<path d="M-13.3 1.7L-9.8 .6L-11.2-2.7Z" fill="#f7a823"/><path d="M11.5-3.3L15 1.9L9.6 .3Z" fill="#f7a823"/><path d="${ribbon(
    [
      [-12.3, -0.5, 0.9],
      [-9.5, -5, 2.7],
      [-3.5, -8.6, 4],
      [3.5, -8.7, 3.7],
      [8.3, -5.3, 3.1],
      [11, -1.3, 2],
    ]
  )}" fill="#0c2743"/>` +
  `<path d="${ribbon([
    [-9.3, -2.5, 0.5],
    [-5.5, -6, 1.7],
    [0, -7.2, 2.2],
    [5, -5.6, 1.9],
    [7.6, -2.6, 0.8],
  ])}" fill="#fff"/><path d="${ribbon([
    [0.5, -8.5, 1.3],
    [-3.5, -11.2, 1.5],
    [-7.5, -12, 0.4],
  ])}" fill="#0c2743" stroke="#1d5fa8" stroke-width=".5"/><circle cx="9.3" cy="-4.3" r=".95" fill="#fff"/>`;

export default {
  colours: { red: '#d8324a', back: '#2f86d6', line: '#ffffff', emblem: '#ffffff', gold: '#f2a92c' },
  art: {
    letters,
    // splinters of ice, each with a light and a dark side
    ace: () =>
      `<g opacity=".55">${around(12, (i) => (i % 2 ? '<path d="M-2.4-26.5L0-32L2.4-26.5L0-25Z"/>' : '<path d="M-3.4-27L0-35.5V-24.5Z"/><path opacity=".6" d="M3.4-27L0-35.5V-24.5Z"/>'))}</g>`,
    // a penguin, an orca and a humpback whale
    court: (rank, put) => COURTS[rank](put),
    // the iceberg twice, with icicles along the edge
    back: (c) =>
      back(
        c,
        twoWay(
          `<path d="M19 27h.1M66 24h.1M75 33h.1M12 37h.1M58 20h.1M27 21h.1M71 20h.1" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/>` +
            ICE.map(
              ([colour, corners]) =>
                `<path d="M${corners}" fill="${colour}" stroke="${colour}" stroke-width=".3"/>`
            ).join('') +
            `<path d="M4 4H84V7H4ZM${ICICLES.map(([x, wide, long]) => `${x + wide / 2} 6L${x} ${5 + long}L${x - wide / 2} 6Z`).join('M')}" fill="#f4fbff"/><path d="M${ICICLES.map(([x, wide, long]) => `${x} 6L${x} ${5 + long}L${x + wide / 2} 6Z`).join('M')}" fill="#b4daf6"/>`
        ) +
          `<circle cx="44" cy="64" r="17.5" fill="#e9f6ff"/><circle cx="44" cy="64" r="15.7" fill="url(#deep)"/><g transform="translate(44 64)">${PENGUIN}<g transform="rotate(180)">${PENGUIN}</g></g>`,
        {
          field: 'url(#sky)',
          defs: '<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#2f86d6"/><stop offset=".25" stop-color="#7dbdf0"/><stop offset=".42" stop-color="#cfe9fb"/><stop offset=".58" stop-color="#cfe9fb"/><stop offset=".75" stop-color="#7dbdf0"/><stop offset="1" stop-color="#2f86d6"/></linearGradient><radialGradient id="deep"><stop stop-color="#2f86d6"/><stop offset="1" stop-color="#0f4f96"/></radialGradient>',
        }
      ),
  },
};
