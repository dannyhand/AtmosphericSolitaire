// Constellations: an old star map around a compass rose. The court is drawn in stars:
// a dolphin, a swan and the great bear with the dipper in it, and the aces lie in the
// map's own ring.
import letters from './letters/engraved.js';
import { around, back, hat, star, twoWay } from './kit.js';

/** A circle as a path, so many can be one drawing. */
const round = (x, y, r) =>
  `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
/** Marks all around, from `near` to `far` from 0,0: `n` of them. */
const marks = (n, near, far) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const [x, y] = [Math.sin(a), -Math.cos(a)];
    return `M${(x * near).toFixed(1)} ${(y * near).toFixed(1)}L${(x * far).toFixed(1)} ${(y * far).toFixed(1)}`;
  }).join('');
/**
 * A figure on the map: its outline (a path), the lines between its stars (a path), and the
 * stars, each [x, y, how big].
 */
const figure = (outline, lines, stars) =>
  `<path fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-opacity=".65" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round" d="${outline}"/><path class="k-line" style="stroke-width:1.3" d="${lines}"/>` +
  stars
    .map(
      ([x, y, r]) =>
        `<path d="${star(4, r, r * 0.3)}" transform="translate(${x} ${y})"/><circle cx="${x}" cy="${y}" r="${(r * 0.42).toFixed(1)}"/>`
    )
    .join('');
/** Small stars in the sky around it. */
const sky = (dots) =>
  `<path class="k-soft" d="${dots}" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`;

const COURTS = {
  // a dolphin
  11: (put) =>
    sky('M66 58h.1M74 66h.1M14 60h.1M75 112h.1M42 116h.1M12 108h.1') +
    figure(
      'M9.5 87.5C11.5 83.5 15 81.5 19 80C24.5 67.5 35 60 47.5 59C50 53.5 55 49.5 61 49C59.5 53.5 59 57.5 60.5 61.5C69.5 67.5 74.5 78.5 75 91.5C79 94 81.5 98.5 81 104C77.5 101.5 74 100.5 70.5 101.5C67.5 105 63.5 107.5 58.5 107C60.5 102 63.5 97.5 67.5 94C64.5 86.5 58 81 50 79.5C49 85 45 90 38.5 92C38 87.5 38.5 83.5 39.5 80C32 80 25.5 83.5 20.5 88.5C17 91 12.5 90.5 9.5 87.5Z',
      'M10.5 87L23.5 78L47.5 60.5L60.5 49.5M47.5 60.5L66.5 71L71.5 93L80.5 103M71.5 93L59.5 106.5M23.5 78L39.5 80L39 91.5M39.5 80L66.5 71',
      [
        [10.5, 87, 3.6],
        [23.5, 78, 5],
        [47.5, 60.5, 5.5],
        [60.5, 49.5, 3.6],
        [66.5, 71, 4.6],
        [71.5, 93, 5],
        [80.5, 103, 3.2],
        [59.5, 106.5, 3.6],
        [39.5, 80, 4],
        [39, 91.5, 3.2],
      ]
    ) +
    `${put(24, 105, 18)}${hat(11, 29, 69.5, 0.78, -32)}`,
  // a swan
  12: (put) =>
    sky('M50 56h.1M62 50h.1M46 66h.1M12 80h.1M75 54h.1M13 48h.1') +
    figure(
      'M10.5 67C14 64.5 17 60.5 21 58.5C28 55.5 34.5 60.5 34 68C33.5 76.5 26 83 24.5 91C31 82 42.5 76.5 54 74C63 72 71 67.5 77 61C79.5 73.5 77.5 84 73.5 92C70.5 104 60 113.5 44 114.5C27.5 115.5 16 108.5 15 97C14.2 86 25.5 78 26 69.5C26 66.5 24 65.5 21.5 66.5C18 68 14 68.5 10.5 67Z',
      'M10.5 67L25.5 59.5L31.5 75L15.5 97L44 114L73 92.5L76.5 62L54 74.5L41 95L15.5 97M41 95L73 92.5M41 95L44 114',
      [
        [10.5, 67, 3.2],
        [25.5, 59.5, 4.8],
        [31.5, 75, 3.8],
        [15.5, 97, 5],
        [44, 114, 4.4],
        [73, 92.5, 5],
        [76.5, 62, 5],
        [54, 74.5, 4],
        [41, 95, 5.6],
      ]
    ) +
    `${put(60.5, 83, 14)}${hat(12, 26, 56.5, 0.7, 4)}`,
  // the great bear, with the dipper from its tail to its side
  13: (put) =>
    sky('M14 54h.1M45 52h.1M60 56h.1M12 108h.1M50 112h.1M76 100h.1') +
    figure(
      'M8.5 87.5C9.5 84.5 12 82.5 15 81C16.5 75.5 20.5 71.5 25.5 69.7C27.3 69 29.2 68.5 31 68.3C30.5 63.8 34.8 61.3 38 63.5C39.7 64.7 40.3 66.3 40 67.5C47 64.5 55 65 61.5 67.2C65 68.5 68 70 70 72C74 71 78 67.5 80 61C83.5 63 83 71 78.5 75.5C76.5 77.5 74.5 78.5 73.5 79C76.5 87 77 98 75.5 107C77.5 109 78.5 112.5 78 116H63.5C65.5 111.5 65 107 62.5 103.5C61 101 59 99.5 57 98.5C50.5 100 44 100 38.5 98.8C39 104 38 108.5 36.5 111C37.5 112.5 37.5 114.5 37 116H21C20.8 112.5 22.5 110.5 24.5 109.5C25.5 104 25 98.5 22.5 95C18 96 12.5 95 9.5 92.5C7.8 91.2 7.8 89.5 8.5 87.5Z',
      'M81 63L73.5 73L62 72L44.5 70.5L43.5 91L60 91.5L62 72M43.5 91L30.5 112.5M60 91.5L71 112.5M44.5 70.5L33 72L10 89',
      [
        [81, 63, 4.6],
        [73.5, 73, 4.6],
        [62, 72, 5],
        [44.5, 70.5, 5.6],
        [43.5, 91, 5],
        [60, 91.5, 5],
        [30.5, 112.5, 3.6],
        [71, 112.5, 3.6],
        [10, 89, 3.4],
        [33, 72, 3.4],
      ]
    ) +
    `<circle cx="19.5" cy="81.5" r="1.9"/>${put(52.5, 81.5, 13)}${hat(13, 23.5, 71, 0.6, -20)}`,
};

export default {
  colours: {
    face: '#151b3d',
    red: '#ff8996',
    back: '#161d50',
    line: '#cdd8ff',
    emblem: '#ffcf7a',
    gold: '#ffcf7a',
    edge: '#565f93',
  },
  art: {
    letters,
    // the ring of a star map, with a star at each corner
    ace: () =>
      `<g opacity=".6"><path class="k-line" style="stroke-width:1.1" d="${round(0, 0, 32.5)}${marks(36, 32.5, 34.8)}${marks(12, 30.5, 35.5)}"/><path class="k-line" style="stroke-width:1" stroke-dasharray=".1 3" d="${round(0, 0, 27.5)}"/>${around(4, `<path d="${star(4, 5, 1.4)}" transform="translate(0 -29.5)"/>`)}</g>`,
    // a dolphin, a swan and the great bear
    court: (rank, put) => COURTS[rank](put),
    // the map
    back: (c) => {
      const LINE = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';
      /** Stars for the back, each [x, y, how big]. */
      const stars = (list) =>
        `<g fill="#fff">${list.map(([x, y, r]) => `<path d="${star(4, r, r * 0.28)}" transform="translate(${x} ${y})"/>`).join('')}</g>`;
      return back(
        c,
        '<path d="M5 96C26 84 38 62 52 44S74 18 83 14V38C70 46 62 62 50 80S22 112 5 118Z" fill="#9db2ff" opacity=".13"/><path d="M5 104C26 92 40 70 54 52S76 28 83 24V32C72 40 62 56 50 72S24 104 5 112Z" fill="#c9d4ff" opacity=".12"/>' +
          twoWay(
            // Cassiopeia, and the dipper
            `<path ${LINE} stroke="#cdd8ff" stroke-opacity=".7" stroke-width=".7" d="M14 24L20.5 15.5L26.5 23L34 16L38.5 24.5M47 14.5L54 17L59.5 21.5L65.5 23.5L66.5 32L76 33L77 24.5L65.5 23.5"/>` +
              stars([
                [14, 24, 2.6],
                [20.5, 15.5, 3],
                [26.5, 23, 2.6],
                [34, 16, 3],
                [38.5, 24.5, 2.4],
                [47, 14.5, 2.8],
                [54, 17, 2.6],
                [59.5, 21.5, 2.8],
                [65.5, 23.5, 2.4],
                [66.5, 32, 2.8],
                [76, 33, 2.8],
                [77, 24.5, 3.2],
              ]) +
              '<path d="M12 33h.1M29 30h.1M44 23h.1M71 14h.1M50 27h.1M15 45h.1M75 43h.1M12 56h.1M77 54h.1M24 12h.1M60 13h.1M33 31h.1" stroke="#fff" stroke-width=".9" stroke-linecap="round"/>'
          ) +
          // the ring and its compass rose
          `<g transform="translate(44 64)"><circle r="29.5" fill="#0e1338" fill-opacity=".75"/><g ${LINE} stroke="#ffcf7a"><circle r="29.5" stroke-width="1.1"/><circle r="25.5" stroke-width=".6"/><path stroke-width=".6" d="${marks(72, 25.5, 27.5)}"/><path stroke-width=".8" d="${marks(12, 25.5, 29.5)}"/><circle r="17" stroke-width=".6" stroke-dasharray=".1 2.225"/></g>` +
          around(
            4,
            '<path d="M0 0L-3.4-3.4L0-15.5Z" fill="#8fa4e8" transform="rotate(45)"/><path d="M0 0L3.4-3.4L0-15.5Z" fill="#dbe4ff" transform="rotate(45)"/>'
          ) +
          around(
            4,
            '<path d="M0 0L-4.6-4.6L0-24Z" fill="#c98f3a"/><path d="M0 0L4.6-4.6L0-24Z" fill="#ffe0a3"/>'
          ) +
          '<circle r="3" fill="#0e1338" stroke="#ffcf7a" stroke-width=".9"/></g>' +
          '<g fill="none" stroke="#ffcf7a"><rect x="7.5" y="7.5" width="73" height="113" rx="2" stroke-width="1"/><rect x="9.8" y="9.8" width="68.4" height="108.4" rx="1.2" stroke-width=".5"/></g>',
        {
          field: 'url(#heaven)',
          defs: '<radialGradient id="heaven" gradientUnits="userSpaceOnUse" cx="44" cy="64" r="72"><stop stop-color="#2f3d8f"/><stop offset=".6" stop-color="#1b2461"/><stop offset="1" stop-color="#0f1440"/></radialGradient>',
        }
      );
    },
  },
};
