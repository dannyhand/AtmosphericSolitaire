// Blanket Fort: hands make the shadows of two rabbits in the light of a torch, under a crocheted roof
// with a string of lights. The court is that torch, a bowl of popcorn and the teddy bear, the suits
// are sewn together from patches, and the aces lie on a crocheted square.
import letters from './letters/pillowy.js';
import { SOFT, around, back, both, hat, outline, round, shape, slice, star, twoWay, within } from './kit.js';

// ---------------- the suits and the aces ----------------
// where the seams of each suit cross: this high
const SEAMS = [0, -1.6, 1.2, 0.6];
const PATCHED = SOFT.map((d, suit) => {
  const whole = outline(d);
  const y0 = SEAMS[suit];
  /** One of its four patches, as points: left or right of the seam, above or below. */
  const patch = (left, above) =>
    outline(
      slice(
        outline(slice(whole, above ? -20 : y0 + 0.8, above ? y0 - 0.8 : 20)),
        left ? -20 : 0.8,
        left ? -0.8 : 20,
        0
      )
    );
  /** A straight line of many points, so that it can be cut off neatly. */
  const line = (x, y, dx, dy) => Array.from({ length: 81 }, (_, i) => [x + (dx * i) / 80, y + (dy * i) / 80]);
  const [dotted, striped] = [patch(false, true), patch(true, false)];
  // dots, only where a whole one has room
  const dots = [];
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 6; j++) {
      const [x, y] = [2.9 + i * 3.5 + (j % 2) * 1.75, y0 - 2.9 - j * 3];
      if (
        [0, 1, 2, 3, 4, 5].every((k) =>
          within(dotted, [[[x + 1.5 * Math.cos(k * 1.047), y + 1.5 * Math.sin(k * 1.047)]]])
        )
      )
        dots.push(round(x, y, 1));
    }
  // slanting stripes, but not in the stem
  const low = suit < 2 ? 20 : 10.4;
  const stripes = [-2, 2.6, 7.2, 11.8, 16.4].map((x) =>
    line(-x - 12, y0 - 2, 24, 24).filter(([, y]) => y < low)
  );
  return (
    `<path class="pip" d="${d}"/><g class="k-cut"><path d="${dots.join('')}"/><path class="k-line k-soft" style="stroke-width:1.9;stroke-linecap:butt" d="${within(striped, stripes)}"/>` +
    // the seams, with a stitch across them here and there
    `<path class="k-line" style="stroke-width:1.1" d="${within(whole, [line(0, -20, 0, 40), line(-20, y0, 40, 0)])}"/></g>` +
    `<path class="k-line" style="stroke-width:.9" d="${within(
      whole,
      [-3, -6.2, 3, 6.2].flatMap((s) => [line(s, y0 - 1.1, 0, 2.2), line(-1.1, y0 + s, 2.2, 0)])
    )}"/>`
  );
});
// a crocheted square: shells along its edge, and stitches in threes
const SQUARE = (() => {
  const shells = [-2, -1, 0, 1, 2].map((i) => `M${i * 10.6 - 5.1}-29.6a5.1 5 0 0 1 10.2 0Z`).join('');
  const threes = [-2, -1, 0, 1, 2]
    .flatMap((i) =>
      [-1, 0, 1].map(
        (k) => `M${(i * 10.6 + k * 1.9).toFixed(1)}-23.4L${(i * 10.6 + k * 3.3).toFixed(1)}-27.4`
      )
    )
    .join('');
  return (
    around(
      4,
      `<path d="${shells}${round(-29.4, -29.4, 4.4)}"/><path class="k-line" style="stroke-width:1.9" d="${threes}"/><path class="k-cut" d="${[-2, -1, 0, 1, 2].map((i) => round(i * 10.6, -31.6, 1)).join('')}${round(-30.2, -30.2, 1)}"/>`
    ) + '<path class="k-line k-soft" style="stroke-width:1.3" d="M-22-22H22V22H-22Z"/>'
  );
})();

// ---------------- the court ----------------
/** A piece of popcorn around x,y, about 12 across, turned by `deg`. */
const popped = (x, y, deg, size = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${deg}) scale(${size})"><path d="${round(0, -3, 3.4)}${round(-3.3, 0.6, 3.1)}${round(3.3, 0.4, 3.2)}${round(0, 3, 2.7)}"/></g>`;
// the popcorn that's her head: circles, each [x, y, how big]
const HEAP = [
  [22, 80, 6.4],
  [66, 80, 6.4],
  [30, 81, 7],
  [58, 81, 7],
  [44, 78, 16],
  [25.6, 70, 6.8],
  [62.4, 70, 6.8],
  [33, 62.6, 6.6],
  [55, 62.6, 6.6],
  [44, 60, 7],
];
const COURTS = {
  // a torch, shining upwards
  11: (put) =>
    `<path class="k-gold" opacity=".34" d="M26.6 65.4L13 38H75L61.4 65.4Z"/>${put(49.4, 49.4, 16.4)}` +
    // its barrel, with a switch
    '<path class="k-edge" d="M35 88H53V113H35Z"/><path class="k-edge" d="M34 111H54C55 111 55.6 111.6 55.6 112.6V115.6C55.6 118 54 119.5 51.6 119.5H36.4C34 119.5 32.4 118 32.4 115.6V112.6C32.4 111.6 33 111 34 111Z"/><g class="k-cut"><rect x="40.4" y="95.8" width="7.2" height="10" rx="3.6"/><path class="k-line" style="stroke-width:1.5" d="M35 108.6H53"/></g><circle cx="44" cy="99.4" r="2.1"/>' +
    // its head
    '<g transform="translate(0 2.6)">' +
    '<path class="k-edge" d="M26.4 78.6H61.6L54.4 91H33.6Z"/><path class="k-edge" d="M26.6 62H61.4C63.2 62 64.4 63.2 64.4 65V77.6C64.4 79.6 63 81 61 81H27C25 81 23.6 79.6 23.6 77.6V65C23.6 63.2 24.8 62 26.6 62Z"/>' +
    '<ellipse class="k-edge" cx="44" cy="62.4" rx="20" ry="4.2"/><ellipse class="k-cut" cx="44" cy="62.4" rx="17.4" ry="2.7"/><ellipse class="k-gold" cx="44" cy="62.4" rx="15" ry="1.8"/>' +
    `${both('<circle class="k-cut" cx="36" cy="73" r="4.2"/><circle cx="36.7" cy="72.1" r="2.5"/>')}<g class="k-cut"><circle cx="36.2" cy="71.1" r=".9"/><circle cx="50.8" cy="71.1" r=".9"/><path class="k-line" style="stroke-width:1.9" d="M40.4 76.6Q44 79.8 47.6 76.6"/></g>` +
    `<g transform="matrix(-1 0 0 1 88 0)">${hat(11, 61, 63.4, 0.74, 14)}</g></g>`,
  // a bowl of popcorn, with butter: it's gold, with dark lines, on light cards too
  12: (put) =>
    `<g class="k-gold"><g opacity=".6">${popped(15.4, 63, 20, 0.86)}${popped(73.4, 58.6, -30, 0.9)}${popped(66.4, 45.6, 40, 0.7)}${popped(20.4, 47.4, -10, 0.72)}</g>` +
    `<path class="k-edge" fill="currentColor" d="${HEAP.map((p) => round(...p)).join('')}"/></g>` +
    '<g style="color:#4a2010"><path class="k-line" opacity=".45" style="stroke-width:1.6" d="M20.4 70.6C21.4 73.4 24 74.6 26.4 74M67.6 70.6C66.6 73.4 64 74.6 61.6 74M29.4 60.6C28.8 63.4 30.2 65.8 32.6 66.6M58.6 60.6C59.2 63.4 57.8 65.8 55.4 66.6M25 81.6C26.6 83.4 29 83.6 30.8 82.4M63 81.6C61.4 83.4 59 83.6 57.2 82.4"/>' +
    `${both('<path class="k-line" style="stroke-width:1.9" d="M33.4 74Q37 77.8 40.6 74"/><path class="k-line" style="stroke-width:1.3" d="M33.6 74.4L31.8 75.8M35.4 76L34.6 77.8"/>')}<path class="k-line" style="stroke-width:1.8" d="M41.2 79.4Q44 82 46.8 79.4"/></g>` +
    // the bowl
    '<path class="k-edge" d="M19 88H69L63.6 111.6C62.4 116.8 59.4 119.5 54.6 119.5H33.4C28.6 119.5 25.6 116.8 24.4 111.6Z"/>' +
    both(
      '<path class="k-cut" d="M24.6 90H31.2L35 119.4H33.4C31.8 119.4 30.4 119.1 29.2 118.4ZM38 90H41.4L42.6 119.4H40.4Z"/>'
    ) +
    `<path class="k-edge" d="M17.6 84.6H70.4C72 84.6 73 85.8 73 87.4S72 90.2 70.4 90.2H17.6C16 90.2 15 89 15 87.4S16 84.6 17.6 84.6Z"/><circle class="k-edge" cx="44" cy="104.8" r="9.4"/><g class="k-cut">${put(44, 104.9, 13)}</g><g class="k-edge" style="stroke-width:2.6">${hat(12, 44, 59.4, 0.8)}</g>`,
  // the teddy bear
  13: (put) =>
    both(
      // its arms, legs and ears
      '<ellipse class="k-edge" cx="25.4" cy="99.4" rx="5.8" ry="11" transform="rotate(24 25.4 99.4)"/>'
    ) +
    '<ellipse class="k-edge" cx="44" cy="103.6" rx="19.4" ry="16.6"/>' +
    both(
      `<circle class="k-edge" cx="26" cy="58" r="7.6"/><circle class="k-cut k-soft" cx="26.4" cy="58.4" r="4"/><circle class="k-edge" cx="23.4" cy="110.6" r="9.4"/><path class="k-cut" d="${round(18.4, 107, 1.6)}${round(23.4, 105, 1.6)}${round(28.4, 107, 1.6)}M23.4 109C26.2 109 28 111 28 113S26 116.4 23.4 116.4S18.8 115 18.8 113S20.6 109 23.4 109Z"/>`
    ) +
    '<path class="k-edge" d="M44 52.6C57 52.6 65.4 60 65.4 71.4C65.4 82.4 57 89.4 44 89.4S22.6 82.4 22.6 71.4C22.6 60 31 52.6 44 52.6Z"/>' +
    '<ellipse class="k-cut" cx="44" cy="78.6" rx="10.4" ry="7.9"/><path d="M39.8 74.4C41.4 73 46.6 73 48.2 74.4C48 76.8 45.8 78.8 44 78.8S40 76.8 39.8 74.4Z"/><path class="k-line" style="stroke-width:1.6" d="M44 78.6V80.8M39.4 80.6C40.2 83.4 43.2 83.6 44 80.8C44.8 83.6 47.8 83.4 48.6 80.6"/>' +
    // (its eyes are buttons)
    both(
      '<circle class="k-cut" cx="33.6" cy="68.6" r="4"/><circle cx="32.3" cy="68.6" r=".95"/><circle cx="34.9" cy="68.6" r=".95"/>'
    ) +
    // a patch on its tummy
    `<g transform="rotate(-6 44 107)"><rect class="k-cut" x="34.4" y="97.6" width="19.2" height="18.8" rx="2"/><path class="k-line" style="stroke-width:1.1" stroke-dasharray="1.7 1.75" d="M36 99.2H52V114.8H36Z"/>${put(44, 107, 12)}</g>` +
    // and its bow
    `<g class="k-gold"><path class="k-edge" fill="currentColor" d="M44 90.6L32.4 85.4C30.6 88.8 30.6 93.4 32 97L44 92.4L56 97C57.4 93.4 57.4 88.8 55.6 85.4Z"/><circle class="k-edge" fill="currentColor" cx="44" cy="91.4" r="3.2"/></g>${hat(13, 44, 55.8, 0.8)}`,
};

// ---------------- the back ----------------
// a rabbit that two hands make: 100 from the middle of the light to its edge
const RABBIT =
  'M-20 120C-29 104-30 88-20 71C-30 69-41 65-46 57C-49 53-48 50-45 48C-53 47-59 41-59 34C-59 27-53 22-46 19C-42 14-37 9.6-31 7.4C-30-10-34-34-33.4-58C-33-72-29-84-21-86C-12-88-6-78-5-64C-4-44-3-24 3-6C8-24 16-44 22-60C27-74 35-82 42-78C49-73 47-60 43-48C37-30 31-10 31 5.6C38 12 43 24 42 36C41.6 41 39 45 36 49C52 60 63 86 66 120Z';
const YARNS = [
  ['#f0b65a', '#d14870', '#f6e4cd'],
  ['#f6e4cd', '#4d8f98', '#e07f9b'],
  ['#e07f9b', '#f0b65a', '#8c4a86'],
  ['#f6e4cd', '#d14870', '#4d8f98'],
  ['#f0b65a', '#8c4a86', '#ea8f72'],
  ['#d14870', '#f6e4cd', '#f0b65a'],
];
/** One square of the roof, 13 wide from x,y: rings of yarn on a dark ground, around a flower. */
const granny = ([middle, inner, outer], x, y) =>
  `<g transform="translate(${x} ${y})"><rect width="13" height="13" fill="#2d0f26"/><g fill="none" stroke-dasharray="1.5 .5"><rect x="1.5" y="1.5" width="10" height="10" rx=".9" stroke="${outer}" stroke-width="1.7"/><rect x="3.8" y="3.8" width="5.4" height="5.4" rx=".7" stroke="${inner}" stroke-width="1.4"/></g><path d="${star(5, 1.9, 1)}" transform="translate(6.5 6.5)" fill="${middle}" stroke="${middle}" stroke-width=".7" stroke-linejoin="round"/></g>`;
// the lights under the roof, each [x, y]
const LIGHTS = [
  [9.6, 26.4],
  [18, 28.6],
  [27, 28.2],
  [35.6, 25.6],
  [52.4, 25.6],
  [61, 28.2],
  [70, 28.6],
  [78.4, 26.4],
];

export default {
  colours: {
    face: '#43203a',
    ink: '#fff0e2',
    red: '#ff7c88',
    back: '#5b2c4a',
    line: '#ffdc9e',
    emblem: '#ff8fb0',
    gold: '#ffcf74',
    edge: '#c97f9c',
  },
  art: {
    letters,
    // sewn from four patches
    pip: (suit, place) => (place === 'middle' ? PATCHED[suit] : shape(SOFT, suit)),
    // a crocheted square
    ace: () => SQUARE,
    // a torch, popcorn and a bear
    court: (rank, put) => COURTS[rank](put),
    // rabbits in the light
    back: (c) =>
      back(
        c,
        '<rect x="5" y="5" width="78" height="118" fill="url(#sheet)"/>' +
          // the folds of the sheet, and the light on it
          twoWay(
            '<path d="M14 18C12 40 13 58 12 64M22 18C21 34 20 48 20.4 64M74 18C76 40 75 58 76 64M66 18C67 34 68 48 67.6 64" fill="none" stroke="#3a1730" stroke-width="1.6" opacity=".45"/>',
            'folds'
          ) +
          '<circle cx="44" cy="64" r="34" fill="#ffcf8a" opacity=".22"/><circle cx="44" cy="64" r="30" fill="url(#light)"/><circle cx="44" cy="64" r="21" fill="none" stroke="#fff6dc" stroke-width="1.2" opacity=".5"/>' +
          `<g clip-path="url(#spot)">${twoWay(`<g transform="translate(31.4 72.6) scale(.245)"><path d="${RABBIT}" fill="#43172b"/><ellipse cx="-22" cy="21" rx="6.4" ry="4.2" transform="rotate(-14 -22 21)" fill="#ffe9bd"/></g>`, 'rabbit')}</g>` +
          twoWay(
            // the lights, and the roof with its shells
            `<path d="M5 22C10 30 26 32 38 21.4L44 19L50 21.4C62 32 78 30 83 22" fill="none" stroke="#2d0f26" stroke-width=".9"/>${LIGHTS.map(([x, y]) => `<circle cx="${x}" cy="${y + 1.6}" r="3.6" fill="#ffd98a" opacity=".3"/><path d="M${x - 1.4} ${y + 0.4}C${x - 1.6} ${y + 2.6} ${x - 0.6} ${y + 4} ${x} ${y + 4.4}C${x + 0.6} ${y + 4} ${x + 1.6} ${y + 2.6} ${x + 1.4} ${y + 0.4}Z" fill="#fff0c0"/><path d="M${x - 0.9} ${y - 1}H${x + 0.9}V${y + 0.5}H${x - 0.9}Z" fill="#2d0f26"/>`).join('')}` +
              `<path d="${Array.from({ length: 12 }, (_, i) => `M${5 + i * 6.5} 17.6a3.25 3.4 0 0 0 6.5 0Z`).join('')}" fill="#ee9fb2" stroke="#8f3359" stroke-width=".5"/>${YARNS.map((yarn, i) => granny(yarn, 5 + i * 13, 5)).join('')}`,
            'roof'
          ),
        {
          defs:
            '<clipPath id="spot"><circle cx="44" cy="64" r="30"/></clipPath>' +
            '<radialGradient id="sheet" gradientUnits="userSpaceOnUse" cx="44" cy="64" r="66"><stop offset=".3" stop-color="#94637a"/><stop offset="1" stop-color="#4a2140"/></radialGradient>' +
            '<radialGradient id="light"><stop stop-color="#fff3d2"/><stop offset=".75" stop-color="#ffe0a4"/><stop offset="1" stop-color="#f3bb78"/></radialGradient>',
        }
      ),
  },
};
