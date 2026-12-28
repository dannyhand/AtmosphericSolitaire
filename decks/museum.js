// Museum: a painting in a gilded frame, of a nobleman who has been dead for a very long time. The
// court is the hound from another painting, a gramophone and the skeleton of the T. rex, there's a
// fossil in each of the suits, and the aces hang on the wall.
import letters from './letters/exhibit.js';
import { SOFT, back, both, hat, ribbon, shape, twoWay, wavy } from './kit.js';

// ---------------- the suits and the aces ----------------
/** The shell of an ammonite around x, y, `r` wide: its line goes round and round to the middle, with ribs if it's a big one. */
function ammonite(x, y, r, ribs = 1) {
  /** A point so many times round, and this much of the way out from there to the turn around it. */
  const at = (turns, out = 0) => {
    const a = turns * Math.PI * 2 + 0.9;
    const d = r * 0.5 ** turns * (1 + out);
    // (its mouth is farther out than the rest, so the line doesn't go round the middle of the shell)
    return `${(x + 0.08 * r + Math.cos(a) * d).toFixed(1)} ${(y + 0.14 * r - Math.sin(a) * d).toFixed(1)}`;
  };
  const line = Array.from({ length: 61 }, (_, i) => at((i / 60) * (ribs > 1 ? 2.5 : 1.7))).join('L');
  const across = Array.from(
    { length: ribs - 1 },
    (_, i) => `M${at(1 + (i + 1) / ribs, 0.22)}L${at(1 + (i + 0.65) / ribs, 0.8)}`
  );
  return `M${at(1)}L${line}${across.join('')}`;
}
const FOSSILS = [
  // a fish
  'M-5.4-3.5C-7.8-2.9-9-1.2-9.4 0C-9 1.2-7.8 2.9-5.4 3.5C-4.6 1.2-4.6-1.2-5.4-3.5ZM-4.8 0H9.2M-2.4 0L-1.2-6M-2.4 0L-1.2 6M.4 0L1.6-5.8M.4 0L1.6 5.8M3.2 0L4.3-4.2M3.2 0L4.3 4.2M6 0L6.8-2.4M6 0L6.8 2.4M9.2-1.9V1.9M-7-.6V-.5',
  // an ammonite
  ammonite(0, -1.4, 9.6, 15),
  // a fern: its stem, and its leaves in pairs, each [how high it starts, how far out it goes, and how high there]
  `M0 7.6V-9.4${[
    [6, 7.6, 3.6],
    [3.2, 7.4, 0.4],
    [0.4, 5.9, -2.4],
    [-2.4, 4.2, -4.9],
    [-5, 2.7, -7],
  ]
    .map(([y, x, top]) => `M${-x} ${top}L0 ${y}L${x} ${top}`)
    .join('')}`,
  // three small ammonites
  ammonite(0, -8.3, 4.6) + ammonite(-7.5, 2.6, 4.6) + ammonite(7.5, 2.6, 4.6),
];
const SUITS = SOFT.map(
  (d, suit) =>
    `<path class="pip" d="${d}"/><path class="k-cut k-line" style="stroke-width:1.25" d="${FOSSILS[suit]}"/>`
);
// a frame's corner, the upper left one: a leaf around it, with its veins
const LEAF =
  'M-29.5-33.5C-24-34.4-17.4-33.4-12.6-29.4C-17-28.6-20.4-26.8-21.8-25.4S-24.4-19.6-25.2-14.4C-28.6-19.6-30.2-27-29.5-33.5Z';
const CORNERS = [
  [1, 1],
  [-1, 1],
  [1, -1],
  [-1, -1],
]
  .map(
    ([x, y]) =>
      `<g transform="scale(${x} ${y})"><path class="k-edge" style="stroke-width:1.8" d="${LEAF}"/><path class="k-cut k-line" style="stroke-width:1" d="M-27.6-31.4L-22.6-26.6M-24.6-31.6L-18.6-29.6M-27.8-28.6L-25.4-21.6"/></g>`
  )
  .join('');
const FRAME = `<path class="k-line" style="stroke-width:2.4" d="M-26.5-30.6H26.5V30.6H-26.5Z"/><path class="k-line" style="stroke-width:1.5" d="M-21.4-25.5H21.4V25.5H-21.4Z"/><path class="k-line k-soft" style="stroke-width:1.7" stroke-dasharray="0 3.9" d="M-11.7-28H12M-11.7 28H12M-24-11.7V12M24-11.7V12"/>${CORNERS}<path class="k-edge" style="stroke-width:1.6" d="M-6.6 25.4H6.6C7.4 25.4 8 26 8 26.8V31.4C8 32.2 7.4 32.8 6.6 32.8H-6.6C-7.4 32.8-8 32.2-8 31.4V26.8C-8 26-7.4 25.4-6.6 25.4Z"/><path class="k-cut k-line" style="stroke-width:1.2" d="M-4.6 29.1H4.6"/>`;

// ---------------- the skeleton's head ----------------
// It looks to the left, 44 wide around 0,0
const UPPER =
  'M-21.4-1C-22.4-5.2-20-8.6-15.6-9.4C-12.8-9.9-11.4-10.9-8.6-11.2C-5.4-11.5-3.6-10.9-.6-12.2C2.2-13.5 4.6-14.6 8-14.6C12.6-14.6 17.4-13.2 19.8-10.4C21.6-8.2 21.2-5.4 21.6-2.4C22 .8 23.2 3.4 22.4 6.4C21.6 9 18.8 9.4 16.6 8C13.8 6.2 11 6.4 7.4 6C4.6 5.7 3.2 4.7 .6 4.6C-6 4.4-12.6 5.6-17.8 5C-20.6 4.7-20.8 2-21.4-1Z';
const LOWER =
  'M17.4 7.6C19.6 7 22.6 8.4 22.4 10.8C22.2 13.4 18.6 15.4 14.6 16.6C8.6 18.4 0 19.8-8 19.4C-13.4 19.1-19 18.4-20.4 15.4C-21.3 13.4-20.6 11.6-18.6 11.6C-14.6 11.7-10 12.2-6 12C-1.4 11.8 1.4 11.2 5 10.4C9.4 9.4 13.4 8.8 17.4 7.6Z';
/** A row of teeth, each [x, y, how long, how wide]: pointing down, or up if it's less than 0 long. */
const teeth = (row) =>
  row
    .map(
      ([x, y, long, wide]) =>
        `M${(x - wide / 2).toFixed(1)} ${y}L${(x + wide / 2).toFixed(1)} ${y}L${(x + wide * 0.3).toFixed(1)} ${(y + long).toFixed(1)}Z`
    )
    .join('');
const TEETH =
  teeth([
    [-19, 3.4, 5, 3],
    [-15.6, 4, 6.4, 3.4],
    [-11.9, 4, 6.6, 3.4],
    [-8.2, 3.8, 5.9, 3.2],
    [-4.8, 3.6, 5, 2.9],
    [-1.7, 3.6, 4.2, 2.6],
    [1.1, 3.8, 3.4, 2.4],
  ]) +
  teeth([
    [-17.3, 12.6, -4.6, 2.7],
    [-13.7, 12.8, -4.9, 2.8],
    [-10, 12.9, -4.7, 2.7],
    [-6.5, 12.9, -4.3, 2.6],
    [-3.2, 12.7, -3.8, 2.4],
  ]);
const NOSTRIL = 'M-17.6-5.4C-16-7.2-12.6-7.4-12-6C-11.4-4.6-14-2.6-16-2.6C-17.8-2.6-18.6-4.2-17.6-5.4Z';
const CHEEK =
  'M-9 .4C-8.2-3.6-5.2-7.6-2.2-8C.2-8.2 .9-6.2 .9-3.6C.9-.8 .2 1-1.6 1.6C-3.8 2.2-6.6 2.2-8.2 2C-9.1 1.8-9.2 1.2-9 .4Z';
const SOCKET =
  'M7.6-11.4C10.8-11.4 12.9-9.2 12.7-6.2C12.5-3.6 10.6-2.4 9.8 .4C9.3 1.9 7.3 1.9 6.7 .4C5.7-2.2 2.7-3.4 2.6-6.4C2.5-9.4 4.6-11.4 7.6-11.4Z';
const TEMPLE =
  'M16.8-8.4C18.8-8.2 19.2-5.4 19-2.6C18.8 .6 18.6 3.4 17 3.8C15.4 4 14.4-.4 14.4-3C14.4-5.8 15-8.6 16.8-8.4Z';
const JAW = 'M5.6 14.4C7.4 13.2 11.4 12.4 12.6 13C13.6 13.6 11.6 15 9.6 15.4C7.4 15.9 4.4 15.4 5.6 14.4Z';

// ---------------- the court ----------------
// the gramophone's horn, from behind its bell down into the box
const NECK = ribbon([
  [44, 71, 14],
  [54, 76.5, 8.4],
  [62, 82, 4.4],
  [66, 89, 2.7],
  [64.4, 95, 2.4],
  [63.6, 101, 2.4],
]);
// the bones of the T. rex's neck, each with its spine: [x, y, how it's turned]
const NECKBONES = [
  [66.4, 104.6, 4],
  [68.2, 97.6, 10],
  [68.8, 90.4, 0],
  [67.2, 83.6, -16],
]
  .map(
    ([x, y, deg]) =>
      `<path class="k-edge" style="stroke-width:1.7" transform="translate(${x} ${y}) rotate(${deg})" d="M-4.4-3.4C-2.6-2.4 1.2-2.4 3-3.2L3.4-1.9L7.6-3C9-3.3 9.7 .4 8.4 .8L3.6 2L3 3.2C1.2 2.4-2.6 2.4-4.4 3.4C-6 3.4-6-3.4-4.4-3.4Z"/>`
  )
  .join('');
const COURTS = {
  // the hound, in his frame
  11: (put) =>
    '<path class="k-soft" fill-rule="evenodd" d="M15 38H73C75.8 38 78 40.2 78 43V115C78 117.8 75.8 120 73 120H15C12.2 120 10 117.8 10 115V43C10 40.2 12.2 38 15 38ZM15.5 43.5V114.5H72.5V43.5Z"/><path class="k-cut k-line" style="stroke-width:1.5" stroke-dasharray="0 4.06" d="M12.7 40.7H75.3V117.3H12.7Z"/>' +
    '<path d="M16.5 113.5C17 105 23.5 99.5 32 97.5H56C64.5 99.5 71 105 71.5 113.5Z"/><path class="k-cut k-line" style="stroke-width:1.6" d="M33.6 101.5L37.6 113M54.4 101.5L50.4 113"/><path class="k-cut k-line k-soft" style="stroke-width:1.6" d="M24.6 105.5L26.4 113M63.4 105.5L61.6 113"/>' +
    `${both('<path class="k-edge" d="M34.5 54C27.5 51.5 21.5 56.5 20 65C18.4 74.4 19.8 84.6 24.4 89C27.6 92 31.4 88.6 32 83C32.6 77 31.4 72 33 65.5Z"/>')}<path class="k-edge" d="M44 51.5C52.4 51.5 57.6 56.6 58 64C58.2 69 56.4 73 55.6 77.5C54.4 85 50.6 90 44 90S33.6 85 32.4 77.5C31.6 73 29.8 69 30 64C30.4 56.6 35.6 51.5 44 51.5Z"/>` +
    `<g class="k-cut"><g opacity=".3">${both('<path d="M42 51.6C35 52.2 30.4 57 30 64C29.8 68.4 31.2 72 32.1 75.6C36.6 75 40.4 71 41.4 65.6C42.2 61 42 56 42 51.6Z"/>')}</g>${both('<circle cx="37.2" cy="67" r="4"/><path class="k-line" style="stroke-width:1.6" d="M33 61.6Q36.4 58.6 40.2 60.4"/>')}<path d="M39.2 75.4C39.2 73.6 41.2 72.8 44 72.8S48.8 73.6 48.8 75.4C48.8 78 46 80 44 80S39.2 78 39.2 75.4Z"/><path class="k-line" style="stroke-width:1.6" d="M44 80V82.4M37.4 81.6C38 85.4 42.6 86.2 44 82.6C45.4 86.2 50 85.4 50.6 81.6"/></g><circle cx="38.2" cy="67.6" r="2"/><circle cx="51.8" cy="67.6" r="2"/>` +
    `<path class="k-edge" d="M27.4 88.4C23.4 89 22 93.4 24.6 96C25.4 99.8 30 101 32.6 98.8C34.4 102 39 102.6 41.2 99.8C42.6 102.6 45.4 102.6 46.8 99.8C49 102.6 53.6 102 55.4 98.8C58 101 62.6 99.8 63.4 96C66 93.4 64.6 89 60.6 88.4C54 93.4 34 93.4 27.4 88.4Z"/><path class="k-cut k-line k-soft" style="stroke-width:1.3" d="M28.4 92L25.4 95M33 94L32 97.6M38.6 95L38 99M44 95.2V100M49.4 95L50 99M55 94L56 97.6M59.6 92L62.6 95"/>` +
    `<g class="k-cut">${put(44, 107.9, 8.8)}</g>${hat(11, 43, 58, 0.86, -4)}`,
  // a gramophone
  12: (put) =>
    '<g class="k-soft"><path class="k-line" style="stroke-width:1.8" d="M17 92.4V83.6C19.4 84.4 21 86 21 88.6M65.2 58.6V48.6L74 46.4V56.4"/><ellipse cx="15" cy="92.6" rx="2.6" ry="2"/><ellipse cx="63.2" cy="58.8" rx="2.6" ry="2"/><ellipse cx="72" cy="56.6" rx="2.6" ry="2"/></g>' +
    `<path class="k-edge" d="${NECK}"/>` +
    `<g transform="translate(38.6 67) rotate(-16) scale(1 .9)"><path class="k-edge" d="${wavy(20.6, 1.5, 10)}"/><g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.5" d="${Array.from(
      { length: 10 },
      (_, i) => {
        const a = ((i + 0.5) / 10) * Math.PI * 2;
        /** A point on that line, so far from the middle. (Its inner end is a little to the side: the horn goes back there.) */
        const at = (r, by) =>
          `${(Math.sin(a) * r + by).toFixed(1)} ${(-Math.cos(a) * r + by * 0.6).toFixed(1)}`;
        return `M${at(12.6, 1)}L${at(18.4, 0)}`;
      }
    ).join('')}"/><circle cx="1.4" cy=".8" r="10.4"/></g></g>` +
    `${put(39.8, 67.6, 14.5)}` +
    '<path class="k-edge" d="M17.5 97.4C17.5 95.4 25.4 93.8 36 93.8S54.5 95.4 54.5 97.4V99.6H17.5Z"/><path class="k-edge" d="M17 98.4H71C72.4 98.4 73.4 99.4 73.4 100.8V114H14.6V100.8C14.6 99.4 15.6 98.4 17 98.4Z"/><path class="k-edge" d="M12.4 112.8H75.6C76.6 112.8 77.4 113.6 77.4 114.6V119.5H10.6V114.6C10.6 113.6 11.4 112.8 12.4 112.8Z"/>' +
    `<g class="k-cut"><path class="k-line" style="stroke-width:1.9" d="M31.6 103Q35 106.8 38.4 103M49.6 103Q53 106.8 56.4 103"/><path class="k-line" style="stroke-width:1.3" d="M31.8 103.4L30.2 104.8M33.4 105L32.6 106.8M56.2 103.4L57.8 104.8M54.6 105L55.4 106.8"/><path class="k-line" style="stroke-width:1.7" d="M40.8 107.2Q44 109.8 47.2 107.2"/></g>` +
    `<path class="k-edge" style="stroke-width:1.6" d="M72.6 104.8H78.2V98H81V107.6H72.6Z"/><circle class="k-edge" style="stroke-width:1.6" cx="79.6" cy="96.6" r="2.9"/>${hat(12, 35, 53.2, 0.74, -10)}`,
  // the skeleton of the T. rex
  13: (put) =>
    NECKBONES +
    // on its stand
    `<path class="k-edge" d="M14.4 106.4H73.6C74.8 106.4 75.6 107.2 75.6 108.4V119.5H12.4V108.4C12.4 107.2 13.2 106.4 14.4 106.4Z"/><g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.3" d="M17 113H34M54 113H71"/>${put(44, 113, 9.8)}</g>` +
    // its head
    `<g transform="translate(41 72) scale(1.34)"><path d="${TEETH}"/><path class="k-edge" style="stroke-width:1.7" d="${LOWER}"/><path class="k-edge" style="stroke-width:1.7" d="${UPPER}"/><path class="k-cut" d="${NOSTRIL}${CHEEK}${SOCKET}${TEMPLE}${JAW}"/><circle cx="7" cy="-6.4" r="2.3"/></g>${hat(13, 52, 54.9, 0.84, 4)}`,
};

// ---------------- the back ----------------
// a gem with eight sides, cut so that it's the same upside down
const GEM = (() => {
  /** Its i-th corner, this far from the middle. */
  const corner = (i, r) => {
    const a = ((i * 45 + 22.5) * Math.PI) / 180;
    return `${(Math.sin(a) * r).toFixed(2)} ${(-Math.cos(a) * r).toFixed(2)}`;
  };
  const sides = [0, 1, 2, 3, 4, 5, 6, 7].map(
    (i) => `M${corner(i, 3)}L${corner(i, 5.9)}L${corner(i + 1, 5.9)}L${corner(i + 1, 3)}Z`
  );
  /** Those of its sides, in one colour. */
  const some = (list, colour) => `<path d="${list.map((i) => sides[i]).join('')}" fill="${colour}"/>`;
  return `<g stroke="#1b5c4c" stroke-width=".5" stroke-linejoin="round">${some([0, 4], '#37a78c')}${some([1, 2, 5, 6], '#268069')}${some([3, 7], '#8fe6cb')}<path d="M${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => corner(i, 3)).join('L')}Z" fill="#5fcdb0"/></g>`;
})();
// the frame's corner, with its leaf: the upper left one
const GILT =
  '<path d="M5 5H23C20.6 8.6 18.4 11 17 12.6C14.8 15.2 11.4 18.4 5 24Z" fill="#8a5a1c"/><path d="M5 5H20.6C18.4 8.4 16.8 10.4 15.6 11.6C13.4 13.8 10 17 5 21.4Z" fill="#f3c65f"/><path d="M6.6 6.6L13.6 12.4M10.4 6.8C12.4 8.4 14.6 9.2 17 9M6.8 10.4C8.6 12.2 9.4 14.4 9.2 16.8" fill="none" stroke="#9c6a22" stroke-width=".9" stroke-linecap="round"/><circle cx="7.4" cy="7.4" r="1.7" fill="#fff0bd"/>';

export default {
  colours: {
    face: '#33151a',
    ink: '#fbeee2',
    red: '#ff8f78',
    back: '#7c262c',
    line: '#f0c060',
    emblem: '#ecdfb9',
    gold: '#f2c05c',
    edge: '#c08f3f',
  },
  art: {
    letters: { ...letters, bold: 0.4 },
    // with a fossil in them
    pip: (suit, place) => (place === 'middle' ? SUITS[suit] : shape(SOFT, suit)),
    // in a frame, on the wall
    ace: () => FRAME,
    // a hound, a gramophone and the T. rex
    court: (rank, put) => COURTS[rank](put),
    // a nobleman's portrait, in its frame
    back: (c) =>
      back(
        c,
        // the painting: the coat first, as it's the same picture twice and one goes over the other
        '<rect x="13" y="13" width="62" height="102" fill="url(#dark)"/>' +
          twoWay(
            '<path d="M13 64.2V57.4C17 53.6 24 52 31 50.8H57C64 52 71 53.6 75 57.4V64.2Z" fill="#9f2835"/><path d="M13 64.2V57.4C16.4 54.2 21.6 52.6 27.4 51.4C25 55 24.4 59.6 24.8 64.2ZM75 64.2V57.4C71.6 54.2 66.4 52.6 60.6 51.4C63 55 63.6 59.6 63.2 64.2Z" fill="#7a1a26"/><path d="M35 52L39 64.2M53 52L49 64.2" stroke="#f0c060" stroke-width="1.3"/><path d="M29.6 57L30.6 63M58.4 57L57.4 63M18 57.4L18.6 63M70 57.4L69.4 63" stroke="#d9626a" stroke-width="1.4" stroke-linecap="round"/>',
            'coat'
          ) +
          twoWay(
            // the ruff
            `<g transform="translate(46.4 50.4) scale(1 .36)"><path d="${wavy(19.4, 1.1, 22)}" fill="#fbf3df"/></g><path d="${Array.from(
              { length: 17 },
              (_, i) => {
                const a = ((i / 16) * 200 - 10) * (Math.PI / 180);
                return `M${(46.4 + Math.cos(a) * 9).toFixed(1)} ${(49.6 + Math.sin(a) * 2.4).toFixed(1)}L${(46.4 + Math.cos(a) * 18).toFixed(1)} ${(50.4 + Math.sin(a) * 6.1).toFixed(1)}`;
              }
            ).join('')}" stroke="#c4b18a" stroke-width=".8" stroke-linecap="round"/>` +
              // the head
              `<g transform="translate(43.6 31.6) scale(1)"><path d="${TEETH}" fill="#fffaf0"/><path d="${LOWER}" fill="#d3bb84"/><path d="M-19.6 13C-14 14.4-4 14.6 4 13C10 11.8 15 10 21 9.4C20 8 18.6 7.4 17.4 7.6C13.4 8.8 9.4 9.4 5 10.4C1.4 11.2-1.4 11.8-6 12C-10 12.2-14.6 11.7-18.6 11.6C-19.4 11.6-19.8 12.2-19.6 13Z" fill="#efe2bd"/><path d="${UPPER}" fill="#efe2bd"/><path d="M-21.2 0C-15 2.4-6 2.6 1 2.4C7 2.4 14 4 22 3C22.6 4.2 22.7 5.2 22.4 6.4C21.6 9 18.8 9.4 16.6 8C13.8 6.2 11 6.4 7.4 6C4.6 5.7 3.2 4.7 .6 4.6C-6 4.4-12.6 5.6-17.8 5C-20.2 4.7-20.6 2.6-21.2 0Z" fill="#cdb47c"/><path d="${NOSTRIL}${CHEEK}${SOCKET}${TEMPLE}${JAW}" fill="#2a1812"/><circle cx="6.6" cy="-7" r="1.7" fill="#fff6dc"/></g>`,
            'head'
          ) +
          // what he's wearing around the middle: a sash with a gem on it
          '<path d="M13 61.4H75V66.6H13Z" fill="#e3ad48"/><path d="M13 62.4H75M13 65.6H75" stroke="#8a5a1c" stroke-width=".7"/><path d="M12.8 64H75.2" stroke="#fff0bd" stroke-width="1.1" stroke-dasharray="1.2 2.2"/><circle cx="44" cy="64" r="8.2" fill="#8a5a1c"/><circle cx="44" cy="64" r="7.4" fill="#f3c65f"/>' +
          `<g transform="translate(44 64)">${GEM}</g>` +
          // the frame
          '<path fill-rule="evenodd" d="M5 5H83V123H5ZM14.6 14.6V113.4H73.4V14.6Z" fill="url(#gilt)"/><path d="M6.4 6.4H81.6V121.6H6.4Z" fill="none" stroke="#fff0bd" stroke-width=".9" opacity=".8"/><path d="M8.6 8.6H79.4V119.4H8.6Z" fill="none" stroke="#8a5a1c" stroke-width=".8"/><path d="M10.6 10.6H77.4V117.4H10.6Z" fill="none" stroke="#fff0bd" stroke-width="1.5" stroke-linecap="round" pathLength="116" stroke-dasharray="0 1"/><path d="M12.7 12.7H75.3V115.3H12.7Z" fill="none" stroke="#8a5a1c" stroke-width=".8"/><path d="M14.6 14.6H73.4V113.4H14.6Z" fill="none" stroke="#4a2a10" stroke-width="1.4"/>' +
          twoWay(
            `${GILT}<g transform="matrix(-1 0 0 1 88 0)">${GILT}</g><rect x="33.6" y="7" width="20.8" height="6" rx="1.4" fill="#8a5a1c"/><rect x="34.4" y="7.7" width="19.2" height="4.6" rx="1" fill="#fff0bd"/><path d="M37.6 10H50.4" stroke="#8a5a1c" stroke-width="1.1" stroke-linecap="round"/>`,
            'corners'
          ),
        {
          defs: '<radialGradient id="dark" gradientUnits="userSpaceOnUse" cx="44" cy="64" r="62"><stop offset=".3" stop-color="#5a6a58"/><stop offset="1" stop-color="#1c2620"/></radialGradient><linearGradient id="gilt" x2="1" y2="1"><stop stop-color="#e9b650"/><stop offset=".5" stop-color="#d09a3a"/><stop offset="1" stop-color="#e9b650"/></linearGradient>',
        }
      ),
  },
};
