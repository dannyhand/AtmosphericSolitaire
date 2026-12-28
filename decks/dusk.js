// Dusk: the observatory on its hill, with the village below, under stars that have left their
// trails. The court is a street lamp, a telescope and the observatory, the moon and a star
// are cut out of the suits, and the stars go around the aces.
import letters from './letters/twilight.js';
import { SOFT, back, both, hat, shape, stamp, star, twoWay } from './kit.js';

/** The new moon around x, y, open to the upper right: a closed path. */
const crescent = (x, y, r) => {
  /** Part of a circle, from one direction to another (in degrees, from the top to the right). */
  const arc = (cx, cy, far, from, to) =>
    Array.from({ length: 15 }, (_, i) => {
      const a = ((from + ((to - from) * i) / 14) * Math.PI) / 180;
      return `${(cx + Math.sin(a) * far).toFixed(1)} ${(cy - Math.cos(a) * far).toFixed(1)}`;
    });
  return `M${[...arc(x, y, r, 0, -270), ...arc(x + r * 0.42, y - r * 0.42, r * 0.71, 125, 325)].join('L')}Z`;
};
// the suits, with the moon and a star cut out of them
const SUITS = SOFT.map((d, suit) => {
  const [x, y, r] = [
    [-0.7, 1, 5.2],
    [-0.7, -1.2, 6.2],
    [-0.7, 2.6, 6],
    [-0.5, 1.2, 5],
  ][suit];
  return d + crescent(x, y, r) + stamp(star(5, r * 0.42, r * 0.18), x + r * 0.5, y - r * 0.44);
});
/** The way of a star around 0,0, from one direction to another, with the star at its end. */
const trail = (r, from, to) => {
  const [a, b] = [from, to].map((deg) => (deg * Math.PI) / 180);
  /** A point of its way. */
  const at = (t) => `${(Math.sin(t) * r).toFixed(1)} ${(-Math.cos(t) * r).toFixed(1)}`;
  return [`M${at(a)}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${at(b)}`, `M${at(b)}h.01`];
};
const NIGHT = [
  [26, 8, 74],
  [26, 128, 176],
  [26, 214, 300],
  [29.5, 52, 116],
  [29.5, 158, 232],
  [29.5, 282, 372],
  [33, 20, 70],
  [33, 110, 150],
  [33, 188, 262],
  [33, 300, 342],
  [36.3, 76, 106],
  [36.3, 160, 184],
  [36.3, 270, 296],
].map((t) => trail(...t));

// ---------------- the court ----------------
const SPARK = [
  [77, 46, 4.5],
  [79, 90, 3.5],
  [10, 66, 4],
]
  .map(([x, y, r]) => stamp(star(4, r, r * 0.28), x, y))
  .join('');
const COURTS = {
  // a street lamp
  11: (put) =>
    `<g class="k-gold">${both('<path d="M15 64L7.5 59.5M13.5 74.5L4.5 73.5M16 85L8.5 89.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>')}</g>` +
    `<path d="M41 92H47V112H41Z"/><path d="M33 119.5V116C36.5 116 39.5 113.5 40 110H48C48.5 113.5 51.5 116 55 116V119.5Z"/><path d="M33 97.5H55V100.5H33Z"/>${both('<circle cx="32.5" cy="99" r="2.5"/>')}` +
    '<path class="k-edge" d="M22.5 62H65.5L57.5 94H30.5Z"/><path class="k-edge" d="M17.5 63.5C22 57 32 52.5 44 52.5S66 57 70.5 63.5Z"/>' +
    `<g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.5" d="M27 66.5L33.3 91H54.7L61 66.5Z"/>${both('<circle cx="37" cy="71.5" r="3.1"/>')}<path class="k-line" style="stroke-width:1.8" d="M40 76Q44 79.5 48 76"/>${put(44, 84.7, 10)}</g><circle cx="38" cy="70.5" r="1.1"/><circle cx="52" cy="70.5" r="1.1"/>${hat(11, 44, 56.2, 0.78, -3)}`,
  // a telescope
  12: (put) =>
    `<g class="k-gold"><path fill="currentColor" d="${SPARK}"/></g><path class="k-soft" opacity=".6" d="M43 90L64 119.5H22Z"/><path class="k-line" style="stroke-width:3.2" d="M43 90L23.5 118M43 90L62.5 118"/>${put(43, 109.5, 14.5)}` +
    '<g transform="translate(43 78) rotate(-27)"><path class="k-edge" d="M-42-6.5H-37V6.5H-42Z"/><path class="k-edge" d="M-38-5H-27V5H-38Z"/><path class="k-edge" d="M-29-9.5H28V9.5H-29Z"/><path class="k-edge" d="M26-12.5H33C34-12.5 34.5-12 34.5-11V11C34.5 12 34 12.5 33 12.5H26Z"/>' +
    `<g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.5" d="M-23-9V9M-19.5-9V9M29.5-12V12"/><path class="k-line" style="stroke-width:2.2" d="M-10-2Q-5.5 2.5-1-2M10-2Q14.5 2.5 19-2"/><path class="k-line" style="stroke-width:1.4" d="M-9.7-1.5L-11.9 .2M-7.5 .4L-8.7 2.7M18.7-1.5L20.9 .2M16.5 .4L17.7 2.7"/><path class="k-line" style="stroke-width:1.7" d="M1.5 4Q4.5 6.3 7.5 4"/></g>${hat(12, 4, -7.5, 0.84)}</g><circle class="k-edge" cx="43" cy="91" r="4.5"/>`,
  // the observatory
  13: (put) =>
    '<path class="k-soft" d="M4 119.5C13 111.5 27 109 44 109S75 111.5 84 119.5Z"/><path class="k-edge" d="M24.5 74L10.5 55L17 50.2L32 68.5Z"/><path class="k-edge" d="M8 56.5L18.5 48.7L20.5 51.4L10 59.2Z"/>' +
    '<path class="k-edge" d="M19 88H69V112C69 113.5 68 114.5 66.5 114.5H21.5C20 114.5 19 113.5 19 112Z"/><path class="k-edge" d="M44 57C59 57 71 69 71 84.5H17C17 69 29 57 44 57Z"/><path class="k-edge" d="M15.5 84H72.5C73.5 84 74 84.5 74 85.5V89C74 90 73.5 90.5 72.5 90.5H15.5C14.5 90.5 14 90 14 89V85.5C14 84.5 14.5 84 15.5 84Z"/>' +
    `<g class="k-cut"><circle cx="35" cy="71.5" r="4.2"/><circle cx="53" cy="71.5" r="4.2"/><path d="M44 80.3C41 76.7 33.5 77 28.5 82.5C34 86 41 85.5 44 82.9C47 85.5 54 86 59.5 82.5C54.5 77 47 76.7 44 80.3Z"/><path d="M35.5 114.5V103C35.5 97.8 39.3 94.5 44 94.5S52.5 97.8 52.5 103V114.5Z"/>${both('<path d="M23.5 97H30V104H23.5Z"/>')}</g><circle cx="35.8" cy="72" r="2.2"/><circle cx="52.2" cy="72" r="2.2"/>${put(44, 105.5, 12)}${hat(13, 44, 59.5, 0.94)}`,
};

// ---------------- the back ----------------
const TRAILS = [
  [9, 20, 130],
  [12.5, 80, 170],
  [16, -20, 88],
  [19.5, 60, 176],
  [23, 6, 92],
  [26.5, 88, 180],
  [30, 30, 118],
  [34, 70, 150],
  [38, 20, 74],
]
  .map((t) => trail(...t))
  .reduce(([lines, stars], [line, end]) => [lines + line, stars + end], ['', '']);
/** A house of the village: its foot, how wide and how high, and where its windows are. */
const house = (x, y, w, h, windows) =>
  `<path d="M${x} ${y}V${y - h}H${x - 1}L${x + w / 2} ${y - h - w * 0.4}L${x + w + 1} ${y - h}H${x + w}V${y}Z" fill="#141b33"/><path d="${windows.map((at) => `M${x + at} ${y - h + 1.8}h2v2.6h-2z`).join('')}" fill="#ffcf5c"/>`;

export default {
  colours: {
    face: '#28314d',
    ink: '#eef2fc',
    red: '#ff968a',
    back: '#27325a',
    line: '#8fb0ff',
    emblem: '#ffcf5c',
    gold: '#ffcf5c',
    edge: '#7f97d0',
  },
  art: {
    letters: { ...letters, bold: 1.1 },
    // the moon and a star
    pip: (suit, place) =>
      place === 'court' ? shape(SOFT, suit) : `<path class="pip" fill-rule="evenodd" d="${SUITS[suit]}"/>`,
    // the stars on their way
    ace: () =>
      `<path class="k-line" opacity=".5" style="stroke-width:1.3" d="${NIGHT.map((t) => t[0]).join('')}"/><path class="k-line" opacity=".9" style="stroke-width:2.5" d="${NIGHT.map((t) => t[1]).join('')}"/>`,
    // a street lamp, a telescope and the observatory
    court: (rank, put) => COURTS[rank](put),
    // the hill, twice
    back: (c) =>
      back(
        c,
        twoWay('<rect x="3" y="64" width="82" height="62" fill="url(#sky)"/>', 'evening') +
          twoWay(
            `<g transform="translate(44 64)" fill="none" stroke-linecap="round"><path d="${TRAILS[0]}" stroke="#a9c0ff" stroke-width=".9" opacity=".65"/><path d="${TRAILS[1]}" stroke="#fff" stroke-width="1.7"/></g>`,
            'trails'
          ) +
          `<g transform="translate(44 64)"><circle r="5.5" fill="#ffcf5c" opacity=".25"/><path d="${star(8, 5.5, 2)}" fill="#ffe39a"/></g>` +
          twoWay(
            '<path d="M3 104C14 95 24 97 34 101C48 92 66 88 85 101V126H3Z" fill="#7a5a86" opacity=".7"/><path d="M3 111C16 106 26 99 40 97.5C52 97 64 104 85 112V126H3Z" fill="#26304f"/>' +
              '<path d="M43 97.5C46 103 38 107 45 113" fill="none" stroke="#4a5884" stroke-width="1.8" stroke-linecap="round"/>' +
              // the observatory
              '<path d="M28.5 90L22 81L25 78.8L31.5 87Z" fill="#8fa2cc"/><path d="M28 97.5V91H50V97.5Z" fill="#aab9dd"/><path d="M29 91C29 84.5 33.5 80.5 39 80.5S49 84.5 49 91Z" fill="#dfe7f8"/><path d="M39 80.5C44.5 80.5 49 84.5 49 91H43C43 86.5 41.5 83 39 80.5Z" fill="#b4c3e6"/><path d="M34 81.7C31 84 30.3 87.5 30.2 91H33.5C33.5 87.5 34.5 84 37 80.7Z" fill="#ffd676"/><path d="M27 90.3H51V91.8H27Z" fill="#8093bf"/><path d="M37.2 97.5V93.8H40.8V97.5ZM45 93.5H47.5V95.5H45Z" fill="#ffd676"/>' +
              // the pines
              '<path d="M56 103L59 93L62 103ZM61.5 105L65 94L68.5 105ZM13 108L16 98.5L19 108ZM18.5 105.5L21 97L23.5 105.5Z" fill="#182140"/>' +
              // the village
              '<path d="M3 113C20 109.5 34 113 48 112C62 111 74 113 85 111V126H3Z" fill="#1d2542"/>' +
              [
                [7, 118, 8, 5, [1.2, 4.8]],
                [19.5, 117, 7, 4.5, [2.5]],
                [30, 118.5, 9, 5, [1.5, 5.5]],
                [43, 117, 7, 4.5, [2.5]],
                [53, 118.5, 9, 5, [1.5, 5.5]],
                [66, 117.5, 7, 4.5, [2.5]],
                [76, 118.5, 8, 5, [1.2, 4.8]],
              ]
                .map((h) => house(...h))
                .join('') +
              '<path d="M3 119H85V126H3Z" fill="#141b33"/><path d="M12 121.5h.1M25 121h.1M37 121.7h.1M50 121h.1M61 121.7h.1M73 121h.1" stroke="#ffcf5c" stroke-width="1.3" stroke-linecap="round"/>',
            'hill'
          ),
        {
          defs: '<linearGradient id="sky" gradientUnits="userSpaceOnUse" x1="0" y1="64" x2="0" y2="104"><stop stop-color="#2b3a72"/><stop offset=".5" stop-color="#66589a"/><stop offset="1" stop-color="#f2a673"/></linearGradient>',
        }
      ),
  },
};
