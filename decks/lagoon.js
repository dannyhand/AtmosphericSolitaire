// Lagoon: the sun going down between palms, and all of it again in the water. The court is a
// monkey with a banana, a mermaid who is a manatee and a pineapple, the feet of the suits are in the water,
// and ripples go around the aces.
import letters from './letters/tropical.js';
import { SOFT, around, back, both, hat, outline, ribbon, shape, slice, twoWay, within } from './kit.js';

// ---------------- the suits and the aces ----------------
// what's above the water, and the strips of what's in it: from which height to which, how far aside and how faint
const STRIPS = [
  [-20, 6.9, 0, 1],
  [7.7, 9.9, 0.9, 0.92],
  [10.7, 12.5, -0.9, 0.84],
  [13.3, 15.6, 0.6, 0.76],
];
// the suits, whose feet are in the water: strips of them, moved to the side and fainter further down
const SUITS = SOFT.map((d) => {
  const points = outline(d);
  return STRIPS.map(
    ([from, to, aside, much]) =>
      `<path opacity="${much}" d="${slice(
        points.map(([x, y]) => [x + aside, y]),
        from,
        to
      )}"/>`
  ).join('');
});
/** A broken ring around 0,0: `n` arcs, each over so many degrees. */
const ripple = (r, n, deg, from) =>
  around(
    n,
    `<path d="M${(-Math.sin((deg * Math.PI) / 360) * r).toFixed(1)} ${(-Math.cos((deg * Math.PI) / 360) * r).toFixed(1)}A${r} ${r} 0 0 1 ${(Math.sin((deg * Math.PI) / 360) * r).toFixed(1)} ${(-Math.cos((deg * Math.PI) / 360) * r).toFixed(1)}"/>`,
    from,
    360 + from
  );

// ---------------- the court ----------------
// the scales of the mermaid's tail: little arcs in rows
const SCALES = [
  [37, 95.5],
  [43, 95.5],
  [49, 95.5],
  [53, 101],
  [53, 108],
  [59, 109.5],
  [65, 108.5],
]
  .map(([x, y]) => `M${x - 2.5} ${y}Q${x} ${y + 3.3} ${x + 2.5} ${y}`)
  .join('');
const TAIL = ribbon([
  [44, 88, 6.5],
  [42.5, 97, 10],
  [44.5, 107, 10.5],
  [54, 113.5, 7.5],
  [65, 110.5, 5],
  [71, 101.5, 3.2],
]);
// the pineapple's skin: lines both ways, inside it
const GRID = within(
  Array.from({ length: 48 }, (_, i) => [
    44 + Math.sin((i * Math.PI) / 24) * 21,
    96 - Math.cos((i * Math.PI) / 24) * 22.5,
  ]),
  [1, -1].flatMap((side) =>
    Array.from({ length: 9 }, (_, i) =>
      Array.from({ length: 60 }, (_, k) => [44 + side * (-56 + i * 9.5 + k), 62 + k])
    )
  )
);
const COURTS = {
  // a monkey
  11: (put) =>
    `<path class="k-edge" d="${ribbon([
      [56, 113, 3],
      [68, 114.5, 2.9],
      [77, 107.5, 2.7],
      [78.5, 96.5, 2.5],
      [72.5, 90.5, 2.3],
      [67.5, 95.5, 2.1],
      [71, 100.5, 1.9],
    ])}"/><path class="k-edge" d="M44 95C54 95 59 102 59.5 111C59.7 116 58 119.5 55 119.5H33C30 119.5 28.3 116 28.5 111C29 102 34 95 44 95Z"/><path class="k-edge" d="M24.5 119.5C24.5 115.5 28 113.5 32 113.5S39.5 115.5 39.5 119.5ZM48.5 119.5C48.5 115.5 52 113.5 56 113.5S63.5 115.5 63.5 119.5Z"/>` +
    `${both('<circle class="k-edge" cx="22.5" cy="80" r="8.5"/><circle class="k-cut k-soft" cx="22.5" cy="80" r="4.3"/>')}<circle class="k-edge" cx="44" cy="80.5" r="20.5"/>` +
    '<g class="k-cut"><path d="M44 72C46 68 51 66.5 55 68C60.5 70 61.5 77 58.5 82C61 86 60 92 55.5 95C49 99 39 99 32.5 95C28 92 27 86 29.5 82C26.5 77 27.5 70 33 68C37 66.5 42 68 44 72Z"/></g><circle cx="36.5" cy="77" r="3.1"/><circle cx="51.5" cy="77" r="3.1"/><g class="k-cut"><circle cx="37.5" cy="76" r="1.1"/><circle cx="52.5" cy="76" r="1.1"/></g>' +
    `<path class="k-line" style="stroke-width:1.5" d="M42 83.5h.1M46 83.5h.1"/><path class="k-line" style="stroke-width:1.9" d="M36 88.5Q44 94.5 52 88.5"/><g class="k-cut">${put(44, 109.2, 11)}</g>` +
    `<path class="k-edge" d="${ribbon([
      [31, 101, 3],
      [23, 104, 3],
      [17.5, 98.5, 2.9],
    ])}"/><g class="k-gold"><path class="k-edge" style="stroke-width:1.5" fill="currentColor" d="M11 83.5L14 82.5C15.5 91 20 99 28 104.5C27 107.5 23.5 108.5 20 107C12.5 103.5 9 94 11 83.5Z"/></g>${hat(11, 44, 64.5, 1.04, -3)}`,
  // a mermaid, as sailors saw one: a manatee
  12: (put) =>
    `<path class="k-edge" d="M68.6 104.6C62.6 99 62.8 89.6 68.6 86C74.6 82.4 82.6 85.6 83.2 92.4C83.8 99 78.6 104.6 73 105.2Z"/><path class="k-edge" d="${TAIL}"/>` +
    '<path class="k-edge" d="M35 74H53C58 77.6 59.4 83 57.6 88C56.4 91.6 53 93 51.4 95.4C47 98 41 98 36.6 95.4C35 93 31.6 91.6 30.4 88C28.6 83 30 77.6 35 74Z"/>' +
    both(
      '<path class="k-edge" d="M34 79.6C26.6 80 18.8 86.4 16.2 95C14.8 100.4 19 104 23.8 101.2C29.6 97.8 34 92.8 36.4 87.4Z"/><path class="k-cut k-line k-soft" style="stroke-width:1.4" d="M18.6 97.6L20 95M21.6 99.6L22.8 97.2"/>'
    ) +
    '<path class="k-edge" d="M44 51.6C51.6 51.6 56 56.4 56.4 63C56.8 69.6 52 73 44 73S31.2 69.6 31.6 63C32 56.4 36.4 51.6 44 51.6Z"/>' +
    '<path class="k-edge" d="M44 63.8C50.4 62 58.6 64 60.8 69.4C62.8 75.2 57.4 80.6 50.6 79.8C48 79.6 45.6 78.4 44 76.8C42.4 78.4 40 79.6 37.4 79.8C30.6 80.6 25.2 75.2 27.2 69.4C29.4 64 37.6 62 44 63.8Z"/>' +
    `<g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.2" d="${SCALES}"/>${both('<path class="k-line" style="stroke-width:1.8" d="M34.6 59.8Q36.8 62.4 39 59.8M34.8 60.4L33.2 61.6"/><path class="k-line" style="stroke-width:2.2" d="M40.4 68.4L41.4 67.2"/><path class="k-line k-soft" style="stroke-width:1.7" d="M31.4 70.4h.1M35.2 72h.1M31.8 74.8h.1M35.8 76.2h.1"/>')}<path class="k-line" style="stroke-width:1.6" d="M44 76.4V72.6"/>${put(42.3, 106.2, 11)}</g>` +
    `<g class="k-gold"><path class="k-line" style="stroke-width:3.2" stroke-dasharray="0 4.1" d="M33.4 83.4Q44 93.4 54.6 83.4"/></g>${hat(12, 44, 57, 0.72)}`,
  // a pineapple
  13: (put) =>
    `${both('<path class="k-edge" d="M40 76C33 73 27 66 25.5 56.5C32 58 38 63 41.5 70Z"/><path class="k-edge" d="M42 76C35 69 32 58 34 47C40 52 44 60 45 72Z"/>')}<path class="k-edge" d="M44 78C39.5 68 39 52 44 40C49 52 48.5 68 44 78Z"/>` +
    '<path class="k-edge" d="M44 73C58 73 66 83 66 96C66 110 57 119.5 44 119.5S22 110 22 96C22 83 30 73 44 73Z"/>' +
    `<g class="k-cut"><path class="k-line" opacity=".34" style="stroke-width:1.2" d="${GRID}"/><circle cx="35.5" cy="89" r="4.3"/><circle cx="52.5" cy="89" r="4.3"/><path d="M44 99C41 95.3 33.5 95.6 28.5 101.3C34 105 41 104.5 44 101.8C47 104.5 54 105 59.5 101.3C54.5 95.6 47 95.3 44 99Z"/>${put(44, 111.3, 10.5)}</g><circle cx="36.3" cy="89.5" r="2.3"/><circle cx="51.7" cy="89.5" r="2.3"/>${hat(13, 44, 77, 1.06)}`,
};

// ---------------- the back ----------------
/** A leaf of a palm, from the top of its trunk: its rib, and the blades that hang from it. */
const frond = (deg, long, bend) => {
  const n = 13;
  const at = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const a = ((deg + bend * t) * Math.PI) / 180;
    return [Math.sin(a) * long * t, -Math.cos(a) * long * t];
  });
  return at
    .slice(1)
    .map(([x, y], i) => {
      const [bx, by] = at[i];
      const w = long * 0.34 * Math.sin(Math.PI * Math.min(1, (i + 2) / (n + 1.5))) + 1.5;
      const [dx, dy] = [(x - bx) / Math.hypot(x - bx, y - by), (y - by) / Math.hypot(x - bx, y - by)];
      // both sides, leaning forward
      return [1, -1]
        .map(
          (side) =>
            `M${bx.toFixed(1)} ${by.toFixed(1)}L${(bx + dx * w * 0.6 - dy * w * side).toFixed(1)} ${(by + dy * w * 0.6 + dx * w * side + w * 0.25).toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}Z`
        )
        .join('');
    })
    .join('');
};
/** The top of a palm. */
const palm = (x, y, size, colour) =>
  `<g transform="translate(${x} ${y}) scale(${size})" fill="${colour}">${[
    [-100, 21, -34],
    [-62, 23, -40],
    [-22, 21, -40],
    [22, 21, 40],
    [62, 23, 40],
    [100, 21, 34],
  ]
    .map((f) => `<path d="${frond(...f)}"/>`)
    .join('')}<circle cx="-1.5" cy="2" r="1.9"/><circle cx="2" cy="2.5" r="1.9"/></g>`;

export default {
  colours: {
    face: '#203b40',
    ink: '#effbf9',
    red: '#ffa184',
    back: '#1f5a60',
    line: '#7fe0d8',
    emblem: '#ffb38a',
    gold: '#ffcc66',
    edge: '#6fb5b1',
  },
  art: {
    letters,
    // standing in the water (small ones would look like something else there)
    pip: (suit, place) => (place === 'middle' ? `<g class="pip">${SUITS[suit]}</g>` : shape(SOFT, suit)),
    // ripples
    ace: () =>
      `<g class="k-line" style="stroke-width:1.7"><g opacity=".75">${ripple(26.5, 3, 88, 20)}</g><g opacity=".5">${ripple(30.7, 4, 60, 58)}</g><g opacity=".32">${ripple(35, 5, 42, 6)}</g></g>`,
    // a monkey, a manatee and a pineapple
    court: (rank, put) => COURTS[rank](put),
    // the sunset
    back: (c) =>
      back(
        c,
        twoWay(
          '<rect x="3" y="3" width="82" height="61.2" fill="url(#west)"/><path d="M14 36H38M50 30H74M22 42H52M58 46H78" stroke="#ffc79a" stroke-width="1.5" stroke-linecap="round" opacity=".55"/>',
          'west-half'
        ) +
          '<circle cx="44" cy="64" r="19" fill="#ffe1a8" opacity=".3"/><circle cx="44" cy="64" r="13.5" fill="#ffe9b8"/>' +
          twoWay(
            '<path d="M3 64V55C8 50 14 49 20 54C23 57 26 60 30 64ZM58 64C62 58 67 55 72 55.5C78 56 82 59 85 61V64Z" fill="#2c7276"/>',
            'islands'
          ) +
          '<rect x="3" y="60" width="82" height="8" fill="#2f8f92" opacity=".55"/>' +
          twoWay(
            '<path d="M10 61.5H22M32 61H56M66 61.8H79M26 63.2H43M49 62.7H61" stroke="#ffe9b8" stroke-width=".9" stroke-linecap="round" opacity=".9"/>',
            'glitter'
          ) +
          twoWay(
            '<path d="M9 64C13 54 13.5 42 11.5 28L15 27.5C18 42 18 54 14.5 64ZM78 64C74 56 72.5 47 74.5 36.5L77.5 37C76.5 47 78 56 82.5 64Z" fill="#123c42"/>' +
              palm(13, 27, 0.9, '#123c42') +
              palm(76, 37, 0.68, '#174b51'),
            'palms'
          ) +
          twoWay(
            `<path d="M3 3H85V14H3Z" fill="#123c42"/>${Array.from({ length: 11 }, (_, i) => `<path d="M${i * 8 - 0.5} 13L${i * 8 + 4} 5.5L${i * 8 + 8.5} 13Z" fill="${i % 2 ? '#ff9d78' : '#ffd08a'}"/><path d="M${i * 8 + 2} 11.8L${i * 8 + 4} 8.5L${i * 8 + 6} 11.8Z" fill="#123c42"/>`).join('')}<path d="M3 14H85" stroke="#7fe0d8" stroke-width="1.1"/>`,
            'edge'
          ),
        {
          defs: '<linearGradient id="west" gradientUnits="userSpaceOnUse" x1="0" y1="14" x2="0" y2="64"><stop stop-color="#1f5b62"/><stop offset=".55" stop-color="#5f8f88"/><stop offset="1" stop-color="#ff9f6e"/></linearGradient>',
        }
      ),
  },
};
