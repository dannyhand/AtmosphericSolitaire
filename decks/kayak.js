// Kayak: a cedar kayak on a dark lake, seen from above, between two shores with a tent at first
// light. The court is an old wooden lure, a loon with her chick on her back and the bear from the
// camp, out in a kayak of his own. The suits are built from strips of cedar, and minnows chase a hook
// around the aces.
import letters from './letters/routed.js';
import { SOFT, back, hat, outline, shape, twoWay, within } from './kit.js';

// ---------------- the suits and the aces ----------------
// the seams between the strips: they run together towards the bow, which is up, and there are two in the middle
const STRIPS = [-13.6, -9.3, -5, -1.1, 1.1, 5, 9.3, 13.6].map((x) =>
  Array.from({ length: 129 }, (_, i) => [x * (0.42 + 0.62 * (i / 128) ** 0.8), -16 + i * 0.25])
);
const BUILT = SOFT.map((d) => within(outline(d), STRIPS));
/** A suit built like the deck of a kayak. */
const cedar = (suit) =>
  `${shape(SOFT, suit)}<path class="k-cut k-line" opacity=".55" style="stroke-width:.95" d="${BUILT[suit]}"/>`;
// minnows that swim to the left, one behind the other and smaller each time, and a hook on its line
const MINNOW = 'M-7.4 0C-4.4-3.9 1-3.7 3.9-.9L7.8-3.8C6.9-1.2 6.9 1.2 7.8 3.8L3.9 .9C1 3.7-4.4 3.9-7.4 0Z';
const CHASE =
  [1.04, 0.92, 0.8, 0.7]
    .map(
      (size, i) =>
        `<g transform="rotate(${[240, 269, 295, 318][i]}) translate(0 -31) scale(${size})"><path d="${MINNOW}"/><circle class="k-cut" cx="-4.4" cy="-.6" r=".9"/></g>`
    )
    .join('') +
  '<path class="k-line" style="stroke-width:1.1" d="M15.2-27A31 31 0 1 1-8.5 29.8"/>' +
  '<g transform="rotate(196) translate(0 -31)"><path class="k-line" style="stroke-width:1.7" d="M2.4 0H9.6C14.6 0 14.6 7.2 9.8 7.2C7.6 7.2 6.6 5.8 6.6 4L8.6 5"/><circle class="k-line" style="stroke-width:1.2" r="1.5" cx="1"/><path class="k-soft" d="M2.6 0C-1 4.6 0 7 2 9.4C2.4 6 4 4 6 0Z"/></g>' +
  // the float
  '<g transform="translate(12.4 -29.4) rotate(24)"><path class="k-line" style="stroke-width:1.5" d="M0-4V-8.4"/><path d="M-4.6 0A4.6 4.8 0 0 1 4.6 0Z"/><path class="k-line" style="stroke-width:1.3" d="M-4 1.4A4.2 4.2 0 0 0 4 1.4"/></g>';

// ---------------- the court ----------------
// a hook with three points, hanging from 0,0
const TREBLE =
  '<g class="k-gold k-line" style="stroke-width:1.7"><circle cy="1.6" r="1.6"/><path d="M0 3.4V11C0 16.4-7.4 16.4-7.4 10.6L-5.2 12.4M0 11C0 16.4 7.4 16.4 7.4 10.6L5.2 12.4M0 11V16.2"/></g>';
// the squares on the loon's back, in rows that follow it
const CHECKS = [0, 1, 2, 3]
  .flatMap((row) =>
    Array.from({ length: 6 }, (_, i) => {
      const x = 14 + i * 5 + (row % 2) * 2.5;
      const y = 95.8 + row * 3.8 - (1 - ((x - 32) / 20) ** 2) * (3.6 - row * 0.8);
      return x < 43 ? `M${x.toFixed(1)} ${y.toFixed(1)}h3v2.4h-3z` : '';
    })
  )
  .join('');
const COURTS = {
  // a lure: a little fish of painted wood, with a lip that makes it dive
  11: (put) =>
    // its line, with a knot
    '<path class="k-line" style="stroke-width:1.2" d="M75.6 70.4C77.4 62 80 52 84.4 41"/><path class="k-line" style="stroke-width:2.6" d="M76 68.6L76.8 65.4"/>' +
    '<g transform="translate(42.5 85.5) rotate(-21)">' +
    // its hooks, and the lip
    `<g transform="translate(-29.6 .6) rotate(46) scale(.84)">${TREBLE}</g><g transform="translate(-1.5 13) rotate(21)">${TREBLE}</g>` +
    '<g><path class="k-soft" d="M14 13L23.4 27.6C26.8 32.4 35.6 28 32.8 22.4L25 7Z"/><path class="k-line" style="stroke-width:1.6" d="M14 13L23.4 27.6C26.8 32.4 35.6 28 32.8 22.4L25 7"/></g>' +
    '<path class="k-edge" d="M32.6-.6C30-12.6 15-17 0-16C-14-15-25-7-31.4 .4C-24 7-13 13.4 0 14.4C15 15.2 29.6 10.6 32.6-.6Z"/>' +
    '<g class="k-gold k-line" style="stroke-width:1.6"><circle cx="34.8" cy="-1" r="2.2"/></g>' +
    '<g class="k-cut"><path class="k-line" style="stroke-width:1.5" d="M10.4-15.2C5-8 5 5 10 13.6"/><path class="k-line k-soft" style="stroke-width:1.3" d="M1.6-15.4L-.6-8.4M-6-15.2L-8.6-6.6M-13.4-13.2L-15.8-5.4M-20.4-9.2L-22-3.6"/><circle cx="20.4" cy="-4.8" r="5.6"/><path class="k-line" style="stroke-width:1.6" d="M30.4 4.4C27 6.4 23.6 6.6 20.6 5.2"/></g><circle cx="21.6" cy="-4.6" r="2.9"/><circle class="k-cut" cx="22.6" cy="-5.8" r=".95"/>' +
    `</g><g class="k-cut">${put(36.4, 88.2, 12.6)}</g>${hat(11, 53.4, 65.4, 0.92, -14)}` +
    '<g class="k-line k-soft" style="stroke-width:1.3"><circle cx="33.4" cy="111" r="1.7"/><circle cx="37.6" cy="105.6" r="1.2"/><circle cx="14.4" cy="68" r="1.9"/><circle cx="18" cy="60.6" r="1.3"/></g>' +
    '<path class="k-soft" d="M13 119.6C12 112 16.6 108 14.6 101C20 106.6 16.6 112.6 18.6 119.6ZM21 119.6C20.6 115 23.4 112.4 22.6 108C26.4 112 24.4 115.6 25.6 119.6ZM70.4 119.6C70 112.6 74.6 109 73 102.6C78 108 74.6 113.6 76 119.6Z"/>',
  // the loon, with her chick along
  12: (put) =>
    // the chick
    '<g opacity=".72"><path class="k-edge" d="M11 96C7.4 85.6 11.4 78.6 18.4 78.2C16.2 70.6 20.6 65 26.4 65.2C32.4 65.4 35.6 70.4 34 75.6C33.2 78.4 31.6 79.4 31.6 81.6C31.8 86.4 33 90 31 96Z"/></g><path class="k-gold" d="M34.6 69.6L40.4 72.6L34.4 74.8Z"/><circle class="k-cut" cx="29.2" cy="71.2" r="1.7"/><path class="k-cut k-line k-soft" style="stroke-width:1.2" d="M16.4 84C18 88 22.4 88.6 25.2 86"/>' +
    // her body, dark, and her neck and head over it
    '<path class="k-cut" stroke="var(--card-face)" stroke-width="6" stroke-linejoin="round" d="M4.8 98.6C9.6 98.6 13 95.8 17.4 93.4C26 88.2 42 87.6 51.6 93C59.6 97 65.6 101.4 64.8 106.8C64 110.6 60 112 55 112H20C12 112 6 106.6 4.8 98.6Z"/><path class="k-line" style="stroke-width:2.2" d="M4.8 98.6C9.6 98.6 13 95.8 17.4 93.4C26 88.2 42 87.6 51.6 93C59.6 97 65.6 101.4 64.8 106.8C64 110.6 60 112 55 112H20C12 112 6 106.6 4.8 98.6Z"/>' +
    '<path class="k-edge" d="M69 64.6C76 64.8 81.8 67 85.2 70.4C81 74 76 76 69.6 76.4Z"/>' +
    '<path class="k-edge" d="M45 101C49.4 96.4 51.6 90 50.6 83.6C46.6 78 45.6 70 50 65C54.4 59.6 63 59 68.6 62C73 64.6 74.4 69.6 73.2 74C72 78 68.6 79 67.6 82.6C66.4 87.6 71.4 94.6 69.6 101.6C67.6 109.6 60 112.8 53 111.2C46.4 109.6 43 105 45 101Z"/>' +
    // her collar, her white breast and the squares on her back
    '<g class="k-cut"><path d="M52.4 82.8H54.4L54 90H51.6ZM56.2 83.2H58.2L58.2 90.4H55.8ZM60 83.2H62L62.4 90.4H60ZM63.8 82.8H65.6L66.8 90H64.4Z"/><path d="M48 99.6C53 94.4 62.6 93 67.6 95.4C69.4 100.6 67.8 105.4 62.6 108C57 110.6 50 109.8 47.4 106C46 103.8 46.4 101.4 48 99.6Z"/><circle cx="62.8" cy="69" r="4"/><path class="k-line" style="stroke-width:1.2" d="M72.6 70.4L80.6 70.6"/></g><circle cx="63.6" cy="69.3" r="2.1"/><path class="k-cut k-line" style="stroke-width:1.3" d="M59.4 66.4L57.2 65M61.4 64.8L60.2 62.8"/>' +
    `<path d="${CHECKS}"/>${put(57.2, 102, 11.4)}${hat(12, 58.6, 61.6, 0.86, 3)}` +
    '<g class="k-line" style="stroke-width:1.7"><path d="M6 113.4H30M36 116.4H70M74 113H82M14 117.4H28" opacity=".55"/></g>',
  // the bear, in his kayak
  13: (put) =>
    // his body, in a life jacket
    '<path class="k-edge" d="M23 101C21 88 28 80 44 80S67 88 65 101Z"/><path class="k-cut" d="M31.6 101C30.6 92 32 85.4 36 81.8L44 88L52 81.8C56 85.4 57.4 92 56.4 101Z"/><path d="M33.6 101C32.8 93 34 87.4 36.8 84.8L43 89.8V101ZM54.4 101C55.2 93 54 87.4 51.2 84.8L45 89.8V101Z"/>' +
    // his head
    '<g class="k-edge"><circle cx="30.4" cy="61.8" r="6"/><circle cx="57.6" cy="61.8" r="6"/><path d="M44 57C54.6 57 61 63.6 61 71C61 79.6 53.6 85 44 85S27 79.6 27 71C27 63.6 33.4 57 44 57Z"/></g><g class="k-cut"><circle cx="30.2" cy="61.6" r="2.7"/><circle cx="57.8" cy="61.6" r="2.7"/><ellipse cx="44" cy="77" rx="8.2" ry="6.2"/><circle cx="36.4" cy="68.8" r="2.5"/><circle cx="51.6" cy="68.8" r="2.5"/></g><circle cx="36.9" cy="69.1" r="1.35"/><circle cx="51.1" cy="69.1" r="1.35"/><path d="M40.6 73.6H47.4C47.4 76 45.6 77.6 44 77.6S40.6 76 40.6 73.6Z"/><path class="k-line" style="stroke-width:1.3" d="M44 77V79.4M40.4 79.4C41.4 81.2 43.2 81.2 44 79.6C44.8 81.2 46.6 81.2 47.6 79.4"/>' +
    hat(13, 44, 59.6, 0.9) +
    // the kayak, coming this way
    '<path class="k-edge" d="M12.6 102C20 97.6 68 97.6 75.4 102C71 108 56 114.6 47.4 119.4Q44 121 40.6 119.4C32 114.6 17 108 12.6 102Z"/><path class="k-cut" d="M24 101.4C30 99.4 58 99.4 64 101.4C58 103.4 30 103.4 24 101.4Z"/><path class="k-cut k-line k-soft" style="stroke-width:1" d="M18 103.4C26 109 35 113.6 41.4 118.4M70 103.4C62 109 53 113.6 46.6 118.4M27 104.8C32 109 37 113 42.4 118M61 104.8C56 109 51 113 45.6 118"/>' +
    `<g class="k-cut">${put(44, 109.6, 10.6)}</g>` +
    // the paddle, and his paws on it
    '<g transform="translate(44 93.4) rotate(13)"><path class="k-edge" d="M-30-1.3H30V1.3H-30Z"/><path class="k-edge" d="M-27-1.6C-31-5.6-36-6.6-39.4-4.6Q-41 0-39.4 4.6C-36 6.6-31 5.6-27 1.6ZM27-1.6C31-5.6 36-6.6 39.4-4.6Q41 0 39.4 4.6C36 6.6 31 5.6 27 1.6Z"/><path class="k-cut k-line" style="stroke-width:1.1" d="M-37 0H-29M37 0H29"/></g>' +
    '<g class="k-edge"><path d="M24.4 84.6C28.6 83 33 85 33.6 89C34 92.6 31 95.4 27.4 95C23.4 94.6 20.6 91 21.4 88C21.8 86.4 22.8 85.2 24.4 84.6Z"/><path d="M59.6 91.6C64 90.6 67.6 93.6 67.4 97.4C67.2 101 64 103 60.4 102C56.8 101 54.8 97.6 56 94.6C56.6 93 57.8 92 59.6 91.6Z"/></g><path class="k-cut k-line" style="stroke-width:1" d="M25.4 91.8V94M28.4 92.2V94.4M59.4 98.6L59 100.8M62.4 99L62.2 101.2"/>' +
    '<g class="k-line" style="stroke-width:1.6" opacity=".55"><path d="M11 111H22M66 111H78M16 116H31M57 116H72"/></g>',
};

// ---------------- the back ----------------
/** A spruce this high, with its foot at x, y. */
const spruce = (x, y, h) => {
  const w = h * 0.2;
  // its boughs, from the top down: [how far down, how wide]
  const boughs = [
    [0.3, 0.42],
    [0.52, 0.64],
    [0.74, 0.84],
    [0.95, 1],
  ];
  // one side of it (s: -1 or 1)
  const side = (s) =>
    boughs.flatMap(([d, out]) => [
      [x + s * w * out, y - h * (1 - d)],
      [x + s * w * out * 0.45, y - h * (1 - d) - h * 0.03],
    ]);
  return `M${[[x, y - h], ...side(1), ...side(-1).reverse()].map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}Z`;
};
const WOOD = [
  [6, 24.6, 13],
  [10.6, 24.6, 17],
  [15, 24.6, 12],
  [19.4, 24.6, 9.5],
  [23.4, 24.6, 7],
  [50, 24, 8],
  [54, 23.6, 12],
  [58.6, 23.4, 16.6],
  [63.4, 23.4, 13.4],
  [68, 23.4, 18],
  [73, 23.4, 14.4],
  [77.6, 23.4, 17.4],
  [82, 23.4, 13],
]
  .map((tree) => spruce(...tree))
  .join('');
const FAR = [27, 30, 32.6, 35.4, 38, 41, 43.6, 46.6]
  .map((x, i) => spruce(x, 24.4, [5, 4, 5.4, 3.6, 4.6, 3.8, 5, 6][i]))
  .join('');
/** The hull seen from above, `w` times as wide as it is: its whole outline is with 1. */
const hull = (w) => {
  const [a, b, c] = [2.6, 9.8, 9.8].map((x) => (x * w).toFixed(2));
  return `M44 26C${44 + +a} 32 ${44 + +b} 48 ${44 + +c} 64C${44 + +b} 80 ${44 + +a} 96 44 102C${44 - a} 96 ${44 - b} 80 ${44 - c} 64C${44 - b} 48 ${44 - a} 32 44 26Z`;
};

export default {
  colours: {
    face: '#1a3355',
    ink: '#fdf1de',
    red: '#ff9a78',
    back: '#1d4378',
    line: '#e9a15c',
    emblem: '#ffd98a',
    gold: '#ffc766',
    edge: '#7f9cc2',
  },
  art: {
    letters,
    // strips of cedar
    pip: (suit, place) => (place === 'middle' ? cedar(suit) : shape(SOFT, suit)),
    // minnows after a hook
    ace: () => `<g opacity=".7">${CHASE}</g>`,
    // a lure, the loon and the bear
    court: (rank, put) => COURTS[rank](put),
    // the kayak between two shores
    back: (c) =>
      back(
        c,
        twoWay(
          '<rect x="3" y="3" width="82" height="22" fill="url(#sky)"/>' +
            '<path d="M12 9.6C18 7.4 25 8 30 9.4C25 10.6 17 10.8 12 9.6ZM33 13.4C38 11.8 43 12 48 13.2C43 14.4 37 14.6 33 13.4Z" fill="#f7b89a" opacity=".85"/>' +
            '<path d="M3 21C12 16 20 15.6 28 18.4C36 21 44 21.4 52 18.4C62 14.6 74 14.6 85 18V25H3Z" fill="#7488ac"/>' +
            `<path d="${FAR}" fill="#4f6b8f"/><path d="${WOOD}" fill="#17364f"/>` +
            '<rect x="3" y="24" width="82" height="41" fill="url(#lake)"/>' +
            // what the sky leaves on the water, and the trees
            '<path d="M34 26H52M36.5 28.2H49M31 30.4H40M46 32.6H54" stroke="#f4b48f" stroke-width=".8" stroke-linecap="round" opacity=".75"/><path d="M4 25H25L23 28L20.6 26.6L18 31L15 27.6L11 35L8 29L5.6 33Z" fill="#17364f" opacity=".5"/>' +
            // the camp
            '<path d="M44 26C50 22.6 62 21.8 85 22V28.4C74 29.6 52 29 44 26Z" fill="#e3c38f"/><path d="M44 26C52 28 74 28.2 85 27V28.6C74 30 52 29.2 44 26Z" fill="#5fa0ab"/>' +
            '<circle cx="69" cy="21" r="12" fill="url(#glow)"/><path d="M61 25.6L68 16.4H69.6L77.4 25.6Z" fill="#f08a3c"/><path d="M69.6 16.4L77.4 25.6H73Z" fill="#b8522c"/><path d="M61 25.6L68 16.4H69.6L65.4 25.6Z" fill="#ffc774"/><path d="M66.4 25.6L68.8 18.4L71 25.6Z" fill="#fff1c4"/>' +
            '<path d="M55.4 26.2C53.4 24 55.4 23 55.4 21C57.6 22.6 58 25 56.8 26.2Z" fill="#ffb347"/><path d="M53.6 26.6L58.4 25.8M53.6 25.8L58.4 26.6" stroke="#5a3322" stroke-width=".8" stroke-linecap="round"/>',
          'shore'
        ) +
          twoWay(
            // ripples, a trout deep down and the float
            '<path d="M8 38H14M70 36H78M9 57.4H16M30 37.4H35M62 53.6H67M75 60H81M24 61H29" stroke="#7fa6d4" stroke-width=".8" stroke-linecap="round" opacity=".7"/>' +
              '<path d="M7 65C10.6 61.4 16 60.6 21 62.4L26 60C25 62 25.2 63.6 26.4 65.6L20.6 64.4C16 66.8 10.6 67 7 65Z" transform="rotate(-8 16 64)" fill="#0b2148" opacity=".75"/>' +
              '<ellipse cx="66" cy="42.6" rx="6" ry="1.9" fill="none" stroke="#a9c6e6" stroke-width=".6" opacity=".8"/><path d="M66 41V36.6" stroke="#fff3e0" stroke-width=".9" stroke-linecap="round"/><path d="M63.4 42.4A2.6 3 0 0 1 68.6 42.4Z" fill="#e8463a"/><path d="M63.4 42.4H68.6Q68 43.8 66 43.8T63.4 42.4Z" fill="#fff7ea"/>' +
              // the loon and her chick
              '<g transform="translate(18.4 49) scale(.21)"><path d="M-24-19Q-26-32-14-33Q-9-41-1-38Q6-35 3-27L-2-19Z" fill="#a07d62"/><path d="M-54-7Q-46-10-40-15Q-20-25 10-20Q28-17 33-6Q34 1 26 2H-34Q-50 1-54-7Z" fill="#101a26"/><path d="M-30 2Q0-4 26 2Z" fill="#eef4f7"/><path d="M-32-14.6H14M-26-9.4H16" stroke="#e9f1f5" stroke-width="3.2" stroke-dasharray="4.4 3.4"/><path d="M18-12Q22-24 21-33Q21-44 32-44Q42-44 42-36Q42-31 37-28Q34-22 35-10Q28-2 18-12Z" fill="#101a26"/><path d="M40-40L62-34.4L41-32Z" fill="#26313d"/><path d="M19-20H36" stroke="#eef4f7" stroke-width="6" stroke-dasharray="1.8 1.8"/><path d="M17-12Q27-9 35-12Q38-4 32 1Q22 2 17-4Z" fill="#eef4f7"/><circle cx="35" cy="-38" r="2.6" fill="#ff5a4a"/></g><path d="M8 50.6H29M12 52.2H24" stroke="#a9c6e6" stroke-width=".6" stroke-linecap="round" opacity=".7"/>',
            'lake-life'
          ) +
          // the kayak
          `<path d="${hull(1.28)}" fill="#0b2148" opacity=".45"/><path d="${hull(1.08)}" fill="#e8b877"/><path d="${hull(1)}" fill="#a55f36"/><path d="${hull(0.8)}" fill="#8a4728"/><path d="${hull(0.6)}" fill="#b57043"/><path d="${hull(0.4)}" fill="#94502e"/><path d="${hull(0.2)}" fill="#e8b877"/><path d="M44 28V100" stroke="#6d3a20" stroke-width=".6"/>` +
          twoWay(
            '<g fill="none" stroke="#1b1412" stroke-width=".9" stroke-linecap="round"><path d="M40.4 37.6L49.6 46.6M47.6 37.6L38.4 46.6"/></g><circle cx="44" cy="28.6" r="1.4" fill="none" stroke="#fff3e0" stroke-width=".8"/>',
            'cords'
          ) +
          '<ellipse cx="44" cy="64" rx="7" ry="11.6" fill="#f0c98d"/><ellipse cx="44" cy="64" rx="5.6" ry="10" fill="#1a0f12"/>' +
          twoWay(
            '<path d="M39 60C40 56.6 41.6 54.8 44 54.8S48 56.6 49 60Z" fill="#b23a34"/><path d="M41 56.8H47M39.4 58.8H48.6" stroke="#5e1b22" stroke-width=".6"/>',
            'seat'
          ) +
          // the paddle across it
          '<g transform="rotate(-27 44 64)"><rect x="12" y="62.9" width="64" height="2.2" rx="1.1" fill="#7a4a24"/><rect x="12" y="63.35" width="64" height="1.3" rx=".65" fill="#f0c98d"/>' +
          twoWay(
            '<path d="M22 62.6C18 59.4 12.6 58.8 9.4 60.8Q8 64 9.4 67.2C12.6 69.2 18 68.6 22 65.4Z" fill="#e8b877"/><path d="M12.6 59.8C11.2 59.9 10.2 60.3 9.4 60.8Q8 64 9.4 67.2C10.2 67.7 11.2 68.1 12.6 68.2Q11.2 64 12.6 59.8Z" fill="#c8443a"/><path d="M13.8 59.6Q12.4 64 13.8 68.4" fill="none" stroke="#fff3e0" stroke-width=".9"/><path d="M15 64H25" stroke="#a8743c" stroke-width=".7" stroke-linecap="round"/>',
            'blade'
          ) +
          '</g>',
        {
          defs: '<radialGradient id="glow"><stop stop-color="#ffb35c" stop-opacity=".6"/><stop offset="1" stop-color="#ffb35c" stop-opacity="0"/></radialGradient><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#31548a"/><stop offset=".45" stop-color="#7c86a8"/><stop offset="1" stop-color="#ffb887"/></linearGradient><linearGradient id="lake" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#6d8db4"/><stop offset=".25" stop-color="#2f5f9c"/><stop offset="1" stop-color="#183b73"/></linearGradient>',
        }
      ),
  },
};
