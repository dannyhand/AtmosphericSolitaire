// Haunted: two ghosts chase each other round the full moon, between fences with pumpkins in front of
// them. The court is a jack-o'-lantern (who else), the ghost with the pearls and the old house itself,
// something looks at you out of the suits, and the aces hang in a cobweb.
import letters from './letters/spooky.js';
import { SOFT, back, both, hat, ribbon, round, shape, twoWay } from './kit.js';

// ---------------- the suits and the aces ----------------
// each suit's eyes: [how far they are from the middle, how high, and how large]. (No mouth, and in the club
// they aren't in the top leaf: on light cards, that looks like a caricature of a person.)
const EYES = [
  [3.6, -0.8, 0.95],
  [4.8, -2.4, 1.15],
  [4.6, 0.8, 1.1],
  [3.7, 1.2, 1.05],
];
const GHOSTS = SOFT.map((d, suit) => {
  const [x, y, size] = EYES[suit];
  return `<path class="pip" d="${d}"/>${[-x, x].map((at) => `<ellipse class="k-cut" cx="${at}" cy="${y}" rx="${2 * size}" ry="${3 * size}"/><circle cx="${(at + 0.5 * size).toFixed(2)}" cy="${(y - 1.2 * size).toFixed(2)}" r="${(0.75 * size).toFixed(2)}"/>`).join('')}`;
});
const WEB = (() => {
  /** A point this far from the middle, i eighths of the way round. */
  const at = (i, r) => {
    const a = ((i * 45 + 22.5) * Math.PI) / 180;
    return `${(Math.sin(a) * r).toFixed(1)} ${(-Math.cos(a) * r).toFixed(1)}`;
  };
  const spokes = [0, 1, 2, 3, 4, 5, 6, 7];
  /** One turn of the thread, that sags between the spokes. */
  const turn = (r) =>
    `M${at(0, r)}${spokes.map((i) => `Q${at(i + 0.5, r * 0.74)} ${at(i + 1, r)}`).join('')}`;
  return (
    `<path class="k-line" style="stroke-width:1.5" d="${spokes.map((i) => `M${at(i, 23)}L${at(i, 36)}`).join('')}${turn(26.6)}${turn(30.6)}${turn(34.8)}"/>` +
    // the one who made it
    '<g transform="translate(23.4 23.4) rotate(-45)"><path class="k-edge" style="stroke-width:1.8" d="M0-3.6C2.6-3.6 4.4-1.6 4.4 1.2S2.6 6 0 6S-4.4 4-4.4 1.2S-2.6-3.6 0-3.6ZM0-7.4C1.5-7.4 2.6-6.3 2.6-4.9S1.5-2.4 0-2.4S-2.6-3.5-2.6-4.9S-1.5-7.4 0-7.4Z"/><path class="k-line" style="stroke-width:1.3" d="M-2-4C-5-5.6-7-5.6-8-8.4M2-4C5-5.6 7-5.6 8-8.4M-3-2C-6-2.6-8-2-9.6-3.6M3-2C6-2.6 8-2 9.6-3.6M-3.6 1C-6.4 1.4-7.6 2.6-8.8 5M3.6 1C6.4 1.4 7.6 2.6 8.8 5M-3 3.6C-5 5-5.6 6.6-5.8 9M3 3.6C5 5 5.6 6.6 5.8 9"/><g class="k-cut"><circle cx="-1" cy="-5.4" r=".65"/><circle cx="1" cy="-5.4" r=".65"/></g></g>'
  );
})();

// ---------------- the court ----------------
// a bat around 0,0, about 20 across
const BAT =
  'M0-2.4L1.2-4.4L2.2-2.6C4-4.4 7-5.4 10.4-5C9.2-3.4 9-1.6 9.4 .4C7.6-.4 6 0 5 1.6C3.8 .8 2.6 1 1.8 2.2L0 5L-1.8 2.2C-2.6 1-3.8 .8-5 1.6C-6-.0-7.6-.4-9.4 .4C-9-1.6-9.2-3.4-10.4-5C-7-5.4-4-4.4-2.2-2.6L-1.2-4.4Z';
const PUMPKIN =
  'M44 65C48 62.4 54.4 62.8 58 65.6C67.4 64.4 75.6 75.4 75.6 91.4C75.6 106.6 67.6 117.8 58 117.2C54 119.8 48 119.9 44 118.2C40 119.9 34 119.8 30 117.2C20.4 117.8 12.4 106.6 12.4 91.4C12.4 75.4 20.6 64.4 30 65.6C33.6 62.8 40 62.4 44 65Z';
const SHEET =
  'M44 51.6C57.4 51.6 64.6 61.4 65.4 74C66.2 88.6 69.4 101.6 74.4 113.6C71 118.6 66.4 118.8 63.2 114.4C60 119.8 53.8 120 50.6 115C47.6 120 40.4 120 37.4 115C34.2 120 28 119.8 24.8 114.4C21.6 118.8 17 118.6 13.6 113.6C18.6 101.6 21.8 88.6 22.6 74C23.4 61.4 30.6 51.6 44 51.6Z';
const ARMS =
  'M26 80C20.6 75.4 13.4 75.4 11.2 80C9.4 84.4 13.8 89 21.4 89.4ZM62 80C64.4 73.6 69.6 68.6 74.4 70.6C78.8 72.8 77 79.4 70.4 84.6C68.4 86.4 66 88 63.4 89Z';
/** A window with somebody's light in it: `w` wide and `h` high, on x,y, with a round top. */
const lit = (x, y, w, h) =>
  `<path class="k-gold k-edge" style="stroke-width:1.6" fill="currentColor" d="M${x - w / 2} ${y}V${y - h + w * 0.42}C${x - w / 2} ${y - h - w * 0.14} ${x + w / 2} ${y - h - w * 0.14} ${x + w / 2} ${y - h + w * 0.42}V${y}Z"/>`;
const COURTS = {
  // a jack-o'-lantern
  11: (put) =>
    '<path class="k-line k-soft" style="stroke-width:1.8" d="M60 62.6C64 57 70.6 57.4 70.4 61.4C70.2 64.6 65.6 64 66.8 61.2M27.4 63C22.6 60 18 61.4 18.6 64.8C19.2 67.4 22.8 66.4 21.6 64.4"/>' +
    `<path class="k-edge" d="${PUMPKIN}"/><path class="k-cut k-line k-soft" style="stroke-width:1.6" d="M35 68C31.4 71 29.6 74 28.6 77M53 68C56.6 71 58.4 74 59.4 77M23.4 71C19.4 76.4 17.6 84 17.8 92M64.6 71C68.6 76.4 70.4 84 70.2 92M31.6 112.6L34 116M56.4 112.6L54 116"/>` +
    // there's a light in it
    `<g class="k-gold">${both('<path class="k-edge" style="stroke-width:2.8" fill="currentColor" d="M22.6 88.4C25 84 28.6 79.4 32.6 75.8C35.6 79.2 37.8 83.4 39 87.6C33.6 89.4 28 89.6 22.6 88.4Z"/>')}<path class="k-edge" style="stroke-width:2.8" fill="currentColor" d="M20.6 97.4C23.4 99.6 27.4 101.2 31.6 102.2L32.4 106.4L38 107.2L38.6 103.2C42.2 103.5 45.8 103.5 49.4 103.2C55.8 102.6 62.6 101 67.4 97.4C66 104.4 62 109.6 56.4 112.4L55.6 108.6L50 109.8L50.2 114.2C34.8 116.6 23 110.4 20.6 97.4Z"/></g>` +
    `<g class="k-cut">${put(44, 94, 11.6)}</g>${hat(11, 43.4, 67, 1, -4)}`,
  // the ghost with the pearls. She's white on every card, as ghosts are: it's her dress that has the suit's colour
  12: (put) =>
    `<g class="k-soft"><path transform="translate(19.4 50.4) rotate(-14) scale(.8)" d="${BAT}"/><path transform="translate(70 58) rotate(12) scale(.62)" d="${BAT}"/></g>` +
    `<path class="k-line k-cut" style="stroke-width:5.4" d="${ARMS}${SHEET}"/><path class="k-line" style="stroke-width:2.4;fill:#f4fff0" d="${ARMS}"/><path class="k-line" style="stroke-width:2.4;fill:#f4fff0" d="${SHEET}"/>` +
    // the dress
    '<path class="k-edge" d="M23.6 89.6C29.6 96.4 36.6 99.4 44 99.4S58.4 96.4 64.4 89.6C66.4 98.4 69.8 105.6 74.4 113.6C71 118.6 66.4 118.8 63.2 114.4C60 119.8 53.8 120 50.6 115C47.6 120 40.4 120 37.4 115C34.2 120 28 119.8 24.8 114.4C21.6 118.8 17 118.6 13.6 113.6C18.2 105.6 21.6 98.4 23.6 89.6Z"/>' +
    `<g style="color:#1b2a1f">${both('<ellipse cx="35.8" cy="72.4" rx="4.1" ry="5.7"/><path class="k-line" style="stroke-width:1.6" d="M31.4 68.6L28 66.6M32.8 66L30.6 62.8M30.8 71.8L27 71.4"/>')}<ellipse cx="44" cy="82.6" rx="3.1" ry="2.7"/><path class="k-line" style="stroke-width:6.4" stroke-dasharray="0 5" d="M23.8 88.4C29.4 94.8 36.6 97.8 44 97.8S58.6 94.8 64.2 88.4"/></g>` +
    `<g fill="#fff">${both('<circle cx="37.2" cy="69.8" r="1.6"/>')}</g><g fill="#ffb48f">${both('<ellipse cx="29.4" cy="80" rx="3" ry="1.9"/>')}</g>` +
    '<path class="k-gold k-line" style="stroke-width:4.4" stroke-dasharray="0 5" d="M23.8 88.4C29.4 94.8 36.6 97.8 44 97.8S58.6 94.8 64.2 88.4"/>' +
    `<g class="k-cut">${put(44, 108.4, 12)}</g>${hat(12, 44, 54.6, 0.84)}`,
  // the old house, that's awake
  13: (put) =>
    // the chimney, and the fence on both sides
    '<path class="k-edge" d="M62 84V67.4H70V84Z"/><path class="k-line k-soft" style="stroke-width:2.2" d="M66 63C62.6 59 69.4 56.4 66.4 51.6C64.6 48.6 67.4 46.4 69.6 47.4"/>' +
    // the wings
    both(
      `<path class="k-edge" d="M13 92H36V119.5H13Z"/><path class="k-edge" d="M9.6 92.8C12.6 88.4 14.4 83.4 15 78H36V92.8Z"/><path class="k-cut k-line k-soft" style="stroke-width:1.3" d="M16.6 83a2.6 2.6 0 0 0 5.2 0a2.6 2.6 0 0 0 5.2 0M14 87.8a2.6 2.6 0 0 0 5.2 0a2.6 2.6 0 0 0 5.2 0"/>${lit(20.8, 112, 9, 14)}<path class="k-cut k-line" style="stroke-width:1.2;stroke-linecap:butt" d="M20.8 97.4V112M16.4 105H25.2"/>`
    ) +
    // the tower
    '<path class="k-edge" d="M29.4 68H58.6L60 119.5H28Z"/><path class="k-edge" d="M24.8 70C28.8 66 31 61.4 31.8 55.6H56.2C57 61.4 59.2 66 63.2 70Z"/>' +
    // its eyes, and the light in them
    `${lit(36.6, 86, 10.4, 13.6)}${lit(51.4, 86, 10.4, 13.6)}<g style="color:#2b1708"><ellipse cx="37.8" cy="80.6" rx="2.7" ry="3.5"/><ellipse cx="50.2" cy="80.6" rx="2.7" ry="3.5"/><circle fill="#fff" cx="38.7" cy="79.2" r=".9"/><circle fill="#fff" cx="51.1" cy="79.2" r=".9"/></g>` +
    '<path class="k-cut k-line" style="stroke-width:2.4" d="M31 70.8L40.6 73.8M57 70.8L47.4 73.8"/>' +
    // the door is its mouth, with the carpet for a tongue
    `<path class="k-cut" d="M33.4 119.5V108.6C33.4 95.4 54.6 95.4 54.6 108.6V119.5Z"/><path d="M36 104.4L38 108.6L40.4 102.4L42.4 106.4L44 101.6L45.6 106.4L47.6 102.4L50 108.6L52 104.4C50 99.4 47 98.6 44 98.6S38 99.4 36 104.4Z"/>${put(44, 112.6, 10.6)}${hat(13, 44, 57.6, 0.86)}`,
};

// ---------------- the back ----------------
// one of the ghosts, that goes round the moon with its tail behind it
const FLOWING =
  round(24.6, 45, 8.8) +
  ribbon([
    [23.4, 47.4, 5.6],
    [26.4, 42, 8.5],
    [31.6, 37.4, 8.8],
    [38.4, 34.6, 7.8],
    [47.4, 34, 6],
    [56.8, 36.4, 4.2],
    [65, 42, 2.4],
    [70.4, 49.6, 0.4],
  ]);
/** A pumpkin with a light in it, as wide as twice r, standing on x,y. */
const pumpkin = (x, y, r, face) =>
  `<g transform="translate(${x} ${y}) scale(${r / 10})"><path d="M-1.4-14.6C-1.6-17.4 0-19.4 2.8-19.8L3.4-18C1.8-17.4 1.4-16.4 1.6-14.6Z" fill="#6f8f3f"/><path d="M0-15C2.4-16.4 4.4-16 5.4-15C8.8-15.2 10.6-11.4 10.6-7.4S8.6 .2 5.4 .1C3.8 .7 1.6 .7 0 .3C-1.6 .7-3.8 .7-5.4 .1C-8.6 .2-10.6-3.4-10.6-7.4S-8.8-15.2-5.4-15C-4.4-16-2.4-16.4 0-15Z" fill="#f08126"/><path d="M-3-14.4C-5.4-10-5.4-4.6-3-.4M3-14.4C5.4-10 5.4-4.6 3-.4" fill="none" stroke="#c75d14" stroke-width="1"/><path d="${face}" fill="#ffe26a"/></g>`;
const GRIN =
  'M-6.4-8L-4-11.2L-1.8-8ZM6.4-8L4-11.2L1.8-8ZM-7-5.8C-3-4.4 3-4.4 7-5.8C6-2.6 3.6-1.4 0-1.4S-6-2.6-7-5.8Z';
const GASP =
  'M-4-11A1.7 2.1 0 1 0-4-6.8A1.7 2.1 0 1 0-4-11ZM4-11A1.7 2.1 0 1 0 4-6.8A1.7 2.1 0 1 0 4-11ZM0-5.6A1.7 2 0 1 0 0-1.6A1.7 2 0 1 0 0-5.6Z';
const RAILS = Array.from({ length: 12 }, (_, i) => {
  const x = 8.25 + i * 6.5;
  return `M${x - 0.7} 124V106.6H${x - 0.9}L${x - 1.9} 104L${x} 99.8L${x + 1.9} 104L${x + 0.9} 106.6H${x + 0.7}V124Z`;
}).join('');

export default {
  colours: {
    face: '#18251b',
    ink: '#edfbe6',
    red: '#ff9440',
    back: '#1f3a2a',
    line: '#a4f5b8',
    emblem: '#ff9f45',
    gold: '#ffd45e',
    edge: '#7db887',
  },
  art: {
    letters,
    // with eyes
    pip: (suit, place) => (place === 'middle' ? GHOSTS[suit] : shape(SOFT, suit)),
    // a cobweb
    ace: () => WEB,
    // a jack-o'-lantern, a ghost and the house
    court: (rank, put) => COURTS[rank](put),
    // round and round the moon
    back: (c) =>
      back(
        c,
        '<rect x="5" y="5" width="78" height="118" fill="url(#night)"/><circle cx="44" cy="64" r="24" fill="#d9ffb8" opacity=".16"/><circle cx="44" cy="64" r="19" fill="url(#moon)"/><g fill="#b9dd95"><circle cx="37" cy="57.4" r="3.4"/><circle cx="51.4" cy="71" r="4.2"/><circle cx="50" cy="55" r="2"/><circle cx="39" cy="73.4" r="2.2"/><circle cx="43.4" cy="64.6" r="1.3"/></g>' +
          twoWay(
            // (the lower half: it's the ghosts' heads that lie over the tails)
            '<g fill="#eaffd8"><circle cx="13" cy="88" r=".7"/><circle cx="75" cy="86" r=".8"/><circle cx="68" cy="94" r=".6"/><circle cx="21" cy="96" r=".6"/><circle cx="10.6" cy="72" r=".6"/></g>' +
              `<path transform="translate(12.8 96) rotate(-10) scale(.5)" d="${BAT}" fill="#0b130d"/><path transform="translate(77 85) rotate(8) scale(.42)" d="${BAT}" fill="#0b130d"/>` +
              // the ground, the pumpkins and the fence
              '<path d="M5 112C16 108.6 30 110.6 44 109.6S72 109 83 111.6V123H5Z" fill="#0f1d13"/>' +
              `<path d="${RAILS}M4 108.4H84V109.8H4ZM4 119.4H84V120.8H4Z" fill="#070d09"/>${pumpkin(18.4, 120.6, 7.2, GASP)}${pumpkin(44, 121.4, 9, GRIN)}${pumpkin(70, 120.4, 6.6, GRIN)}`,
            'ground'
          ) +
          twoWay(
            `<path d="${FLOWING}" fill="url(#mist)"/><path d="M17.4 49C13.4 50.4 10.6 54.4 12.4 57.4C14.4 60.4 19.4 58 22.4 52.6Z" fill="#e2ffe6"/><g fill="#12241a"><ellipse cx="20.4" cy="43.4" rx="1.8" ry="2.5" transform="rotate(-10 20.4 43.4)"/><ellipse cx="27.6" cy="42.2" rx="1.8" ry="2.5" transform="rotate(-10 27.6 42.2)"/><ellipse cx="24.8" cy="48.4" rx="1.9" ry="2.2" transform="rotate(-10 24.8 48.4)"/></g><g fill="#fff"><circle cx="20.8" cy="42.3" r=".65"/><circle cx="28" cy="41.1" r=".65"/></g><g fill="#ff9f7a" opacity=".6"><circle cx="18.6" cy="47.6" r="1.4"/><circle cx="31" cy="45.6" r="1.4"/></g>`,
            'ghost'
          ),
        {
          defs:
            '<radialGradient id="night" gradientUnits="userSpaceOnUse" cx="44" cy="64" r="64"><stop stop-color="#4d7a50"/><stop offset=".5" stop-color="#27452f"/><stop offset="1" stop-color="#14241a"/></radialGradient>' +
            '<radialGradient id="moon" cx=".42" cy=".4" r=".7"><stop stop-color="#f6ffe2"/><stop offset="1" stop-color="#cdf0a6"/></radialGradient>' +
            '<linearGradient id="mist" gradientUnits="userSpaceOnUse" x1="16" y1="50" x2="72" y2="40"><stop stop-color="#f4fff2"/><stop offset=".45" stop-color="#bdf7cd"/><stop offset="1" stop-color="#7fd9a0" stop-opacity=".25"/></linearGradient>',
        }
      ),
  },
};
