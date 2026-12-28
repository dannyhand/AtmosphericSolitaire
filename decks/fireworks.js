// Fireworks: midnight on New Year's Eve, over a city with all its lights on. The court is a
// rocket, a glass of something with bubbles and the clock tower, a firework goes off inside
// each suit, and a bigger one around the aces.
import letters from './letters/sparkler.js';
import { SOFT, around, back, hat, outline, round, shape, stamp, star, twoWay, within } from './kit.js';

// ---------------- the suits and the aces ----------------
// where it goes off in each
const HEARTS = [
  [0, 0],
  [0, -0.5],
  [0, 1.5],
  [0, 0],
];
/** A line of sparks from the middle outward: its direction in degrees, and from where to where. */
const streak = (x, y, deg, from, to) =>
  Array.from({ length: 12 }, (_, i) => {
    const r = from + ((to - from) * i) / 11;
    return [x + Math.sin((deg * Math.PI) / 180) * r, y - Math.cos((deg * Math.PI) / 180) * r];
  });
// the suits, with a firework going off in each
const SUITS = SOFT.map((d, suit) => {
  const [x, y] = HEARTS[suit];
  const points = outline(d);
  const rays = Array.from({ length: 12 }, (_, i) => [
    streak(x, y, i * 30, 2.7, 5.8),
    streak(x, y, i * 30 + 15, 6.6, 8.8),
    streak(x, y, i * 30, 9.3, 11.5),
    streak(x, y, i * 30 + 15, 11.5, 13.5),
  ]).flat();
  return `<path class="pip" d="${d}"/><g class="k-cut k-line"><path opacity=".5" style="stroke-width:1.2" d="${within(points, rays)}"/><path opacity=".6" style="stroke-width:1.9" d="M${x} ${y}h.01"/></g>`;
});
// a ray that starts thin, and the spark at its end
const RAY = 'M-.35-25.5L.35-25.5L1-31.8L-1-31.8Z';

// ---------------- the court ----------------
const COURTS = {
  // a rocket
  11: (put) =>
    `<g class="k-soft">${[
      [13, 60, 4],
      [76, 74, 3.4],
      [17, 92, 3],
      [73, 108, 4.2],
      [66, 96, 2],
    ]
      .map(([x, y, r]) => `<path transform="translate(${x} ${y})" d="${star(5, r, r * 0.48)}"/>`)
      .join('')}</g><g transform="rotate(11 44 90)"><path class="k-edge" d="M50 94H55V121H50Z"/>` +
    '<g class="k-gold"><path d="M38 103L36 115.5M42.5 103V118M33.5 103L29 112M46.5 103L48 111" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M31.5 116.5h.01M39 120h.01M26 104.5h.01" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></g>' +
    '<path class="k-edge" d="M30 66H58V102H30Z"/><path class="k-edge" d="M26 68.5L36.5 53H51.5L62 68.5Z"/>' +
    `<g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.3" d="M30 98.5H58"/><circle cx="38" cy="77" r="3.6"/><circle cx="50" cy="77" r="3.6"/><path class="k-line" style="stroke-width:1.8" d="M40.2 83.3Q44 86.6 47.8 83.3"/>${put(44, 92.3, 9.3)}</g><circle cx="39" cy="76" r="1.3"/><circle cx="51" cy="76" r="1.3"/>${hat(11, 44, 59, 0.9, -3)}</g>`,
  // a glass of something with bubbles
  12: (put) =>
    `<g class="k-soft">${[
      [15, 62, 3.8],
      [74, 66, 4.2],
      [11, 88, 2.8],
      [77, 92, 3.2],
    ]
      .map(([x, y, r]) => `<path transform="translate(${x} ${y})" d="${star(4, r, r * 0.28)}"/>`)
      .join(
        ''
      )}<path d="${round(27, 47, 1.7)}${round(61.5, 45.5, 2)}${round(58, 52, 1.2)}${round(31, 52.5, 1.1)}"/></g><path class="k-edge" d="M42 92H46V116H42Z"/><path class="k-edge" d="M27 116.5C27 114 34.5 112.8 44 112.8S61 114 61 116.5S53.5 119.8 44 119.8S27 119 27 116.5Z"/><path class="k-edge" d="M27.5 58C27 73 29 88 38 93.5C41.5 95.5 46.5 95.5 50 93.5C59 88 61 73 60.5 58C60.5 60.2 53 62 44 62S27.5 60.2 27.5 58Z"/><ellipse class="k-edge" cx="44" cy="58" rx="16.5" ry="3.9"/>` +
    `<g class="k-cut"><path opacity=".2" d="M27.7 66C33 69.5 55 69.5 60.3 66C60 78 57.5 89 50 93.5C46.5 95.5 41.5 95.5 38 93.5C30.5 89 28 78 27.7 66Z"/><path class="k-line" style="stroke-width:1.9" d="M33.5 73Q36.7 76.7 39.7 73M48.3 73Q51.3 76.7 54.5 73"/><path class="k-line" style="stroke-width:1.3" d="M33.7 73.5L32.2 75M35.5 75.2L34.8 77.1M54.3 73.5L55.8 75M52.5 75.2L53.2 77.1"/><path class="k-line" style="stroke-width:1.5" d="M41.7 78Q44 79.9 46.3 78"/><path class="k-soft" d="${round(34.5, 81.5, 1.3)}${round(53.7, 82.5, 1.6)}${round(44, 70, 1)}${round(50.5, 69.8, 0.9)}${round(38, 70.3, 0.9)}"/>${put(44, 86.8, 10.5)}</g><path class="k-line k-soft" style="stroke-width:1.3" d="M34 117.3C37 118 41 118.3 44 118.3"/>${hat(12, 44, 58, 0.88)}`,
  // the clock tower
  13: (put) =>
    `<g class="k-soft"><path d="M3 119.5V97H10V88H17V119.5ZM71 119.5V91H78V101H85V119.5Z"/><path class="k-line" style="stroke-width:1.7" d="M12 52V47M12 62V67M7 57H2.5M17 57H21.5M8.5 53.5L5.5 50.5M15.5 53.5L18.5 50.5M8.5 60.5L5.5 63.5M15.5 60.5L18.5 63.5M76 60V55M76 70V75M71 65H66.5M81 65H85.5M72.5 61.5L69.5 58.5M79.5 61.5L82.5 58.5M72.5 68.5L69.5 71.5M79.5 68.5L82.5 71.5"/></g><path class="k-edge" d="M29 98H59V119.5H29Z"/><path class="k-edge" d="M25 63H63V98.5H25Z"/><path class="k-edge" d="M22 59H66V65H22ZM22 96H66V101H22Z"/>` +
    `<g class="k-cut"><circle cx="44" cy="80.5" r="14.5"/><path class="k-line k-soft" style="stroke-width:1.3" d="M34 105V116M54 105V116"/>${put(44, 110.5, 12.5)}</g><circle cx="44" cy="80.5" r="13.2"/><g class="k-cut"><g class="k-line" style="stroke-width:1.3" transform="translate(44 80.5)">${around(12, '<path d="M0-10.6V-11.6"/>')}</g><circle cx="38.8" cy="77" r="3"/><circle cx="49.2" cy="77" r="3"/><path d="M44 84.3C42 81.9 37.2 82.1 34 85.8C37.5 88.2 42.1 87.9 44 86.2C45.9 87.9 50.5 88.2 54 85.8C50.8 82.1 46 81.9 44 84.3Z"/></g><circle cx="39.5" cy="77.4" r="1.5"/><circle cx="48.5" cy="77.4" r="1.5"/>${hat(13, 44, 60.5, 1.06)}`,
};

// ---------------- the back ----------------
/** A firework around x, y: `n` rays in turns of two colours, `r` far. */
const burst = (x, y, r, n, one, two) =>
  `<g transform="translate(${x} ${y})" stroke-linecap="round"><path d="${Array.from({ length: n }, (_, i) => stamp(`M0 ${-r * 0.3}L0 ${-r * 0.74}`, 0, 0, (i * 360) / n, 1)).join('')}" stroke="${one}" stroke-width="${(r * 0.05 + 0.45).toFixed(2)}"/><path d="${Array.from({ length: n }, (_, i) => stamp(`M0 ${-r * 0.42}L0 ${-r * 0.58}`, 0, 0, ((i + 0.5) * 360) / n, 1)).join('')}" stroke="${two}" stroke-width="${(r * 0.045 + 0.4).toFixed(2)}"/><path d="${Array.from({ length: n }, (_, i) => round(Math.sin((i * 2 * Math.PI) / n) * r * 0.92, -Math.cos((i * 2 * Math.PI) / n) * r * 0.92, r * 0.045 + 0.3)).join('')}" fill="${one}"/><path d="${Array.from({ length: n }, (_, i) => round(Math.sin(((i + 0.5) * 2 * Math.PI) / n) * r * 0.75, -Math.cos(((i + 0.5) * 2 * Math.PI) / n) * r * 0.75, r * 0.035 + 0.3)).join('')}" fill="${two}"/></g>`;
// the city along the edge: where each house begins, how wide it is, and how tall
const HOUSES = [
  [3, 9, 15],
  [12, 7, 21],
  [19, 10, 13],
  [29, 6, 18],
  [35, 11, 11.5],
  [46, 7, 23],
  [53, 9, 14],
  [62, 8, 19],
  [70, 6, 12.5],
  [76, 9, 17.5],
];
// the houses, with a light on in most of their windows
const CITY = HOUSES.map(([x, w, h], i) => {
  const lights = [];
  for (let y = 6.5; y < h - 0.5; y += 3.3)
    for (let k = 0; k < Math.floor((w - 1.5) / 2.6); k++)
      if ((i * 5 + k * 3 + Math.round(y)) % 7 > 1)
        lights.push([x + 1.5 + k * 2.6, y, (i + k * 2 + Math.round(y * 3)) % 9]);
  return (
    `<path d="M${x} 3H${x + w}V${h}H${x}Z" fill="${i % 2 ? '#1a1440' : '#231b52'}"/>` +
    ['#ffd166', '#ff8fa0', '#8fd0ff']
      .map(
        (colour, k) =>
          `<path d="${lights
            .filter(([, , n]) => (n < 6 ? 0 : n < 8 ? 1 : 2) === k)
            .map(([lx, ly]) => `M${lx.toFixed(1)} ${ly.toFixed(1)}h1.5v1.9h-1.5Z`)
            .join('')}" fill="${colour}"/>`
      )
      .join('')
  );
}).join('');

export default {
  colours: {
    face: '#191433',
    ink: '#f5f0ff',
    red: '#ff7d90',
    back: '#120e2a',
    line: '#ff5d73',
    emblem: '#ffd166',
    gold: '#ffd166',
    edge: '#7f6fc0',
  },
  art: {
    letters: { ...letters, bold: 0.7 },
    // with a firework in them
    pip: (suit, place) => (place === 'court' ? shape(SOFT, suit) : SUITS[suit]),
    // a bigger one
    ace: () =>
      `<g opacity=".85">${around(16, `<path d="${RAY}${round(0, -34.7, 1.2)}"/>`)}</g><g opacity=".45">${around(16, `<path d="${stamp(RAY, 0, -6, 0, 0.78)}${round(0, -33, 0.9)}"/>`, 11.25, 371.25)}</g>`,
    // a rocket, a glass and the clock tower
    court: (rank, put) => COURTS[rank](put),
    // the city at midnight
    back: (c) =>
      back(
        c,
        '<rect x="3" y="3" width="82" height="122" fill="url(#sky)"/>' +
          twoWay(
            `<path d="M8 32h.1M29 31h.1M57 30h.1M80 33h.1M37 36h.1M9 56h.1M79 59h.1M6 46h.1M83 47h.1" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".7"/>${burst(18, 39, 12, 12, '#7ee0b0', '#d9ffe8')}${burst(70, 38, 13, 12, '#8fb8ff', '#ffffff')}`,
            'small'
          ) +
          '<circle cx="44" cy="64" r="30" fill="#ff5d73" opacity=".1"/><circle cx="44" cy="64" r="20" fill="#ffd166" opacity=".12"/>' +
          burst(44, 64, 31, 20, '#ff5d73', '#ffd166') +
          burst(44, 64, 15, 10, '#ffd166', '#ffffff') +
          twoWay(
            `${CITY}<path d="M49.5 23V27M15.5 21V24" stroke="#1a1440" stroke-width="1"/><path d="M49.5 27.5h.01M15.5 24.5h.01" stroke="#ff5d73" stroke-width="1.7" stroke-linecap="round"/>`,
            'city'
          ),
        {
          defs: '<linearGradient id="sky" gradientUnits="userSpaceOnUse" x1="0" y1="5" x2="0" y2="123"><stop offset=".08" stop-color="#5a3a8f"/><stop offset=".32" stop-color="#1d1642"/><stop offset=".68" stop-color="#1d1642"/><stop offset=".92" stop-color="#5a3a8f"/></linearGradient>',
        }
      ),
  },
};
