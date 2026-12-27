// Notebook: a spiral notebook with doodles on its cover. The court is drawn by a child,
// a boy with a pencil, a girl with a flower and a king with a beard, on lined paper.
import letters from './letters/scribbled.js';
import { back, twoWay } from './kit.js';

// suits drawn by hand, each a little crooked, with a few strokes where the crayon missed
const PIPS = [
  'M.6-15.6C3.8-10.2 7.3-5.2 12.2-.6C8.3 4.9 4.2 9.8 .3 15.6C-3.6 10.4-7.9 4.7-12.4 .4C-8.2-4.7-3.7-9.9 .6-15.6Z',
  'M.7 14.9C-4.3 10.2-14.7 4-14.4-5C-14.2-10.6-10.2-13.9-6.5-13.4C-3.2-13-1.1-11-.1-8C1.7-11.9 4.2-14 7.4-13.3C11.2-12.5 14.5-9.6 13.9-4.2C13.1 4.2 4.5 10.4 .7 14.9Z',
  'M.5-15.4C3.3-9.6 13.9-4.6 13.7 3.7C13.5 8.3 10.5 11 7.2 10.7C4.9 10.5 2.7 9.2 1.6 7.3C2 10.6 3.4 12.9 5.7 14.4C2 15-2 14.9-5.3 14.7C-3.3 12.9-2 10.6-1.7 7.5C-3.1 9.5-5.2 10.9-7.5 10.7C-10.9 10.4-13.9 7.9-13.7 3.5C-13.4-4.3-3.4-9.3 .5-15.4Z',
  'M.3-15.1C4.3-15.2 7.1-12 6.9-8.2C6.8-6.3 6-4.7 4.9-3.6C5.7-4 6.7-4.2 7.7-4.2C11.5-4.1 14.3-1.2 14.3 2.5C14.2 6.4 11.2 9.3 7.5 9.3C5.1 9.2 3.1 8.2 1.9 6.5C2.2 9.7 3.4 12.5 5.4 14.5C2 15.1-1.8 15-5.1 14.7C-3.2 12.6-2 9.8-1.9 6.7C-3.2 8.4-5.2 9.5-7.6 9.5C-11.5 9.4-14.4 6.3-14.3 2.5C-14.2-1.3-11.3-4.2-7.5-4.2C-6.7-4.2-5.8-4-5-3.7C-6.2-4.9-6.9-6.5-6.9-8.4C-6.8-12.2-3.7-15.1 .3-15.1Z',
];
const MISSED =
  '<path class="k-cut k-line" style="stroke-width:1" opacity=".65" d="M-7.5-1.5L-3.5-6M-6 2.5L.5-4.5M3 8.5L7 4"/>';

/** Somebody's head, with its middle this far down. */
const HEAD = (y) =>
  `<path class="k-line" style="stroke-width:2.3" d="M44.6 ${y - 12}C51.7 ${y - 12.5} 56.7 ${y - 6.5} 56.3 ${y + 0.3}C56 ${y + 7} 50.6 ${y + 12} 43.8 ${y + 11.8}C36.8 ${y + 11.6} 31.7 ${y + 6.2} 32 ${y - 0.6}C32.3 ${y - 7} 37.4 ${y - 11.7} 45.4 ${y - 11.7}"/>`;
/** Hats that a child drew: gold crayon, not quite inside the lines. */
const HATS = {
  11: [
    'M30.5 58.5C30 49 41 45.5 48.5 47.5C54 49 57 53 57.5 57C48.5 59 39 59.5 30.5 58.5Z',
    'M51 48.5C54 43 60 39.5 67.5 39C66 45.5 61.5 50 55.5 51.5',
  ],
  12: ['M32 58L30 46.5L37.5 52L43.5 41.5L50.5 51.5L57.5 45.5L56 58C48 56.5 40 56.5 32 58Z', ''],
  13: ['M30.5 58.5L28 42.5L36.5 50L43.5 38.5L51 49.5L60 41.5L58 58C49 60 39.5 60 30.5 58.5Z', ''],
};
/** One of those, moved by dx and dy so that it's coloured in askew. */
const drawnHat = (rank) =>
  `<g class="k-gold"><path fill="currentColor" opacity=".9" transform="translate(1.3 .7)" d="${HATS[rank].join('')}"/></g><path class="k-line" style="stroke-width:1.9" d="${HATS[rank].join('')}"/>`;
const CRAYON = 'class="k-line" style="stroke-width:2.1" opacity=".38"';

const COURTS = {
  // a boy with a pencil for a sword
  11: (put) =>
    `${HEAD(67)}<path class="k-line" style="stroke-width:2.3" d="M38 80L50.5 79.5L53.5 99L35 99.5ZM37.5 82.5C31 85 25.5 89.5 20.5 95.5M51 82C57 81.5 61.5 79 65 74.5M40.5 99.5L38 115.5L31 116M48.5 99L51 115.5L58 115.5"/><path ${CRAYON} d="M39 83.5L49.5 81M38 88L42 86.5M50.5 87L52 86.5M37 93L39.5 92M50.5 91L52.5 90M36.5 97.5L41 96.5M48.5 97.5L52.5 95.5"/>` +
    `<g transform="translate(66 71.5) rotate(14)"><path class="k-line" style="stroke-width:2" d="M-3 9.5L-3-19.5L0-27L3-19.5V9.5ZM-3-19.5H3M-3 5.5H3"/><path ${CRAYON} d="M0-17V3.5"/><path d="M-1.3-24L0-27L1.3-24Z"/></g>` +
    `<circle cx="39.5" cy="66.5" r="1.9"/><circle cx="49" cy="66" r="1.9"/><path class="k-line" d="M38.5 71.5Q44 76.5 50 71"/>${put(44, 89.8, 11.5)}${drawnHat(11)}`,
  // a girl with a flower
  12: (put) =>
    '<path class="k-line" style="stroke-width:2.2" d="M33 63C28 67 31.5 72 28 76S30.5 84 25.5 87M36 75.5C32.5 78 35 82 32 85M55.5 63C60.5 67 56.5 72 60.5 76S57 82.5 61.5 85M52.5 76C55.5 78.5 53.5 81 56 83.5"/>' +
    `${HEAD(67)}<path class="k-line" style="stroke-width:2.3" d="M42 80L26 108C38 110.5 51 110 62.5 107.5L47 80ZM40 84.5C33 87.5 27 88 20.5 93M49.5 84.5C57 88.5 64 89 69 86.5M39.5 110L38.5 118.5M50 109.5L51.5 118.5"/><path ${CRAYON} d="M39.5 88.5L47.5 85M34.5 98L38 96.5M53 91L51 92M31.5 104L38 101.5M56 97.5L53 99M33 107.5L42 107M47 108L60 103.5"/>` +
    `<path class="k-line" style="stroke-width:1.9" d="M69 86.5L71.5 73M70.3 81C73.5 81 75.5 79.5 76.5 77"/><path class="k-soft" d="${[0, 1, 2, 3, 4].map((i) => `M${(68.3 + Math.sin(i * 1.257) * 5).toFixed(1)} ${(66 - Math.cos(i * 1.257) * 5).toFixed(1)}a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0-6.4 0Z`).join('')}"/><circle cx="71.5" cy="66" r="2.5"/>` +
    `<circle cx="39.5" cy="66.5" r="1.9"/><circle cx="49" cy="66" r="1.9"/><path class="k-line" style="stroke-width:1.3" d="M37.2 64.7L35 63.7M38.4 63.4L37.2 61.3M51.3 64.2L53.5 63.2M50.1 62.9L51.3 60.8"/><path class="k-line" d="M39.5 71.5Q44 75.5 49 71"/>${put(44.5, 100, 13)}${drawnHat(12)}`,
  // a king with a beard
  13: (put) =>
    `<path class="k-line" style="stroke-width:2.3" d="M34 83.5C27 92 22.5 104 20.5 117.5C36 119.5 53 119.5 67.5 117.5C66 104 61.5 92 54.5 83.5M29.5 91.5C24 90 19.5 86.5 16.5 81.5M59 91.5C65 91 69.5 89 73 85"/><path ${CRAYON} d="M29.5 97.5L35 93M26 106.5L33.5 100.5M24 114.5L35 106M33 116.5L38.5 112.5M52.5 95L57.5 91M54.5 101.5L61 96.5M52 110.5L63 102M52.5 117L65 108"/>` +
    `<path class="k-line" style="stroke-width:2" d="M73.5 118L73 73M73 55.5L75.3 61.5L81.5 62L76.8 66.2L78.5 72.5L73 69L67.5 72.5L69.3 66L64.5 61.8L70.8 61.5Z"/>${HEAD(67)}` +
    '<path d="M32 69.5C34.5 72 37 71.5 38 74.5H50.5C51.5 71.5 54 72 56.5 69.5C57 78 54.5 84 51 89.5L48 85L44.5 93L40.5 85L37 89.5C33.5 84 31.5 78 32 69.5Z"/><path class="k-cut k-line" style="stroke-width:1.7" d="M40 78Q44 81.5 48.5 77.5"/>' +
    `<circle cx="39.5" cy="65.5" r="1.9"/><circle cx="49" cy="65" r="1.9"/>${put(44, 105.5, 15)}${drawnHat(13)}`,
};
/** A line that goes round twice, as when a child draws a circle. */
const RING = `M${Array.from({ length: 121 }, (_, i) => {
  const a = (i / 120) * Math.PI * 4.15 - 0.4;
  const far = 30 + 1.3 * Math.sin(a * 2 + 1) + i / 45 + 0.7 * Math.sin(a * 1.5);
  return `${(Math.sin(a) * far).toFixed(1)} ${(-Math.cos(a) * far).toFixed(1)}`;
}).join('L')}`;

// ---------------- the back ----------------
const DOODLES =
  // a star, a rocket, a planet, a flower, a heart, a bolt, a spiral and a paper plane
  '<path d="M20 25L22.5 31L29 31.5L24 35.5L26 42L20 38.5L14.5 42.5L16 36L10.5 31.5L17.5 31Z"/><path d="M42.5 38C40 33 41 26.5 45.5 22C50 26.5 51 33 48.5 38ZM41.5 32.5L37.5 37.5L42 37M49.5 32.5L53.5 37.5L49 37M45.5 30a1.9 1.9 0 1 1 .1 0M44 40.5V43.5M47 40.5V43"/>' +
  '<path d="M69 33.5a5.5 5.5 0 1 1 .1 0M62 32.5C58 36 60 37.5 66 35.5S79.5 27.5 77 25.5C76 24.5 74 25 72.5 25.5"/><path d="M13.5 55.5a2.3 2.3 0 1 1 .1 0M13.5 51C11 47.5 16 47 14.5 50.5C17.5 48 19.5 52.5 15.8 53C19 55 15.5 58.5 14 55.5C13 59.5 8.5 57 11.3 54C7.5 53.5 9 49 12.3 51"/><path d="M75 57.5C71 54.5 68.5 51.5 69.5 48.5C70.5 46 73.5 46 75 49C76.5 46 80 46.5 80 49.5C80 52.5 77.5 55 75 57.5Z"/>';

export default {
  colours: { red: '#d8342f', back: '#2f5fd0', line: '#ffffff', emblem: '#f0b22e', gold: '#f4b628' },
  art: {
    letters: { ...letters, bold: 1.2 },
    // lined paper (in shares of the card, so it's the same on a card of any size)
    paper: 'repeating-linear-gradient(transparent 0 calc(11.11% - 1px), rgb(66 120 210 / 0.17) 0 11.11%)',
    // in crayon
    pip: (suit) => `<path class="pip" d="${PIPS[suit]}"/>${MISSED}`,
    // a circle drawn by hand
    ace: () => `<path class="k-line" style="stroke-width:1.6" opacity=".5" d="${RING}"/>`,
    // a boy, a girl and a king
    court: (rank, put) => COURTS[rank](put),
    // the cover: doodles in white pencil, a label, and the spiral along the edge
    back: (c) =>
      back(
        c,
        twoWay(
          `<g fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" stroke-opacity=".9">${DOODLES}</g>` +
            `<path d="M4 4H84V7.5H4Z" fill="#173a8f"/><path d="${Array.from({ length: 10 }, (_, i) => `M${8 + i * 8 - 2.1} 9.5h4.2v4h-4.2Z`).join('')}" fill="#173a8f"/><path d="${Array.from({ length: 10 }, (_, i) => `M${8 + i * 8 - 1.2} 12V3M${8 + i * 8 + 1.2} 12V3`).join('')}" stroke="#e6ebf5" stroke-width="1.3" stroke-linecap="round"/>`
        ) +
          '<rect x="22.5" y="50" width="43" height="28" rx="3" fill="#fffdf4"/><rect x="24.5" y="52" width="39" height="24" rx="1.8" fill="none" stroke="#d8342f" stroke-width=".9"/><path d="M28 58.5H60M28 69.5H60" stroke="#9db6e6" stroke-width=".9"/><path d="M44 56.3L46.2 61.5L51.7 61.5L47.5 65L49.5 70.5L44 67.3" fill="none"/>' +
          '<g transform="translate(44 64)"><path d="M0-6.5L6.5 0L0 6.5L-6.5 0Z" fill="#f4b628" stroke="#262a37" stroke-width="1.1" stroke-linejoin="round"/><path d="M-14 0H-9.5M9.5 0H14" stroke="#262a37" stroke-width="1.1" stroke-linecap="round"/></g>'
      ),
  },
};
