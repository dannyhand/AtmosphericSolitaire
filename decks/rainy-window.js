// Rainy Window: the lights of the city at night through four wet panes. The court is a pair
// of rubber boots, a candle and an armchair, there are drops of rain on the suits, and
// lights that are out of focus go around the aces.
import letters from './letters/fingertip.js';
import { SOFT, back, both, hat, outline, round, shape, stamp, twoWay, within } from './kit.js';

// ---------------- the suits and the aces ----------------
/** A number between 0 and 1 that looks like chance, and is the same every time. */
const chance = (n) => (((Math.sin(n * 91.7) * 9173.3) % 1) + 1) % 1;
/** Whether a drop with this radius lies on a suit, clear of its edge. */
const fits = (points, x, y, r) =>
  Array.from({ length: 10 }, (_, i) => [
    x + Math.sin((i * Math.PI) / 5) * (r + 0.9),
    y - Math.cos((i * Math.PI) / 5) * (r + 0.9),
  ]).every((p) => within(points, [[p]]));
/** The drops on a suit: some large ones that have run down, and small ones between them. */
function rain(points, seed) {
  const drops = [];
  for (let i = 0; i < 260 && drops.length < 15; i++) {
    const r = drops.length < 4 ? 1.9 - drops.length * 0.15 : 0.95 - (i % 4) * 0.12;
    const [x, y] = [chance(i + seed) * 26 - 13, chance(i * 1.7 + seed + 50) * 27 - 13];
    const free = drops.every(
      ([ox, oy, or]) =>
        Math.hypot(ox - x, oy - y) > or + r + 1.1 && !(or > 1.3 && r > 1.3 && Math.abs(ox - x) < 4)
    );
    if (free && fits(points, x, y, r)) drops.push([x, y, r]);
  }
  return drops;
}
// the suits, with drops of rain running down them
const SUITS = SOFT.map((d, suit) => {
  const points = outline(d);
  const drops = rain(points, [3, 11, 24, 40][suit]);
  // what a large one leaves behind it, up to the edge
  const trails = drops
    .slice(0, 4)
    .map(([x, y, r]) => Array.from({ length: 24 }, (_, i) => [x + 0.3 * Math.sin(i * 0.7), y - r - i * 0.5]));
  const large = drops.slice(0, 4);
  const shine = `<path class="k-line" style="stroke-width:.75" d="${large.map(([x, y, r]) => `M${(x - r * 0.45).toFixed(1)} ${(y - r * 0.1).toFixed(1)}Q${(x - r * 0.45).toFixed(1)} ${(y - r * 0.55).toFixed(1)} ${(x + r * 0.05).toFixed(1)} ${(y - r * 0.6).toFixed(1)}`).join('')}"/>`;
  /** The suit with these drops on it, and what's under them. */
  const wet = (list, under = '') =>
    `<path class="pip" d="${d}"/><g class="k-cut">${under}<path opacity=".5" d="${list.map((drop) => round(...drop)).join('')}"/></g>${shine}`;
  return {
    middle: wet(
      drops,
      `<path class="k-line" opacity=".26" style="stroke-width:1.5;stroke-linecap:butt" d="${within(points, trails)}"/>`
    ),
    // (small ones would only look like dirt in the corner)
    corner: wet(large),
    court: shape(SOFT, suit),
  };
});
// lights around the aces: [degrees, how far, how large, how bright]
const LIGHTS = Array.from({ length: 32 }, (_, i) => {
  const r = 2 + chance(i + 5) * 3.3;
  return [
    (i * 360) / 32 + chance(i + 90) * 6,
    29 + chance(i * 3 + 7) * (5.5 - r * 0.6),
    r,
    0.2 + chance(i * 5 + 2) * 0.45,
  ];
});

// ---------------- the court ----------------
const BOOT = 'M27 58H53V93C53 96 55 97.5 58 98C68 99.5 76.5 103 77 112V114.5H27Z';
const COURTS = {
  // a pair of rubber boots
  11: (put) =>
    `<g class="k-soft" transform="translate(-16.5 -3)"><path d="${BOOT}"/><path d="M24.5 57H55.5C57 57 57 66 55.5 66H24.5C23 66 23 57 24.5 57ZM25.5 112.5H78C79.5 112.5 80 119.5 78 119.5H25.5C24 119.5 24 112.5 25.5 112.5Z"/></g><path class="k-line k-soft" style="stroke-width:1.7" d="M5 119.5C9 117.5 14 117.5 18 119M80 119.5C82 118.5 84 118.5 86 119"/><path class="k-edge" d="${BOOT}"/><path class="k-edge" d="M25.5 112.5H78C79.5 112.5 80 119.5 78 119.5H25.5C24 119.5 24 112.5 25.5 112.5Z"/><path class="k-edge" d="M24.5 57H55.5C57 57 57 66 55.5 66H24.5C23 66 23 57 24.5 57Z"/>` +
    `<g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.7" d="M31.5 71V88M61 104C66 104.5 70 106 72 109"/><path class="k-line" style="stroke-width:1.2" d="M31 116H34M39 116H42M47 116H50M55 116H58M63 116H66M71 116H74"/><circle cx="36" cy="77" r="3.7"/><circle cx="48" cy="77" r="3.7"/><path class="k-line" style="stroke-width:1.8" d="M38 84.5Q42 88 46 84.5"/>${put(40.5, 100, 14)}</g><circle cx="37.1" cy="76" r="1.3"/><circle cx="49.1" cy="76" r="1.3"/>` +
    `<path class="k-soft" d="${[
      [68, 79, 1.15],
      [75, 67, 0.85],
      [79, 86, 0.9],
      [66, 91.5, 0.7],
      [12, 53, 0.85],
    ]
      .map(([x, y, size]) =>
        stamp('M0-5.5C2-2 3 0 3 1.8C3 3.7 1.6 5 0 5C-1.6 5-3 3.7-3 1.8C-3 0-2-2 0-5.5Z', x, y, 0, size)
      )
      .join('')}"/>${hat(11, 40, 60, 0.94, -3)}`,
  // a candle
  12: (put) =>
    '<circle class="k-soft" cx="44" cy="52" r="15.5" opacity=".5"/><path d="M44 37C46 42 51 45.5 51 52C51 56.5 48 59 44 59S37 56.5 37 52C37 49.5 38.5 47.5 40 45.5C40.5 47 41 47.7 42 48.5C41.5 44 42.5 40 44 37Z"/><path class="k-edge" d="M64 104C70 100.5 80 101.5 80 108C80 114.5 70 115.5 64 112V108.5C69 111.5 75.5 111.5 75.5 108C75.5 104.5 69 104.5 64 107.5Z"/>' +
    '<path class="k-edge" d="M26 64C32 61.5 56 61.5 62 64V110H26Z"/><path class="k-edge" d="M9 107H70C71.5 113.5 65 119.5 58 119.5H21C14 119.5 7.5 113.5 9 107Z"/><path class="k-edge" d="M26 66C26 62.5 32 61.5 44 61.5S62 62.5 62 66V78C62 81.5 57 81.5 57 78V73.5C57 70.5 53 70.5 53 73.5C53 76 49 76 49 73.5C49 71 45.5 71 45.5 73.5V74.5C45.5 77.5 41 77.5 41 74.5V72.5C41 70.3 37.3 70.3 37.3 72.5V74C37.3 76 33.5 76 33.5 74V73C33.5 71.3 31 71.3 31 73V84C31 87 26 87 26 84Z"/>' +
    `<g class="k-cut"><path class="k-line" style="stroke-width:2" d="M36.5 85.5Q39.5 89.2 42.4 85.5M47.6 85.5Q50.5 89.2 53.5 85.5"/><path class="k-line" style="stroke-width:1.3" d="M36.7 86L35.2 87.6M38.3 87.6L37.6 89.5M53.3 86L54.8 87.6M51.7 87.6L52.4 89.5"/><path class="k-line" style="stroke-width:1.6" d="M42.5 91.5Q45 93.5 47.5 91.5"/>${put(45, 99.6, 10)}<path class="k-line k-soft" style="stroke-width:1.5" d="M15 112.5C16.5 115 19 116 22 116"/></g>${hat(12, 44, 66, 0.86)}`,
  // an armchair
  13: (put) =>
    '<path class="k-edge" d="M18 114H26V119.5H19.5ZM70 114H62V119.5H68.5Z"/><path class="k-edge" d="M24 57C32 53.5 56 53.5 64 57C70 59.5 74 66 73 74L69 95H19L15 74C14 66 18 59.5 24 57Z"/><path class="k-edge" d="M22 91H66V108H22Z"/>' +
    `${both('<path class="k-edge" d="M9 84C14 80.5 23 82.5 24.5 90V115.5H14.5C12 115.5 11 114 11 112V97C6 95 5 87.5 9 84Z"/><path class="k-cut k-line k-soft" style="stroke-width:1.3" d="M10.5 89C12.5 86.5 16.5 86.5 18 89.5C18.8 92 16.5 93.8 14.5 92.5"/>')}<path class="k-edge" d="M24 104H64V115.5H24Z"/><path class="k-edge" d="M26 96C32 93 56 93 62 96C64 98 64 104 62 106H26C24 104 24 98 26 96Z"/>` +
    `<g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.4" d="M24 62C21.5 65 20.5 69 21 73L23 83M64 62C66.5 65 67.5 69 67 73L65 83"/><circle cx="35.5" cy="71.5" r="4.2"/><circle cx="52.5" cy="71.5" r="4.2"/><path d="M44 81.5C41 77.8 33.5 78.1 28.5 83.8C34 87.5 41 87 44 84.3C47 87 54 87.5 59.5 83.8C54.5 78.1 47 77.8 44 81.5Z"/>${put(44, 99.9, 9.5)}<path class="k-line k-soft" style="stroke-width:1.3" d="M29 110H59"/></g><circle cx="36.4" cy="72" r="2.1"/><circle cx="51.6" cy="72" r="2.1"/>${hat(13, 44, 59.5, 1.05)}`,
};

// ---------------- the back ----------------
/** A light that's out of focus. */
const light = (x, y, r, colour, much = 0.45) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${colour}" opacity="${much}"/><circle cx="${x}" cy="${y}" r="${(r - 0.4).toFixed(1)}" fill="none" stroke="${colour}" stroke-width=".8" opacity="${Math.min(1, much + 0.25).toFixed(2)}"/>`;
/** A drop on the glass. */
const drop = (x, y, r) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#0a1322" opacity=".45"/><path d="M${(x - r * 0.85).toFixed(1)} ${y}A${r * 0.85} ${r * 0.85} 0 0 0 ${(x + r * 0.85).toFixed(1)} ${y}" fill="#cfe2f7" opacity=".7"/><circle cx="${(x - r * 0.3).toFixed(1)}" cy="${(y - r * 0.35).toFixed(1)}" r="${(r * 0.22).toFixed(1)}" fill="#fff"/>`;

export default {
  colours: {
    face: '#131c2c',
    ink: '#e7edf7',
    red: '#ff9180',
    back: '#0f1829',
    line: '#72b8ea',
    emblem: '#f0a44c',
    gold: '#ffbd66',
    edge: '#7089b0',
  },
  art: {
    letters: { ...letters, bold: 1 },
    // with drops of rain on them
    pip: (suit, place) => SUITS[suit][place],
    // lights that are out of focus
    ace: () =>
      LIGHTS.map(([deg, far, r, much]) => {
        const a = (deg * Math.PI) / 180;
        return `<circle cx="${(Math.sin(a) * far).toFixed(1)}" cy="${(-Math.cos(a) * far).toFixed(1)}" r="${r.toFixed(1)}" opacity="${much.toFixed(2)}"/>`;
      }).join(''),
    // boots, a candle and an armchair
    court: (rank, put) => COURTS[rank](put),
    // the window
    back: (c) =>
      back(
        c,
        '<rect x="3" y="3" width="82" height="122" fill="url(#evening)"/>' +
          twoWay(
            `<g fill="#1b2a47"><path d="M5 60V22H17V60ZM20 60V34H30V60ZM60 60V26H69V60ZM72 60V16H83V60Z"/></g><g fill="#f0a44c" opacity=".55"><path d="M8 27H10.5V30H8ZM12.5 27H15V30H12.5ZM8 34H10.5V37H8ZM12.5 41H15V44H12.5ZM22.5 39H25V42H22.5ZM75 22H77.5V25H75ZM79 22H81.5V25H79ZM75 30H77.5V33H75ZM79 38H81.5V41H79ZM62.5 32H65V35H62.5ZM62.5 45H65V48H62.5Z"/></g><g fill="#72b8ea" opacity=".5"><path d="M12.5 34H15V37H12.5ZM22.5 47H25V50H22.5ZM75 46H77.5V49H75ZM66 39H68V42H66Z"/></g>` +
              light(20, 27, 6.5, '#f0a44c') +
              light(31, 43, 5, '#ff7d7d', 0.4) +
              light(11, 48, 5.8, '#ffd28a', 0.35) +
              light(33, 24, 3.6, '#72b8ea') +
              light(26, 54, 4.2, '#4fc3b0', 0.42) +
              light(57, 23, 5.6, '#ffd28a', 0.42) +
              light(68, 35, 6.8, '#f0a44c', 0.4) +
              light(57, 40, 4.5, '#b58cf0', 0.42) +
              light(79, 50, 5.2, '#ff7d7d', 0.38) +
              light(65, 53, 4, '#72b8ea') +
              light(77, 26, 3.8, '#4fc3b0', 0.4),
            'lights'
          ) +
          twoWay(
            `<path d="M14 21V38M36 21V33M62 21V44M73 21V29M25.5 21V30" stroke="#cfe2f7" stroke-width="1.2" stroke-linecap="round" opacity=".22"/>${drop(14, 40, 2.3)}${drop(36, 35, 1.9)}${drop(62, 46, 2.3)}${drop(73, 31, 1.9)}${drop(25.5, 32, 1.7)}${drop(9, 57, 1.3)}${drop(20, 47, 1.1)}${drop(52, 31, 1.2)}${drop(33, 55, 1.3)}${drop(55, 56, 1.5)}${drop(80, 41, 1.2)}${drop(70, 57, 1.1)}${drop(8, 31, 1.2)}`,
            'drops'
          ) +
          '<path d="M41 18H47V110H41ZM5 61H83V67H5Z" fill="#7a4c2c"/><path d="M41 18H42.2V110H41ZM45.8 18H47V110H45.8ZM5 61H83V62.2H5ZM5 65.8H83V67H5Z" fill="#5a3620"/><path d="M41 61H47V67H41Z" fill="#8f5d38"/>' +
          twoWay(
            '<path d="M3 3H85V19H3Z" fill="#7a4c2c"/><path d="M3 17.8H85V19.5H3Z" fill="#5a3620"/><path d="M3 5H8.2V64H3ZM79.8 5H85V64H79.8Z" fill="#7a4c2c"/><path d="M8.2 19V64M79.8 19V64" stroke="#5a3620" stroke-width="1"/><path d="M5 9.5C20 8 30 11 44 9.5S68 8 83 9.8M5 14C24 13 40 15.5 58 14S76 13.5 83 14" fill="none" stroke="#5a3620" stroke-width=".8" opacity=".7"/><path d="M12 12.3C24 17.3 32 17.3 44 12.3S64 17.3 76 12.3" fill="none" stroke="#2b3346" stroke-width=".9"/><g stroke="#2b3346" stroke-width=".5"><circle cx="16" cy="14.8" r="1.9" fill="#ffd28a"/><circle cx="28" cy="17" r="1.9" fill="#ff9180"/><circle cx="40" cy="14.8" r="1.9" fill="#72b8ea"/><circle cx="52" cy="15.3" r="1.9" fill="#ffd28a"/><circle cx="62" cy="16.5" r="1.9" fill="#4fc3b0"/><circle cx="72" cy="14.8" r="1.9" fill="#ff9180"/></g>',
            'frame'
          ),
        {
          defs: '<linearGradient id="evening" gradientUnits="userSpaceOnUse" x1="0" y1="18" x2="0" y2="110"><stop stop-color="#101a33"/><stop offset=".5" stop-color="#4b3f6b"/><stop offset="1" stop-color="#101a33"/></linearGradient>',
        }
      ),
  },
};
