// Bluegrass: two banjos, head to tail on a quilt, under the lights of the stage. The court is a band: a cricket with his
// fiddle, a banjo and the old double bass. The suits are sewn together from patches, and the hooks that
// keep a banjo's skin tight stand around the aces.
import letters from './letters/porch.js';
import { SOFT, around, back, both, hat, outline, round, shape, slice, star, twoWay, within } from './kit.js';

// ---------------- the suits and the aces ----------------
// each in four patches, two of them paler, and the stitches along the seams
const PATCHES = SOFT.map((d) => {
  const points = outline(d);
  const left = outline(slice(points, -20, 0, 0));
  const right = outline(slice(points, 0, 20, 0));
  return [slice(left, 0, 20), slice(right, -20, 0)].join('');
});
const SEAMS = SOFT.map((d) =>
  within(outline(d), [
    Array.from({ length: 141 }, (_, i) => [0, -17.5 + i * 0.25]),
    Array.from({ length: 141 }, (_, i) => [-17.5 + i * 0.25, 0]),
  ])
);
/** A suit in patches. */
const quilted = (suit) =>
  `${shape(SOFT, suit)}<path class="k-cut" fill="currentColor" opacity=".3" d="${PATCHES[suit]}"/><path class="k-cut k-line" style="stroke-width:1.5;stroke-dasharray:2 2.6" d="${SEAMS[suit]}"/>`;
const HOOKS =
  '<circle class="k-line" style="stroke-width:3.4" r="30.4"/><circle class="k-line" style="stroke-width:1.2" r="26.4"/>' +
  around(16, '<path d="M-1.2-36.4H1.2V-28.6H-1.2Z"/><circle cy="-35.4" r="1.9"/>');

// ---------------- the court ----------------
// the double bass, one side of it and back up the other
const BASS =
  'M44 64C46.6 70 52 69.4 56.6 72.4C61.4 75.6 62 80.4 60.2 84.4L63.4 87C58 89.4 57.8 94 62.8 97L61.4 99.4C67.4 102.6 69 107.6 66.6 112C63.4 117 54 118 44 118S24.6 117 21.4 112C19 107.6 20.6 102.6 26.6 99.4L25.2 97C30.2 94 30 89.4 24.6 87L27.8 84.4C26 80.4 26.6 75.6 31.4 72.4C36 69.4 41.4 70 44 64Z';
const COURTS = {
  // the cricket
  11: (put) =>
    // his feelers
    '<path class="k-line" style="stroke-width:1.8" d="M33 60C42 50 56 44 74 46M29 60C34 50 41 43 52 40"/>' +
    // the leg that he jumps with, and two that he stands on
    '<path class="k-edge" d="M55 100C57.4 88 66 76.6 74.4 72.4C78.6 71.4 80.4 75 78.4 78.6C74.6 88 66.6 98.6 58.4 105.4Z"/><path class="k-line" style="stroke-width:3" d="M77 75.4C79 88 80.4 102 80 117.6H85"/><path class="k-line" style="stroke-width:2.6" d="M38 108L34 118.4H28.4M48 110L46.6 118.6H41"/>' +
    // his body, with rings, and a wing with the suit
    '<path class="k-edge" d="M25.6 80C34 76.4 44 80 53 89.4C60.4 97 68.4 104.4 74.4 112.4C76 115.4 73.6 118.6 70 117.6C52 115 36 113 29.4 102C24.6 94 22 86 25.6 80Z"/><path class="k-cut k-line" style="stroke-width:1.5" d="M34 107.4C37 105.6 39 103 40 100M44 112C47 110 49.4 107.4 50.8 104.4M54.4 114.8C57 113 59 111 60.4 108.6M63.6 116.6C65.4 115.4 67 113.6 68 112"/>' +
    '<path class="k-edge" d="M33.6 80.4C44 77.4 57 84 71.6 104.6C60 107.4 44 105.6 37 96.6C33 91.4 31.6 85 33.6 80.4Z"/>' +
    `<g class="k-cut">${put(47, 93.4, 13)}</g>` +
    // his head
    '<path class="k-edge" d="M30 57.6C39 57 45 63 45 71.4C45 80.4 38.6 86.4 30 86.4C21 86.4 15.4 81 15.4 73.4C15.4 65 21.4 58 30 57.6Z"/><g class="k-cut"><ellipse cx="24" cy="70" rx="4.4" ry="5.2"/><ellipse cx="35.4" cy="69" rx="3.6" ry="4.6"/><path class="k-line" style="stroke-width:1.6" d="M22 79.4C24.6 82 29.6 82 33 79"/></g><circle cx="23.4" cy="71" r="2.4"/><circle cx="34.4" cy="70" r="2.1"/>' +
    hat(11, 31.6, 60.8, 0.86, -8) +
    // the fiddle under his chin, and the bow
    '<g transform="translate(21.4 94.6) rotate(-28) scale(1.1)"><path class="k-gold k-edge" d="M-13.6-1.8H-3V1.8H-13.6Z"/><path class="k-gold k-edge" d="M-4.6-5C-1.6-8 2.4-7.4 4-4.6C5.6-6.6 9.4-8.6 13-6.4C17-3.6 17 3.6 13 6.4C9.4 8.6 5.6 6.6 4 4.6C2.4 7.4-1.6 8-4.6 5C-6.6 2.6-6.6-2.6-4.6-5Z"/><path class="k-cut k-line" style="stroke-width:1.1" d="M-13-.8H9M-13 .8H9M9.4-3V3"/><path class="k-gold" d="M-17-3.4H-13V3.4H-17Z"/></g>' +
    '<path class="k-edge" d="M12 76.4L14.2 75.4L34 111L32 112.2Z"/><path class="k-line" style="stroke-width:3" d="M40 101C39.8 105.6 37.4 109.6 33.2 110.6M31 101C26 108.4 17.4 110.6 10.8 104"/>',
  // the banjo
  12: (put) =>
    '<g transform="rotate(24 44 92)">' +
    // its neck and its head, with the pegs
    '<path class="k-edge" d="M41 50H47V74H41Z"/><path class="k-edge" d="M39.4 38.4Q44 35.6 48.6 38.4L49.6 51.4H38.4Z"/><g class="k-gold"><circle cx="36.8" cy="41.6" r="2"/><circle cx="36.4" cy="47.2" r="2"/><circle cx="51.2" cy="41.6" r="2"/><circle cx="51.6" cy="47.2" r="2"/><circle cx="38.6" cy="59.4" r="1.9"/></g><path class="k-cut k-line" style="stroke-width:1.1" d="M41 55.4H47M41 59.8H47M41 64.2H47"/>' +
    '</g>' +
    // the hooks, the rim and the skin
    `<g transform="translate(44 92)"><g class="k-gold">${around(18, '<path d="M-1.4-27.4H1.4V-20H-1.4Z"/>')}</g><circle class="k-edge" r="25"/><circle class="k-cut" r="21.4"/></g>` +
    // the strings, to the piece that holds them
    '<g transform="rotate(24 44 92)"><path class="k-line k-soft" style="stroke-width:1" d="M42 70.6V113M44 70.6V113M46 70.6V113"/></g>' +
    // her face
    '<ellipse cx="35.4" cy="86" rx="3.4" ry="4.4"/><ellipse cx="52.6" cy="86" rx="3.4" ry="4.4"/><g class="k-cut"><circle cx="36.5" cy="84.4" r="1.3"/><circle cx="53.7" cy="84.4" r="1.3"/></g><path class="k-line" style="stroke-width:1.9" d="M37.6 93.6C40 97.4 48 97.4 50.4 93.6"/><g class="k-gold"><circle cx="29.4" cy="92.4" r="2.3"/><circle cx="58.6" cy="92.4" r="2.3"/></g>' +
    `<circle class="k-cut" cx="44" cy="105" r="7"/>${put(44, 105, 11.4)}${hat(12, 35.4, 68.6, 0.84, -19)}`,
  // the double bass
  13: (put) =>
    // the bow, leaning on him
    '<g transform="rotate(-13 74 118)"><path class="k-gold" d="M72.6 56H74.8V117.6H72.6Z"/><path class="k-line k-soft" style="stroke-width:1.4" d="M77.6 60V112"/><path class="k-gold" d="M72.6 56L78.6 59.4V61.4L72.6 60ZM72.6 109H79V114H72.6Z"/></g>' +
    // the neck with its pegs, and the spike that he stands on
    '<g class="k-gold"><path d="M34.6 55.4H53.4V57.8H34.6ZM35.4 60.4H52.6V62.8H35.4Z"/><circle cx="34" cy="56.6" r="2.2"/><circle cx="54" cy="56.6" r="2.2"/><circle cx="34.6" cy="61.6" r="2.2"/><circle cx="53.4" cy="61.6" r="2.2"/><path d="M42.8 115H45.2V121H42.8Z"/></g><path class="k-edge" d="M40.6 53H47.4V76H40.6Z"/>' +
    // the body, with sloping shoulders and a waist that ends in points
    `<path class="k-edge" d="${BASS}"/>` +
    // his eyes, the holes in the front like whiskers, and the board under the strings
    `<g class="k-cut">${both('<ellipse cx="35.6" cy="80.4" rx="3" ry="3.7"/><path class="k-line" style="stroke-width:1.9" d="M33.8 92.6C31.2 93.2 31.6 96.4 33.2 98.4S34.8 103.6 32 104"/><circle cx="34.2" cy="93" r="1.3"/><circle cx="31.6" cy="103.6" r="1.3"/>')}</g><circle cx="36.3" cy="81.2" r="1.8"/><circle cx="51.7" cy="81.2" r="1.8"/>` +
    '<path class="k-cut" d="M41.4 64H46.6L47.4 87.4H40.6Z"/><g class="k-gold k-line" style="stroke-width:.9"><path d="M42.6 52V96M44 52V96M45.4 52V96"/></g>' +
    `<path class="k-gold k-edge" d="M37.4 94.2C39 91 49 91 50.6 94.2L51.4 96.8H36.6Z"/><g class="k-cut">${put(44, 106, 12.6)}</g>` +
    hat(13, 44, 53.4, 0.68),
};

// ---------------- the back ----------------
// the quilt: squares of 13 x 13.1 in two halves each, in colours that are the same from both ends
const CLOTH = ['#c8493a', '#f3dfb4', '#2d7d84', '#e9a83f', '#23505f', '#f3dfb4'];
const QUILT = Array.from({ length: 27 }, (_, i) => {
  const [x, y] = [5 + (i % 6) * 13, 5 + Math.floor(i / 6) * 13.11];
  // which two colours, and which way the seam goes
  const at = (i % 6) + Math.floor(i / 6) * 5;
  const [a, b] = [CLOTH[at % 6], CLOTH[(at + 2) % 6]];
  const lean = (i + Math.floor(i / 6)) % 2;
  const corner = lean ? 'M0 0H13.1V13.2Z' : 'M0 0H13.1L0 13.2Z';
  return `<g transform="translate(${x} ${y.toFixed(2)})"><path d="M0 0H13.1V13.2H0Z" fill="${a}"/><path d="${corner}" fill="${b}"/></g>`;
}).join('');
// the stitches beside its seams
const SEWN =
  [0, 1, 2, 3, 4].map((i) => `M5 ${(6.4 + i * 13.11).toFixed(1)}H83`).join('') +
  Array.from({ length: 6 }, (_, i) => `M${6.4 + i * 13} 5V64`).join('');
// where the lamps hang over the stage
const LAMPS = [12, 23, 34, 45, 56, 67, 78];
export default {
  colours: {
    face: '#12303a',
    ink: '#fff4e0',
    red: '#ff9a75',
    back: '#23505f',
    line: '#ffbf4d',
    emblem: '#ff8463',
    gold: '#ffc65c',
    edge: '#6fa6a5',
  },
  art: {
    letters,
    // sewn from patches
    pip: (suit, place) => (place === 'middle' ? quilted(suit) : shape(SOFT, suit)),
    // the rim of a banjo
    ace: () => `<g opacity=".6">${HOOKS}</g>`,
    // a cricket, a banjo and a double bass
    court: (rank, put) => COURTS[rank](put),
    // two banjos on a quilt
    back: (c) =>
      back(
        c,
        twoWay(QUILT, 'quilt') +
          twoWay(
            `<path d="${SEWN}" fill="none" stroke="#fff4e0" stroke-width=".5" stroke-dasharray="1.6 1.4" opacity=".65"/>`,
            'stitches'
          ) +
          twoWay(
            // a beam of the stage, with its lights
            `<path d="M3 3H85V11.4H3Z" fill="#7a4526"/><path d="M3 6.6H40M46 5.8H85M12 8.8H60" stroke="#5c3119" stroke-width=".7"/><path d="M3 11.4H85" stroke="#4a2613" stroke-width="1"/><path d="M3 10Q7.6 13.4 12 12.4${LAMPS.slice(
              1
            )
              .map((x) => `Q${x - 5.5} 16 ${x} 12.4`)
              .join(
                ''
              )}Q82 12 85 10" fill="none" stroke="#2a1a14" stroke-width=".7"/><g fill="#ffd97a" opacity=".35">${LAMPS.map((x) => `<circle cx="${x}" cy="15" r="3.6"/>`).join('')}</g><path d="${LAMPS.map((x) => round(x, 15, 1.7)).join('')}" fill="#fff0b8"/>` +
              // a banjo: its shadow, its neck, and its drum
              '<g transform="translate(1.4 1.4)" fill="#0b1c22" opacity=".35"><circle cx="28" cy="41" r="18.4"/><path d="M25 50H31V108H25Z"/></g>' +
              '<path d="M25.4 50H30.6V98H25.4Z" fill="#5b2f18"/><path d="M26 58H30M26 64H30M26 69.6H30M26 75H30M26 80H30M26 84.6H30M26 89H30M26 93H30" stroke="#f0d9a4" stroke-width=".7"/><g fill="#f0d9a4"><circle cx="28" cy="72.4" r=".8"/><circle cx="28" cy="82.4" r=".8"/><circle cx="28" cy="61" r=".8"/></g>' +
              '<path d="M25.4 97L23 108.4Q28 112 33 108.4L30.6 97Z" fill="#8a4a24"/><g fill="#e6e2d6"><circle cx="21.8" cy="101" r="1.4"/><circle cx="21.4" cy="105.6" r="1.4"/><circle cx="34.2" cy="101" r="1.4"/><circle cx="34.6" cy="105.6" r="1.4"/></g>' +
              `<g transform="translate(28 41)"><circle r="18.4" fill="#8a4a24"/><circle r="16.6" fill="#d9b15e"/>${around(16, '<path d="M-.8-18H.8V-14H-.8Z" fill="#fff3cf"/>')}<circle r="14" fill="#fff6e2"/><circle r="14" fill="none" stroke="#c9a56a" stroke-width=".8"/><path d="${star(8, 9, 3.6)}" fill="#ff8463"/><circle r="4" fill="#ffc65c"/></g>` +
              '<path d="M22.6 31.4H33.4V33.4H22.6Z" fill="#5b2f18"/><path d="M26.6 27V99M27.5 27V99M28.5 27V99M29.4 27V99" stroke="#3c2a1c" stroke-width=".35" opacity=".8"/><path d="M25.6 25.4H30.4L29.6 29H26.4Z" fill="#b9b3a4"/>',
            'banjo'
          )
      ),
  },
};
