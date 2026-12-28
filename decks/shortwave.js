// Shortwave: the front of an old receiver, with its dial lit and a wave on its screen. The court
// is a valve, a globe and a wireless set, a signal goes through the suits, and the aces are on
// the air.
import letters from './letters/dial.js';
import { SOFT, around, back, both, hat, outline, round, shape, twoWay, within } from './kit.js';

// ---------------- the suits and the aces ----------------
/** A signal along a line: `n` waves from -wide to wide, `high` in the middle and lower towards its ends. */
const signal = (wide, n, high, steps = 120) =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const t = (i / steps) * 2 - 1;
    return [t * wide, Math.sin(t * Math.PI * n) * high * (0.28 + 0.72 * Math.cos((t * Math.PI) / 2) ** 2)];
  });
// at which height it goes through each suit, and how high it is there
const HEIGHTS = [
  [0, 5],
  [-3, 5.4],
  [2.6, 5.2],
  [2.4, 5],
];
// the suits, with a signal going through them
const SUITS = SOFT.map((d, suit) => {
  const [y, high] = HEIGHTS[suit];
  const wave = signal(15.5, 4, high, 160).map(([px, py]) => [px, py + y]);
  return `<path class="pip" d="${d}"/><path class="k-cut k-line" style="stroke-width:1.75" d="${within(outline(d), [wave])}"/>`;
});
/** A piece of a ring around 0,0, `r` far, `half` degrees up and down from its right side. */
const wave = (r, half) => {
  const a = (half * Math.PI) / 180;
  const [x, y] = [(Math.cos(a) * r).toFixed(1), (Math.sin(a) * r).toFixed(1)];
  return `M${x}-${y}A${r} ${r} 0 0 1 ${x} ${y}`;
};
const WAVES = [
  [24.5, 42, 0.85],
  [29.6, 45, 0.62],
  [34.7, 48, 0.4],
]
  .map(([r, half, much]) => `<path opacity="${much}" d="${wave(r, half)}"/>`)
  .join('');

// ---------------- the court ----------------
// the lands on the side of the globe that shows: the Americas, and Africa with Europe above it
const LANDS =
  'M24.2 66C25 61.6 28.8 57 34 55.2C37.4 54.2 40.4 55.2 39.8 57.4C39.2 59.4 36.4 59.4 36 61.4C35.7 63.2 37.2 64.2 35.8 65.8C34.2 67.4 32.2 66.4 31 68C30.2 69.2 30.9 70.8 29.4 71.2C27.8 71.6 25.4 71.4 24.6 74.2C23.8 72 23.7 68.8 24.2 66ZM23.4 80C25.6 78.8 29 80 30 82.6C30.8 85 29.6 86.6 30.4 89.2C31 91.4 31.4 93 30 92.4C26.8 90 24 85 23.4 80ZM51.4 55.6C54 55.8 58 58 60.4 60.6C61 61.8 59 62.4 57.4 61.6C55.4 60.8 53 61.4 51.2 60C49.6 58.6 49.6 55.8 51.4 55.6ZM55.8 65C58.8 63.6 63.4 65.4 65.2 68.6C66.6 71.4 67.4 75 66.4 76C64.8 76.4 64.2 77.4 63.8 80C63.2 83.6 61.6 87.6 59.4 89C57.8 89.6 57.6 87 57.6 84C57.6 80.6 57.4 78.6 55.8 77.2C53.6 75.6 53 73 53.2 70.2C53.4 67.6 54.2 65.7 55.8 65Z';
const COURTS = {
  // a valve
  11: (put) =>
    `<g class="k-line k-soft" style="stroke-width:1.9"><path d="M19.5 63.5L13.5 60.5M18 73H11.5M19.5 82.5L13.5 85.5M68.5 63.5L74.5 60.5M70 73H76.5M68.5 82.5L74.5 85.5"/></g><path opacity=".2" d="M25.5 102V74C25.5 61 33 54 44 54S62.5 61 62.5 74V102Z"/><path class="k-line" style="stroke-width:2.6" d="M25.5 101V74C25.5 61 33 54 44 54S62.5 61 62.5 74V101"/>` +
    '<path class="k-line" style="stroke-width:1.5" d="M37 98V94M44 98V94M51 98V94M38.5 63V60.5M49.5 63V60.5"/><path d="M32.4 62.6H55.6V65H32.4ZM30.6 93.2H57.4V95.6H30.6Z"/><path class="k-edge" style="stroke-width:1.6" d="M35.6 65.6H52.4C53.6 65.6 54.4 66.4 54.4 67.6V90.6C54.4 91.8 53.6 92.6 52.4 92.6H35.6C34.4 92.6 33.6 91.8 33.6 90.6V67.6C33.6 66.4 34.4 65.6 35.6 65.6Z"/>' +
    `<g class="k-cut"><circle cx="39.2" cy="75.4" r="4.1"/><circle cx="48.8" cy="75.4" r="4.1"/><path class="k-line" style="stroke-width:1.8" d="M39.8 84Q44 88 48.2 84"/></g><circle cx="40" cy="76.1" r="2.1"/><circle cx="49.6" cy="76.1" r="2.1"/><path class="k-line" style="stroke-width:2" opacity=".75" d="M29.8 87V75.5C29.8 70.6 31 67.4 33 65"/>` +
    '<path class="k-edge" d="M28.6 112H32.8V118C32.8 120 28.6 120 28.6 118ZM36.8 112H41V118C41 120 36.8 120 36.8 118ZM47 112H51.2V118C51.2 120 47 120 47 118ZM55.2 112H59.4V118C59.4 120 55.2 120 55.2 118Z"/><path class="k-edge" d="M22.5 99H65.5C66.6 99 67.5 99.9 67.5 101V103.4C67.5 104.5 66.6 105.4 65.5 105.4H64.2L63.2 112.6C63 113.8 62.2 114.6 61 114.6H27C25.8 114.6 25 113.8 24.8 112.6L23.8 105.4H22.5C21.4 105.4 20.5 104.5 20.5 103.4V101C20.5 99.9 21.4 99 22.5 99Z"/>' +
    `<g class="k-cut">${put(44, 106.8, 11.5)}<path class="k-line k-soft" style="stroke-width:1.2" d="M27.5 109V111M31.5 109V111.4M56.5 109V111.4M60.5 109V111"/></g>${hat(11, 43, 57.3, 0.835, -4)}`,
  // a globe
  12: (put) =>
    '<g class="k-line k-soft" style="stroke-width:1.7"><path d="M12.4 60.5C10 64.8 8.8 69.6 8.8 74.6S10 84.4 12.4 88.6M6.2 58.4C3.8 63.4 2.6 69 2.6 74.6S3.8 85.8 6.2 90.6M79.6 58.4C82 63.4 83.2 69 83.2 74.6S82 85.8 79.6 90.6"/></g>' +
    '<path class="k-edge" d="M41 97H47V102H41Z"/><path class="k-edge" d="M24.5 114.5H63.5C64.9 114.5 66 115.6 66 117V119.5H22V117C22 115.6 23.1 114.5 24.5 114.5Z"/><path class="k-edge" d="M33 100.4H55C56 100.4 56.7 101 56.9 102L59 115.5H29L31.1 102C31.3 101 32 100.4 33 100.4Z"/><g transform="translate(0 -2)"><path class="k-cut k-line" style="stroke-width:6.6;stroke-linecap:butt" d="M58.6 52.4A27 27 0 0 1 35.6 100.4"/><path class="k-line" style="stroke-width:3.6;stroke-linecap:butt" d="M57.8 51.6A27 27 0 0 1 34.8 100.1"/><circle class="k-edge" cx="34.4" cy="99.6" r="3.1"/><circle class="k-edge" cx="58.2" cy="51.9" r="3.1"/></g>' +
    `<g transform="translate(0 -2)"><circle class="k-edge" cx="44" cy="74.8" r="22.8"/><path class="k-cut" opacity=".42" d="${LANDS}"/><path class="k-cut k-line" opacity=".22" style="stroke-width:1" d="M22.5 67.5C31 71 57 71 65.5 67.5M21.4 78C30 82.4 58 82.4 66.6 78"/></g>` +
    `<g class="k-cut"><g transform="translate(0 -2)"><path class="k-line" style="stroke-width:2.1" d="M32 74.6Q35.8 78.8 39.6 74.6M44.4 74.6Q48.2 78.8 52 74.6"/><path class="k-line" style="stroke-width:1.4" d="M32.2 75.1L30.4 76.7M34 77L33 79.1M51.8 75.1L53.6 76.7M50 77L51 79.1"/><path class="k-line" style="stroke-width:1.8" d="M38.8 83.6Q42 86.3 45.2 83.6"/></g>${put(44, 109.2, 9.8)}</g>${hat(12, 43, 54.8, 0.85, -4)}`,
  // a wireless set
  13: (put) =>
    '<path class="k-edge" d="M17 113H27L25.6 119.5H18.4ZM61 113H71L69.6 119.5H62.4Z"/><path class="k-edge" d="M15.5 110V81C15.5 62.5 27.5 52.5 44 52.5S72.5 62.5 72.5 81V110Z"/><path class="k-edge" d="M12.5 106.6H75.5C76.6 106.6 77.5 107.5 77.5 108.6V114C77.5 115.1 76.6 116 75.5 116H12.5C11.4 116 10.5 115.1 10.5 114V108.6C10.5 107.5 11.4 106.6 12.5 106.6Z"/>' +
    '<path class="k-cut" opacity=".2" d="M21 86.5V80C21 66.5 30.5 58 44 58S67 66.5 67 80V86.5Z"/><path class="k-cut k-line k-soft" style="stroke-width:1.5" d="M26.5 85.5V68.5M32.4 63.5V62.6M38 60.6V59.8M44 85.5V58.8M50 60.6V59.8M55.6 63.5V62.6M61.5 85.5V68.5"/>' +
    `<g class="k-cut"><circle cx="35.2" cy="74.4" r="5.2"/><circle cx="52.8" cy="74.4" r="5.2"/><path d="M26 88.6H62C62 98 54 104.4 44 104.4S26 98 26 88.6Z"/></g><circle cx="36.3" cy="75.2" r="2.7"/><circle cx="51.7" cy="75.2" r="2.7"/><g class="k-line"><path style="stroke-width:1.1" d="${[
      -66, -48, -30, -12, 6, 24, 42, 60,
    ]
      .map((deg) => {
        const a = (deg * Math.PI) / 180;
        // (the needle's scale runs along the lower edge)
        const at = (r) =>
          `${(44 + Math.sin(a) * r * 1.12).toFixed(1)} ${(88.6 + Math.cos(a) * r).toFixed(1)}`;
        return `M${at(10.6)}L${at(13.8)}`;
      })
      .join(
        ''
      )}"/><path style="stroke-width:1.9" d="M44 89.6L51.4 98.4"/></g><circle cx="44" cy="89.4" r="2.3"/><g class="k-cut">${both('<circle cx="22.5" cy="111.3" r="2.9"/><circle cx="31.5" cy="111.3" r="1.7"/>')}${put(44, 111.3, 7.8)}</g>${both('<circle cx="22.5" cy="111.3" r="1.1"/>')}${hat(13, 44, 57, 0.94)}`,
};

// ---------------- the back ----------------
/** The marks along a scale from x to x, at the height y: every fifth is longer. */
const marks = (from, to, y, step = 2.35) =>
  Array.from(
    { length: Math.floor((to - from) / step) + 1 },
    (_, i) => `M${(from + i * step).toFixed(1)} ${y}v-${i % 5 ? 1 : 2}`
  ).join('');
/** A screw at x, y, turned by so many degrees. */
const screw = (x, y, deg) =>
  `<circle cx="${x}" cy="${y}" r="1.9" fill="#b9b99a" stroke="#1d1e10" stroke-width=".6"/><path d="M-1.2 0H1.2" transform="translate(${x} ${y}) rotate(${deg})" stroke="#3a3b24" stroke-width=".7"/>`;
/** The marks around a knob, from the lower left round to the lower right. */
const RINGED = around(19, '<path d="M0-10.6V-12.2"/>', -135, 135);
const TRACE = signal(13.6, 5, 9.4, 150)
  .map((p) => p.map((v) => v.toFixed(1)).join(' '))
  .join('L');
// the bumps of its paint
const PAINT = Array.from({ length: 70 }, (_, i) => {
  const x = 7 + ((i * 47) % 740) / 10;
  const y = 24 + ((i * 83) % 400) / 10;
  return `M${x.toFixed(1)} ${y.toFixed(1)}h.01`;
}).join('');

export default {
  colours: {
    face: '#2c2e1c',
    ink: '#f7f2da',
    red: '#ff9d6e',
    back: '#52552f',
    line: '#ffae42',
    emblem: '#8df0a8',
    gold: '#ffbb52',
    edge: '#9c9d70',
  },
  art: {
    letters,
    // with a signal in them
    pip: (suit, place) => (place === 'middle' ? SUITS[suit] : shape(SOFT, suit)),
    // on the air
    ace: () =>
      `<g class="k-line" style="stroke-width:2.4">${WAVES}<g transform="scale(-1 1)">${WAVES}</g></g>`,
    // a valve, a globe and a wireless set
    court: (rank, put) => COURTS[rank](put),
    // the front of the receiver
    back: (c) =>
      back(
        c,
        twoWay(
          `<path d="${PAINT}" stroke="#7d8152" stroke-width="1.1" stroke-linecap="round" opacity=".5"/><path d="M5 23.4H83M5 48.4H31" stroke="#1d1e10" stroke-width="1.1"/><path d="M5 24.4H83M5 49.4H31" stroke="#80845a" stroke-width=".7"/>`,
          'panel'
        ) +
          twoWay(
            '<rect x="6.6" y="4" width="74.8" height="17.6" rx="2.2" fill="#d9d6bd"/><rect x="7.9" y="4" width="72.2" height="16.3" rx="1.4" fill="url(#amber)"/>' +
              `<g stroke="#ffd592" stroke-linecap="round" fill="none"><path stroke-width=".7" d="M12 11.6H76M12 17.8H76"/><path stroke-width=".6" d="${marks(12, 76, 11.6)}${marks(12, 76, 17.8)}"/></g><path d="${[
                [20, 11.6],
                [38.6, 11.6],
                [57.4, 11.6],
                [70, 11.6],
                [16, 17.8],
                [30.4, 17.8],
                [47, 17.8],
                [66.4, 17.8],
              ]
                .map(([x, y]) => round(x, y, 1.05))
                .join(
                  ''
                )}" fill="#fff3d0"/><path d="M27.8 5V20.3" stroke="#ff5a3c" stroke-width="3" opacity=".35"/><path d="M27.8 5V20.3" stroke="#ff6b4a" stroke-width="1.2"/>`,
            'dial'
          ) +
          twoWay(
            // a meter
            '<rect x="10" y="27" width="25" height="18.6" rx="2" fill="#17180e"/><path d="M12 29H33V40H12Z" fill="#f6dca0"/><path d="M14.4 36.4C18 31.2 27 31.2 30.6 36.4" fill="none" stroke="#4a3414" stroke-width=".9"/><path d="M25.8 33C27.8 33.8 29.4 35 30.6 36.4" fill="none" stroke="#c8352a" stroke-width="1.5"/><path d="M15.6 35.2L14.6 34.2M18.4 33.4L17.8 32M22.5 32.6V31.2M26.6 33.4L27.2 32" stroke="#4a3414" stroke-width=".7" stroke-linecap="round"/><path d="M22.5 41L27.4 32.8" stroke="#c8352a" stroke-width="1" stroke-linecap="round"/><path d="M12 40H33V43.6H12Z" fill="#2a2b1c"/><circle cx="22.5" cy="41.4" r="1.5" fill="#b9b99a"/>' +
              // the tuning knob, and the eye that says how well it's tuned
              `<g transform="translate(66 38)"><g stroke="#f7f2da" stroke-width=".7" stroke-linecap="round" opacity=".8">${RINGED}</g><circle r="9" fill="#17180e"/><circle r="7.4" fill="#3b3c2a"/><circle r="3" fill="#b9b99a"/><path d="M4.4-4.4L5.8-5.8" stroke="#f7f2da" stroke-width="1.3" stroke-linecap="round"/></g><g transform="translate(44.5 34)"><circle r="5.8" fill="#b9b99a"/><circle r="4.9" fill="#17180e"/><circle r="4.2" fill="#45d880"/><path d="M0 0L-1.5 4.2H1.5Z" fill="#0d3a20"/><circle r="1.5" fill="#17180e"/></g>`,
            'knobs'
          ) +
          twoWay(
            '<rect x="9.2" y="55.5" width="13.4" height="17" rx="1.6" fill="#17180e"/><path d="M11.4 58.4H20.4M11.4 61.2H20.4M11.4 64H20.4M11.4 66.8H20.4M11.4 69.6H20.4" stroke="#565a38" stroke-width="1.2" stroke-linecap="round"/>',
            'speaker'
          ) +
          `<circle cx="44" cy="64" r="17.4" fill="#17180e"/><circle cx="44" cy="64" r="17.4" fill="none" stroke="#7a7d56" stroke-width=".9"/><circle cx="44" cy="64" r="14.6" fill="url(#screen)"/><path d="M44 49.4V78.6M29.4 64H58.6M36.7 51.4V76.6M51.3 51.4V76.6M31.4 56.7H56.6M31.4 71.3H56.6" stroke="#4fae74" stroke-width=".5" opacity=".6"/><g transform="translate(44 64)" fill="none" stroke-linejoin="round"><path d="M${TRACE}" stroke="#8df0a8" stroke-width="3" opacity=".3"/><path d="M${TRACE}" stroke="#c9ffd8" stroke-width="1.2"/></g>` +
          twoWay(screw(9.2, 26.6, 40) + screw(78.8, 26.6, -20) + screw(27.6, 52.8, 75), 'screws'),
        {
          defs: '<linearGradient id="amber" x2="0" y2="1"><stop stop-color="#a2500f"/><stop offset=".55" stop-color="#c96f1c"/><stop offset="1" stop-color="#6b2f08"/></linearGradient><radialGradient id="screen"><stop stop-color="#1c6b3c"/><stop offset="1" stop-color="#082b17"/></radialGradient>',
        }
      ),
  },
};
