// Crystal Cave: crystals growing in from the corners towards a cut gem. The court is a
// bat, an axolotl and a golem of stone and crystal, and small crystals stand around
// the aces.
import letters from './letters/gem.js';
import { around, back, hat, stamp, twoWay } from './kit.js';

/** A crystal as a path, standing on 0,0: `wide` and `tall`, with its tip a little off the middle. */
const crystal = (wide, tall) => {
  const w = wide / 2;
  return `M${-w * 0.8} 0L${-w} ${-(tall - wide * 0.95)}L${w * 0.15} ${-tall}L${w} ${-(tall - wide * 0.8)}L${w * 0.8} 0Z`;
};
/** The lit side of that crystal. */
const litSide = (wide, tall) => {
  const w = wide / 2;
  return `M${-w * 0.8} 0L${-w} ${-(tall - wide * 0.95)}L${w * 0.15} ${-tall}L${w * 0.1} ${-(tall - wide * 1.1)}L0 0Z`;
};
/** A ring of sixteen crystals around 0,0, big and small in turn, each drawn by `draw`. */
const ring = (draw) =>
  Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI) / 8;
    const [wide, tall] = i % 2 ? [3.6, 6.5] : [5.2, 10];
    return stamp(draw(wide, tall), Math.sin(a) * 25.5, -Math.cos(a) * 25.5, i * 22.5);
  }).join('');

const RING = `<path opacity=".42" d="${ring(crystal)}"/><path opacity=".45" d="${ring(litSide)}"/>`;

const WING =
  '<path d="M37 82C31 71 21 64.5 7.5 63.5C10.5 69.5 11.5 76 10 83C14 80.5 18.5 82 21 87C24.5 83.5 29.5 85 31.5 91C33.5 88.5 36.5 88.5 39 91Z"/><path class="k-cut k-line k-soft" style="stroke-width:1.4" d="M34 80C27 75 18 69 9.5 65.5M34 81C29.5 80 25 81.5 21.5 84.5M35 83C33.5 84.5 32.5 86.5 32 88.5"/>';
/** One of an axolotl's gills: a feather `tall` high, turned by `deg`, growing from x, y. */
const gill = (x, y, deg, tall) => {
  const steps = 5;
  let one = '';
  let other = '';
  for (let i = 0; i < steps; i++) {
    const y1 = -(tall * (i + 0.25)) / steps;
    const y2 = -(tall * (i + 0.85)) / steps;
    const w = 5.4 * (1 - (i / steps) * 0.65);
    one += `L${(-w).toFixed(1)} ${(y2 - 1.8).toFixed(1)}L-1.3 ${y2.toFixed(1)}`;
    other = `L1.3 ${y2.toFixed(1)}L${w.toFixed(1)} ${(y2 - 1.8).toFixed(1)}L1.3 ${y1.toFixed(1)}${other}`;
  }
  return stamp(`M-1.6 0${one}L0 ${-tall - 2}${other}L1.6 0Z`, x, y, deg);
};
const GILLS = [
  [25, 69, -58, 14],
  [23, 75, -88, 15],
  [24.5, 81, -114, 12],
];
const GILL = GILLS.map((g) => gill(...g)).join('');
// crystals on the ground beside the bat, and on the golem's shoulders
const GROUND = `${stamp(crystal(6, 20), 17, 120, 4)}${stamp(crystal(5, 13), 24, 120, 14)}${stamp(crystal(5, 13), 11.5, 120, -10)}${stamp(crystal(6, 18), 71, 120, -4)}${stamp(crystal(5, 12), 64.5, 120, -13)}${stamp(crystal(5, 12), 76.5, 120, 9)}`;
const SHOULDERS = `${stamp(crystal(8, 25), 17, 103, -10)}${stamp(crystal(6.5, 17), 24.5, 101, 6)}${stamp(crystal(6, 15), 10.5, 105, -20)}${stamp(crystal(8, 25), 71, 103, 10)}${stamp(crystal(6.5, 17), 63.5, 101, -6)}${stamp(crystal(6, 15), 77.5, 105, 20)}`;

const COURTS = {
  // a bat
  11: (put) =>
    `<path class="k-soft" d="${GROUND}"/>` +
    `${WING}<g transform="matrix(-1 0 0 1 88 0)">${WING}</g><path d="M38 106L36.5 111M41 107L41 112M47 107L47 112M50 106L51.5 111" class="k-line" style="stroke-width:2"/>` +
    '<path class="k-edge" d="M44 80C52 80 56 87 55.5 95C55 103 50 108.5 44 108.5S33 103 32.5 95C32 87 36 80 44 80Z"/>' +
    '<path d="M33.5 66L29.5 46C34.5 48 40 53 42 58ZM54.5 66L58.5 46C53.5 48 48 53 46 58Z"/><path class="k-cut k-soft" d="M34.5 60.5L32.5 51C35 52.5 37.5 55 38.7 57.3ZM53.5 60.5L55.5 51C53 52.5 50.5 55 49.3 57.3Z"/><path class="k-edge" d="M44 56C53 56 58.5 62.5 58.5 70.5S52 84.5 44 84.5S29.5 78.5 29.5 70.5S35 56 44 56Z"/>' +
    '<g class="k-cut"><circle cx="37.5" cy="69.5" r="3.4"/><circle cx="50.5" cy="69.5" r="3.4"/><path d="M42.7 74H45.3L44 75.5Z"/><path d="M38.5 77H49.5C49 80.5 47 82 44 82S39 80.5 38.5 77Z"/>' +
    `${put(44, 95.5, 14)}</g><path d="M39.7 77L41.2 80L42.7 77ZM45.3 77L46.8 80L48.3 77Z"/><circle cx="38.5" cy="68.4" r="1.2"/><circle cx="51.5" cy="68.4" r="1.2"/>${hat(11, 37.5, 60.5, 0.62, -20)}`,
  // an axolotl
  12: (put) =>
    `<path d="${GILL}"/><g transform="matrix(-1 0 0 1 88 0)"><path d="${GILL}"/></g>` +
    '<path class="k-soft" d="M52 104C62 100 70 92 74 82C80.5 92 79 110 64 118H50Z"/><path d="M50 106C60 106 69 99 74.5 86C76.5 100 70 114 56 118H44Z"/><path d="M33 93C27 95.5 22.5 99 20 104M21.5 100.5L16.5 101.5M20 104L16.5 106.5M20 104L21.5 108.5M55 93C60.5 95 64 97.5 66.5 101.5" class="k-line" style="stroke-width:3"/>' +
    '<path class="k-edge" d="M34.5 88C29.5 97 28.5 109 33 118H55C59.5 109 58.5 97 53.5 88Z"/><path class="k-edge" d="M44 58C58 58 67.5 65.5 67.5 76C67.5 87 57 93.5 44 93.5S20.5 87 20.5 76C20.5 65.5 30 58 44 58Z"/>' +
    '<g class="k-cut"><circle cx="30.5" cy="74.5" r="3.2"/><circle cx="57.5" cy="74.5" r="3.2"/><path class="k-line" d="M36 80.5Q44 87.5 52 80.5"/><path class="k-soft" d="M27.5 82.5h.1M60.5 82.5h.1" stroke="currentColor" stroke-width="5.5" stroke-linecap="round"/><path class="k-soft" d="M39 67.5h.1M44 65h.1M49 67.5h.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
    `${put(44, 105.5, 15)}</g><circle cx="31.5" cy="73.4" r="1.1"/><circle cx="58.5" cy="73.4" r="1.1"/>${hat(12, 44, 61.5, 0.92)}`,
  // a golem
  13: (put) =>
    `<path class="k-soft" d="${SHOULDERS}"/>` +
    '<path class="k-edge" d="M27 96H61L66 104L63 120H25L22 104Z"/>' +
    '<path class="k-edge" d="M12 98.5L21 97L26.5 103L25 113L19 120H9.5L5.5 113L7 104ZM76 98.5L67 97L61.5 103L63 113L69 120H78.5L82.5 113L81 104Z"/>' +
    '<path class="k-cut k-line k-soft" style="stroke-width:1.3" d="M12 98.5L15.5 107L25 113M15.5 107L6 112.5M76 98.5L72.5 107L63 113M72.5 107L82 112.5"/>' +
    '<path class="k-edge" d="M33 57.5H55L64.5 66.5L67 81L60.5 92.5L50.5 97.5H37.5L27.5 92.5L21 81L23.5 66.5Z"/>' +
    '<g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.3" d="M23.5 66.5L32 65.5L37 57.5M64.5 66.5L56 65.5L51 57.5M21 81L28 85.5L27.5 92.5M67 81L60 85.5L60.5 92.5"/>' +
    '<path d="M31 74L33.6 69.8H38.8L41.4 74L38.8 78.2H33.6ZM46.6 74L49.2 69.8H54.4L57 74L54.4 78.2H49.2Z"/><path d="M36 84H52L49.5 89.5L44 91.5L38.5 89.5Z"/>' +
    `${put(44, 109, 14)}</g><path d="M39.5 84H43.5V87H39.5Z"/><path d="M37 71.2L39 73.2L37 75.2L35 73.2ZM52.6 71.2L54.6 73.2L52.6 75.2L50.6 73.2Z"/>${hat(13, 44, 60.5, 0.95)}`,
};

/** A crystal for the back, growing from x, y: its left and right sides, and its tip, each in a shade of its own. */
const grown = (x, y, deg, wide, tall, [light, mid, dark]) => {
  const w = wide / 2;
  const [a, b, tip] = [-(tall - wide * 0.95), -(tall - wide * 0.8), -tall];
  // a number, as short as it can be written
  const f = (v) => +v.toFixed(1);
  return `<g transform="translate(${x} ${y}) rotate(${deg})"><path d="M${f(-w * 0.8)} 0L${f(-w)} ${f(a)}L${f(-w * 0.1)} ${f(a + wide * 0.25)}L0 0Z" fill="${mid}"/><path d="M0 0L${f(-w * 0.1)} ${f(a + wide * 0.25)}L${f(w)} ${f(b)}L${f(w * 0.8)} 0Z" fill="${dark}"/><path d="M${f(-w)} ${f(a)}L${f(w * 0.15)} ${f(tip)}L${f(-w * 0.1)} ${f(a + wide * 0.25)}Z" fill="${light}"/><path d="M${f(w * 0.15)} ${f(tip)}L${f(w)} ${f(b)}L${f(-w * 0.1)} ${f(a + wide * 0.25)}Z" fill="${mid}" fill-opacity=".85"/></g>`;
};
const PINK = ['#ffc2dc', '#ff7db0', '#d94f8c'];
const VIOLET = ['#dcc4ff', '#a97bff', '#7650d6'];
const TEAL = ['#c8fbff', '#58d3e6', '#2a97b8'];

export default {
  colours: {
    face: '#171d3d',
    red: '#ff809f',
    back: '#1b2358',
    line: '#8fe4ff',
    emblem: '#c79bff',
    gold: '#ffd36e',
    edge: '#58628f',
  },
  art: {
    letters,
    // crystals, big and small
    ace: () => RING,
    // a bat, an axolotl and a golem
    court: (rank, put) => COURTS[rank](put),
    // crystals from the corners, and a gem where the halves meet
    back: (c) => {
      // the gem's facets, light and dark in turn; opposite ones are the same
      const GEM = around(8, (i) => {
        const shade = ['#f0fbff', '#9fe6ff', '#5fb8f0', '#8f8cf5'][i % 4];
        const other = ['#bfefff', '#6fc6f2', '#7d8df0', '#c0a5ff'][i % 4];
        return `<path d="M0 0L-3-7.3L3-7.3Z" fill="${shade}"/><path d="M-3-7.3L0-12.5L3-7.3Z" fill="${other}"/><path d="M3-7.3L0-12.5L4.8-11.6L8.8-8.8L7.3-3Z" fill="${shade}" fill-opacity=".85"/>`;
      });
      return back(
        c,
        '<circle cx="44" cy="64" r="44" fill="url(#light)"/>' +
          twoWay(
            '<path d="M5 5H83V9L72 13L60 9.5L46 12.5L31 9L17 13L5 10Z" fill="#0e1333"/><path d="M5 5V48L8.5 42L7 33L10 24L8 14ZM83 5V38L79.5 31L81 22L78.5 13Z" fill="#0e1333"/>' +
              grown(14, 8, 152, 8, 26, PINK) +
              grown(26, 6, 176, 7, 20, PINK) +
              grown(7, 14, 128, 7, 22, PINK) +
              grown(19, 7, 165, 9.5, 35, PINK) +
              grown(76, 8, -156, 8, 27, VIOLET) +
              grown(63, 6, 178, 7, 19, VIOLET) +
              grown(82, 15, -128, 7, 21, VIOLET) +
              grown(70, 7, -169, 9.5, 34, VIOLET) +
              grown(5, 46, 72, 7, 20, TEAL) +
              grown(5, 53, 92, 8, 25, TEAL) +
              grown(83, 47, -80, 6, 16, TEAL) +
              grown(44, 8, 180, 6, 16, TEAL) +
              grown(50, 7, 170, 4.5, 11, TEAL) +
              grown(38, 7, -170, 4.5, 10, TEAL) +
              '<path d="M35 33h.1M53 36h.1M44 40h.1M61 50h.1M30 47h.1M57 44h.1" stroke="#e6fbff" stroke-width="1.2" stroke-linecap="round"/>'
          ) +
          `<circle cx="44" cy="64" r="21" fill="url(#glow)"/><g transform="translate(44 64)" stroke="#1b2358" stroke-width=".5" stroke-linejoin="round">${GEM}</g><rect x="7.5" y="7.5" width="73" height="113" rx="3" fill="none" stroke="#c8fbff" stroke-opacity=".5" stroke-width=".9"/>`,
        {
          field: '#1b2358',
          defs: '<radialGradient id="light"><stop stop-color="#5b7be6"/><stop offset="1" stop-color="#5b7be6" stop-opacity="0"/></radialGradient><radialGradient id="glow"><stop offset=".4" stop-color="#dff7ff" stop-opacity=".75"/><stop offset="1" stop-color="#dff7ff" stop-opacity="0"/></radialGradient>',
        }
      );
    },
  },
};
