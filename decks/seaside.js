// Seaside: twin scallop shells with a pearl, in a frame of rope. The court is a
// crab, a starfish and a pelican.
import letters from './letters/round.js';
import { SOFT, back, hat, scallops, shape, twoWay } from './kit.js';

/** A scallop shell, opening upwards from 0,0: its outline and the lines between its ribs. */
function shell(r, ribs, spread) {
  // a point on the i-th rib, this far out
  const at = (i, far) => {
    const a = ((i / ribs - 0.5) * spread * Math.PI) / 180;
    return `${(Math.sin(a) * far).toFixed(1)} ${(-Math.cos(a) * far).toFixed(1)}`;
  };
  const each = Array.from({ length: ribs }, (_, i) => i);
  return {
    outline: `M-5 0L${at(0, r)}${each.map((i) => `Q${at(i + 0.5, r * 1.17)} ${at(i + 1, r)}`).join('')}L5 0Z`,
    lines: each
      .slice(1)
      .map((i) => `M${at(i, r * 0.2)}L${at(i, r * 0.97)}`)
      .join(''),
  };
}
const { outline, lines } = shell(33, 7, 126);

/** A starfish with round arms, `r` from its middle at 0,0 to their ends. */
function star(r) {
  // a point this far from the middle
  const at = (deg, far) => {
    const a = (deg * Math.PI) / 180;
    return `${(Math.sin(a) * far).toFixed(1)} ${(-Math.cos(a) * far).toFixed(1)}`;
  };
  let d = `M${at(-9, r * 0.93)}`;
  for (let i = 0; i < 5; i++) {
    const a = i * 72;
    d += `Q${at(a, r * 1.09)} ${at(a + 9, r * 0.93)}Q${at(a + 25, r * 0.47)} ${at(a + 36, r * 0.45)}Q${at(a + 47, r * 0.47)} ${at(a + 63, r * 0.93)}`;
  }
  return `${d}Z`;
}

const CLAW =
  '<path class="k-line" style="stroke-width:5" d="M22 88C15 85 13.5 78 15 73"/><path d="M15.5 74C6 70 5 57 13.5 51.5C14 56 15.5 58.5 18.5 60C18.5 56.5 19.5 53.5 22.5 52C28 59.5 25.5 70 15.5 74Z"/>' +
  '<path class="k-line" style="stroke-width:3.6" d="M24 99L15.5 103.5M28.5 104L20.5 111.5M35 107L30.5 116"/>';
const COURTS = {
  // a crab
  11: (put) =>
    `<g>${CLAW}</g><g transform="matrix(-1 0 0 1 88 0)">${CLAW}</g>` +
    '<path d="M19 89C19 75 31 68.5 44 68.5S69 75 69 89C69 101 57 108.5 44 108.5S19 101 19 89Z"/>' +
    `<g class="k-cut"><circle cx="35" cy="80" r="3.6"/><circle cx="53" cy="80" r="3.6"/><path class="k-line" d="M39.5 85.5Q44 89 48.5 85.5"/>${put(44, 98.5, 14)}</g><circle cx="35.6" cy="80.4" r="1.7"/><circle cx="52.4" cy="80.4" r="1.7"/>${hat(11, 42, 71, 0.9, -5)}`,
  // a starfish
  12: (put) =>
    `<path transform="translate(44 84)" d="${star(35)}"/>` +
    `<g class="k-cut"><circle cx="38" cy="75.5" r="2.5"/><circle cx="50" cy="75.5" r="2.5"/><path class="k-line" style="stroke-width:1.8" d="M40 80.5Q44 84 48 80.5"/>${put(44, 93, 13)}` +
    '<path class="k-soft" d="M44 62h.1M22 77.5h.1M29 79.5h.1M66 77.5h.1M59 79.5h.1M31 102.5h.1M34 96.5h.1M57 102.5h.1M54 96.5h.1" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></g>' +
    hat(12, 44, 57, 0.8),
  // a pelican
  13: (put) =>
    '<path class="k-line" style="stroke-width:3" d="M52 106V116M62 106V116M47 116.5H53M57 116.5H63"/>' +
    '<path d="M38 84C44 76 50 78 56 77C68 76 76 86 77 100C72 99 71 101 69 104C64 109 50 110 43 105C35 100 33 91 38 84Z"/>' +
    '<path d="M38.5 90C32 80 36 72.5 41 67.5C44 64.5 42.5 61.5 42 58C42.5 50.5 57.5 50.5 57.5 60C57.5 69 50 72 51 84Z"/>' +
    '<path class="k-soft" d="M43 66C41 82 27 88 16 76Z"/><path d="M44 57L13 73.5C13 75.5 14 76.5 16 76.5L46 66.5Z"/>' +
    `<g class="k-cut"><circle cx="49.5" cy="59" r="2.1"/>${put(57, 93, 17)}</g>${hat(13, 50.5, 54.5, 0.78, 6)}`,
};

export default {
  colours: { red: '#cf3527', back: '#1287a0', line: '#8ccad6', emblem: '#ef8458', gold: '#e8a02e' },
  art: {
    letters,
    // soft ones
    pip: (suit) => shape(SOFT, suit),
    // the edge of a shell
    ace: () =>
      `<path class="k-line" style="stroke-width:1.5" opacity=".5" d="${scallops(29.5, 20)}"/><circle class="k-line" style="stroke-width:1.2" opacity=".3" r="27"/>`,
    // a crab, a starfish and a pelican
    court: (rank, put) => COURTS[rank](put),
    // two scallop shells with a pearl between them, in a frame of rope
    back: (c) => {
      const WAVES = Array.from(
        { length: 8 },
        (_, i) => `M-6 ${9 + i * 8}q5.5-5 11 0t11 0 11 0 11 0 11 0 11 0 11 0 11 0 11 0`
      ).join('');
      return back(
        c,
        twoWay(
          `<path d="${WAVES}" fill="none" stroke="#fff" stroke-opacity=".17" stroke-width="1.3"/>` +
            `<path d="${star(8.5)}" transform="translate(18.5 20) rotate(-14)" fill="${c.emblem}"/><path d="${star(8.5)}" transform="translate(18.5 20) rotate(-14) scale(.55)" fill="#ffd2b0" opacity=".6"/>` +
            `<g transform="translate(71 18)"><circle r="5.5" fill="#fbeed2"/><path d="M0-4V-.8M3.8-1.2L.9-.3M2.3 3.2L.6.8M-2.3 3.2L-.6.8M-3.8-1.2L-.9-.3" stroke="#d9b98a" stroke-width="1" stroke-linecap="round"/></g>` +
            `<g transform="translate(44 60)"><path d="${outline}" fill="url(#shell)"/><path d="${lines}" stroke="#ec9c76" stroke-width="1.3" stroke-linecap="round"/><path d="M-9 3C-9-3-5-5 0-5S9-3 9 3Z" fill="#ffd9b8"/></g>`
        ) +
          `<circle cx="44" cy="64" r="9.3" fill="#ffd9b8"/><circle cx="44" cy="64" r="7.7" fill="${c.back}"/><circle cx="44" cy="64" r="6" fill="url(#pearl)"/>` +
          '<rect x="8.5" y="8.5" width="71" height="111" rx="4.5" fill="none" stroke="#f5dfb4" stroke-width="2.2"/><rect x="8.5" y="8.5" width="71" height="111" rx="4.5" fill="none" stroke="#b98f54" stroke-width="2.2" pathLength="360" stroke-dasharray=".8 2.2"/>',
        {
          field: 'url(#sea)',
          defs:
            `<linearGradient id="sea" x2="0" y2="1"><stop stop-color="#1b9bb2"/><stop offset=".5" stop-color="#0c6f88"/><stop offset="1" stop-color="#1b9bb2"/></linearGradient>` +
            '<radialGradient id="shell" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="38"><stop offset=".15" stop-color="#f8bd98"/><stop offset=".6" stop-color="#ffe3c8"/><stop offset="1" stop-color="#fff6e8"/></radialGradient>' +
            '<radialGradient id="pearl"><stop stop-color="#fff"/><stop offset=".45" stop-color="#fbf1e4"/><stop offset=".8" stop-color="#ecdac5"/><stop offset="1" stop-color="#cdb49b"/></radialGradient>',
        }
      );
    },
  },
};
