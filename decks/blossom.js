// Blossom: cherry branches in flower from two corners, around two in a ring.
// The court is a sparrow, a butterfly and a crane.
import letters from './letters/soft.js';
import { SOFT, back, hat, shape, twoWay } from './kit.js';

/** A blossom around 0,0: five petals with a notch, `r` long. */
function flower(r, turn = 0) {
  let d = '';
  for (let i = 0; i < 5; i++) {
    const a = ((turn + i * 72) * Math.PI) / 180;
    // a point of the petal, turned to its place
    const at = (x, y) =>
      `${(r * (x * Math.cos(a) - y * Math.sin(a))).toFixed(1)} ${(r * (x * Math.sin(a) + y * Math.cos(a))).toFixed(1)}`;
    d += `M0 0C${at(-0.62, -0.3)} ${at(-0.52, -0.98)} ${at(-0.12, -1)}L${at(0, -0.84)}L${at(0.12, -1)}C${at(0.52, -0.98)} ${at(0.62, -0.3)} 0 0`;
  }
  return `${d}Z`;
}
/** A blossom for the back, in colour. */
const bloom = (x, y, r, turn = 0) =>
  `<g transform="translate(${x} ${y})"><path d="${flower(r, turn)}" fill="url(#petal)"/><path d="${flower(r * 0.42, turn + 36)}" fill="#e8628b"/><circle r="${(r * 0.13).toFixed(1)}" fill="#ffd970"/></g>`;
/** A petal on its way down. */
const petal = (x, y, turn) =>
  `<path d="M0 3.2C-2.8 1.5-2.3-2.6-.5-3.2L0-2.5L.5-3.2C2.3-2.6 2.8 1.5 0 3.2Z" transform="translate(${x} ${y}) rotate(${turn})" fill="#ffc3d4"/>`;

const WING =
  '<path d="M45.5 81C49 62 64 49 75 52C84 56 77 78 46.5 86Z"/><path d="M46.5 86.5C62 84 73 92 69 103C65 113 50 109 45.5 92Z"/>' +
  '<g class="k-cut"><path class="k-soft" d="M71 56C74 57 74 60 72 63C70 61 69.5 58.5 71 56ZM62 100A3 3 0 1 0 62.1 100ZM54 95A1.8 1.8 0 1 0 54.1 95Z"/></g>';
const COURTS = {
  // a sparrow on a twig
  11: (put) =>
    '<path class="k-line" style="stroke-width:3" d="M12 112C28 108 52 114 76 108M48 104V110M56 103V110"/>' +
    `<g class="k-gold"><path transform="translate(22 110)" d="${flower(7, 20)}"/></g>` +
    '<path d="M24 76C24 65 32 60 40 60C48 60 52 65 55 70C62 73 68 80 70 87L80 96C80 99 77 101 74 100L63 98C58 104 50 106 43 105C32 103 26 95 26 86C26 82 24 80 24 76Z"/><path d="M26 71L15 76L26 80Z"/>' +
    `<g class="k-cut"><circle cx="35" cy="72" r="2.3"/><path class="k-soft" d="M28 80C32 84 39 84 42 78C38 79 32 79 28 80Z"/><path class="k-line" style="stroke-width:1.8" d="M62 82C66 86 67 90 72 94"/>${put(48, 90, 16)}</g>` +
    hat(11, 40, 62.5, 0.8, -10),
  // a butterfly
  12: (put) =>
    `<g>${WING}</g><g transform="matrix(-1 0 0 1 88 0)">${WING}</g>` +
    '<path class="k-line" style="stroke-width:1.6" d="M42.5 63C40 55 34 52 30 54M45.5 63C48 55 54 52 58 54"/><path d="M44 68C46.5 68 47.5 74 47.5 84C47.5 96 46 106 44 109C42 106 40.5 96 40.5 84C40.5 74 41.5 68 44 68Z"/><circle cx="44" cy="65" r="5"/>' +
    `<g class="k-cut">${put(63.5, 67.5, 13)}${put(24.5, 67.5, 13)}</g>${hat(12, 44, 61.5, 0.62)}`,
  // a crane
  13: (put) =>
    '<path class="k-line" style="stroke-width:2.6" d="M53 103V117M49 117.5H56M61 103L66 109.5L60 113.5"/>' +
    '<path class="k-line" style="stroke-width:5.5" d="M41 90C30 82 32 75 38 70C42 66 41 60 35 59"/><circle cx="35" cy="59" r="4.7"/><path d="M33 55.5L13 61.5L33 62.5Z"/>' +
    '<path d="M35 88C39 77 54 74 64 81C72 86 77 96 78 106C73 101 70 102 69 107C65 102 61 103 60 107C48 107 34 100 35 88Z"/><path class="k-soft" d="M78 106C73 101 70 102 69 107C65 102 61 103 60 107C64 97 71 97 78 106Z"/>' +
    `<g class="k-cut"><circle cx="34.5" cy="58.5" r="1.3"/>${put(53, 91, 16)}</g>${hat(13, 37, 55, 0.72, 8)}`,
};

export default {
  colours: {
    face: '#fffafb',
    red: '#cb2149',
    back: '#b03a63',
    line: '#f1b3c5',
    emblem: '#ffd970',
    gold: '#dd9427',
  },
  art: {
    letters,
    // soft ones
    pip: (suit) => shape(SOFT, suit),
    // a wreath of six blossoms
    ace: () => {
      // the i-th blossom's place
      const at = (i) =>
        `${(Math.sin((i * Math.PI) / 3) * 29).toFixed(1)} ${(-Math.cos((i * Math.PI) / 3) * 29).toFixed(1)}`;
      const each = [0, 1, 2, 3, 4, 5];
      return (
        `<g opacity=".5"><path class="k-line" style="stroke-width:1.3" d="${each.map((i) => `M${(Math.sin(((i + 0.24) * Math.PI) / 3) * 29).toFixed(1)} ${(-Math.cos(((i + 0.24) * Math.PI) / 3) * 29).toFixed(1)}A29 29 0 0 1 ${(Math.sin(((i + 0.76) * Math.PI) / 3) * 29).toFixed(1)} ${(-Math.cos(((i + 0.76) * Math.PI) / 3) * 29).toFixed(1)}`).join('')}"/>` +
        `${each.map((i) => `<path transform="translate(${at(i)})" d="${flower(6.5, i * 25)}"/>`).join('')}</g>`
      );
    },
    // a sparrow, a butterfly and a crane
    court: (rank, put) => COURTS[rank](put),
    // branches from two corners, petals falling, and two blossoms in a ring
    back: (c) =>
      back(
        c,
        twoWay(
          '<g fill="none" stroke="#4b1f33" stroke-linecap="round"><path d="M88 11C72 14 66 25 52 27" stroke-width="3.4"/><path d="M52 27C38 29 30 35 22 47M66 20C60 13 52 11 44 13M36 32C30 27 23 26 16 28" stroke-width="2"/></g>' +
            bloom(68, 19, 9.5, 10) +
            bloom(52, 28, 8, 40) +
            bloom(35, 34, 9.5, 0) +
            bloom(21, 49, 7.5, 20) +
            bloom(43, 13.5, 7, 30) +
            bloom(16, 27, 6.5, 55) +
            '<g fill="#f58fae"><circle cx="58" cy="12" r="2.2"/><circle cx="27" cy="26" r="1.9"/><circle cx="29" cy="42" r="1.9"/></g>' +
            petal(73, 39, 30) +
            petal(61, 45, 110) +
            petal(13, 13, 70) +
            petal(76, 55, 200)
        ) +
          `<circle cx="44" cy="64" r="19" fill="#8d2a4f"/><circle cx="44" cy="64" r="19" fill="none" stroke="${c.line}" stroke-width="1.2"/><circle cx="44" cy="64" r="16.5" fill="none" stroke="${c.line}" stroke-opacity=".5" stroke-width=".7"/>${bloom(37.2, 58.2, 9.8, -46)}${bloom(50.8, 69.8, 9.8, 134)}<g fill="${c.line}"><circle cx="54" cy="55.5" r="1.4"/><circle cx="34" cy="72.5" r="1.4"/></g>` +
          `<rect x="8" y="8" width="72" height="112" rx="3" fill="none" stroke="${c.line}" stroke-opacity=".7" stroke-width=".9"/>`,
        {
          field: 'url(#dusk)',
          defs: '<linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#c04b74"/><stop offset=".5" stop-color="#9c3058"/><stop offset="1" stop-color="#c04b74"/></linearGradient><radialGradient id="petal" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="13"><stop offset=".1" stop-color="#ff9dbb"/><stop offset=".55" stop-color="#ffd3df"/><stop offset="1" stop-color="#fff1f5"/></radialGradient>',
        }
      ),
  },
};
