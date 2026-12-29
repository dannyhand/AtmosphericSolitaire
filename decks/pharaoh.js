// Pharaoh: two jackals on their shrines, under a painted frieze, on both sides of the sun with its
// wings. The court is a winged scarab with its ball, the blue hippo and the golden coffin, the eye of
// Horus looks out of the suits, and the aces have their name in a ring of rope, like a king's.
import letters from './letters/reed.js';
import { SOFT, back, both, hat, round, shape, stamp, twoWay } from './kit.js';

// (the lettering's own J has hardly any hook, so on a small phone it could be a 1)
const J = [
  13.2,
  'M5.4-21.4C6.6-21.9 10.4-22.2 12-21.7C11.6-17 11.7-12.6 11.9-8C12.1-2.2 9.4 .8 5.2 .8C2.2 .8 .2-.8 0-3.4C.4-4.8 2.6-5.4 3.9-4.7C4-2.9 4.7-2 5.7-2.1C7.2-2.2 7.6-4.4 7.5-7.6C7.4-11.6 7.7-15.4 7.5-18.8C6.8-19.6 5.6-20.2 5.4-21.4Z',
];

// ---------------- the suits and the aces ----------------
/** The eye of Horus around x, y: the brow, the eye itself, and what runs down from it. */
const eye = (x, y, size) =>
  `<g transform="translate(${x} ${y}) scale(${size})"><g class="k-cut"><path d="M-8.4-4.4C-4.6-8.4 3.6-8.8 9.2-4.6L8.4-3C3.4-6.2-3.6-6-7.6-3.2Z"/><path d="M-8.4-.2C-4.6-4.2 3-4.6 7.8-1.2H11V.6H7.8C3-.2 5.2 3.4-.4 3.2C-4 3-6.6 1.8-8.4-.2Z"/><path d="M-2.6 2.6H-.2C-.4 5.4-1.4 7.8-3.8 9.4C-3.4 7-3 5-2.6 2.6Z"/><path class="k-line" style="stroke-width:1.6" d="M2.2 2.6C3.4 5.8 6.8 8 9.4 6.8C11.6 5.6 10.4 3 8.6 3.8C7.6 4.4 8.2 5.6 9 5.2"/></g><circle cx="-.4" cy="-.8" r="2.3"/></g>`;
// where the eye is in each
const EYES = [
  [-0.6, -0.4, 0.7],
  [-0.6, -2.6, 0.96],
  [-0.7, 1.4, 0.84],
  [-0.6, 3, 0.72],
];
const SUITS = SOFT.map((d, suit) => `<path class="pip" d="${d}"/>${eye(...EYES[suit])}`);
// the rope around a king's name, tied at the bottom
const ROPE = 'M0-34C17-34 27.6-24 27.6-9V6C27.6 21 17 30.4 0 30.4S-27.6 21-27.6 6V-9C-27.6-24-17-34 0-34Z';
const RING = `<path class="k-line" style="stroke-width:3.8" d="${ROPE}"/><path class="k-cut k-line" style="stroke-width:3.8;stroke-linecap:butt" pathLength="180" stroke-dasharray="1 4" d="${ROPE}"/><path class="k-line k-soft" style="stroke-width:1.4" d="M0-29C14-29 22.8-21 22.8-8.4V5.4C22.8 18 14 25.4 0 25.4S-22.8 18-22.8 5.4V-8.4C-22.8-21-14-29 0-29Z"/><path class="k-edge" d="M-16.4 31.6H16.4C17.6 31.6 18.4 32.3 18.4 33.4S17.6 35.2 16.4 35.2H-16.4C-17.6 35.2-18.4 34.5-18.4 33.4S-17.6 31.6-16.4 31.6Z"/><path class="k-edge" style="stroke-width:1.6" d="M-4.6 28.4H4.6V36H-4.6Z"/><path class="k-cut k-line" style="stroke-width:1.1;stroke-linecap:butt" d="M-4.6 30.8H4.6M-4.6 33.4H4.6"/>`;

// ---------------- the court ----------------
// one feather of the scarab's wing, up from 0,0
const FEATHER = 'M-1.3 0C-2.6-8-3-16-2.7-23C-2.6-26.4-1.4-28 0-28C1.4-28 2.6-26.4 2.7-23C3-16 2.6-8 1.3 0Z';
/** A row of them for the left wing, each [how it's turned, how long]. */
const feathers = (row) =>
  row
    .map(
      ([deg, long]) =>
        `<path class="k-edge" style="stroke-width:1.5" d="${stamp(FEATHER, 38, 83, deg, long / 28)}"/>`
    )
    .join('');
const WING =
  feathers([
    [-150, 19],
    [-136, 23],
    [-122, 26],
    [-108, 28],
    [-94, 29],
    [-80, 29.4],
    [-66, 29],
  ]) +
  `<path class="k-edge" style="stroke-width:1.5" d="M38 97C30 97 22.4 91 21.4 83C21 78.6 22.4 74 26 70.6C31 72 36 74.4 40 78Z"/><path class="k-cut k-line" style="stroke-width:1.3" d="M34.6 93.6C28.6 91.6 25.6 87.6 25.4 82.6C25.3 79.4 26.2 76.6 28 74.6"/>`;
// papyrus: its stem from the ground up to x,y, and the fan on it
const papyrus = (x, y, from, size) =>
  `<path class="k-line" style="stroke-width:1.7" d="M${from} 90C${from} 80 ${x} 74 ${x} ${y}"/><g transform="translate(${x} ${y}) scale(${size})"><path d="M0 1.6C-4.6-1-9-5.6-10.6-11.6C-4-14.6 4-14.6 10.6-11.6C9-5.6 4.6-1 0 1.6Z"/></g>`;
const HIPPO =
  'M13.6 101.6C10.2 95 12 87.4 18.4 84.6C21 80.6 24.4 77.6 28.8 76C37 73 47.4 71.4 56 72C68.4 72.8 76.8 81 77.2 94C77.4 102 76.6 110 75.6 117C75.4 118.8 74.4 119.5 72.8 119.5H65.4C63.8 119.5 63 118.6 62.8 117L62 112C55 113.6 46.6 113.6 40.6 112.2L40 117C39.8 118.6 39 119.5 37.4 119.5H30C28.4 119.5 27.6 118.6 27.4 117L26.8 110.8C20.6 110.4 16 107 13.6 101.6Z';
/** A lotus that somebody painted on the hippo: its stem from the bottom up, and the flower. */
const lotus = (x, y, size) =>
  `<g transform="translate(${x} ${y}) scale(${size})"><path class="k-line" style="stroke-width:${(1.5 / size).toFixed(2)}" d="M0 0C1.6 5-1 10 .6 15.4M0 0C-3.4-1.6-5.6-5-5.4-9C-3-8.6-1 -7 0-4.8C1-7 3-8.6 5.4-9C5.6-5 3.4-1.6 0 0ZM0-4.8V-10.4"/></g>`;
const NEMES =
  'M44 53.6C55.6 53.6 62 59.6 63 70C63.8 79.6 68.6 88.4 74 98.4C75.8 101.8 74 104.6 70.4 104.6H17.6C14 104.6 12.2 101.8 14 98.4C19.4 88.4 24.2 79.6 25 70C26 59.6 32.4 53.6 44 53.6Z';
const FACE =
  'M44 61.6C51.6 61.6 55.4 65 55.4 71.6C55.4 81 51 90 44 90S32.6 81 32.6 71.6C32.6 65 36.4 61.6 44 61.6Z';
const COURTS = {
  // a scarab with wings, and the ball that it rolls
  11: (put) =>
    both(
      `<g transform="translate(0 -5)">${WING}</g><path class="k-line" style="stroke-width:3.2" d="M33 68L25.6 63L24.4 53.6"/><path class="k-line" style="stroke-width:1.8" d="M24.8 57.6L21 56.6M25.6 63L21.4 63"/>`
    ) +
    // its shell, in two halves with fine lines along them
    '<path class="k-edge" d="M44 72.6C56 72.6 62.4 79 62.4 88C62.4 98.4 54.4 106 44 106S25.6 98.4 25.6 88C25.6 79 32 72.6 44 72.6Z"/><path class="k-cut k-line" style="stroke-width:2" d="M44 78V104"/>' +
    both(
      '<path class="k-cut k-line" style="stroke-width:1.4" d="M38.4 78.6C36.6 85 36.6 93 38.4 100M32.8 80C30 86 29.8 92 31.8 98"/>'
    ) +
    // its head, and its collar
    '<path class="k-edge" d="M36.2 61.4C35.8 55.4 38.4 52 44 52S52.2 55.4 51.8 61.4C51.4 66 48 67 44 67S36.6 66 36.2 61.4Z"/>' +
    '<path class="k-edge" d="M27.6 72.4C27.4 66.8 32 63.4 36.8 62.8C39 66 49 66 51.2 62.8C56 63.4 60.6 66.8 60.4 72.4C60 76.4 53 77.8 44 77.8S28 76.4 27.6 72.4Z"/><path class="k-cut k-line" style="stroke-width:1.9" stroke-dasharray="0 3.5" d="M31.4 72.6C36 74.2 52 74.2 56.6 72.6"/>' +
    '<g class="k-cut"><circle cx="40.2" cy="59.4" r="1.8"/><circle cx="47.8" cy="59.4" r="1.8"/></g>' +
    `<circle class="k-edge" cx="44" cy="109" r="10.6"/><g class="k-cut">${put(44, 109, 13)}</g>` +
    both(
      '<path class="k-line" style="stroke-width:3.2" d="M28.6 99L23.4 105.6L31 113"/><path class="k-line" style="stroke-width:1.8" d="M23.4 105.6L19.8 104M27 109.4L23.8 110.8"/>'
    ) +
    hat(11, 43.8, 55.4, 0.76, -3),
  // a hippo, made of blue faience
  12: (put) =>
    `<g class="k-soft">${papyrus(51, 57, 53, 0.86)}${papyrus(63, 51, 61, 1)}${papyrus(74, 61, 69, 0.78)}</g>${hat(12, 30.6, 73.4, 0.76, -20)}` +
    `<circle class="k-edge" cx="22" cy="79.6" r="3.8"/><circle class="k-cut" cx="21.8" cy="79.4" r="1.6"/><path class="k-edge" d="${HIPPO}"/><circle class="k-edge" cx="40" cy="72.4" r="4.3"/><circle class="k-cut" cx="40" cy="72.4" r="1.8"/>` +
    `<g class="k-cut"><path class="k-line" style="stroke-width:1.9" d="M15.4 101.4Q20 106.4 27 103.4"/><path class="k-line k-soft" style="stroke-width:1.5" d="M40.4 112C41.6 109 42 106.6 41.8 104M62 112C61 109.4 60.8 107 61.4 104.4"/><ellipse cx="15.8" cy="91" rx="1.5" ry="1.9"/><ellipse cx="20.4" cy="89" rx="1.5" ry="1.9"/>${lotus(42.6, 92, 0.86)}${lotus(68.4, 91, 0.86)}${put(55.4, 93, 14.8)}<ellipse cx="28.6" cy="87" rx="4" ry="4.4"/><path class="k-line" style="stroke-width:1.5" d="M32.2 84L35 82M33 87L36.2 86.6M30 82.6L31.6 79.8"/></g><circle cx="27.8" cy="87.2" r="2.6"/><circle class="k-cut" cx="26.9" cy="86.2" r=".95"/>`,
  // the coffin, down to his crook and his flail
  13: (put) =>
    `<path class="k-edge" d="${NEMES}"/>` +
    // the stripes of his headcloth
    `<g class="k-cut">${both('<path class="k-line" style="stroke-width:2.1;stroke-linecap:butt" d="M31.8 66.4C29.6 65.4 27.6 65 25.4 65M31.4 72.4C29.2 71.6 27 71.2 24.6 71.4M31.8 78.6C29 77.8 26.4 77.6 23.2 78.4M33.4 84.8C29.4 84 25.4 84.2 20.6 86M35.8 91C30.4 90.2 24.4 90.8 17.6 93.6M36.6 97.4C30.6 96.8 23.4 97.8 14.6 100.8"/>')}</g>` +
    // his collar, row after row
    '<path class="k-edge" d="M26.4 119.5C26.4 107 33.4 97 44 97S61.6 107 61.6 119.5Z"/><path class="k-cut k-line" style="stroke-width:1.5" d="M30.6 119.5C30.6 109.4 36 101.2 44 101.2S57.4 109.4 57.4 119.5M34.8 119.5C34.8 111.6 38.4 105.2 44 105.2S53.2 111.6 53.2 119.5"/><path class="k-cut k-line" style="stroke-width:1.7" stroke-dasharray="0 3.4" d="M32.7 118C32.7 110.4 37.4 103.2 44 103.2S55.3 110.4 55.3 118"/>' +
    `<path class="k-cut" d="M44 105.8C49 105.8 52.4 112 52.6 120H35.4C35.6 112 39 105.8 44 105.8Z"/>${put(44, 113.4, 11)}` +
    // his face: gold with dark lines and white eyes, on light cards too
    `<path class="k-gold k-edge" fill="currentColor" d="${FACE}"/><g style="color:#2b1708">${both(
      '<path class="k-line" style="stroke-width:1.8" d="M34.4 68.4C36.4 66.2 40 66 42 67.4"/><path d="M32 72.8C35 69 40.8 69 43.2 73.4C40.8 77 36.6 77.2 34.6 75.6L31.4 76Z"/><path fill="#fffaf0" d="M34.6 73.2C36.6 70.9 40.2 70.9 41.8 73.4C39.8 75.6 36.4 75.6 34.6 73.2Z"/><circle cx="38.4" cy="73" r="1.7"/>'
    )}<path class="k-line" style="stroke-width:1.4" d="M44.4 75.4L45.2 79.8C45.4 80.8 44 81.2 43 80.8"/><path d="M39.4 84.2C41.2 83 43 83 44 83.7C45 83 46.8 83 48.6 84.2C47 86.8 41 86.8 39.4 84.2Z"/></g>` +
    '<path class="k-edge" d="M41 90H47L48 103.6C48 106 40 106 40 103.6Z"/><path class="k-cut k-line" style="stroke-width:1.2;stroke-linecap:butt" d="M40.8 93.6L47.2 92.4M40.6 97L47.6 95.8M40.2 100.4L47.8 99.2M40 103.8L48 102.6"/>' +
    // the crook on one side, the flail on the other
    '<g class="k-gold"><path class="k-line" style="stroke-width:2.6" d="M21.6 119V107.4C21.6 102.6 15.4 102.6 15.4 107V109M66.4 119V104.4L73 108.6M73 108.6L71 117.6M73 108.6L74.4 118M73 108.6L77 116.8"/></g>' +
    hat(13, 44, 57.6, 0.88),
};

// ---------------- the back ----------------
// the jackal, lying on his shrine with his nose to the left: from his paws at 0,0 to his back, 43 on
const JACKAL =
  'M0 0C-1.4 0-1.6-2.4 0-2.6L11.4-3.4C12.4-6.4 12.4-9.6 11.6-12.2C10.6-13.4 9.4-13.8 8-13.8L3.4-14.2C1.6-14.6 1.4-16.6 3-17L8.6-19C9.4-20.2 10-21.4 10-23C10-25.6 10.4-28.2 11.2-30.6C13-28.6 14.2-25.8 14.4-23C15-25.6 16-28 17.4-30C18.4-26.4 18.2-22.4 17-19C17.6-15.6 19-12.6 21.6-10.6C26.6-9.4 32.6-10.2 37-9C41.6-7.6 43.4-3.6 43.2 0Z';
const TAIL =
  'M38-6C43-6.4 45.8-3 45.6 2C45.4 5.6 46 8.6 46.6 11.6C46.8 13 44.4 13.4 43.8 12C42.4 8.6 42.4 5 42.2 1.6C42 0 40.6-1 38.6-1Z';
// the frieze along the top: petals in the painters' colours, and blocks under them
const PETALS = Array.from({ length: 13 }, (_, i) => {
  const colour = i % 2 ? '#f3e3b8' : ['#c1482c', '#2c66ad', '#2f9a80', '#e2a636'][(i / 2) % 4];
  const x = 5 + i * 6;
  return `<path d="M${x + 0.6} 14.6V9.6C${x + 0.6} 6.2 ${x + 5.4} 6.2 ${x + 5.4} 9.6V14.6Z" fill="${colour}"/>`;
}).join('');
const BLOCKS = Array.from(
  { length: 7 },
  (_, i) =>
    `<rect x="${(5.6 + i * 11.14).toFixed(2)}" y="16.4" width="9.9" height="2.6" fill="${['#2c66ad', '#c1482c', '#2f9a80', '#e2a636'][i % 4]}"/>`
).join('');
// the sun's wing, the left one: three rows of feathers, each [how far out it goes, how much less towards the edges, its colour]
const SUNWING = [
  [38.4, 12, '#2c66ad'],
  [28.6, 7, '#2f9a80'],
  [19.6, 4, '#c1482c'],
]
  .map(([far, less, colour]) =>
    [-4.4, -2.2, 0, 2.2, 4.4]
      .map((y) => {
        const x = 44 - far + (less * Math.abs(y)) / 4.4;
        return `<path d="M44 ${64 + y - 1.1}H${(x + 1.1).toFixed(1)}a1.1 1.1 0 0 0 0 2.2H44Z" fill="${colour}" stroke="#1b120b" stroke-width=".7"/>`;
      })
      .join('')
  )
  .join('');

export default {
  colours: {
    face: '#0f3233',
    ink: '#fbefcf',
    red: '#ff8a5a',
    back: '#8a4a1e',
    line: '#f0bd4a',
    emblem: '#4fd6c4',
    gold: '#ffc440',
    edge: '#c2922f',
  },
  art: {
    letters: { ...letters, J, bold: 0.5 },
    // with an eye in them
    pip: (suit, place) => (place === 'middle' ? SUITS[suit] : shape(SOFT, suit)),
    // a king's ring of rope
    ace: () => RING,
    // a scarab, a hippo and the coffin
    court: (rank, put) => COURTS[rank](put),
    // jackals on their shrines
    back: (c) =>
      back(
        c,
        '<rect x="5" y="5" width="78" height="118" fill="url(#wall)"/>' +
          twoWay(
            // the wall's stones, and what's written on them
            '<path d="M5 31H83M31 19V31M62 31V46M14 31V52" fill="none" stroke="#8a5322" stroke-width=".7" opacity=".7"/>' +
              // the shrine
              '<path d="M18.6 47.4H70.6L68.4 51H20.8Z" fill="#ffd772"/><rect x="21.6" y="51" width="46" height="13" fill="url(#gilt)"/><path d="M21.6 52.4H67.6" stroke="#8a5a1c" stroke-width="1"/><path d="M27 54.6V59M30.4 54.6V59M33.8 54.6V59M54.4 54.6V59M57.8 54.6V59M61.2 54.6V59" stroke="#8a5a1c" stroke-width="1.7"/>' +
              // the jackal on it
              `<g transform="translate(25 47.4) scale(.88)"><path d="${TAIL}" fill="#17100f"/><path d="${JACKAL}" fill="#17100f"/><path d="M11.4-24.4C11.4-26.2 11.6-27.6 12-28.8C12.8-27.2 13.2-25.2 13.2-23Z" fill="#ffd772"/><path d="M7.4-16.6C8.8-17.8 10.6-17.8 12-16.6C10.6-15.6 8.6-15.6 7.4-16.6ZM12-16.6L14.4-16.2" fill="#ffd772" stroke="#ffd772" stroke-width=".7" stroke-linecap="round"/><circle cx="9.7" cy="-16.7" r=".95" fill="#17100f"/><path d="M11.4-10.6C13.6-9.6 16.6-10.2 18.8-12.4L20-10.6C17.4-7.8 14.2-7 11.8-7.8Z" fill="#ffd772"/><path d="M13.4-8L12.4-1.6L14.6-3L16-1.4L16.2-8Z" fill="#c1482c"/><path d="M30.4-1.4C28.4-6 32.4-8.6 36.4-7.2M2-1.2H7" fill="none" stroke="#8d6a4a" stroke-width=".9" stroke-linecap="round"/></g>` +
              // the frieze
              `<rect x="5" y="5" width="78" height="14.8" fill="#1b120b"/>${PETALS}${BLOCKS}`
          ) +
          `<rect x="5" y="57.4" width="78" height="13.2" fill="#1b120b"/>${both(SUNWING)}<circle cx="44" cy="64" r="9.6" fill="#1b120b"/><circle cx="44" cy="64" r="8.6" fill="#ffd772"/><circle cx="44" cy="64" r="6.4" fill="#d9502c"/>`,
        {
          defs:
            '<radialGradient id="wall" gradientUnits="userSpaceOnUse" cx="44" cy="64" r="60"><stop stop-color="#e8b064"/><stop offset=".6" stop-color="#c98a43"/><stop offset="1" stop-color="#8f5a2a"/></radialGradient>' +
            '<linearGradient id="gilt"><stop stop-color="#d59a34"/><stop offset=".4" stop-color="#ffe08a"/><stop offset="1" stop-color="#c98a2c"/></linearGradient>',
        }
      ),
  },
};
