// Fairground: a striped tent seen from above, with awnings along the edge. The court is
// a rubber duck, a horse from the roundabout and the big wheel, and the aces have a
// wheel of their own.
import letters from './letters/circus.js';
import { SOFT, around, back, hat, ribbon, shape, star, twoWay } from './kit.js';

/** Where the i-th of `n` things on a circle is, `r` from its middle: 'x y'. */
const spot = (i, n, r) => {
  const a = (i / n) * Math.PI * 2;
  return `${(Math.sin(a) * r).toFixed(1)} ${(-Math.cos(a) * r).toFixed(1)}`;
};
/** Gondolas hanging from a big wheel around 0,0: `n` of them, `r` from its middle, without the one that's `missing`. */
const gondolas = (n, r, size, missing) =>
  Array.from(
    { length: n },
    (_, i) =>
      i !== missing &&
      `<g transform="translate(${spot(i, n, r)}) scale(${size})"><path d="M-5 1.5H5C5 6 3 8 0 8S-5 6-5 1.5Z"/><path d="M-5.5-1.5C-5-5-2.5-6 0-6S5-5 5.5-1.5Z"/><path class="k-line" style="stroke-width:1" d="M-4.5-1.5V1.5M4.5-1.5V1.5"/></g>`
  )
    .filter(Boolean)
    .join('');
const SPOKES = Array.from({ length: 12 }, (_, i) => `M0 0L${spot(i, 12, 24.5)}`).join('');
const HORSE_TAIL = ribbon([
  [67, 80, 3],
  [77, 84, 5],
  [80, 95, 5],
  [75.5, 105, 3.5],
  [79.5, 113, 0.8],
]);

const COURTS = {
  // a rubber duck
  11: (put) =>
    '<path class="k-line k-soft" style="stroke-width:2.2" d="M9.5 112q5.5-4.5 11 0t11.5 0 11.5 0 11.5 0 11.5 0 11.5 0M15 118q5.5-4.5 11 0t11.5 0 11.5 0 11.5 0 11.5 0"/>' +
    '<path d="M13 92C13 87.5 17 85 23 86.5L40 88C50 89.5 58 85.5 64 79.5C67.5 76 72 73.5 77.5 74C80.5 86 77 99 67.5 105.5C57 112.5 32 112.5 21.5 106C15 102 12.5 97 13 92Z"/><circle class="k-edge" cx="31.5" cy="74" r="16.5"/><g class="k-gold"><path class="k-edge" style="stroke-width:1.6" fill="currentColor" d="M20 72.5C14.5 68.5 8.5 70.5 6.5 74.5C8 76 10 76.5 11.5 76.5C9.5 77.5 9 79 9.5 80.5C14 82 19 81 21.5 78Z"/></g>' +
    `<g class="k-cut"><circle cx="27.5" cy="69.5" r="3.7"/><path class="k-line k-soft" style="stroke-width:2" d="M61 92.5C66.5 92 70 89 72 84.5M60 98C65.5 97.5 69.5 95 72 91"/><circle class="k-soft" cx="33" cy="79" r="2.9"/>${put(45, 99, 15)}</g><circle cx="26.5" cy="69" r="1.6"/>${hat(11, 32.5, 61.5, 0.86, 4)}`,
  // a horse from the roundabout
  12: (put) =>
    '<g class="k-gold"><path class="k-line" style="stroke-width:3.4" d="M52 40.5V118.5"/><circle cx="52" cy="40.5" r="2.9" fill="currentColor"/></g>' +
    `<path d="${HORSE_TAIL}"/><path class="k-soft" d="M57 100L53.5 109.5L58 118.5H52L47.5 110L48.5 100ZM37.5 101L42.5 110L38.5 118.5L33.5 116L36 110L31.5 102Z"/>` +
    '<path class="k-edge" d="M28.5 49.5L33 56.5C40 61 44.5 68.5 46 76C52.5 79 60.5 76 66 78.5C72.5 81.5 74 88.5 72.5 94.5L78 105.5L72 118.5H65.5L70.5 106.5L63.5 99C56.5 102.5 46.5 103.5 39 102.5L34.5 107L25.5 107.5L22 115.5L16 113.5L19.5 102.5L28.5 100.5C25.5 95.5 25 90 26 84.5L16.5 84C12 83.5 9.5 80.5 10.5 76.5L22 58.5L26.5 55.5Z"/>' +
    '<path class="k-edge" style="stroke-width:1.6" d="M32.5 55.5C38 53.5 43 56.5 43.5 61C48.5 61.5 51.5 65.5 50.5 69.5C54 71 55 74.5 53.5 78L45 76.5C43 68 39 61.5 32.5 57.5Z"/>' +
    `<g class="k-cut"><path d="M46.5 77.5C53 80.5 61 78 66.5 78.5C68.5 85.5 66.5 92 60 95.5C51.5 95.5 46 88 46.5 77.5Z"/><path class="k-line" style="stroke-width:1.5" d="M17.5 66.5L23.5 73.5L31.5 67.5M23.5 73.5L13.5 81M29.5 92C35 94.5 42 93 47 88.5"/><circle cx="24" cy="65.5" r="2.5"/><path class="k-line" style="stroke-width:1.1" d="M22 63.8L19.8 63M23.3 62.9L22 61"/></g><circle cx="23.5" cy="65.9" r="1.1"/>${put(57, 86, 11.5)}${hat(12, 28.5, 56.5, 0.56, -20)}`,
  // the big wheel
  13: (put) =>
    `<path class="k-line" style="stroke-width:3.4" d="M41 88L27 118.5M47 88L61 118.5M20.5 118.5H67.5"/><g transform="translate(44 81.5)"><circle class="k-line" style="stroke-width:2.8" r="25"/><path class="k-line k-soft" style="stroke-width:1.4" d="${SPOKES}"/>${gondolas(10, 27.5, 0.86, 5)}<circle class="k-edge" r="15"/></g>` +
    '<g class="k-cut"><circle cx="38" cy="79" r="3"/><circle cx="50" cy="79" r="3"/><path class="k-line" d="M38.5 86Q44 91.5 49.5 86"/></g><circle cx="38.8" cy="78.2" r="1.2"/><circle cx="50.8" cy="78.2" r="1.2"/>' +
    `<circle class="k-edge" cx="44" cy="110" r="10"/><circle class="k-cut" fill="currentColor" cx="44" cy="110" r="8.6"/>${put(44, 110, 11.5)}${hat(13, 44, 57, 0.85)}`,
};

// ---------------- the back ----------------
const [TEAL, CREAM, PINK, SUN] = ['#0b8f99', '#fff4e2', '#f0557f', '#ffc83d'];
const STRIPES = 20;
/** Every other stripe of the tent, `r` from its middle to its edge. */
const tent = (r) =>
  Array.from(
    { length: STRIPES / 2 },
    (_, i) => `M0 0L${spot(i * 2 - 0.5, STRIPES, r)}L${spot(i * 2 + 0.5, STRIPES, r)}Z`
  ).join('');
const AWNING = Array.from(
  { length: 11 },
  (_, i) =>
    `<path d="M${4 + i * 8 - 4} 3H${4 + i * 8 + 4}V11A4 3.9 0 0 1 ${4 + i * 8 - 4} 11Z" fill="${i % 2 ? CREAM : TEAL}" stroke="${TEAL}" stroke-width=".8"/>`
).join('');

export default {
  colours: { red: '#d92f55', back: PINK, line: CREAM, emblem: SUN, gold: '#efa520' },
  art: {
    letters,
    // soft ones
    pip: (suit) => shape(SOFT, suit),
    // a big wheel
    ace: () =>
      `<g opacity=".5"><circle class="k-line" style="stroke-width:1.7" r="28.5"/><circle class="k-line" style="stroke-width:1" r="25.2"/>${gondolas(8, 30, 0.8)}</g>`,
    // a rubber duck, a horse and the big wheel
    court: (rank, put) => COURTS[rank](put),
    // the tent, with lights around it, and an awning along the edge
    back: (c) =>
      back(
        c,
        `<g transform="translate(44 64)"><path d="${tent(82)}" fill="${CREAM}"/><circle r="31" fill="none" stroke="${TEAL}" stroke-width="4.6"/><g fill="${SUN}">${around(16, '<circle cy="-31" r="1.5"/>')}</g></g>` +
          twoWay(
            `${AWNING}<path d="M4 5.8H84" stroke="${SUN}" stroke-width="2.2" stroke-linecap="round" stroke-dasharray=".1 4"/>`
          ) +
          `<g transform="translate(44 64)"><circle r="16" fill="${TEAL}"/><circle r="13.8" fill="none" stroke="${CREAM}" stroke-width="1"/><path d="${star(10, 12, 7)}" fill="${SUN}"/><path d="${star(10, 7.5, 4.5, 18)}" fill="${PINK}"/><circle r="2.6" fill="${CREAM}"/></g>`
      ),
  },
};
