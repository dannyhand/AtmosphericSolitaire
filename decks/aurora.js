// Aurora: snowy mountains by a lake under the northern lights, around a snowflake.
// The court is a husky, a seal and a polar bear, and frost grows around the aces.
import letters from './letters/snowy.js';
import { SOFT, around, back, hat, shape, twoWay } from './kit.js';

/** A line or two of frost at this angle, from `near` to `far` from the middle, with twigs: part of a path. */
function frost(deg, near, far) {
  // a point at an angle and a distance
  const at = (d, r) =>
    `${(Math.sin((d * Math.PI) / 180) * r).toFixed(1)} ${(-Math.cos((d * Math.PI) / 180) * r).toFixed(1)}`;
  const long = far - near;
  // two twigs, one to each side
  const twig = (from, turn, out) =>
    [-1, 1]
      .map((side) => `M${at(deg, near + long * from)}L${at(deg + side * turn, near + long * out)}`)
      .join('');
  return `M${at(deg, near)}L${at(deg, far)}${twig(0.25, 230 / far, 0.62)}${long > 7 ? twig(0.62, 170 / far, 0.95) : ''}`;
}
const FROST = [0, 1, 2, 3, 4, 5].map((i) => frost(i * 60, 25, 35.5)).join('');
const SNOW = [0, 1, 2, 3, 4, 5]
  .map(
    (i) =>
      `<circle cx="${(Math.cos((i * Math.PI) / 3) * 30).toFixed(1)}" cy="${(Math.sin((i * Math.PI) / 3) * 30).toFixed(1)}" r="1.8"/>`
  )
  .join('');

const EAR =
  '<path d="M25 68C21.5 58 21.5 48 24.5 42C31 44.5 37.5 50 40.5 57Z"/><path class="k-cut k-soft" d="M27.5 61C26 55.5 26 51 27.3 47.5C31 50 34 53 35.5 56.5Z"/>';
const COURTS = {
  // a husky
  11: (put) =>
    '<path d="M21 120C22 106 31 97 44 97S66 106 67 120Z"/><g class="k-gold"><path class="k-edge" d="M24.5 96C35 103 53 103 63.5 96C64 99 63.5 101 62 103L44 120.5L26 103C24.5 101 24 99 24.5 96Z"/></g>' +
    `<g class="k-cut">${put(44, 108, 13)}</g><g transform="translate(2.64 5.97) scale(.94)">${EAR}<g transform="matrix(-1 0 0 1 88 0)">${EAR}</g>` +
    '<path class="k-edge" d="M44 51C57.5 51 66.5 60 67.5 71.5C68 79 66 85 62 90C57.5 95.5 52 99.5 44 99.5S30.5 95.5 26 90C22 85 20 79 20.5 71.5C21.5 60 30.5 51 44 51Z"/>' +
    '<path class="k-cut" opacity=".55" d="M44 51.5C32.5 51.5 24.5 59 22.5 69C26 65 31.5 64 36 67C40 70 42.5 76 44 82C45.5 76 48 70 52 67C56.5 64 62 65 65.5 69C63.5 59 55.5 51.5 44 51.5Z"/>' +
    '<ellipse cx="34.5" cy="61.5" rx="3" ry="2.1" transform="rotate(-14 34.5 61.5)"/><ellipse cx="53.5" cy="61.5" rx="3" ry="2.1" transform="rotate(14 53.5 61.5)"/>' +
    '<g class="k-cut"><circle cx="33.5" cy="74" r="3.1"/><circle cx="54.5" cy="74" r="3.1"/><path d="M39.5 85.5C39.5 83 48.5 83 48.5 85.5C48.5 88.3 45.8 90 44 90S39.5 88.3 39.5 85.5Z"/><path d="M40.5 92.5H47.5C47.7 96.5 46 98.3 44 98.3S40.3 96.5 40.5 92.5Z"/><path class="k-line" style="stroke-width:1.6" d="M44 89V91.5Q40.5 94.8 36.5 92M44 91.5Q47.5 94.8 51.5 92"/></g>' +
    `<circle cx="34.5" cy="73.1" r="1.1"/><circle cx="55.5" cy="73.1" r="1.1"/><path d="M42.3 93.8H45.7C45.7 96 45 97 44 97S42.3 96 42.3 93.8Z"/>${hat(11, 38.5, 57, 0.8, -15)}</g>`,
  // a seal
  12: (put) =>
    '<path d="M42 58C45 71 50 82 59.5 87.5C63.5 89.5 66.5 88 67 84C63.5 80 62.5 74.5 64.5 69C69 70 72 73.5 73 78C76 75.5 80 75.5 83 77.5C81.5 83 77.5 86.5 74 88.5C75 100 67 113 49 115.5C35 117.5 21 116 16 105.5C12 96.5 14 85 15 76.5C11.5 74.5 9.5 71.5 10.5 68C11.5 64.5 14 62.5 16 60C18 51.5 26 47 33.5 49C38 50.2 41 53.5 42 58Z"/>' +
    '<path class="k-edge" d="M29 97.5C37 95 45 99.5 48.5 106.5C50.5 111 54 115 58.5 117.5C52 120.5 41 119.5 34.5 113C30.5 108.5 28 102 29 97.5Z"/>' +
    '<g class="k-cut"><circle cx="26" cy="62.5" r="3.6"/><ellipse cx="11.8" cy="68" rx="2.2" ry="1.8"/><path class="k-line" style="stroke-width:1.5" d="M13 71.5Q17 74 20.5 71.5"/><path class="k-line k-soft" style="stroke-width:1" d="M18.5 67.5L27 70M18 69.5L25.5 74"/><path class="k-soft" d="M56 100h.1M61 96h.1M62 103h.1M55 107h.1" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>' +
    `${put(38.5, 87, 16)}</g><circle cx="27.2" cy="61.3" r="1.2"/>${hat(12, 29.5, 52.6, 0.7, -6)}`,
  // a polar bear
  13: (put) =>
    '<path d="M12 120C13 105 26 97 44 97S75 105 76 120Z"/><circle cx="26.5" cy="59" r="7"/><circle cx="61.5" cy="59" r="7"/><circle class="k-cut k-soft" cx="27" cy="59.5" r="3.2"/><circle class="k-cut k-soft" cx="61" cy="59.5" r="3.2"/>' +
    '<path class="k-edge" d="M44 53C57.5 53 66 62 66 74C66 81 63.5 85.5 60 89C58 98 52 103 44 103S30 98 28 89C24.5 85.5 22 81 22 74C22 62 30.5 53 44 53Z"/>' +
    '<g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.6" d="M32.5 93C31.5 85 36 80.5 44 80.5S56.5 85 55.5 93"/><path d="M38 84.5C38 81.5 50 81.5 50 84.5C50 88 46.5 90 44 90S38 88 38 84.5Z"/><path class="k-line" style="stroke-width:1.7" d="M44 90V93Q40.5 97 36.5 94.5M44 93Q47.5 97 51.5 94.5"/><circle cx="34" cy="75" r="2.6"/><circle cx="54" cy="75" r="2.6"/>' +
    `${put(44, 111.8, 14)}</g><circle cx="34.8" cy="74.2" r=".9"/><circle cx="54.8" cy="74.2" r=".9"/>${hat(13, 44, 58.5, 0.98)}`,
};

export default {
  colours: {
    face: '#20354a',
    red: '#ff838a',
    back: '#17304a',
    line: '#5cefbb',
    emblem: '#c59cff',
    gold: '#ffd56b',
    edge: '#5f7d95',
  },
  art: {
    letters,
    // soft ones
    pip: (suit) => shape(SOFT, suit),
    // a snowflake, and snow
    ace: () => `<g opacity=".6"><path class="k-line" style="stroke-width:1.4" d="${FROST}"/>${SNOW}</g>`,
    // a husky, a seal and a polar bear
    court: (rank, put) => COURTS[rank](put),
    // the lights over the mountains, and a snowflake where the halves meet
    back: (c) =>
      back(
        c,
        twoWay(
          '<path d="M5 5H83V12.5C74 17 62 9 47 13S18 17 5 10.5Z" fill="url(#green)" opacity=".75"/><path d="M5 12C18 24 32 6 48 14S74 26 83 12V36C72 46 62 30 48 33S20 46 5 32Z" fill="url(#violet)"/><path d="M5 22C16 13 27 33 41 26S65 12 83 27V50C67 36 56 52 42 47S18 38 5 50Z" fill="url(#green)"/>' +
            '<path d="M11 46V26M15.5 43V27M20 41V24M26 42V27M31 44V30M37 46V26M43 47V30M49 48V27M55 46V25M60 44V22M66 41V20M71 42V22M76 45V26" stroke="#d6fff0" stroke-opacity=".16" stroke-width=".7"/>' +
            '<path d="M12 18h.1M24 19.5h.1M35 20h.1M46 18.5h.1M59 21h.1M70 19h.1M78 22h.1" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/>' +
            '<path d="M5 65V52L15 40.5L23 50L32 38.5L44 54L54 43L62 52L71 39.5L83 53V65Z" fill="#5b8fa8"/><path d="M15 40.5L10.5 45.7L13 47L15 44.8L17.5 48L19.3 45.7ZM32 38.5L26.8 45.2L29.5 47.2L32 44L35 48L37.5 45.6ZM71 39.5L65.7 46.1L68.5 48L71 45L74 48.5L76.8 46Z" fill="#f2fffb"/>' +
            '<path d="M5 65V58L20 49.5L34 60L56 50.5L70 59L83 54V65Z" fill="#2c526b"/><path d="M8 65L11 58L14 65ZM15 65L17.5 59.5L20 65ZM67 65L70 57.5L73 65ZM74 65L77 59L80 65Z" fill="#17304a"/>'
        ) +
          '<path d="M5 64H83" stroke="#d6fff0" stroke-opacity=".8" stroke-width=".7"/><circle cx="44" cy="64" r="14" fill="#17304a"/><circle cx="44" cy="64" r="14" fill="none" stroke="#c9fff0" stroke-width="1.1"/>' +
          `<g transform="translate(44 64)" fill="none" stroke="#f2fffb" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${around(6, '<path d="M0 0V-10.5M0-4L2.5-6.3M0-4L-2.5-6.3M0-7.3L2.2-9.3M0-7.3L-2.2-9.3"/>')}</g>` +
          '<rect x="7.5" y="7.5" width="73" height="113" rx="3" fill="none" stroke="#c9fff0" stroke-opacity=".5" stroke-width=".9"/>',
        {
          field: 'url(#night)',
          defs: '<linearGradient id="night" x2="0" y2="1"><stop stop-color="#101f3a"/><stop offset=".5" stop-color="#3f7f92"/><stop offset="1" stop-color="#101f3a"/></linearGradient><linearGradient id="green" x2="0" y2="1"><stop offset=".1" stop-color="#5cefbb" stop-opacity="0"/><stop offset=".95" stop-color="#5cefbb" stop-opacity=".95"/></linearGradient><linearGradient id="violet" x2="0" y2="1"><stop offset=".1" stop-color="#b98cff" stop-opacity="0"/><stop offset=".95" stop-color="#b98cff" stop-opacity=".85"/></linearGradient>',
        }
      ),
  },
};
