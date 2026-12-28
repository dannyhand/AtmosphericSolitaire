// Greenhouse: orchids and great leaves in front of an arched window. The court is a cactus, an
// orchid and a flytrap, the suits are cut in like the leaves of a monstera, and ferns uncurl
// around the aces.
import letters from './letters/grown.js';
import { SOFT, around, back, both, hat, outline, round, shape, twoWay, within } from './kit.js';

// ---------------- the suits and the aces ----------------
// how the right half of each is cut in, from the edge inwards, and the holes along its rib
const CUTS = [
  {
    cuts: [
      [13, -9.9, 4.8, -5.3],
      [15, -1.3, 6.3, 0.5],
      [13, 10, 4.5, 6.3],
    ],
    holes: [
      [2.5, -8.3],
      [2.7, -1.8],
      [2.5, 3.8],
    ],
    rib: -9.5,
  },
  {
    cuts: [
      [17, -8.2, 8.5, -6],
      [17, 1.5, 7.5, 1.5],
      [14, 11.5, 5, 7],
    ],
    holes: [
      [4, -9],
      [3.2, -2],
      [2.6, 4.2],
    ],
    rib: -5.5,
  },
  {
    cuts: [
      [13, -10, 5.3, -5.3],
      [17, -0.9, 8, 0.3],
      [17, 7.8, 8.5, 5.3],
    ],
    holes: [
      [2.4, -8.7],
      [3, -2],
      [3.4, 3.3],
    ],
    rib: -11,
  },
  {
    cuts: [
      [11, -10, 3.8, -8.9],
      [17, 0.5, 9.5, 1.4],
      [15, 10, 8.3, 5.6],
    ],
    holes: [
      [2.9, 0.8],
      [2.6, -4.7],
    ],
    rib: -11.5,
  },
];
// the suits, with the cuts and the holes that the leaves of a monstera have
const SUITS = SOFT.map((d, suit) => {
  const { cuts, holes, rib } = CUTS[suit];
  // both sides, in short steps, of which only those inside the suit count
  const lines = [1, -1].flatMap((side) =>
    cuts.map(([x, y, to, down]) =>
      Array.from({ length: 25 }, (_, i) => [side * (x + ((to - x) * i) / 24), y + ((down - y) * i) / 24])
    )
  );
  return `<path class="k-line" style="stroke-width:1.6" d="${within(outline(d, 12), lines)}"/><path class="k-line" style="stroke-width:.8" d="M0 ${rib}V13"/><path d="${holes.map(([x, y]) => round(x, y, 0.85) + round(-x, y, 0.85)).join('')}"/>`;
});
const FERN =
  'M0-24.5C-.3-28 .2-30.8 1.5-33C3.3-36.5-2.3-38-3.2-34.8C-3.7-32.6-1-31.8-.5-33.7M-.1-26.5L2.3-27.7M-.1-28.5L-2.3-29.8M.4-30.3L2.7-31.2';

// ---------------- the court ----------------
// the flytrap's, along both of its jaws: from where, and how long they are to the right and down
const TEETH = [
  [28, 77.5, 2.5, 8],
  [36, 75, 2.5, 9.5],
  [44, 73, 3, 10.5],
  [52, 71.7, 3.5, 11],
  [60, 70.8, 4.5, 11],
  [68, 70.3, 5.5, 10],
  [32, 84.5, 1.5, -6.5],
  [40, 85.5, 2.5, -8.5],
  [48, 87, 3.5, -9.5],
  [56, 89.5, 4.5, -10],
  [64, 92.5, 5.5, -10],
  [71, 96, 7, -8],
]
  .map(
    ([x, y, right, down]) =>
      `M${x - 1.9} ${y - Math.sign(down)}L${x + right} ${y + down}L${x + 1.9} ${y - Math.sign(down) * 0.5}Z`
  )
  .join('');
const COURTS = {
  // a cactus
  11: (put) =>
    `<path class="k-line k-edge" style="stroke-width:13.5" d="M34 90H20V76M54 84H68V70"/><path class="k-line" style="stroke-width:10" d="M34 90H20V76M54 84H68V70"/><path class="k-edge" d="M44 57C52 57 57.5 63 57.5 71V102H30.5V71C30.5 63 36 57 44 57Z"/><path class="k-line" style="stroke-width:10" d="M34 90H27M54 84H61"/>` +
    '<path class="k-edge" d="M29.5 102H58.5L55.5 118C55.3 119 54.5 119.5 53.5 119.5H34.5C33.5 119.5 32.7 119 32.5 118Z"/><path class="k-edge" d="M27 97.5H61C62 97.5 62.5 98 62.5 99V103.5C62.5 104.5 62 105 61 105H27C26 105 25.5 104.5 25.5 103.5V99C25.5 98 26 97.5 27 97.5Z"/>' +
    `<g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.3" d="M36 89V94.5M44 88V94.5M52 89V94.5M20 74V86M68 68V80"/><path class="k-line" style="stroke-width:1.3" d="M32.7 70L34.7 71.5M32.7 83L34.7 84.5M55.3 70L53.3 71.5M55.3 92.5L53.3 94M40 90.5L41.3 92M48 90.5L46.7 92M16.5 79.5L18 81M23.5 74.5L22 76M64.5 73.5L66 75M71.5 78L70 79.5"/><circle cx="38.5" cy="76.5" r="2.9"/><circle cx="49.5" cy="76.5" r="2.9"/><path class="k-line" style="stroke-width:1.7" d="M40.5 82Q44 85 47.5 82"/>${put(44, 112.7, 10)}</g>` +
    `<circle cx="39.4" cy="75.5" r="1"/><circle cx="50.4" cy="75.5" r="1"/><g class="k-gold">${[
      [20, 68],
      [68, 62],
    ]
      .map(
        ([x, y]) =>
          `<path class="k-edge" style="stroke-width:1.2" fill="currentColor" d="M${x} ${y + 4}C${x - 5} ${y + 2.5} ${x - 5.5} ${y - 1.5} ${x - 4} ${y - 3.5}L${x - 1.7} ${y - 1.2}L${x} ${y - 4.5}L${x + 1.7} ${y - 1.2}L${x + 4} ${y - 3.5}C${x + 5.5} ${y - 1.5} ${x + 5} ${y + 2.5} ${x} ${y + 4}Z"/>`
      )
      .join('')}</g>${hat(11, 44, 61, 0.88, -4)}`,
  // an orchid
  12: (put) =>
    '<path class="k-line" style="stroke-width:2.2" d="M44 100C44 108 46 113 45 119.5"/><path class="k-soft" d="M45 119.5C36 119.5 22 117 12 108.5C24 106.5 38 110 45 119.5ZM45 119.5C54 119.5 68 117 78 108.5C66 106.5 52 110 45 119.5Z"/>' +
    `<path class="k-edge" d="M44 43C53.5 48.5 56 63 50.5 75H37.5C32 63 34.5 48.5 44 43Z"/>${both('<path class="k-edge" d="M40 83C41.5 92 39 103 30.5 108C22.5 103.5 23 92 31.5 82Z"/><path class="k-edge" d="M42 76C37 63.5 24.5 58 14 62.5C5.5 66.5 4.5 79 10.5 86C18 94 33 91.5 42 82Z"/>')}<circle cx="44" cy="78" r="8"/>` +
    `<g class="k-cut">${both('<path class="k-line k-soft" style="stroke-width:1.2" d="M27 68.5C22.5 65.5 17.5 65 13 67M26 86C20.5 87.5 15.5 86.5 12 83.5M18 76H11M32.5 94C30.5 98 29.8 101 30.2 104"/><path class="k-line k-soft" style="stroke-width:1.2" d="M41 56.5C40 60.5 40 64 41 67.5"/><path class="k-line" style="stroke-width:2.2" d="M26 75Q30.5 79.5 35 75"/><path class="k-line" style="stroke-width:1.4" d="M26.3 75.5L24 77.2M28.5 77.4L27.3 79.7"/>')}<path d="${round(38, 72.5, 0.9)}${round(50, 72.5, 0.9)}${round(41.5, 69, 0.8)}${round(46.5, 69, 0.8)}${round(44, 73.5, 0.8)}"/></g>` +
    `<path class="k-edge" d="M36.5 80C40 77.5 48 77.5 51.5 80C57 85 56.5 95 44 104.5C31.5 95 31 85 36.5 80Z"/><g class="k-cut"><path class="k-line" style="stroke-width:1.7" d="M40.5 82.5Q44 85.5 47.5 82.5"/>${put(44, 93, 12)}</g>${hat(12, 44, 53, 0.74)}`,
  // a flytrap, and a fly
  13: (put) =>
    '<path class="k-line" style="stroke-width:4.2" d="M41 106C43 112 40 116 34 119"/><path class="k-soft" d="M34 119.5C27 119.5 15 118.5 7 111C18 107.5 29 110.5 34 119.5ZM34 119.5C43 119.5 60 119.5 72 113C60 107.5 43 109.5 34 119.5Z"/>' +
    `<path class="k-soft" opacity=".55" d="M14 83C34 72 56 69 74 72C70 80 70 88 73 97C54 88 34 83 14 83Z"/><path d="${TEETH}"/>` +
    '<path class="k-edge" d="M10.5 85C6 68 20 55 41 55C58 55 72 61 80 70.5C58 69.5 32 74 10.5 85Z"/><path class="k-edge" d="M10.5 82.5C34 82.5 60 88 78 99.5C69 108.5 54 112 39 109.5C23 107 12.5 97 10.5 82.5Z"/>' +
    `<g class="k-cut"><circle cx="41" cy="65" r="4.8"/><path class="k-line" d="M34 58.5L44 57.5"/><path class="k-line k-soft" style="stroke-width:1.3" d="M17.5 73C20 68 24 64 29.5 61.5M54 60.5C60 61.5 65.5 63.5 70 66M18 92C21 98 27 102.5 34 104.5M55 106C60.5 105.5 66 103.5 70 101"/>${put(43, 97.5, 13)}</g><circle cx="42.5" cy="65.5" r="2.6"/><g class="k-cut"><circle cx="43.5" cy="64.5" r=".9"/></g>` +
    `<ellipse cx="80.5" cy="84" rx="2.7" ry="2"/><path class="k-line k-soft" style="stroke-width:1.3" d="M80 82C78 79 80 77.5 81 81.5M82 82C83.5 78.5 86 79.5 83 82.5"/>${hat(13, 38, 57.5, 0.88, -5)}`,
};

// ---------------- the back ----------------
/** A monstera leaf with its foot at 0,0, 40 long: how wide each side is, and cut in between the veins. */
const MONSTERA = (() => {
  const cuts = [0.2, 0.36, 0.52, 0.67, 0.81];
  /** How wide it is, that far from the foot. */
  const wide = (t) => 18.5 * Math.sin(Math.PI * Math.min(1, t * 0.94 + 0.06) ** 0.74) ** 0.72;
  const sides = [1, -1].map((side) => {
    const ends = [-0.06, ...cuts, 1];
    let d = '';
    for (let i = 0; i < ends.length - 1; i++) {
      const [a, b] = [ends[i] + (i ? 0.022 : 0), ends[i + 1] - (i < cuts.length ? 0.022 : 0)];
      /** A point of the edge. */
      const out = (t) =>
        `${(side * (i || t > 0 ? wide(Math.max(0, t)) : 4)).toFixed(1)} ${(-40 * t + 3.5 * (1 - t)).toFixed(1)}`;
      d += `L${out(a)}Q${(side * wide(Math.max(0.05, (a + b) / 2)) * 1.08).toFixed(1)} ${(-40 * ((a + b) / 2) + 3.5 * (1 - (a + b) / 2)).toFixed(1)} ${i === cuts.length ? '0 -41' : out(b)}`;
      if (i < cuts.length)
        d += `L${(side * wide(ends[i + 1]) * 0.4).toFixed(1)} ${(-40 * ends[i + 1] + 5.5).toFixed(1)}`;
    }
    return `M0 0${d}Z`;
  });
  const veins = [0.1, 0.27, 0.44, 0.6, 0.74]
    .map((t) =>
      [1, -1]
        .map(
          (side) =>
            `M0 ${(-40 * t).toFixed(1)}L${(side * wide(t + 0.05) * 0.78).toFixed(1)} ${(-40 * t - 3.5).toFixed(1)}`
        )
        .join('')
    )
    .join('');
  return { leaf: sides.join(''), veins: `M0 4V-38${veins}` };
})();
/** One of those: where its foot is, which way it points, how big, and how light. */
const monstera = (x, y, deg, size, colour, vein) =>
  `<g transform="translate(${x} ${y}) rotate(${deg}) scale(${size})"><path d="${MONSTERA.leaf}" fill="${colour}" stroke="#0f4631" stroke-width=".9" stroke-linejoin="round"/><path d="${MONSTERA.veins}" fill="none" stroke="${vein}" stroke-width=".9" stroke-linecap="round"/></g>`;
/** The leaf of a fern, from its foot, `long` and bent. */
const fern = (x, y, deg, long, colour) => {
  const n = 11;
  const side = Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n;
    const [px, py] = [Math.sin(t * 1.1) * long * 0.25 * t, -long * t];
    const w = 9.5 * Math.sin(Math.PI * (t * 0.8 + 0.2));
    return `M${px.toFixed(1)} ${py.toFixed(1)}Q${(px + w * 0.5).toFixed(1)} ${(py - 4).toFixed(1)} ${(px + w).toFixed(1)} ${(py - 2.5).toFixed(1)}Q${(px + w * 0.6).toFixed(1)} ${(py + 0.2).toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}ZM${px.toFixed(1)} ${py.toFixed(1)}Q${(px - w * 0.5).toFixed(1)} ${(py - 4).toFixed(1)} ${(px - w).toFixed(1)} ${(py - 2.5).toFixed(1)}Q${(px - w * 0.6).toFixed(1)} ${(py + 0.2).toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}Z`;
  }).join('');
  return `<g transform="translate(${x} ${y}) rotate(${deg})"><path d="${side}" fill="${colour}"/><path d="M0 0Q0 ${-long * 0.5} ${(long * 0.22).toFixed(1)} ${-long}" fill="none" stroke="#0f4631" stroke-width=".8"/></g>`;
};
/** An orchid's flower. */
const orchid = (x, y, size, deg = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${deg}) scale(${size})" stroke="#8e1f6c" stroke-width=".7"><path d="M0-1C-3.5-5-3.5-9.5 0-12C3.5-9.5 3.5-5 0-1ZM-1 1C-6 2-8.5 6-7.5 10C-3.5 9.5-.5 6-1 1ZM1 1C6 2 8.5 6 7.5 10C3.5 9.5 .5 6 1 1Z" fill="#c944a0"/><path d="M0 0C-4-6.5-10-8-12.5-4C-14.5 1.5-7 5.5 0 0ZM0 0C4-6.5 10-8 12.5-4C14.5 1.5 7 5.5 0 0Z" fill="#e36bbd"/><path d="M-5-2.5L-10-3.5M5-2.5L10-3.5M0-4V-9" stroke="#a32c80" stroke-linecap="round"/><path d="M-2.6 0C-1.5-2 1.5-2 2.6 0C3.3 2.5 1.5 5 0 6.5C-1.5 5-3.3 2.5-2.6 0Z" fill="#ffd35c" stroke="#b87414"/></g>`;
const PANES = ['#f7cfe0', '#cfe6f7', '#fbeeb5', '#cdeedb'];

// the small windows along the edge
const FANS =
  '<path d="M3 3H85V15.2H3Z" fill="#14513a"/>' +
  Array.from({ length: 7 }, (_, i) => {
    const x = 5 + i * 13;
    /** A corner of a pane: 0 to 4 from the left, at a distance. */
    const at = (k, r) =>
      `${(x - Math.cos((k * Math.PI) / 4) * r).toFixed(1)} ${(13.3 - Math.sin((k * Math.PI) / 4) * r).toFixed(1)}`;
    return (
      [0, 1, 2, 3]
        .map(
          (k) =>
            `<path d="M${x} 13.3L${at(k, 6.2)}A6.2 6.2 0 0 1 ${at(k + 1, 6.2)}Z" fill="${PANES[(k + i) % 4]}"/>`
        )
        .join('') +
      `<path d="M${at(0, 6.2)}A6.2 6.2 0 0 1 ${at(4, 6.2)}Z${[1, 2, 3].map((k) => `M${x} 13.3L${at(k, 6.2)}`).join('')}" fill="none" stroke="#2f7d5b" stroke-width=".8"/>`
    );
  }).join('') +
  '<path d="M3 14.5H85" stroke="#6fc49c" stroke-width="1.2"/>';

export default {
  colours: {
    face: '#ffffff',
    ink: '#1f4a37',
    red: '#c8265f',
    back: '#1f6a4b',
    line: '#2f9460',
    emblem: '#d64fae',
    gold: '#e3a42b',
    edge: '#9ccdb0',
  },
  art: {
    letters: { ...letters, bold: 0.7 },
    // cut in like a monstera
    pip: (suit) => `${shape(SOFT, suit)}<g class="k-cut">${SUITS[suit]}</g>`,
    // ferns
    ace: () =>
      `<g opacity=".6">${around(12, (i) => `<path class="k-line" style="stroke-width:1.6"${i % 2 ? ' transform="scale(-1 1)"' : ''} d="${FERN}"/>`)}</g>`,
    // a cactus, an orchid and a flytrap
    court: (rank, put) => COURTS[rank](put),
    // the window
    back: (c) =>
      back(
        c,
        `<rect x="3" y="3" width="82" height="122" fill="#1b5c42"/>${twoWay(
          `<path d="M15 64V43A29 29 0 0 1 73 43V64Z" fill="#e6f6ee"/>${Array.from({ length: 6 }, (_, i) => {
            /** A corner of a pane in the arch. */
            const at = (k, r) =>
              `${(44 - Math.cos((k * Math.PI) / 6) * r).toFixed(1)} ${(43 - Math.sin((k * Math.PI) / 6) * r).toFixed(1)}`;
            return `<path d="M${at(i, 12)}L${at(i, 21)}A21 21 0 0 1 ${at(i + 1, 21)}L${at(i + 1, 12)}A12 12 0 0 0 ${at(i, 12)}Z" fill="${PANES[i % 4]}"/><path d="M${at(i, 29)}L${at(i, 12)}" stroke="#4d9a78" stroke-width="1.1"/>`;
          }).join(
            ''
          )}<path d="M32 43A12 12 0 0 1 56 43M23 43A21 21 0 0 1 65 43M15 43H73M34.3 43V64M53.7 43V64" fill="none" stroke="#4d9a78" stroke-width="1.1"/><path d="M15 64V43A29 29 0 0 1 73 43V64" fill="none" stroke="#2f7d5b" stroke-width="2.2"/>`,
          'window'
        )}<path d="M15 64H73" stroke="#4d9a78" stroke-width="1.3"/>` +
          twoWay(
            fern(80, 66, -28, 36, '#3aa56e') +
              fern(6, 74, 18, 34, '#2f8f5e') +
              monstera(4, 22, 122, 0.92, '#2f9460', '#9be0b8') +
              monstera(86, 17, -128, 0.7, '#46b57c', '#c4f2d6') +
              monstera(2, 50, 82, 0.56, '#46b57c', '#c4f2d6'),
            'leaves'
          ) +
          twoWay(
            `<path d="M84 80C76 62 66 56 53 57" fill="none" stroke="#2c6b45" stroke-width="1.3" stroke-linecap="round"/>${orchid(74, 66, 0.82, 14)}${orchid(62.5, 58, 0.7, -4)}${orchid(52, 58.5, 0.48, -20)}`,
            'orchids'
          ) +
          twoWay(FANS, 'fans')
      ),
  },
};
