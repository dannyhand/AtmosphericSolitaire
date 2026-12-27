// Campfire: two tents by one fire, between the pines. The court is a raccoon with a
// marshmallow, a skunk and a moose, and flames go around the aces.
import letters from './letters/camp.js';
import { SOFT, around, back, both, hat, ribbon, shape, twoWay } from './kit.js';

// ---------------- the court ----------------
const RINGED = ribbon([
  [59, 114, 6],
  [70, 108.5, 8],
  [77, 97, 8.6],
  [77, 84.5, 8],
  [73, 73.5, 5],
  [71, 67.5, 0.8],
]);
const BRUSH = ribbon([
  [55, 113, 6],
  [67, 107.5, 9],
  [73, 94, 11.5],
  [71.5, 77, 12],
  [66, 62, 10.5],
  [68.5, 48.5, 5.5],
  [75, 42, 0.8],
]);
const STRIPE = ribbon([
  [61, 110.5, 1.2],
  [69.5, 103.5, 3.2],
  [73, 92, 4.4],
  [71, 77, 4.8],
  [66.5, 64, 4],
  [68, 53, 1.6],
  [71, 48.5, 0.4],
]);
const ANTLER =
  '<path d="M37 67C29 67.5 22.5 65 18.5 60.5C12 62.5 5.5 58.5 3 51.5C6 53.3 9 53.5 11.5 52.5C8 49 7 44.5 8 39.5C10.5 43.5 13.3 45.7 16.3 46.3C15.5 42.7 16.5 39.5 19 37.3C20.3 41.7 22.3 44.7 25 46.7C26 44 27.7 42 30.3 41C29.7 47 31.5 53 37.5 58.5Z"/>';
const EAR =
  '<path d="M33 69C27 66 19.5 67.5 15 72.5C20 77 28 77.5 33.5 75Z"/><g class="k-cut"><path class="k-soft" d="M30 70.5C26 69.2 21.5 70 18.5 72.5C22 74.7 27 74.9 30.5 73.7Z"/></g>';

const COURTS = {
  // a raccoon
  11: (put) =>
    `<path d="${RINGED}"/><g class="k-cut"><path class="k-line" style="stroke-width:3.6;stroke-linecap:butt" d="M65.5 101.2L79.5 109.8M68.7 94.6L85.3 99.4M69.1 88L85.7 88M69.3 82.4L82 77.7"/></g>` +
    '<path class="k-edge" d="M30 88C22.5 96 19.5 108 21 119.5H67C68.5 108 65.5 96 58 88Z"/>' +
    // its stick, with a marshmallow
    '<g class="k-gold"><path class="k-line" style="stroke-width:2.2" d="M31 118.5L11 95"/></g><path class="k-edge" d="M4 89.5L11.5 83.5Q13.5 82 15 84L19.5 89.5Q21 91.5 19 93L11.5 99Q9.5 100.5 8 98.5L3.5 93Q2 91 4 89.5Z"/><path class="k-edge" d="M24 108C22 111.5 24 116 28 117C32 118 35.5 115 35.5 111.5C35 107.5 26.5 104.5 24 108Z"/>' +
    `<g class="k-edge">${both('<path d="M20.5 67C15.5 60.5 14.5 51.5 17.5 47C24 47 31.5 51.5 35 57.5Z"/>')}</g><path class="k-edge" d="M44 56C52 56 60 58.5 64.5 64C69 69.5 73.5 76 77 80.5C71.5 82.5 67 88 59 92.5C54 95.5 49 97.5 44 97.5S34 95.5 29 92.5C21 88 16.5 82.5 11 80.5C14.5 76 19 69.5 23.5 64C28 58.5 36 56 44 56Z"/>` +
    `<g class="k-cut">${both('<path class="k-soft" d="M21.5 61C19 57.5 18.7 53.5 19.7 50.5C23.5 51 27.5 53.5 30 56.5Z"/><path d="M41 77.5C38 70 30.5 67.5 24.5 71C20.5 73.5 17.5 77.5 14.5 80.3C19.5 82 23.5 87 30 87.5C36 87.5 40.5 83.5 41 77.5Z"/>')}` +
    `<path class="k-line" style="stroke-width:2.6" d="M44 66V73"/><path d="M39.7 86C41.5 84.5 46.5 84.5 48.3 86C49 88.5 46 91 44 91S39 88.5 39.7 86Z"/><path class="k-line" style="stroke-width:1.5" d="M44 91V93M39.5 93.3Q42 95 44 93Q46 95 48.5 93.3"/>${put(48, 109.5, 13.5)}</g>` +
    `<circle cx="31.5" cy="78" r="4.2"/><circle cx="56.5" cy="78" r="4.2"/><g class="k-cut"><circle cx="32" cy="78" r="2"/><circle cx="56" cy="78" r="2"/></g>${hat(11, 44, 61, 0.92)}`,
  // a skunk
  12: (put) =>
    `<path d="${BRUSH}"/><g class="k-cut"><path d="${STRIPE}"/></g><path class="k-edge" d="M21 119.5C17.5 108 20 95 29 88H47C57 94 62 107 58.5 119.5Z"/>` +
    `<g class="k-edge"><circle cx="21" cy="63.5" r="6"/><circle cx="50" cy="63.5" r="6"/></g><path class="k-edge" d="M35.5 57C46.5 57 55 64.5 55 74.5C55 84.5 46.5 92.5 35.5 92.5S16 84.5 16 74.5C16 64.5 24.5 57 35.5 57Z"/>` +
    '<g class="k-cut"><path d="M29.5 57.5C33 56.8 38 56.8 41.5 57.5C41 63.5 38.5 70 35.5 74.5C32.5 70 30 63.5 29.5 57.5Z"/><path class="k-line" d="M21.5 76Q26 80.5 30.5 76M40.5 76Q45 80.5 49.5 76M22 76.7L19.7 78.5M24.3 78L23.2 80.6M49 76.7L51.3 78.5M46.7 78L47.8 80.6"/><path d="M33 81.5C34.5 80.5 36.5 80.5 38 81.5C38.3 83.5 36.5 84.8 35.5 84.8S32.7 83.5 33 81.5Z"/><path class="k-line" style="stroke-width:1.6" d="M31.5 87Q33.7 88.5 35.5 86.5Q37.3 88.5 39.5 87"/><path class="k-soft" d="M22.5 84h.1M48.5 84h.1" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>' +
    `<path class="k-line k-soft" style="stroke-width:1.7" d="M27 119C26 114 27 109 30 105.5M52.5 119C53 114 52 109 49 105.5"/>${put(39.5, 106, 14.5)}</g>${hat(12, 35.5, 60, 0.86)}`,
  // a moose
  13: (put) =>
    `${both(ANTLER)}<path d="M16 119.5C17 110.5 23 105 30 102H58C65 105 71 110.5 72 119.5Z"/>` +
    '<path class="k-edge" d="M38.5 105C38 112 40.5 117.5 44 119.8C47.5 117.5 50 112 49.5 105Z"/>' +
    `<g class="k-edge">${both(EAR)}</g>` +
    '<path class="k-edge" d="M44 57.5C51 57.5 55.5 60.5 57 65.5C58.5 70.5 58 75.5 60 80C63.5 84 66 89.5 65.5 95.5C65 104 56 109 44 109S23 104 22.5 95.5C22 89.5 24.5 84 28 80C30 75.5 29.5 70.5 31 65.5C32.5 60.5 37 57.5 44 57.5Z"/>' +
    `<g class="k-cut">${both('<circle cx="36.5" cy="73.5" r="3.7"/><path class="k-line" style="stroke-width:1.9" d="M32 67.7L39 68.5"/><path d="M29.5 92.5C31 89.5 36 89 38 91.5C38.5 94.5 35.5 97 32.5 96.5C30.5 96 29 94.5 29.5 92.5Z"/>')}` +
    `<path class="k-line" d="M31 101.5Q37.5 105 44 104.5Q50.5 105 57 101.5"/><path class="k-line k-soft" style="stroke-width:1.6" d="M43 112V116M46.5 111.5V114"/>${put(44, 83.5, 14)}</g><circle cx="37.3" cy="72.8" r="1.4"/><circle cx="51.8" cy="72.8" r="1.4"/>${hat(13, 44, 60.5, 0.84)}`,
};

// ---------------- the back ----------------
const [EMBER, BRIGHT, CREAM, TEAL] = ['#f2742c', '#ffd15c', '#fdebc8', '#2f8f8a'];
/** A pine around x, y (its foot), `size` times 24 tall. */
const pine = (x, y, size, green) =>
  `<g transform="translate(${x} ${y}) scale(${size})"><path d="M-1.3-3H1.3V0H-1.3Z" fill="#5b3a22"/><path d="M0-25L4.5-17.5H2.6L6.8-10.5H4.3L8.5-3H-8.5L-4.3-10.5H-6.8L-2.6-17.5H-4.5Z" fill="${green}"/></g>`;
const FLAME = 'M0 0C-5-3.5-5.5-9-1.5-14C-1-11.5-.2-10.2 1-9.5C2-11 2.2-13 1.5-15.5C6.5-12 7-4 0 0Z';

export default {
  colours: {
    face: '#2a1f19',
    red: '#ff8169',
    back: '#153846',
    line: '#ff9440',
    emblem: '#7fd8c4',
    gold: '#ffc65c',
    edge: '#86684a',
  },
  art: {
    letters,
    // soft ones
    pip: (suit) => shape(SOFT, suit),
    // flames
    ace: () =>
      `<g opacity=".5">${around(12, '<path fill-rule="evenodd" d="M-.2-24.3C-4.3-24.3-6-27.3-4.9-30.3C-4.1-32.4-1.7-33.5-1.8-36.5C2.3-34.7 5-31.6 4.7-28C4.5-25.6 2.6-24.3-.2-24.3ZM.2-25.8C1.8-25.8 2.6-26.7 2.5-28C2.4-29.2 1.5-30.2 .2-31.5C.1-30-1.8-29.3-1.9-27.7C-2-26.5-1.2-25.8 .2-25.8Z"/>')}</g>`,
    // a raccoon, a skunk and a moose
    court: (rank, put) => COURTS[rank](put),
    // the camp
    back: (c) =>
      back(
        c,
        twoWay(
          '<path d="M15 24h.1M31 20h.1M47 26h.1M58 19h.1M73 23h.1M24 32h.1M39 34h.1M9 33h.1M52 35h.1" stroke="#dff3ea" stroke-width="1.2" stroke-linecap="round"/><path d="M70 17.5A5 5 0 1 0 76 24.5A6 6 0 0 1 70 17.5Z" fill="#fdf1c9"/>' +
            // the ground, and the pines
            `<path d="M5 49C18 44.5 30 47 44 46C58 45 70 47.5 83 44V64.5H5Z" fill="#1d3b2f"/>${pine(77, 50, 1.08, '#23614f')}${pine(56, 49, 0.78, '#23614f')}${pine(66, 53.5, 0.98, '#2f7a5f')}${pine(9, 48, 0.72, '#23614f')}` +
            // the tent
            `<path d="M27.5 27.5L9.5 55H45.5Z" fill="#c4501f"/><path d="M27.5 27.5L9.5 55H30.5Z" fill="${EMBER}"/><path d="M27.5 27.5L18.5 55H36.5Z" fill="#ffe1a0"/><path d="M27.5 27.5L18.5 55H23.5C27 47 28.5 38 27.5 27.5ZM27.5 27.5L36.5 55H32C28.5 47 26.8 38 27.5 27.5Z" fill="#fbb35a"/><path d="M27.5 27.5L25.5 24M27.5 27.5L29.5 24" stroke="${CREAM}" stroke-width="1.2" stroke-linecap="round"/><path d="M9.5 55L6.5 57M45.5 55L48.5 57" stroke="${CREAM}" stroke-width=".8" stroke-linecap="round"/>`
        ) +
          // the fire in the middle
          `<circle cx="44" cy="64" r="22" fill="url(#glow)"/><g transform="translate(44 64)">${around(10, '<ellipse cy="-9.5" rx="2.9" ry="2.2" fill="#8d8f92" stroke="#4b4f55" stroke-width=".7"/>')}<circle r="7.6" fill="#3b2116"/>${around(4, `<path d="${FLAME}" transform="scale(.52)" fill="${EMBER}"/>`)}<g transform="rotate(45)">${around(4, `<path d="${FLAME}" transform="scale(.4)" fill="${BRIGHT}"/>`)}</g><circle r="1.7" fill="#fff3c4"/></g>` +
          // a blanket along the edge
          twoWay(
            `<path d="M5 5H83V14H5Z" fill="${CREAM}"/><path d="M5 5H83V7.2H5Z" fill="${EMBER}"/><path d="M5 11.8H83V14H5Z" fill="${TEAL}"/><path d="${Array.from({ length: 13 }, (_, i) => `M${8 + i * 6} 7.7L${9.9 + i * 6} 9.5L${8 + i * 6} 11.3L${6.1 + i * 6} 9.5Z`).join('')}" fill="${EMBER}"/><path d="M5 14H83" stroke="#0d2430" stroke-width=".8"/>`,
            'blanket'
          ),
        {
          field: 'url(#night)',
          defs: '<linearGradient id="night" gradientUnits="userSpaceOnUse" x1="0" y1="5" x2="0" y2="123"><stop stop-color="#0e2a38"/><stop offset=".33" stop-color="#1f5560"/><stop offset=".67" stop-color="#1f5560"/><stop offset="1" stop-color="#0e2a38"/></linearGradient><radialGradient id="glow"><stop stop-color="#ffb347" stop-opacity=".9"/><stop offset=".55" stop-color="#ff8a2c" stop-opacity=".4"/><stop offset="1" stop-color="#ff8a2c" stop-opacity="0"/></radialGradient>',
        }
      ),
  },
};
