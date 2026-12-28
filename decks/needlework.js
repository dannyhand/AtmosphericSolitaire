// Needlework: two hares sewn on mulberry cloth, between flowers. The court is a pair of scissors,
// a reel of thread and a sewing machine, the ranks and the suits are cross-stitched, and the aces
// are still in their hoop.
import { SOFT, around, back, both, hat, ribbon, round, shape, stamp, twoWay } from './kit.js';

// ---------------- cross-stitch ----------------
/**
 * A pattern as it's written for cross-stitch: rows of squares, where an x is a stitch. Gives the
 * stitches as a path to draw as a line, with squares `cell` wide, from x, y on.
 */
const crosses = (rows, cell, x = 0, y = 0) => {
  // how far a thread goes across its square, and where that begins
  const long = (cell * 0.9).toFixed(2);
  const edge = cell * 0.05;
  return rows
    .flatMap((row, j) =>
      [...row].map((is, i) => {
        if (is !== 'x') return '';
        const at = `${+(x + i * cell + edge).toFixed(1)} ${+(y + j * cell + edge).toFixed(1)}`;
        return `M${at}l${long} ${long}m0-${long}l-${long} ${long}`;
      })
    )
    .join('');
};
/** The same pattern filled in, for where the stitches would be too small to see. */
const filled = (rows, cell, x, y) =>
  rows
    .flatMap((row, j) =>
      [...row.matchAll(/x+/g)].map(
        (m) =>
          `M${(x + m.index * cell).toFixed(2)} ${(y + j * cell).toFixed(2)}h${(m[0].length * cell).toFixed(2)}v${cell + 0.06}h-${(m[0].length * cell).toFixed(2)}Z`
      )
    )
    .join('');
/** A pattern from a drawing of it: the rows, with a slash between them. */
const rows = (drawing) => drawing.split('/');
const GLYPHS = {
  A: '..xxx../.xxxxx./xx...xx/xx...xx/xxxxxxx/xxxxxxx/xx...xx/xx...xx/xx...xx',
  2: '.xxxxx./xxxxxxx/xx...xx/....xxx/...xxx./..xxx../.xxx.../xxxxxxx/xxxxxxx',
  3: '.xxxxx./xxxxxxx/.....xx/..xxxxx/..xxxx./.....xx/xx...xx/xxxxxxx/.xxxxx.',
  4: '....xx./...xxx./..xxxx./.xx.xx./xx..xx./xxxxxxx/xxxxxxx/....xx./....xx.',
  5: 'xxxxxxx/xxxxxxx/xx...../xxxxxx./xxxxxxx/.....xx/xx...xx/xxxxxxx/.xxxxx.',
  6: '.xxxxx./xxxxxx./xx...../xxxxxx./xxxxxxx/xx...xx/xx...xx/xxxxxxx/.xxxxx.',
  7: 'xxxxxxx/xxxxxxx/.....xx/....xxx/....xx./...xxx./...xx../..xxx../..xx...',
  8: '.xxxxx./xxxxxxx/xx...xx/xxxxxxx/.xxxxx./xx...xx/xx...xx/xxxxxxx/.xxxxx.',
  9: '.xxxxx./xxxxxxx/xx...xx/xx...xx/xxxxxxx/.xxxxxx/.....xx/.xxxxxx/.xxxxx.',
  1: '..xx/.xxx/xxxx/..xx/..xx/..xx/..xx/..xx/..xx',
  0: '.xxxx./xxxxxx/xx..xx/xx..xx/xx..xx/xx..xx/xx..xx/xxxxxx/.xxxx.',
  J: '..xxxx/..xxxx/....xx/....xx/....xx/....xx/xx..xx/xxxxxx/.xxxx.',
  Q: '.xxxxx./xxxxxxx/xx...xx/xx...xx/xx...xx/xx.x.xx/xx.xxxx/xxxxxx./.xxxxxx',
  K: 'xx...xx/xx..xxx/xx.xxx./xxxxx../xxxx.../xxxxx../xx.xxx./xx..xxx/xx...xx',
};
// the ranks, nine squares tall: 22 in all. (What's behind the stitches keeps them easy to read where they're small)
const CELL = 22 / 9;
// the ranks as js/card-art.js wants them: how far it is to the next one, the stitches, and what's behind
// those
const letters = Object.fromEntries(
  Object.entries(GLYPHS).map(([name, drawing]) => {
    const pattern = rows(drawing);
    return [
      name,
      [(pattern[0].length + 0.75) * CELL, crosses(pattern, CELL, 0, -22), filled(pattern, CELL, 0, -22)],
    ];
  })
);
const PATTERNS = [
  '......x....../.....xxx...../.....xxx...../....xxxxx..../...xxxxxxx.../..xxxxxxxxx../.xxxxxxxxxxx./..xxxxxxxxx../...xxxxxxx.../....xxxxx..../.....xxx...../.....xxx...../......x......',
  '..xxx...xxx../.xxxxx.xxxxx./xxxxxxxxxxxxx/xxxxxxxxxxxxx/xxxxxxxxxxxxx/.xxxxxxxxxxx./.xxxxxxxxxxx./..xxxxxxxxx../...xxxxxxx.../....xxxxx..../.....xxx...../......x......',
  '......x....../.....xxx...../.....xxx...../....xxxxx..../...xxxxxxx.../..xxxxxxxxx../.xxxxxxxxxxx./xxxxxxxxxxxxx/xxxxxxxxxxxxx/xxxxxxxxxxxxx/.xxxx.x.xxxx./..xx..x..xx../.....xxx...../....xxxxx....',
  '.....xxx...../....xxxxx..../...xxxxxxx.../...xxxxxxx.../....xxxxx..../.xxx.xxx.xxx./xxxxxxxxxxxxx/xxxxxxxxxxxxx/xxxxxxxxxxxxx/.xxx..x..xxx./.....xxx...../....xxxxx....',
].map(rows);
const SQUARE = 2.12;
// the suits: with stitches for the middle of a card, and without them where they're small
const SUITS = PATTERNS.map((pattern) => {
  const [x, y] = [(-13 * SQUARE) / 2, (-pattern.length * SQUARE) / 2];
  return {
    sewn: `<path opacity=".34" d="${filled(pattern, SQUARE, x, y)}"/><path class="pip k-line" style="stroke-width:.95;stroke-linecap:butt" d="${crosses(pattern, SQUARE, x, y)}"/>`,
    small: `<path class="pip" d="${filled(pattern, SQUARE, x, y)}"/>`,
  };
});

// ---------------- the court ----------------
// one half of the scissors: a loop for the fingers, and the blade on the other side of the screw
const HALF =
  'M28.5 53.5C36 53.5 41.5 59 41.5 66C41.5 70.5 40.2 74 41.5 77.5L46.8 89.5L62.6 116.5C63.5 118.2 62 119.6 60.4 118.8C52 113.8 42 103 37.6 92.5L33.6 81C32.6 78.6 31 78.5 28.5 78.5C21 78.5 15.5 73 15.5 66S21 53.5 28.5 53.5ZM28.5 58.7C24 58.7 20.7 61.9 20.7 66S24 73.3 28.5 73.3S36.3 70.1 36.3 66S33 58.7 28.5 58.7Z';
// the thread on the reel: line under line
const WOUND = [66, 69.5, 91, 94.5, 98, 101.5, 105]
  .map((y) => `M${y > 87 && y < 104 ? '25.6' : '25.4'} ${y}Q44 ${y + 3} 62.6 ${y}`)
  .join('');
const COURTS = {
  // a pair of scissors
  11: (put) =>
    '<path class="k-line k-soft" style="stroke-width:1.5" pathLength="60" stroke-dasharray="1.2 1.2" d="M10 113C17 109 24 116 31 112M57 112C64 116 71 109 78 113"/>' +
    `${both(`<path class="k-edge" fill-rule="evenodd" d="${HALF}"/>`)}<path class="k-cut k-line k-soft" style="stroke-width:1.2" d="M41.8 97.5C45.5 104 50.5 109.8 56.5 114.2M46.2 97.5C42.5 104 37.5 109.8 31.5 114.2"/>` +
    `${both('<circle cx="28.5" cy="66" r="6.2"/><circle class="k-cut" cx="30.2" cy="66.8" r="3.4"/><circle cx="29.2" cy="65.6" r="1.1"/>')}<circle class="k-edge" cx="44" cy="87" r="10.6"/><circle class="k-cut" cx="44" cy="87" r="8.8"/>${put(44, 87, 12)}<path class="k-line" style="stroke-width:1.9" d="M39.6 72.6Q44 76.6 48.4 72.6"/>${hat(11, 43, 58.6, 0.9, -3)}`,
  // a reel of thread
  12: (put) =>
    '<g class="k-line"><path style="stroke-width:1.7" d="M62 101.5C72 103 79.5 96 77.5 86C76 78.5 69.5 74 71.3 63.5"/></g><path class="k-edge" fill-rule="evenodd" d="M75.8 47.2C77.2 47.5 77.8 49 77.4 51L67.2 100L64.6 107.5C64.2 108.6 63.2 108.4 63.3 107.2L64.3 99.3L73.6 49.5C74 47.8 74.8 47 75.8 47.2ZM74.7 51.4L72.9 60.6L73.8 60.8L75.7 51.6Z"/>' +
    '<path class="k-edge" d="M24.5 61H63.5V110H24.5Z"/><path class="k-edge" d="M21 107H67C69 107 70.5 108.5 70.5 110.5V113.5C70.5 116.9 58 119.5 44 119.5S17.5 116.9 17.5 113.5V110.5C17.5 108.5 19 107 21 107Z"/><path class="k-edge" d="M44 52.5C57.5 52.5 68 54.9 68 58V60.6C68 63.7 57.5 66 44 66S20 63.7 20 60.6V58C20 54.9 30.5 52.5 44 52.5Z"/>' +
    `<g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.3" d="${WOUND}"/><path class="k-line k-soft" style="stroke-width:1.2" d="M22.5 60.6C28 63.2 60 63.2 65.5 60.6M20.5 112.8C28 116.6 60 116.6 67.5 112.8"/></g><path d="M34.5 88H53.5V107H34.5Z"/>` +
    `<g class="k-cut">${both('<path class="k-line" style="stroke-width:2.1" d="M31.6 77.4Q35.6 81.6 39.6 77.4"/><path class="k-line" style="stroke-width:1.4" d="M31.8 77.9L29.8 79.6M33.8 79.9L32.8 82.1"/>')}<path class="k-line" style="stroke-width:1.7" d="M41 83.6Q44 86.1 47 83.6"/>${put(44, 97.4, 14)}</g>${hat(12, 44, 59.4, 0.96)}`,
  // a sewing machine
  13: (put) =>
    '<path class="k-edge" d="M57 58H66V60H64.4V69H58.6V60H57Z"/><path class="k-edge" d="M55.5 56.2H67.5V59H55.5Z"/>' +
    '<circle class="k-edge" cx="77" cy="77.5" r="8.4"/><g class="k-cut"><circle cx="77" cy="77.5" r="5.4"/></g><circle cx="77" cy="77.5" r="2.2"/><path class="k-line" style="stroke-width:1.4" d="M77 72V83M71.6 77.5H82.4"/>' +
    '<path class="k-edge" d="M16 65.5C16 63 18 61.5 20.5 61.5C30 61.5 34 66.5 44 66.5H61C68.5 66.5 73 71 73 78.5V107.5H52V93C52 89.8 50 87.8 46.8 87.8H34.5C32.6 87.8 31.4 88.6 31.4 90.4V93.5H16Z"/><path class="k-edge" d="M9 105.5H79C80.4 105.5 81.5 106.6 81.5 108V114H6.5V108C6.5 106.6 7.6 105.5 9 105.5Z"/><path class="k-edge" d="M4.5 113H83.5V117.4C83.5 118.6 82.6 119.5 81.4 119.5H6.6C5.4 119.5 4.5 118.6 4.5 117.4Z"/>' +
    '<path class="k-line" style="stroke-width:2.4" d="M23.7 93.5V98.5"/><path class="k-line" style="stroke-width:1.3" d="M23.7 98V104.5"/><path d="M19.5 101.2H28V103.8H19.5Z"/><g class="k-line k-soft"><path style="stroke-width:1.4" d="M61.5 57C48 45 28 52 14.5 56C10.5 60 11.5 74 13 84L23.7 97"/></g>' +
    `<g class="k-cut"><circle cx="35.5" cy="76.4" r="4.4"/><circle cx="50" cy="76.4" r="4.4"/><path class="k-line" style="stroke-width:1.4" d="M19 69V89M22.6 69V89"/><path class="k-line k-soft" style="stroke-width:1.2" d="M8.5 116.2H79.5"/>${put(62.6, 96.6, 14)}</g><circle cx="36.4" cy="77.1" r="2.3"/><circle cx="49" cy="77.1" r="2.3"/><path class="k-cut k-line" style="stroke-width:1.6" d="M39.4 83.6Q42.8 86 46.2 83.6"/>` +
    `<g class="k-gold"><path class="k-line" style="stroke-width:1.3" d="M12 109.8C15 107.6 17 107.6 19 109.8S23.6 112 26 109.8S31 107.6 33 109.8S37.6 112 40 109.8S45 107.6 47 109.8S51.6 112 54 109.8S59 107.6 61 109.8S65.6 112 68 109.8S73 107.6 76 109.8"/></g>${hat(13, 41, 66.2, 0.94, -2)}`,
};

// ---------------- the back ----------------
/**
 * A flower sewn around 0,0: `n` petals of this colour, `far` from the middle and `wide`, with the thread's
 * light and dark lines in them, and beads in its heart.
 */
const flower = (n, far, wide, [colour, light, dark], heart) =>
  `${around(n, `<path d="M0 0C${-wide} ${-far * 0.3} ${-wide * 1.05} ${-far} 0 ${-far}S${wide} ${-far * 0.3} 0 0Z" fill="${colour}" stroke="${dark}" stroke-width=".5"/><path d="M${(-wide * 0.32).toFixed(1)} ${(-far * 0.5).toFixed(1)}V${(-far * 0.82).toFixed(1)}M${(wide * 0.32).toFixed(1)} ${(-far * 0.5).toFixed(1)}V${(-far * 0.82).toFixed(1)}M0 ${(-far * 0.55).toFixed(1)}V${(-far * 0.93).toFixed(1)}" stroke="${light}" stroke-width=".6" stroke-linecap="round"/>`)}${heart}`;
const RED = ['#ee5f66', '#ffa3a0', '#a62c48'];
const PINK = ['#f08cb8', '#ffc4dc', '#b04a80'];
const BLUE = ['#5fa8e8', '#a9d6ff', '#2c62a8'];
const CREAM = ['#f7e7cf', '#fffaf0', '#c4a27c'];
const YELLOW = ['#f5b32c', '#ffdc7c', '#b5730c'];
/** Gold beads: one in the middle and `n` around it, each this big. */
const beads = (n, r, colour = '#f5b32c', dark = '#a8650a') =>
  `<path d="${round(0, 0, r)}${Array.from({ length: n }, (_, i) => round(Math.sin((i * 2 * Math.PI) / n) * r * 1.9, -Math.cos((i * 2 * Math.PI) / n) * r * 1.9, r)).join('')}" fill="${colour}" stroke="${dark}" stroke-width=".35"/>`;
const ROSE = flower(
  8,
  11.5,
  5.6,
  RED,
  `${flower(8, 6, 2.9, YELLOW, '')}${beads(6, 0.95, '#fff3dc', '#c4a27c')}`
);
const DAISY = flower(10, 5.6, 1.7, CREAM, beads(6, 0.62));
const BELLFLOWER = flower(6, 5.6, 3, BLUE, `${flower(6, 2.9, 1.4, CREAM, '')}${beads(0, 1)}`);
const PEONY = flower(7, 6.6, 3.3, PINK, `${flower(7, 3.6, 1.7, RED, '')}${beads(5, 0.55)}`);
/** A flower at x, y. */
const at = (x, y, it, size = 1) => `<g transform="translate(${x} ${y}) scale(${size})">${it}</g>`;
const LEAF = 'M0 0C-2.8-1.6-3.6-6-0-10.4C3.6-6 2.8-1.6 0 0Z';
/** A leaf at x, y, with the threads on both sides of its middle. */
const leaf = (x, y, deg, size = 1, colour = '#3fa06b') =>
  `<path d="${stamp(LEAF, x, y, deg, size)}" fill="${colour}" stroke="#1d5a45" stroke-width=".5"/><path d="${stamp('M0-1L0-9M0-3L-1.6-4.6M0-3L1.6-4.6M0-5.2L-1.6-6.6M0-5.2L1.6-6.6', x, y, deg, size)}" fill="none" stroke="#a8e0a0" stroke-width=".5" stroke-linecap="round" opacity=".85"/>`;
// a hare that sits and looks to the right
const HARE_BODY =
  'M33.5 48.5C31 46 31.5 40.5 35 37.2C38.5 34 42.5 33.5 46 34.8C46.5 32 48.5 29.8 51.5 29.2C55.5 28.6 59.5 30.6 60.5 33.4C61.3 35.6 59.4 37.4 56.6 37.8C54.4 38.1 53.2 38.6 52.8 40.4C52.5 43.4 53.2 46 54.2 48.5Z';
const HARE =
  `<path d="${stamp('M0 0C-3.4-2.6-4.6-9-2.6-14.4C1.4-11.6 2.9-5.4 2.4-.4Z', 50.6, 31, -16)}" fill="#dcc09a" stroke="#8a6a4a" stroke-width=".5"/><path d="${stamp('M0 0C-3.4-2.6-4.6-9-2.6-14.4C1.4-11.6 2.9-5.4 2.4-.4Z', 53.4, 30.6, 6)}" fill="#f7e7cf" stroke="#8a6a4a" stroke-width=".5"/><path d="${stamp('M-.4-2C-2-4.6-2.6-8.6-1.8-11.6C.4-9 1.2-5 1-2Z', 53.4, 30.6, 6)}" fill="#f08cb8"/>` +
  `<circle cx="32.6" cy="45.4" r="2.7" fill="#fffaf0" stroke="#c4a27c" stroke-width=".5" stroke-dasharray=".9 .5"/><path d="${HARE_BODY}" fill="#f7e7cf" stroke="#8a6a4a" stroke-width=".6"/>` +
  '<path d="M35.6 41.5C37 38.6 39.6 36.6 42.6 36M37.6 43.5C38.6 41 40.6 39 43 38.2M48.6 40.5V46.4M50.6 40.8V46.8M46.6 41V46M49.4 32.5L52.4 31.3M50.2 34.6L53 33.8M35 47H52" fill="none" stroke="#d9b98f" stroke-width=".6" stroke-linecap="round"/><path d="M36.8 45.8H46.4M37.8 47H45" fill="none" stroke="#fff" stroke-width=".6" stroke-linecap="round"/>' +
  `<circle cx="55.6" cy="32.8" r="1.15" fill="#3a1330"/><circle cx="55.9" cy="32.5" r=".35" fill="#fff"/><circle cx="60.2" cy="33.8" r=".8" fill="#ee5f66"/><ellipse cx="55.6" cy="35.7" rx="1.7" ry="1" fill="#f08cb8" opacity=".8"/><path d="M61 34.6L63.6 34M61 35.2L63.4 35.8" stroke="#fff3dc" stroke-width=".35" stroke-linecap="round"/><path d="M47 37.6Q50.4 40.2 53.4 38.6" fill="none" stroke="#1d7a5a" stroke-width="1.3" stroke-linecap="round"/><path d="M48.4 38.5h.01M50.3 39.2h.01M52.2 39h.01" stroke="#f5b32c" stroke-width="1" stroke-linecap="round"/>` +
  at(41.6, 42.4, flower(6, 3, 1.5, RED, beads(0, 0.8)));
// the weave of the cloth: one thread in four, both ways
const WEAVE = `${Array.from({ length: 39 }, (_, i) => `M5 ${6 + i * 3.05}H83`).join('')}${Array.from({ length: 26 }, (_, i) => `M${6 + i * 3.05} 5V123`).join('')}`;

export default {
  colours: {
    face: '#43153a',
    ink: '#fff1ea',
    red: '#ff938c',
    back: '#6b2460',
    line: '#ffc64a',
    emblem: '#8fe08a',
    gold: '#ffcb57',
    edge: '#b06aa0',
  },
  art: {
    letters: { ...letters, bold: 1.08, faint: 0.5 },
    // cross-stitched, or filled in where they're small
    pip: (suit, place) => (place === 'middle' ? SUITS[suit].sewn : SUITS[suit].small),
    // the hoop, with its screw at the top
    ace: () =>
      `<g class="k-line"><circle r="32.4" opacity=".75" style="stroke-width:2.2"/><circle r="29" opacity=".4" style="stroke-width:1.6"/><circle r="25.4" opacity=".5" style="stroke-width:1.1;stroke-linecap:butt" pathLength="80" stroke-dasharray="1.15 .85"/></g><path class="k-edge" style="stroke-width:1.4" d="M-5.4-35.8H-1V-30H-5.4ZM1-35.8H5.4V-30H1Z"/><path class="k-line" style="stroke-width:1.7" d="M-7.4-33.4H8.6"/>`,
    // a pair of scissors, a reel and a sewing machine
    court: (rank, put) => COURTS[rank](put),
    // two hares between flowers
    back: (c) =>
      back(
        c,
        `<path d="${WEAVE}" stroke="#fff" stroke-width=".45" opacity=".08"/><rect x="7.4" y="7.4" width="73.2" height="113.2" rx="3" fill="none" stroke="#fff1ea" stroke-width="1.1" stroke-linecap="round" pathLength="152" stroke-dasharray="1.1 .9"/>` +
          twoWay(
            '<path d="M10 14C7.5 28 13 42 9.5 56S13 84 10 98" fill="none" stroke="#2f8a62" stroke-width="1.7" stroke-linecap="round"/><path d="M12 14C24 20 32 12 44 16S66 12 78 15" fill="none" stroke="#2f8a62" stroke-width="1.7" stroke-linecap="round"/>' +
              leaf(9.8, 27, 62, 0.8, '#54b04f') +
              leaf(10.8, 35, -58, 0.7) +
              leaf(11, 44, 66, 0.85) +
              leaf(9.8, 53, -60, 0.7, '#54b04f') +
              leaf(9.8, 72, 60, 0.8) +
              leaf(11.2, 81, -56, 0.7, '#54b04f') +
              leaf(11, 90, 64, 0.8, '#54b04f') +
              leaf(22, 16.5, 152, 0.8) +
              leaf(24, 16.8, 30, 0.7, '#54b04f') +
              leaf(35, 15.2, 168, 0.75, '#54b04f') +
              leaf(53, 15.6, 196, 0.8) +
              leaf(54, 15.4, -24, 0.7, '#54b04f') +
              leaf(65, 14, 158, 0.8) +
              leaf(67, 13.6, 34, 0.68, '#54b04f') +
              leaf(76, 14.6, 200, 0.7),
            'vine'
          ) +
          twoWay(
            at(12.5, 13, PEONY, 1.06) +
              at(29.5, 13.6, DAISY, 1.02) +
              at(44, 13.4, BELLFLOWER, 1.08) +
              at(59.6, 13, DAISY, 0.98) +
              at(74.6, 13.4, PEONY, 0.98) +
              at(11, 62.5, BELLFLOWER, 0.9),
            'flowers'
          ) +
          twoWay(
            leaf(44, 64, 34, 1.62) +
              leaf(44, 64, 62, 1.62, '#54b04f') +
              leaf(44, 64, 90, 1.72) +
              leaf(44, 64, 118, 1.62, '#54b04f') +
              leaf(44, 64, 146, 1.62),
            'leaves'
          ) +
          `<g transform="translate(44 64)">${ROSE}</g>` +
          twoWay(HARE, 'hare')
      ),
  },
};
