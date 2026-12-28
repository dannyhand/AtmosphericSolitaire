// Autumn: two foxes asleep around each other among the leaves. The court is a
// hedgehog, a fox and a turkey, and maple leaves go around the aces.
import letters from './letters/warm.js';
import { SOFT, around, back, hat, ribbon, shape, stamp, twoWay } from './kit.js';

// a maple leaf with its stem, about 15 high around 0,0
const LEAF =
  'M0 -8L1.7 -4.8L3.8 -5.8L3.2 -2L6.5 -3.6L5.9 -1.2L8 -.1L3.5 3L4 4.8L.6 4.3L.5 8.5L-.5 8.5L-.6 4.3L-4 4.8L-3.5 3L-8 -.1L-5.9 -1.2L-6.5 -3.6L-3.2 -2L-3.8 -5.8L-1.7 -4.8Z';
// eight maple leaves around an ace
const WREATH = [0, 1, 2, 3, 4, 5, 6, 7]
  .map((i) => {
    const a = (i * Math.PI) / 4;
    return stamp(LEAF, Math.sin(a) * 29.5, -Math.cos(a) * 29.5, i * 45 + 70, 0.86);
  })
  .join('');
const BERRIES = around(8, '<circle cy="-30" r="1.5" transform="rotate(22.5)"/>');

// the hedgehog's spines: a jagged edge over its back
const SPINES = Array.from({ length: 27 }, (_, i) => {
  const a = ((-58 + i * 6.6) * Math.PI) / 180;
  const far = i % 2 ? 23.5 : 31;
  return `${(50 + Math.sin(a) * far * 1.03).toFixed(1)} ${(93 - Math.cos(a) * far).toFixed(1)}`;
}).join('L');
// the turkey's tail: feathers in a fan
const FEATHERS = [-84, -63, -42, -21, 0, 21, 42, 63, 84];
/** How long the feather at this angle is: the ones in the middle are the longest. */
const long = (deg) => +(1.05 + 0.28 * Math.cos((deg * Math.PI) / 180)).toFixed(2);
const FEATHER = 'M0 0C-3 -10 -7.5 -22 -6 -31C-5 -36.5 5 -36.5 6 -31C7.5 -22 3 -10 0 0Z';
const COURTS = {
  // a hedgehog
  11: (put) =>
    `<path d="M${SPINES}L70 113L30 112Z"/>` +
    '<ellipse class="k-edge" cx="60" cy="114.5" rx="7.5" ry="4"/><path class="k-edge" d="M37 76.5C28 79.5 18 88 10.5 96.5C8.5 99 10.5 101.5 14 101.5C17.5 108.5 26 114.5 38 115.5C46 116 52 114 53 110.5C47.5 106.5 44 98 43.5 88C43 81.5 41 77 37 76.5Z"/><ellipse class="k-edge" cx="37" cy="115.5" rx="7.5" ry="3.8"/>' +
    '<g class="k-cut"><path class="k-line k-soft" d="M33 88.5C31.5 83.5 35 80 38.5 82.5"/><circle cx="24.5" cy="91.5" r="2.7"/><circle cx="11.8" cy="98" r="2.7"/><path class="k-line" style="stroke-width:1.6" d="M15.5 101.5Q20 103.5 24 101"/>' +
    `${put(59.5, 91, 18)}</g><circle cx="25.3" cy="90.7" r="1"/><path class="k-gold" fill="currentColor" d="${stamp(LEAF, 66.5, 65.5, 24, 0.9)}"/>${hat(11, 31, 77, 0.85, -24)}`,
  // a fox
  12: (put) =>
    `<path d="${ribbon([
      [46, 112, 6],
      [62, 111, 9],
      [74, 101, 10],
      [77, 86, 8.5],
      [73, 74, 5],
      [70, 67, 0.5],
    ])}"/><path class="k-cut k-soft" d="M70 67C68 73 67.5 79 69 84.5C73.5 82.5 80 83 85 86.5C86 79 80 71.5 70 67Z"/>` +
    '<path class="k-edge" d="M28 92C22 101 21 112 25 118H57C61 112 60 101 54 92Z"/>' +
    '<path class="k-edge" d="M41 100C32 98 20 91.5 13.5 82.5C17.5 78 19.5 74.5 19.5 69L17 47.5L33.5 58.5C38 57 44 57 48.5 58.5L65 47.5L62.5 69C62.5 74.5 64.5 78 68.5 82.5C62 91.5 50 98 41 100Z"/>' +
    '<g class="k-cut"><path class="k-soft" d="M41 99.5C32 97.5 21 91.5 14.5 82.8C24 81 33 84.5 37 90.5ZM41 99.5C50 97.5 61 91.5 67.5 82.8C58 81 49 84.5 45 90.5ZM21 53.5L30.5 60C26.5 62 23.5 65 22.5 68.5ZM61 53.5L51.5 60C55.5 62 58.5 65 59.5 68.5Z"/>' +
    '<circle cx="32" cy="75.5" r="3.3"/><circle cx="50" cy="75.5" r="3.3"/><path class="k-line" style="stroke-width:1.2" d="M29.5 73.8L27 72.2M30.8 72.3L29.3 70M52.5 73.8L55 72.2M51.2 72.3L52.7 70"/><path d="M37.5 94.5H44.5C44.5 97.5 42.5 100 41 100S37.5 97.5 37.5 94.5Z"/>' +
    `${put(41, 109.3, 12.5)}</g><circle cx="33" cy="74.4" r="1.2"/><circle cx="51" cy="74.4" r="1.2"/>${hat(12, 41, 60.5, 0.86)}`,
  // a turkey
  13: (put) =>
    FEATHERS.map(
      (deg, i) =>
        `<g transform="translate(44 97) rotate(${deg}) scale(1.08 ${long(deg)})"${i % 2 ? '' : ' class="k-soft"'}><path d="${FEATHER}"/></g>`
    ).join('') +
    `<path class="k-cut k-line" style="stroke-width:1.8" opacity=".75" d="${FEATHERS.map((deg) => stamp(`M-3.8 ${-28.5 * long(deg)}C-2 ${-25 * long(deg)} 2 ${-25 * long(deg)} 3.8 ${-28.5 * long(deg)}`, 44, 97, deg)).join('')}"/>` +
    '<path class="k-gold k-line" style="stroke-width:2.2" d="M37 115V119.5M33.5 119.5H40.5M51 115V119.5M47.5 119.5H54.5"/><path class="k-edge" d="M44 80C57 80 64.5 89 64 100C63.5 110.5 55 116.5 44 116.5S24.5 110.5 24 100C23.5 89 31 80 44 80Z"/>' +
    '<path class="k-edge" d="M44 60C50.5 60 54.5 64.5 54.5 70.5C54.5 77 51.5 80 51.5 86C49 89 39 89 36.5 86C36.5 80 33.5 77 33.5 70.5C33.5 64.5 37.5 60 44 60Z"/>' +
    '<path class="k-cut k-line k-soft" style="stroke-width:1.7" d="M29.5 96C30 103 33.5 108 38 110.5M58.5 96C58 103 54.5 108 50 110.5"/><g class="k-cut"><circle cx="39.5" cy="69.5" r="2.3"/><circle cx="48.5" cy="69.5" r="2.3"/><path d="M42.5 77.5C41.5 81 41.5 84.5 43.5 86.5C46 85.5 46.5 81 45.5 77.5Z"/></g><path class="k-gold k-edge" fill="currentColor" style="stroke-width:1.5" d="M40.5 73.5H47.5L44 79.5Z"/><circle cx="40.2" cy="68.8" r=".8"/><circle cx="49.2" cy="68.8" r=".8"/>' +
    `<g class="k-cut">${put(44, 101.5, 16)}</g>${hat(13, 44, 62.5, 0.66)}`,
};

// a sleeping fox for the back: half of a ring around 44,64, its head on the left. The tail
// goes over the other one's nose, so the heads are a layer of their own.
const FUR = ribbon([
  [25, 70, 9],
  [21, 57, 10.5],
  [28, 44, 11.5],
  [43, 38.5, 12],
  [58, 43.5, 11],
  [66, 53, 8.5],
  [70, 62, 6.5],
]);
const TAIL = ribbon([
  [55, 40, 0.5],
  [63, 45.5, 5],
  [70, 54, 7.5],
  [73.5, 65, 7.3],
  [70.5, 78, 6.3],
  [62, 87.5, 4.2],
  [55, 91, 0.4],
]);
const TIP = ribbon([
  [71.5, 75.5, 6.6],
  [67, 83.5, 5.4],
  [60, 89.2, 3],
  [55, 91, 0.4],
]);
const HEAD =
  '<g transform="translate(29.5 71) rotate(14)"><path d="M-11.5-5L-11.5-17.5L-2.5-9.5ZM11.5-5L11.5-17.5L2.5-9.5Z" fill="#ef7f35"/><path d="M-9.8-8.5L-9.8-14L-5.5-10ZM9.8-8.5L9.8-14L5.5-10Z" fill="#8f3a17"/><path d="M0 12.5C-6 11-12.5 6.5-15 .5C-12-2.5-11.5-5-11-8C-7-11.5 7-11.5 11-8C11.5-5 12-2.5 15 .5C12.5 6.5 6 11 0 12.5Z" fill="#ef7f35"/>' +
  '<path d="M0 12.3C-6 11-12 6.5-14.6 .8C-9-1-3.5 1.5-1.5 6.5ZM0 12.3C6 11 12 6.5 14.6 .8C9-1 3.5 1.5 1.5 6.5Z" fill="#ffe9cc"/><path d="M-9-2Q-6.2 .5-3.5-1.5M9-2Q6.2 .5 3.5-1.5" fill="none" stroke="#3a1c12" stroke-width="1.3" stroke-linecap="round"/><ellipse cy="10.8" rx="2.5" ry="1.9" fill="#3a1c12"/></g>';
/** A leaf for the back in this colour. */
const leaf = (x, y, deg, size, colour) => `<path d="${stamp(LEAF, x, y, deg, size)}" fill="${colour}"/>`;

export default {
  colours: {
    face: '#46281b',
    red: '#ff8d74',
    back: '#6a2d18',
    line: '#f5a742',
    emblem: '#a8d08d',
    gold: '#ffc857',
    edge: '#93674f',
  },
  art: {
    letters,
    // soft ones
    pip: (suit) => shape(SOFT, suit),
    // a wreath of maple leaves
    ace: () => `<g opacity=".55"><path d="${WREATH}"/>${BERRIES}</g>`,
    // a hedgehog, a fox and a turkey
    court: (rank, put) => COURTS[rank](put),
    // two foxes asleep among the leaves
    back: (c) =>
      back(
        c,
        twoWay(
          leaf(18, 17, -30, 1.3, '#d9482b') +
            leaf(38, 14, 20, 0.9, '#f2a93b') +
            leaf(57, 18, -12, 1.15, '#e8712f') +
            leaf(74, 13, 40, 1.05, '#f6c453') +
            leaf(12, 35, 60, 0.85, '#e8712f') +
            leaf(77, 32, -45, 0.95, '#d9482b') +
            leaf(28, 27, 85, 0.55, '#f6c453') +
            leaf(68, 25, 120, 0.55, '#c9862f'),
          'leaves'
        ) +
          '<circle cx="44" cy="64" r="35.5" fill="#4a2114"/>' +
          twoWay(
            `<path d="${FUR}" fill="#e8712f"/><path d="M24 47C28 39.5 36 34 45 34" fill="none" stroke="#ffa65c" stroke-width="2" stroke-linecap="round" opacity=".7"/>`,
            'furs'
          ) +
          twoWay(`<path d="${TAIL}" fill="#cf5a22"/><path d="${TIP}" fill="#ffe9cc"/>`, 'tails') +
          twoWay(HEAD, 'heads') +
          '<rect x="7.5" y="7.5" width="73" height="113" rx="3" fill="none" stroke="#ffc857" stroke-opacity=".7" stroke-width=".9"/>',
        {
          field: 'url(#floor)',
          defs: '<radialGradient id="floor" gradientUnits="userSpaceOnUse" cx="44" cy="64" r="70"><stop stop-color="#8f4322"/><stop offset="1" stop-color="#51230f"/></radialGradient>',
        }
      ),
  },
};
