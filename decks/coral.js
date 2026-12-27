// Coral: a school of little fish between the corals. The court is a pufferfish, a queen
// angelfish and a lobster, the suits have scales like a fish, and twigs of coral grow around
// the aces.
import letters from './letters/bubbly.js';
import {
  SOFT,
  around,
  back,
  both,
  hat,
  outline,
  ribbon,
  round,
  shape,
  stamp,
  twoWay,
  within,
} from './kit.js';

// ---------------- the suits and the aces ----------------
// rows of scales, across the whole of a suit
const ROWS = Array.from({ length: 6 }, (_, row) =>
  Array.from({ length: 49 }, (_, i) => {
    const x = -16.8 + i * 0.7;
    return [x, -11.5 + row * 4.9 + 2.7 * Math.abs(Math.sin(((x + (row % 2) * 2.8) * Math.PI) / 5.6))];
  })
);
const SCALES = SOFT.map((d) => within(outline(stamp(d, 0, 0, 0, 0.9)), ROWS));
const TWIG = 'M0-25V-31M0-28L-3.6-31.5V-34.5M0-31L-1.8-33.5V-36M0-31L2.2-33.5V-36M0-29.5L3.9-32V-34.5';

// ---------------- the court ----------------
const LOBSTER_ARM = ribbon([
  [35, 82, 2.2],
  [25, 85.5, 2.6],
  [17.5, 79.5, 3],
  [17, 70, 3.4],
]);
const COURTS = {
  // a pufferfish
  11: (put) =>
    `<g transform="translate(43 90)">${around(22, '<path d="M-2.7-23L0-30.5L2.7-23Z"/>')}</g>` +
    '<path class="k-edge" d="M20 88C13.5 84 8 84.5 4.5 88C8 90 8 93.5 6 97C11 99 16.5 97.5 20.5 94.5ZM66 88C72.5 84 78 84.5 81.5 88C78 90 78 93.5 80 97C75 99 69.5 97.5 65.5 94.5Z"/><circle class="k-edge" cx="43" cy="90" r="24.5"/>' +
    `<g class="k-cut"><path class="k-soft" d="M22 96C27 93 35 92 43 92S59 93 64 96C62 106.5 54 113 43 113S24 106.5 22 96Z" opacity=".5"/><circle cx="30.5" cy="83" r="5.2"/><circle cx="55.5" cy="83" r="5.2"/><ellipse cx="43" cy="90.5" rx="4.6" ry="3.6"/></g><circle cx="31.5" cy="83.5" r="2.8"/><circle cx="54.5" cy="83.5" r="2.8"/><ellipse cx="43" cy="90.5" rx="2.2" ry="1.5"/><g class="k-cut"><circle cx="32.5" cy="82.3" r="1"/><circle cx="55.5" cy="82.3" r="1"/></g>` +
    `${put(43, 104, 14)}<path class="k-line k-soft" style="stroke-width:1.6" d="${round(77, 65, 3.6)}${round(72, 54, 2.2)}"/>${hat(11, 43, 68, 0.98, -4)}`,
  // a queen angelfish
  12: (put) =>
    '<path class="k-edge" d="M63 73C70 68.5 77.5 66.5 84.5 68.5C80.5 73.5 79.5 78 79.5 83S80.5 92.5 84.5 97.5C77.5 99.5 70 97.5 63 93Z"/>' +
    '<path class="k-edge" d="M29 70C35 57 50 47.5 73 44C64.5 51 62 59 65 69L62 79L33 76ZM29 96C35 109 50 118 73 121.5C64.5 114.5 62 107 65 97L62 87L33 90Z"/>' +
    '<path class="k-edge" d="M10.5 84.5C16 72 27 62.5 42 62.5C55 62.5 63 71 69.5 83C63 95 55 103.5 42 103.5C27 103.5 16 94.5 10.5 84.5Z"/>' +
    `<g class="k-cut"><path class="k-line" opacity=".5" style="stroke-width:1.3" d="M43 57C49 53 55 50.5 62 48.5M50 60C54 56.5 57.5 54 62 52M43 109C49 113 55 115.5 62 117.5M50 106C54 109.5 57.5 112 62 114M70 74C73 72.5 76 71.8 79 71.7M71.5 83H77M70 92C73 93.5 76 94.2 79 94.3"/><path class="k-soft" d="M34.5 64C31.5 77 31.5 89 34.5 102C32 101.2 29.8 100 27.7 98.7C25.5 88.5 25.5 77.5 27.7 67.3C29.8 66 32 64.8 34.5 64ZM60.5 70C58.8 78.5 58.8 87.5 60.5 96C62 94.3 63.5 92.5 64.8 90.5C64 85.5 64 80.5 64.8 75.5C63.5 73.5 62 71.7 60.5 70Z"/>` +
    `<path class="k-line" style="stroke-width:2" d="M17.5 80.5Q20.5 84 24 80.5"/><path class="k-line" style="stroke-width:1.3" d="M24 80.7L25.8 82M22.3 82.7L23.7 84.5"/><path class="k-line" style="stroke-width:1.5" d="M11.5 87.5Q14.5 89 17 87.5"/>${put(46.5, 83.5, 16)}</g>${hat(12, 25.5, 69, 0.68, -36)}`,
  // a lobster
  13: (put) =>
    `${both('<path class="k-line" style="stroke-width:1.9" d="M35 88L24.5 94.5L20 101M35 92.5L26.5 100L23.5 107M37 96.5L30 104.5L29 111.5"/><path class="k-line" style="stroke-width:1.3" d="M38.5 63C35.5 54 30.5 47.5 24.5 43"/>')}` +
    '<path class="k-edge" d="M44 107C49.5 106.5 53.5 108.5 56.5 112.5C58 115 57.5 118.5 56 121C52 120.5 48.5 119 44 119S36 120.5 32 121C30.5 118.5 30 115 31.5 112.5C34.5 108.5 38.5 106.5 44 107Z"/><path class="k-edge" d="M35.5 103.5H52.5L51 111H37Z"/><path class="k-edge" d="M34 97.5H54L52.5 105H35.5Z"/>' +
    `${both(`<path class="k-edge" d="${LOBSTER_ARM}"/><path class="k-edge" d="M17.5 72.5C10 71.5 5 65 5.5 57C6 50.5 9.5 46 14 43.5C13.5 49 14.5 53.5 17 57.5C18.5 53 21.5 49.5 25.5 48.5C28.5 55 28 63 24 68.5C22.3 71 20 72.5 17.5 72.5Z"/>`)}` +
    '<path class="k-edge" d="M44 61.5C52.5 61.5 57.5 68.5 57.5 78C57.5 88 55 95.5 52.5 99H35.5C33 95.5 30.5 88 30.5 78C30.5 68.5 35.5 61.5 44 61.5Z"/>' +
    `<g class="k-cut">${both('<circle cx="38" cy="71.5" r="3.7"/><path class="k-line k-soft" style="stroke-width:1.3" d="M11 54C10 59 11.5 63.5 15 66.5"/>')}<path d="M44 78C41.3 75 35.5 75.2 32 79.5C36 82.5 41.5 82 44 79.7C46.5 82 52 82.5 56 79.5C52.5 75.2 46.7 75 44 78Z"/>${put(44, 90, 12)}<path class="k-line k-soft" style="stroke-width:1.3" d="M40 114.5L38.5 118.5M48 114.5L49.5 118.5"/></g><circle cx="38.8" cy="72" r="1.9"/><circle cx="49.2" cy="72" r="1.9"/>${hat(13, 44, 63.5, 0.84)}`,
};

// ---------------- the back ----------------
/** A coral that branches: its lines from x, y on, in this direction, and all that grows out of them, by how thick they are. */
function grow(x, y, deg, long, level, seed, lines = ['', '', '', '', '']) {
  const [dx, dy] = [Math.sin((deg * Math.PI) / 180), -Math.cos((deg * Math.PI) / 180)];
  const [ex, ey] = [x + dx * long, y + dy * long];
  const bend = ((seed % 5) - 2) * 0.08 * long;
  lines[level] +=
    `M${x.toFixed(1)} ${y.toFixed(1)}Q${((x + ex) / 2 - dy * bend).toFixed(1)} ${((y + ey) / 2 + dx * bend).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
  if (level < 4)
    for (const [i, turn] of [-27 - (seed % 4) * 4, 23 + (seed % 3) * 6].entries())
      grow(ex, ey, deg + turn, long * (0.86 - ((seed + i) % 3) * 0.08), level + 1, seed * 3 + i + 1, lines);
  return lines;
}
/** One of those as a drawing. */
const coral = (x, y, deg, long, seed, colour, thick = 1) =>
  `<g fill="none" stroke="${colour}" stroke-linecap="round">${grow(x, y, deg, long, 0, seed)
    .map((d, i) => `<path stroke-width="${([4.2, 3.3, 2.5, 1.9, 1.5][i] * thick).toFixed(2)}" d="${d}"/>`)
    .join('')}</g>`;
// a little fish that swims to the left
const FISH = (colour, stripe) =>
  `<path d="M-5.2 0C-3-3 1.2-3 3 -.4L5.6-2.5C5-.8 5 .8 5.6 2.5L3 .4C1.2 3-3 3-5.2 0Z" fill="${colour}"/><path d="M-1.3-2.2Q-.3 0-1.3 2.2M1.1-1.8Q1.9 0 1.1 1.8" fill="none" stroke="${stripe}" stroke-width=".9"/><circle cx="-3.2" cy="-.5" r=".6" fill="#5b1f18"/>`;

// the shells along the edge, in three rows that overlap
const SHELLS =
  '<path d="M3 3H85V12H3Z" fill="#c4433a"/>' +
  [
    [13, 1],
    [8.5, 0],
    [4, 1],
  ]
    .map(([y, odd], row) =>
      Array.from({ length: 11 }, (_, i) => {
        const x = -0.5 + i * 8.9 + odd * 4.45;
        const [shell, rib] = [
          ['#f9b8a6', '#d9594c'],
          ['#2fb5a8', '#b9f1ea'],
          ['#fff0e8', '#ee7d6c'],
        ][row];
        return `<path d="M${x - 4.9} ${y - 3}A4.9 4.9 0 0 0 ${x + 4.9} ${y - 3}Z" fill="${shell}" stroke="#a8362e" stroke-width=".6"/><path d="M${x} ${y - 3}V${y + 1.2}M${x} ${y - 3}L${x - 2.7} ${y + 0.3}M${x} ${y - 3}L${x + 2.7} ${y + 0.3}" stroke="${rib}" stroke-width=".7" stroke-linecap="round"/>`;
      }).join('')
    )
    .join('');

export default {
  colours: {
    face: '#ffffff',
    ink: '#0f5753',
    red: '#d63a2c',
    back: '#e2584c',
    line: '#ef5d4f',
    emblem: '#2fb5a8',
    gold: '#eca526',
    edge: '#f0b5a6',
  },
  art: {
    letters,
    // with scales
    pip: (suit) =>
      `${shape(SOFT, suit)}<g class="k-cut"><path class="k-line" style="stroke-width:.9" opacity=".75" d="${SCALES[suit]}"/></g>`,
    // twigs of coral, and bubbles
    ace: () =>
      `<g opacity=".6">${around(12, `<path class="k-line" style="stroke-width:1.8" d="${TWIG}"/>`)}</g><g opacity=".4">${around(12, '<circle cy="-32.5" r="1.5"/>', 15, 375)}</g>`,
    // a pufferfish, an angelfish and a lobster
    court: (rank, put) => COURTS[rank](put),
    // the reef
    back: (c) =>
      back(
        c,
        '<rect x="3" y="3" width="82" height="122" fill="url(#sea)"/>' +
          twoWay('<path d="M30 3L22 64H40L42 3ZM52 3L50 64H66L58 3Z" fill="#fff" opacity=".12"/>', 'light') +
          twoWay(
            coral(12, 16, 172, 9.5, 4, '#f59a86') +
              coral(76, 15, 186, 9, 7, '#f59a86') +
              coral(30, 14, 178, 6.5, 5, '#2aa79b', 0.85) +
              coral(60, 14, 183, 7, 2, '#fff2ea', 0.85) +
              '<path d="M42 14V25.5A2.6 2.6 0 0 0 47.2 25.5V14ZM47.5 14V21A2.2 2.2 0 0 0 51.9 21V14Z" fill="#f8b04c"/><path d="M42 25.5A2.6 1.2 0 0 1 47.2 25.5A2.6 1.2 0 0 1 42 25.5ZM47.5 21A2.2 1 0 0 1 51.9 21A2.2 1 0 0 1 47.5 21Z" fill="#b8641d"/>',
            'corals'
          ) +
          `<g transform="translate(44 64)">${around(12, (i) => `<g transform="translate(0 -21.2) scale(.95)">${i % 2 ? FISH('#2aa79b', '#d9fff8') : FISH('#d8432f', '#ffe3d8')}</g>`)}<circle r="9.5" fill="#fff" opacity=".35"/><circle r="8" fill="url(#pearl)" stroke="#fff" stroke-width=".8"/></g>` +
          twoWay(SHELLS, 'shells'),
        {
          defs: '<radialGradient id="sea" gradientUnits="userSpaceOnUse" cx="44" cy="64" r="64"><stop stop-color="#ffe3d8"/><stop offset=".45" stop-color="#f7a896"/><stop offset="1" stop-color="#dd5247"/></radialGradient><radialGradient id="pearl" cx=".5" cy=".5" r=".6"><stop stop-color="#fff"/><stop offset=".6" stop-color="#ffece4"/><stop offset="1" stop-color="#f3a99a"/></radialGradient>',
        }
      ),
  },
};
