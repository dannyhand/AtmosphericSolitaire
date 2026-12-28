// Ringworld: the great ring around a planet, with its land and its seas on the inside. The
// court is a rover, a satellite and a station that's a wheel, the suits are plates of a
// ship's hull, and a piece of the ring's machinery goes around the aces.
import letters from './letters/spacecraft.js';
import { SOFT, around, back, both, hat, outline, round, shape, star, twoWay, within } from './kit.js';

// ---------------- the suits and the aces ----------------
/** A line through some corners, with enough points on its way to be cut off at an edge. */
const seam = (...corners) =>
  corners.slice(1).flatMap(([x, y], i) => {
    const [bx, by] = corners[i];
    const n = Math.ceil(Math.hypot(x - bx, y - by) * 3);
    return Array.from({ length: n + 1 }, (_, k) => [bx + ((x - bx) * k) / n, by + ((y - by) * k) / n]);
  });
// where the plates meet
const SEAMS = [
  seam([-16, -5.5], [-7, -5.5], [-3.5, -9], [16, -9]),
  seam([-16, 4], [-10, 4], [-6.5, 0.5], [3, 0.5], [7, 4.5], [16, 4.5]),
  seam([-2, 0.5], [-2, 5.5], [2.5, 10], [2.5, 16]),
  seam([5, -9], [5, -4.5], [9, -0.5], [16, -0.5]),
  seam([-10, 4], [-10, 16]),
  seam([-3.5, -9], [-3.5, -16]),
];
// the suits, as plates of a ship's hull
const SUITS = SOFT.map((d) => {
  const points = outline(d);
  return `<path class="pip" d="${d}"/><g class="k-cut"><path class="k-line" opacity=".55" style="stroke-width:.95;stroke-linecap:butt" d="${within(points, SEAMS)}"/><path opacity=".55" d="M-1.2-6.2H2.6V-4.7H-1.2ZM-5.7 3.3H-4.2V6H-5.7Z"/></g>`;
});
/** A piece of a ring around 0,0: from one angle to another, and between two radii. */
const piece = (from, to, near, far) => {
  /** A point of it. */
  const at = (deg, r) =>
    `${(Math.sin((deg * Math.PI) / 180) * r).toFixed(1)} ${(-Math.cos((deg * Math.PI) / 180) * r).toFixed(1)}`;
  return `M${at(from, near)}L${at(from, far)}A${far} ${far} 0 0 1 ${at(to, far)}L${at(to, near)}A${near} ${near} 0 0 0 ${at(from, near)}Z`;
};
// the machinery: 24 plates, some of them brighter, and lines on the inside
const PLATES = [0.85, 0.5, 0.25].map(
  (much, k) =>
    `<path opacity="${much}" d="${Array.from({ length: 24 }, (_, i) => i)
      .filter((i) => [0, 1, 2, 1, 2, 2, 0, 2, 1, 2, 1, 2][i % 12] === k)
      .map((i) => piece(i * 15 + 1.3, i * 15 + 13.7, 30, 35))
      .join('')}"/>`
);

// ---------------- the court ----------------
/** A wheel of the rover. */
const wheel = (x) =>
  `<circle class="k-edge" cx="${x}" cy="110" r="9.5"/><g class="k-cut"><circle cx="${x}" cy="110" r="5"/></g><circle cx="${x}" cy="110" r="2.3"/><g class="k-cut k-line" style="stroke-width:1.3" transform="translate(${x} 110)">${around(10, '<path d="M0-7.3V-9.5"/>')}</g>`;
/** One of the satellite's sails. */
const sail =
  '<path class="k-line" style="stroke-width:2.2" d="M34 74H26"/><path class="k-edge" d="M4 58H27V90H4Z"/><path class="k-cut k-line" style="stroke-width:1.2" d="M4.5 68.7H26.5M4.5 79.3H26.5M11.7 58.5V89.5M19.3 58.5V89.5"/><path class="k-cut" opacity=".28" d="M11.7 58.5H19.3V68.7H11.7ZM4.5 68.7H11.7V79.3H4.5ZM19.3 68.7H26.5V79.3H19.3ZM11.7 79.3H19.3V89.5H11.7Z"/>';
const COURTS = {
  // a rover
  11: (put) =>
    '<path class="k-line" style="stroke-width:3" d="M17 108L28 95H60L71 108M44 97V108"/><path class="k-edge" d="M9 84H29V79.5L5.5 76Z"/><path class="k-edge" d="M14 84H74C77 84 78 85.5 77.5 88L76 97C75.5 99.5 74 101 71 101H22C19 101 17.5 99.5 17 97L13 88C12 85.5 12 84 14 84Z"/><path class="k-edge" d="M43 84.5V73H50V84.5Z"/><path class="k-line" style="stroke-width:2.2" d="M68 85V71"/><circle cx="68" cy="69.5" r="2.5"/>' +
    `${wheel(17)}${wheel(44)}${wheel(71)}<path class="k-edge" d="M29 57.5H63C65.5 57.5 67 59 67 61.5V71.5C67 74 65.5 75.5 63 75.5H29C26.5 75.5 25 74 25 71.5V61.5C25 59 26.5 57.5 29 57.5Z"/><g class="k-cut"><circle cx="37.5" cy="66.5" r="5.5"/><circle cx="54.5" cy="66.5" r="5.5"/><path class="k-line k-soft" style="stroke-width:1.3" d="M22 88H34M22 92H30M58 92H70M62 96H69"/>${put(46.5, 92.8, 10.7)}</g><circle cx="37.5" cy="66.5" r="3.2"/><circle cx="54.5" cy="66.5" r="3.2"/><g class="k-cut"><circle cx="38.6" cy="65.5" r="1.3"/><circle cx="55.6" cy="65.5" r="1.3"/></g>${hat(11, 45, 61, 0.98, -3)}`,
  // a satellite
  12: (put) =>
    `${both(sail)}<path class="k-line" style="stroke-width:2.2" d="M44 98V104"/><path class="k-edge" d="M25 101C29 114.5 59 114.5 63 101C52 98.5 36 98.5 25 101Z"/><path class="k-line" style="stroke-width:2" d="M44 111V116.5"/><circle cx="44" cy="117.3" r="2.2"/><path class="k-line k-soft" style="stroke-width:1.5" d="M34.5 116C33 114.7 32 113.5 31.3 112M53.5 116C55 114.7 56 113.5 56.7 112"/>` +
    '<path class="k-edge" d="M35 58H53C56 58 58 60 58 63V95C58 98 56 100 53 100H35C32 100 30 98 30 95V63C30 60 32 58 35 58Z"/><g class="k-cut"><path class="k-line" style="stroke-width:1.3" d="M30.5 82.5H57.5"/><path class="k-line" style="stroke-width:1.9" d="M35 69.5Q38.2 73.2 41.2 69.5M46.8 69.5Q50 73.2 53 69.5"/><path class="k-line" style="stroke-width:1.3" d="M35.2 70L33.6 71.5M37 71.7L36.2 73.6M52.8 70L54.4 71.5M51 71.7L51.8 73.6"/><path class="k-line" style="stroke-width:1.5" d="M41.5 76Q44 78 46.5 76"/>' +
    `${put(44, 91.2, 13.5)}</g>${hat(12, 44, 61, 0.94)}`,
  // a station, with a shuttle on its way to it
  13: (put) =>
    `<g class="k-soft"><path d="M4 117L6.5 111.5C10 107.5 15 105 20.5 104.5C20 110 17.5 115 13.5 118.5L8 121ZM5.5 111L2.5 111.5L5 107.5L9.5 107ZM14 119.5L13.5 122.5L17.5 120L18 115.5Z" transform="translate(-1 -2.5)"/>${[
      [8, 62, 2.6],
      [80, 58, 2.2],
      [82, 112, 2.6],
    ]
      .map(([x, y, r]) => `<path transform="translate(${x} ${y})" d="${star(4, r, r * 0.25)}"/>`)
      .join('')}</g>` +
    `<g transform="translate(44 86.5)">${around(4, '<path class="k-edge" style="stroke-width:1.7" d="M-2.8-14V-29H2.8V-14Z"/>', 45, 405)}<path class="k-edge" fill-rule="evenodd" d="${round(0, 0, 33)}${round(0, 0, 27)}"/><g class="k-cut">${around(24, '<path d="M-1.4-31H1.4V-29H-1.4Z"/>', 7.5, 367.5)}</g></g><circle class="k-edge" cx="44" cy="86.5" r="17.5"/>` +
    `<g class="k-cut"><circle cx="37.7" cy="81" r="3.7"/><circle cx="50.3" cy="81" r="3.7"/><path d="M44 88.3C41.6 85.4 35.7 85.6 31.8 90.2C36.1 93.2 41.7 92.8 44 90.7C46.3 92.8 51.9 93.2 56.2 90.2C52.3 85.6 46.4 85.4 44 88.3Z"/>${put(44, 98, 10)}</g><circle cx="38.5" cy="81.5" r="1.9"/><circle cx="49.5" cy="81.5" r="1.9"/>${hat(13, 44, 56, 0.88)}`,
};

// ---------------- the back ----------------
// half of the ring, as wide as it looks from below: far away at the sides, and near at the top
const RING = 'M3 64C3 24 20 3 44 3S85 24 85 64H79.5C79.5 34 66 20.5 44 20.5S8.5 34 8.5 64Z';
/** One of the great stars, in a cross. */
const spark = (x, y, r) => `<path transform="translate(${x} ${y})" d="${star(4, r, r * 0.22)}"/>`;

export default {
  colours: {
    face: '#0c1926',
    ink: '#e2f3ff',
    red: '#ff8577',
    back: '#050d16',
    line: '#2fd6e0',
    emblem: '#ff9a3c',
    gold: '#ffb454',
    edge: '#3f93a6',
  },
  art: {
    letters: { ...letters, bold: 0.8 },
    // plates of a hull
    pip: (suit, place) => (place === 'court' ? shape(SOFT, suit) : SUITS[suit]),
    // the ring's machinery
    ace: () =>
      `${PLATES.join('')}<g class="k-line" opacity=".6" style="stroke-width:1">${around(2, '<path d="M-24.3-10.8A26.6 26.6 0 0 1 10.8-24.3M14.5-22.3A26.6 26.6 0 0 1 17.8-19.8"/>')}</g>`,
    // a rover, a satellite and a station
    court: (rank, put) => COURTS[rank](put),
    // the ring
    back: (c) =>
      back(
        c,
        '<rect x="3" y="3" width="82" height="122" fill="url(#space)"/>' +
          twoWay(
            `<path d="M20 38h.1M31 33h.1M59 36h.1M68 45h.1M14 55h.1M74 58h.1M25 50h.1M52 29h.1M38 41h.1M63 53h.1" stroke="#cfeaff" stroke-width=".9" stroke-linecap="round" opacity=".8"/><g fill="#eaf7ff">${spark(26.5, 42.5, 2.7)}${spark(62, 40.5, 2.2)}</g><path d="M12.5 5L5 12.5V5ZM75.5 5L83 12.5V5Z" fill="#0c1926"/>`,
            'stars'
          ) +
          twoWay(
            `<path d="${RING}" fill="#1c5b7d"/><g clip-path="url(#ring)"><path d="M3 50C6 44 9 40 6 32C10 28 13 31 15 26C20 27 21 20 17 14C10 18 3 30 3 50ZM22 8C27 5 33 9 31 13C35 16 41 11 45 14C49 17 55 14 53 9C50 5 40 3 34 3ZM60 8C64 13 61 17 66 19C70 21 71 27 76 27C78 33 74 37 79 42C83 45 86 40 86 34C82 20 74 9 60 5Z" fill="#4f8f5b"/><path d="M8 40C9 36 12 33 16 27C17 24 17 20 15 18C10 24 7 32 8 40ZM35 11C39 9 46 12 49 10C48 6 39 6 35 11ZM68 18C72 20 73 25 77 28C79 32 77 36 80 38C81 30 76 20 68 14Z" fill="#c79a5b"/><path d="M12 30C17 27 14 23 20 19M28 18C35 15 39 18 45 17.5M52 6C58 5 60 9 65 9M71 17C76 22 75 27 80 31M5 58C8 53 5 49 8 45M82 60C81 54 84 51 81 46" fill="none" stroke="#f2fbff" stroke-width="2" stroke-linecap="round" opacity=".85"/><path d="M44 3V20.5M23 7L29.5 23.5M65 7L58.5 23.5M9 23L17 34M79 23L71 34M3.5 45L9.3 48M84.5 45L78.7 48" stroke="#07131f" stroke-width=".8" opacity=".6"/></g>` +
              `<path d="M8.5 64C8.5 34 22 20.5 44 20.5S79.5 34 79.5 64" fill="none" stroke="#2fd6e0" stroke-width="1.5"/><path d="M10.6 64C10.6 35.5 23.5 22.7 44 22.7S77.4 35.5 77.4 64" fill="none" stroke="#2fd6e0" stroke-width=".6" opacity=".5"/>`,
            'land'
          ) +
          '<circle cx="44" cy="64" r="20.5" fill="#ff9a3c" opacity=".14"/><circle cx="44" cy="64" r="17.8" fill="#ff9a3c" opacity=".32"/><circle cx="44" cy="64" r="16" fill="#0b1a2a"/>' +
          twoWay(
            '<path d="M32.5 60C35.5 55.5 41 56.5 43 59.5C46 62 42.5 64 38.5 64H29.5C30 62.5 31.5 61.5 32.5 60ZM50 56.5C54 54.5 57 58 59 62.5C56.5 64 52.5 63.5 51.3 61C50 60 49 58 50 56.5Z" fill="#1d4358"/><path d="M28.9 58.9A16 16 0 0 1 59.1 58.9A19.5 19.5 0 0 0 28.9 58.9Z" fill="#ff9a3c" opacity=".55"/><path d="M29.9 56.5A16 16 0 0 1 58.1 56.5A20 20 0 0 0 29.9 56.5Z" fill="#ffdca8"/><path d="M34 60.5h.1M36 61.9h.1M38 59.8h.1M40 61.5h.1M37.5 63.3h.1M53 58.8h.1M55 61h.1M53.8 62.6h.1M56.5 62.8h.1M47 63h.1M33.5 63h.1" stroke="#ffd98f" stroke-width="1" stroke-linecap="round"/>',
            'planet'
          ) +
          twoWay(
            '<path d="M24 57V51H30M58 51H64V57" fill="none" stroke="#2fd6e0" stroke-width="1"/><path d="M44 27L46 30.5H42Z" fill="#ff9a3c"/><path d="M36 28.5V26.5M38.5 28.5V27.3M49.5 28.5V27.3M52 28.5V26.5" stroke="#2fd6e0" stroke-width=".8"/>',
            'aim'
          ),
        {
          defs: `<clipPath id="ring"><path d="${RING}"/></clipPath><linearGradient id="space" gradientUnits="userSpaceOnUse" x1="0" y1="20" x2="0" y2="108"><stop stop-color="#050d16"/><stop offset=".5" stop-color="#0f2b3d"/><stop offset="1" stop-color="#050d16"/></linearGradient>`,
        }
      ),
  },
};
