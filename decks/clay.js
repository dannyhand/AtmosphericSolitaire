// Clay: a rainbow of rolled clay all around the sun, with hills and flowers below it and above.
// The court is a pig, a giraffe and a tyrannosaur, a thumb has left its print on the suits,
// and the aces lie in a rainbow too.
import letters from './letters/kneaded.js';
import { SOFT, around, back, both, hat, outline, round, shape, stamp, star, twoWay, within } from './kit.js';

// ---------------- the suits and the aces ----------------
/** The lines of a thumb's print around x, y: `n` arches, one over the other, in short steps. */
const thumb = (x, y, n, gap = 2.5) =>
  Array.from({ length: n }, (_, i) => {
    const r = 1.3 + i * gap;
    return [
      ...Array.from({ length: 12 }, (_, k) => [x - r * 0.86, y + 13 - k]),
      ...Array.from({ length: 21 }, (_, k) => {
        const a = (k * Math.PI) / 20;
        return [x - Math.cos(a) * r * 0.86, y + 1 - Math.sin(a) * r];
      }),
      ...Array.from({ length: 12 }, (_, k) => [x + r * 0.86, y + 2 + k]),
    ];
  });
// the print that a thumb has left on each suit
const PRINTS = SOFT.map((d, suit) =>
  within(
    outline(stamp(d, 0, 0, 0, 0.9)),
    thumb(
      ...[
        [-0.5, -0.5, 5],
        [-1, -1, 6],
        [-0.7, 1.5, 6],
        [-0.5, 0.5, 6],
      ][suit]
    )
  )
);
// three rolls of clay, and the dents in them
const RAINBOW = [
  [27.3, 0.7],
  [31.1, 0.46],
  [34.9, 0.26],
]
  .map(
    ([r, opacity], k) =>
      `<circle class="k-line" opacity="${opacity}" style="stroke-width:3.3" r="${r}"/><g class="k-cut" opacity=".35">${around(9, `<ellipse cy="${-r}" rx="1.5" ry=".8"/>`, k * 14, 360 + k * 14)}</g>`
  )
  .join('');

// ---------------- the court ----------------
/** A spot on the giraffe's coat. */
const spot = (x, y, r, turn) => stamp(star(5, r, r * 0.86, turn), x, y);
const COURTS = {
  // a pig
  11: (put) =>
    '<path d="M27 108H36V117C36 118.5 35 119.5 33.5 119.5H29.5C28 119.5 27 118.5 27 117ZM52 108H61V117C61 118.5 60 119.5 58.5 119.5H54.5C53 119.5 52 118.5 52 117Z"/><path class="k-line" style="stroke-width:2.4" d="M68 92C74 95 80 91.5 78 87C76.5 83.5 71.5 85.5 73.5 89.5C75.5 93 82 91 83 87"/>' +
    `<circle class="k-edge" cx="44" cy="90.5" r="25"/>${both('<path class="k-edge" d="M36 69.5C31 62.5 23.5 59 15.5 60.5C14.5 69 18 76.5 25.5 80Z"/><path class="k-cut k-soft" d="M31 69.5C28 66 24 64 19.5 64C20 68.5 22.3 72.5 26 75Z"/>')}` +
    `<g transform="translate(0 -2.6)"><g class="k-cut"><circle cx="33" cy="83.5" r="3.3"/><circle cx="55" cy="83.5" r="3.3"/><ellipse cx="44" cy="94" rx="10" ry="7"/><path class="k-line" style="stroke-width:1.7" d="M39 103.5Q44 107 49 103.5"/><path class="k-line k-soft" style="stroke-width:1.2" d="M23 93.5A4 4 0 0 1 30 94.5M24.5 96A2.5 2.5 0 0 1 28.5 96.5M65 93.5A4 4 0 0 0 58 94.5M63.5 96A2.5 2.5 0 0 0 59.5 96.5"/></g>` +
    `<circle cx="34" cy="82.5" r="1.2"/><circle cx="56" cy="82.5" r="1.2"/><path d="M39 94A1.7 2.3 0 1 0 42.4 94A1.7 2.3 0 1 0 39 94ZM45.6 94A1.7 2.3 0 1 0 49 94A1.7 2.3 0 1 0 45.6 94Z"/></g><g class="k-cut">${put(44, 109.2, 9.2)}</g>${hat(11, 44, 68.5, 0.94, -4)}`,
  // a giraffe
  12: (put) =>
    '<path class="k-edge" d="M35.5 80C35 92 32.5 106 24 119.5H64C55.5 106 53 92 52.5 80Z"/>' +
    `${both('<path class="k-line" style="stroke-width:3.6" d="M35 60L32.5 48.5"/><circle cx="32.2" cy="47" r="3.3"/><path class="k-edge" d="M31 65.5C24 58.5 15.5 57 9 59.5C11.5 67 20.5 72.5 31 71.5Z"/>')}` +
    '<path class="k-edge" d="M44 55.5C54 55.5 60 60.5 60 67.5C60 74 56.5 78 55.5 83.5C55 91 50.5 95.5 44 95.5S33 91 32.5 83.5C31.5 78 28 74 28 67.5C28 60.5 34 55.5 44 55.5Z"/>' +
    `<g class="k-cut"><path class="k-soft" d="${spot(44, 62.5, 4, 10)}${spot(36, 99, 3.6, 0)}${spot(51.5, 98, 3.7, 30)}${spot(32, 111, 4, 20)}${spot(57, 112, 4.2, 0)}${spot(44, 119, 3, 0)}"/><path class="k-soft" d="M44 82C49.5 82 53 84 53 87.5C53 91.5 49.5 94 44 94S35 91.5 35 87.5C35 84 38.5 82 44 82Z"/>` +
    `${both('<path class="k-line" style="stroke-width:2.4" d="M30.5 70.5Q35 75.5 39.5 70.5"/><path class="k-line" style="stroke-width:1.5" d="M30.8 71L28 72.5M32.5 73L30.8 75.3M35 74L34.5 76.7"/><ellipse cx="40.5" cy="85.5" rx="1.2" ry="1.6"/>')}<path class="k-line" style="stroke-width:1.7" d="M40 90Q44 92.5 48 90"/>${put(44, 107.5, 12.5)}</g>${hat(12, 44, 58.5, 0.86)}`,
  // a tyrannosaur
  13: (put) =>
    '<path class="k-edge" d="M55 66C62 72 66 80 69 89C71.5 96 77 101 85 100.5C84.5 107 78 111.5 70 111C67.5 111 66 111 64.5 112V116C67 116.5 68.5 117.5 68.5 119.5H52.5V113C50.5 113.3 48.5 113.3 46.5 113V116C49 116.5 50.5 117.5 50.5 119.5H34.5V108C32 102 32.5 94 36.5 86Z"/>' +
    '<path class="k-edge" d="M39 97.5C35.5 99.8 31.5 100 28.5 98.3L24.5 100L27.3 101.8L25 104.3L29 104C33 105.3 38 104.5 41.5 102Z"/>' +
    '<path class="k-edge" d="M10.5 87.5C19 89.8 31 88.5 40 83.5L48.5 88C41 96 27 98 16 95.5C12.5 94.5 10.5 91.5 10.5 87.5Z"/><path class="k-edge" style="stroke-width:1.2" d="M11.5 78L14.2 85.5L17 78.5ZM18.5 78L21.2 85.5L24 78ZM25.5 78L28.2 85L31 78ZM32.5 78.5L35 84L37.5 79Z"/><path class="k-edge" d="M14 60C20 56.5 27 58 32 57C42 55 54 57 59 65C62 71 60 79 53 82.5C46 85.5 42 81.5 36 80.5C27 79 17 81 10.5 80C6.5 79 6 73 6.5 69C7 64.5 9.5 61.5 14 60Z"/>' +
    `<g class="k-cut"><circle cx="38" cy="66.5" r="4.3"/><path class="k-line" d="M31.5 60.5L41.5 60"/><circle cx="12.5" cy="67" r="1.4"/><path class="k-line k-soft" style="stroke-width:1.3" d="M60.5 78Q57.5 79 57 82M65 88Q62 88.5 61 91.5M69.5 98Q66.5 98 65 100.5M39 117.5V119M43 117.5V119M57 117.5V119M61 117.5V119"/>${put(50, 101.5, 14.5)}</g><circle cx="37.2" cy="67" r="2.3"/>${hat(13, 40, 59, 0.86, 3)}`,
};

// ---------------- the back ----------------
const ROLLS = [
  [34.5, '#c2674a', '#e08a68'],
  [30, '#ff9d82', '#ffc4ae'],
  [25.5, '#c97a8c', '#e7a5b2'],
  [21, '#f3d8bb', '#fff3e2'],
  [16.5, '#7ec9bc', '#b6ebe0'],
];
/** A flower of clay: five balls around another. */
const flower = (x, y, r, colour, middle) =>
  `<path d="${[0, 72, 144, 216, 288].map((deg) => round(x + Math.sin((deg * Math.PI) / 180) * r * 0.62, y - Math.cos((deg * Math.PI) / 180) * r * 0.62, +(r * 0.45).toFixed(2))).join('')}" fill="${colour}" stroke="#4a2d28" stroke-opacity=".35" stroke-width=".6"/><circle cx="${x}" cy="${y}" r="${(r * 0.36).toFixed(1)}" fill="${middle}"/>`;
/** A tree like a lollipop, its foot at x, y. */
const tree = (x, y, size, colour, light) =>
  `<g transform="translate(${x} ${y}) scale(${size})"><path d="M-1.3 0V-10H1.3V0Z" fill="#7a3f33"/><circle cy="-13.5" r="6.3" fill="${colour}" stroke="#4a2d28" stroke-opacity=".35" stroke-width=".7"/><path d="M-3.5-15.5A4.3 4.3 0 0 1 1-17.7M1.5-12A2 2 0 1 0-1.3-13.7" stroke="${light}" stroke-width="1.2" stroke-linecap="round" fill="none"/></g>`;
const CACTUS =
  '<g fill="none" stroke="#2f7f72" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="3.4" d="M0 0V-10"/><path stroke-width="2.3" d="M0-3.5H-4V-7M0-5H4V-8.5"/></g><path d="M-.8-2V-9" stroke="#a5e0d4" stroke-width=".7" stroke-linecap="round"/><circle cy="-12" r="1.3" fill="#ff9db0"/>';

export default {
  colours: {
    face: '#44302b',
    ink: '#fdf3ea',
    red: '#ff9f86',
    back: '#6b4b43',
    line: '#ffab91',
    emblem: '#8fd3c7',
    gold: '#f7c566',
    edge: '#c0907f',
  },
  art: {
    letters,
    // with a thumbprint
    pip: (suit) =>
      `${shape(SOFT, suit)}<g class="k-cut"><path class="k-line" opacity=".38" style="stroke-width:1.05" d="${PRINTS[suit]}"/></g>`,
    // a rainbow
    ace: () => RAINBOW,
    // a pig, a giraffe and a tyrannosaur
    court: (rank, put) => COURTS[rank](put),
    // the rainbow, twice
    back: (c) =>
      back(
        c,
        twoWay(
          `<path d="${[
            [12, 72],
            [77, 78],
            [10, 90],
            [76, 95],
          ]
            .map(([x, y]) =>
              [1.5, 3, 4.5]
                .map((r) => `M${x - r} ${y + 4}V${y}A${r} ${r} 0 0 1 ${x + r} ${y}V${y + 4}`)
                .join('')
            )
            .join('')}" fill="none" stroke="#8a665c" stroke-width=".7" stroke-linecap="round" opacity=".8"/>`,
          'prints'
        ) +
          `<g transform="translate(44 64)" fill="none">${ROLLS.map(([r, colour, light], k) => {
            const [sin, cos] = [Math.sin(0.19) * (r + 0.9), Math.cos(0.19) * (r + 0.9)];
            const shine = `<path d="M${(-sin).toFixed(2)} ${(-cos).toFixed(2)}A${r + 0.9} ${r + 0.9} 0 0 1 ${sin.toFixed(2)} ${(-cos).toFixed(2)}"/>`;
            return `<circle r="${r}" stroke="#4a2d28" stroke-opacity=".4" stroke-width="5.2"/><circle r="${r}" stroke="${colour}" stroke-width="4.3"/><g stroke="${light}" stroke-width=".9" stroke-linecap="round" opacity=".8">${around(8, shine, k * 17, 360 + k * 17)}</g>`;
          }).join('')}</g>` +
          `<g transform="translate(44 64)">${around(12, '<path d="M0-8.5V-11.8" stroke="#e58e2f" stroke-width="2.6" stroke-linecap="round"/><path d="M-.5-8.7V-11.5" stroke="#ffc46b" stroke-width=".8" stroke-linecap="round"/>')}<circle r="7" fill="#e58e2f"/><circle r="6.2" fill="#ffb347"/><path d="M-2.5 1.5A3 3 0 0 1 2.5-1.5A3 3 0 0 1-2.5 1.5M-4 0A4 4 0 0 1 0-4M4 0A4 4 0 0 1 0 4" fill="none" stroke="#e58e2f" stroke-width=".8" stroke-linecap="round"/></g>` +
          twoWay(
            // the clouds, the hills and what grows on them
            '<g fill="#f6e2cb"><g stroke="#4a2d28" stroke-opacity=".35" stroke-width="1.4"><circle cx="9.5" cy="81" r="4.5"/><circle cx="15.5" cy="78.5" r="5.5"/><circle cx="21.5" cy="81.5" r="4"/></g><circle cx="9.5" cy="81" r="4.5"/><circle cx="21.5" cy="81.5" r="4"/><circle cx="15.5" cy="79" r="5.3"/></g><path d="M12 76.5Q13.5 74.7 16 74.8" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>' +
              '<path d="M3 107C16 98 30 100 44 104S70 109 85 101V126H3Z" fill="#4a2d28" opacity=".35"/><path d="M3 108C16 99 30 101 44 105S70 110 85 102V126H3Z" fill="#5fae9f"/><path d="M8 104.5Q18 100.5 28 102.3M62 107.5Q70 107.5 78 104.5" fill="none" stroke="#a5e0d4" stroke-width="1" stroke-linecap="round"/>' +
              tree(13, 105, 0.95, '#ff9d82', '#ffd2c2') +
              tree(75, 107, 1.05, '#c97a8c', '#f0bcc7') +
              `<g transform="translate(27 109)">${CACTUS}</g><g transform="translate(59 112) scale(.85)">${CACTUS}</g>` +
              '<path d="M3 112.5C24 109 50 113.5 85 110V126H3Z" fill="#4a2d28" opacity=".35"/><path d="M3 113.5C24 110 50 114.5 85 111V126H3Z" fill="#c2674a"/>' +
              ['#f6e2cb', '#8fd3c7', '#ffb8c6', '#f6e2cb', '#ffc46b', '#8fd3c7', '#ffb8c6']
                .map((colour, i) =>
                  flower(9 + i * 11.7, 118 + (i % 2) * 0.9, 5.2, colour, i % 3 === 1 ? '#e2574c' : '#ffb347')
                )
                .join(''),
            'hills'
          )
      ),
  },
};
