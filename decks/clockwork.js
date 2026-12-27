// Clockwork: the wheels of a clock on their plate, turning around a ruby. The court is a
// cuckoo in its doorway, a pocket watch and a tin robot to wind up, and the aces lie in
// a gear.
import letters from './letters/clock.js';
import { SOFT, around, back, both, hat, shape, twoWay } from './kit.js';

/** A gear around 0,0: `n` teeth `deep` tall, as far out as `r`, and a round hole in it (to fill with evenodd). */
function gear(n, r, deep, hole = 0) {
  const step = (Math.PI * 2) / n;
  // a point `far` from the middle, `a` round
  const at = (a, far) => `${(Math.sin(a) * far).toFixed(1)} ${(-Math.cos(a) * far).toFixed(1)}`;
  const teeth = Array.from({ length: n }, (_, i) =>
    [
      [-0.29, r - deep],
      [-0.17, r],
      [0.17, r],
      [0.29, r - deep],
    ]
      .map(([turn, far]) => at((i + turn) * step, far))
      .join('L')
  );
  return `M${teeth.join('L')}Z${hole ? `M${-hole} 0a${hole} ${hole} 0 1 0 ${2 * hole} 0a${hole} ${hole} 0 1 0 ${-2 * hole} 0Z` : ''}`;
}

// the line engraved in each suit
const ENGRAVED = [
  'M0-9.7L7.2 0L0 9.7L-7.2 0Z',
  'M0 9.2C-3.5 7.4-9.4 1.6-9.4-3.7C-9.4-6.8-7.3-8.6-5.3-8.6C-2.6-8.6-.9-6.6 0-4C.9-6.6 2.6-8.6 5.3-8.6C7.3-8.6 9.4-6.8 9.4-3.7C9.4 1.6 3.5 7.4 0 9.2Z',
  'M0-9.8C3-4.8 9.3-1.6 9.3 3.2C9.3 5.9 7.5 6.9 5.8 6.9C3.3 6.9 1.3 5 0 2.4C-1.3 5-3.3 6.9-5.8 6.9C-7.5 6.9-9.3 5.9-9.3 3.2C-9.3-1.6-3-4.8 0-9.8Z',
  'M-3.2-8.3a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0-6.4 0ZM-10.8 2.6a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0-6.4 0ZM4.4 2.6a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0-6.4 0Z',
];

// the gear around an ace, and the one in the robot
const RING_GEAR = gear(18, 36, 4, 27.5);
const HEART_GEAR = gear(12, 14, 2.8);

// ---------------- the court ----------------
const SHUTTER =
  '<path d="M24 60L12.5 53.5Q10.5 52.5 10.5 55V113H24Z"/><g class="k-cut"><path class="k-line k-soft" style="stroke-width:1.5" d="M14 62L20.5 65.5V82H14ZM14 88H20.5V107H14Z"/></g>';
const TICKS = around(12, (i) => (i === 6 ? '' : '<path d="M0-23V-20"/>'));
const TEETH_OF_KING =
  '<path class="k-line" style="stroke-width:1.3" d="M36.5 75V80M41.5 75V80M46.5 75V80M51.5 75V80"/>';

const COURTS = {
  // a cuckoo in its doorway
  11: (put) =>
    '<g class="k-cut"><path d="M24 113V62C24 50 33 43 44 43S64 50 64 62V113Z"/></g><path class="k-line k-soft" style="stroke-width:1.8" d="M24 112V62C24 50 33 43 44 43S64 50 64 62V112"/>' +
    `${both(SHUTTER)}<rect x="8" y="112" width="72" height="7" rx="2.5"/>` +
    '<g class="k-gold"><path class="k-line" style="stroke-width:2.2" d="M42 105V112M50 105V112"/></g>' +
    '<path class="k-edge" d="M29 71C28.5 62 34.5 56 42 56C49.5 56 54.5 61.5 55 69C56.5 74.5 61 77.5 67 76.5L80.5 71.5C83 71 84.5 73.5 83 75.5L72 91C68 101.5 58.5 107.5 47 107.5C34.5 107.5 26 98.5 26 86.5C26 81 29 76 29 71Z"/>' +
    '<g class="k-gold"><path class="k-edge" style="stroke-width:1.8" fill="currentColor" d="M31.5 61.5L14.5 63C13 63.3 13 64.8 14.5 65.2L27.5 70L28 72L20 79C19 80.2 20 81.5 21.5 81C26 80 30 78.5 32.5 75C34.5 71 34 65 31.5 61.5Z"/></g>' +
    `<g class="k-cut"><circle cx="39.5" cy="66.5" r="3.7"/><path class="k-line" style="stroke-width:1.7" d="M37 83.5C45 79 57 81 71.5 84C66.5 96 55 101.5 45 98.5C38.5 96 35.5 89.5 37 83.5Z"/>${put(50.5, 89.5, 13)}</g><circle cx="38.7" cy="66" r="1.5"/>${hat(11, 43, 59, 0.8, 8)}`,
  // a pocket watch
  12: (put) =>
    '<path class="k-line" style="stroke-width:2.5;stroke-dasharray:3.2 4.3" d="M50 52C64 46 77 52 79.5 64C82 78 77.5 82 80 94C82 102 84.5 105 81.5 113"/>' +
    `<circle cx="44" cy="87" r="31"/><g class="k-cut"><circle class="k-line" cx="44" cy="87" r="26.5"/><g transform="translate(44 87)" class="k-line k-soft" style="stroke-width:1.8">${TICKS}</g>` +
    '<path class="k-line" d="M27.5 88.5Q32.5 93 37.5 88.5M50.5 88.5Q55.5 93 60.5 88.5M28 89.2L25.5 91M31 90.7L29.8 93.2M60 89.2L62.5 91M57 90.7L58.2 93.2"/><path class="k-line" style="stroke-width:1.9" d="M39.5 96.5Q44 100.5 48.5 96.5"/>' +
    `${put(44, 106, 11)}</g><g class="k-gold"><path class="k-edge" style="stroke-width:1.6" fill="currentColor" d="M43 88.5L30 77.5C28.5 76 29 74 31 74.5C35.5 77 41 82.5 45 86ZM45 88.5L60.5 72.5C62 71 61.5 69.5 59.5 70.5C54 74.5 47.5 81.5 43 86Z"/><circle cx="44" cy="87" r="2.7"/></g>${hat(12, 44, 58.5, 1)}`,
  // a tin robot
  13: (put) =>
    '<g class="k-gold"><path class="k-line" style="stroke-width:3" d="M70 101H78"/><path class="k-line" style="stroke-width:2.8" d="M79.5 101C74.5 95.5 75 88.5 79.5 88.5S84.5 95.5 79.5 101C74.5 106.5 75 113.5 79.5 113.5S84.5 106.5 79.5 101Z"/></g>' +
    '<path class="k-line" style="stroke-width:5" d="M19 92C11 92 8.5 98 9 105"/><path class="k-line" style="stroke-width:3" d="M5 114.5C3 109.5 5 105.5 9 105.5S15 109.5 13 114.5"/>' +
    '<rect class="k-soft" x="36" y="80" width="16" height="8"/><rect class="k-soft" x="19.5" y="63" width="49" height="11" rx="2.5"/>' +
    '<rect x="24" y="56" width="40" height="27.5" rx="6.5"/><path class="k-edge" d="M24.5 86.5H63.5C67 86.5 69 88.5 69.5 91.5L72 115C72.3 118 71 119.5 68 119.5H20C17 119.5 15.7 118 16 115L18.5 91.5C19 88.5 21 86.5 24.5 86.5Z"/>' +
    '<g class="k-cut"><circle cx="35" cy="67" r="5.2"/><circle cx="53" cy="67" r="5.2"/><rect x="32" y="75" width="24" height="5" rx="1.5"/>' +
    `<path fill-rule="evenodd" transform="translate(44 103)" d="${HEART_GEAR}"/><path d="M22.5 91.5h.1M65.5 91.5h.1M21 114.5h.1M67 114.5h.1" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></g>` +
    `${TEETH_OF_KING}<circle cx="35" cy="67" r="2.3"/><circle cx="53" cy="67" r="2.3"/>${put(44, 103, 13.5)}${hat(13, 44, 58, 0.92)}`,
};

// ---------------- the back ----------------
const TOOTH = 6; // how far it is from one tooth to the next, on every wheel
/** How far from the middle a wheel with `n` teeth touches the next one. */
const reach = (n) => (n * TOOTH) / (Math.PI * 2);
/** The wheel that `one` drives: `deg` clockwise round from its top, with `n` teeth that fall between its own. */
function driven(one, deg, n, look) {
  const a = (deg * Math.PI) / 180;
  const far = reach(one.n) + reach(n);
  // how far past the place where they touch the first one's nearest tooth is, in teeth
  const past = ((((deg - one.turn) * one.n) / 360) % 1) - 0.5;
  return {
    x: one.x + Math.sin(a) * far,
    y: one.y - Math.cos(a) * far,
    n,
    turn: deg + 180 + (past * 360) / n,
    ...look,
  };
}
/** Draws a wheel of `metal` with a darker `shade`, on so many `spokes`. */
function wheel({ x, y, n, turn, metal, shade, spokes }) {
  const r = reach(n);
  // a part of its size, for a path
  const part = (k) => (r * k).toFixed(1);
  return (
    `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)})"><path fill-rule="evenodd" fill="${metal}" d="${gear(n, r + 1.4, 2.9, +part(0.66))}"/>` +
    `<circle r="${part(0.77)}" fill="none" stroke="${shade}" stroke-width=".7"/><g stroke="${metal}" stroke-width="${part(0.18)}">${around(spokes, `<path d="M0 0V-${part(0.7)}"/>`)}</g>` +
    `<circle r="${part(0.27)}" fill="${metal}" stroke="${shade}" stroke-width=".8"/><circle r="${part(0.1)}" fill="${shade}"/></g>`
  );
}
const [BRASS, BRASS_DARK] = ['#e6b450', '#9a6a1c'];
const [COPPER, COPPER_DARK] = ['#dd845a', '#8a4326'];
const [STEEL, STEEL_DARK] = ['#a9bdc0', '#5a7276'];
const RACK = Array.from(
  { length: 14 },
  (_, i) => `L${5 + i * TOOTH} 11.5L${6.2 + i * TOOTH} 15H${8.8 + i * TOOTH}L${10 + i * TOOTH} 11.5`
).join('');
// the works: the great wheel, and those it drives in the upper half
const GREAT = { x: 44, y: 64, n: 24, turn: 0, metal: BRASS, shade: BRASS_DARK, spokes: 6 };
const SECOND = driven(GREAT, -42, 14, { metal: COPPER, shade: COPPER_DARK, spokes: 5 });
const THIRD = driven(GREAT, 36, 10, { metal: STEEL, shade: STEEL_DARK, spokes: 4 });
const SMALL = [
  driven(SECOND, 62, 8, { metal: BRASS, shade: BRASS_DARK, spokes: 4 }),
  driven(THIRD, 52, 9, { metal: COPPER, shade: COPPER_DARK, spokes: 4 }),
  driven(GREAT, -96, 9, { metal: STEEL, shade: STEEL_DARK, spokes: 4 }),
];

export default {
  colours: {
    face: '#18342f',
    red: '#ff9178',
    back: '#1c4540',
    line: '#e8b54a',
    emblem: '#e58a5e',
    gold: '#f0c45a',
    edge: '#5f8a80',
  },
  art: {
    letters,
    // engraved ones
    pip: (suit) =>
      `${shape(SOFT, suit)}<g class="k-cut"><path class="k-line" style="stroke-width:1.7" d="${ENGRAVED[suit]}"/></g>`,
    // a gear
    ace: () => `<path opacity=".45" fill-rule="evenodd" d="${RING_GEAR}"/>`,
    // a cuckoo, a pocket watch and a robot
    court: (rank, put) => COURTS[rank](put),
    // the works of a clock
    back: (c) =>
      back(
        c,
        `<g fill="none" stroke="#5f9d92" stroke-opacity=".35" stroke-width=".7">${[34, 40, 46, 52, 58, 64].map((r) => `<circle cx="44" cy="64" r="${r}"/>`).join('')}</g>` +
          twoWay([SECOND, THIRD, ...SMALL].map(wheel).join('')) +
          wheel(GREAT) +
          '<circle cx="44" cy="64" r="4.2" fill="#e8415f" stroke="#ffe3a0" stroke-width="1.2"/>' +
          twoWay(
            `<path d="M5 5${RACK}V5Z" fill="${BRASS}"/><path d="M5 8.7H83" stroke="${BRASS_DARK}" stroke-width=".8"/>`,
            'rack'
          ),
        {
          field: 'url(#plate)',
          defs: '<radialGradient id="plate" gradientUnits="userSpaceOnUse" cx="44" cy="64" r="70"><stop stop-color="#2f6b62"/><stop offset="1" stop-color="#143733"/></radialGradient>',
        }
      ),
  },
};
