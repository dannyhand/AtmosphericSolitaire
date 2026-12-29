// The shared card drawings, all SVG in a box 88 x 128. Faces take their colours
// from CSS (--card-ink, --card-red...), so a new theme recolours them at once;
// backs are made into a picture for each theme (js/deck-maker.js).
import { RANKS, suitOf, rankOf, isRed } from './rules.js';
import { tr } from './i18n.js';

/** A round lobe of a suit's drawing, as part of a path. */
const lobe = (x, y, r = 6.5) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
// each suit about 28 across, around 0,0
const PIPS = [
  'M0-15.5C3-9.5 7-4.5 11.8 0C7 4.5 3 9.5 0 15.5C-3 9.5-7 4.5-11.8 0C-7-4.5-3-9.5 0-15.5Z',
  'M0 14.5C-4 10-14 3.5-14-5C-14-10.4-10.3-13.5-6.8-13.5C-3.6-13.5-1.2-11.4 0-8.6C1.2-11.4 3.6-13.5 6.8-13.5C10.3-13.5 14-10.4 14-5C14 3.5 4 10 0 14.5Z',
  'M0-15C3.2-9.2 13.6-3.8 13.6 4C13.6 8.4 10.4 10.7 7.3 10.7C5 10.7 2.8 9.5 1.6 7.5C1.9 10.6 3.1 13.1 5.2 14.5H-5.2C-3.1 13.1-1.9 10.6-1.6 7.5C-2.8 9.5-5 10.7-7.3 10.7C-10.4 10.7-13.6 8.4-13.6 4C-13.6-3.8-3.2-9.2 0-15Z',
  lobe(0, -7.8) +
    lobe(-7.4, 3.2) +
    lobe(7.4, 3.2) +
    'M-4-5V4L-1.6 6C-1.9 9.6-3.1 12.8-5.2 14.5H5.2C3.1 12.8 1.9 9.6 1.6 6L4 4V-5Z',
];
const RING = '<circle class="fine" r="31"/>'; // around an ace
// a feathered cap, a tiara and a crown, about 44 across around 0,0
const COURTS = {
  11: '<path d="M-25 10C-12 17 10 16 26 3C19 4 15 1 12-4C6-14-7-17-13-5C-16 1-19 6-25 10Z"/><path d="M-7-6C-8-16-3-24 9-27C9-18 5-10-3-4Z" opacity=".6"/>',
  12: '<path d="M-21-6L-11 3L0-13L11 3L21-6L17 10H-17Z"/><circle cx="-21" cy="-10" r="3.6"/><circle cx="0" cy="-18" r="4.4"/><circle cx="21" cy="-10" r="3.6"/><rect x="-17" y="12" width="34" height="4.5" rx="2.2"/>',
  13: '<path d="M-22-10L-11-2L0-15L11-2L22-10V9H-22Z"/><path d="M-1.8-26H1.8V-22.6H5V-19H1.8V-14H-1.8V-19H-5V-22.6H-1.8Z"/><rect x="-22" y="11.5" width="44" height="5.5" rx="2"/>',
};

// `art` below is a deck's own drawings (decks/), if it has any. Each is a function that
// gives SVG, and is used in place of the shared one:
//   back(colours)      the whole back, a picture of 88 x 128 that looks the same upside down
//   pip(suit, place)   a suit's symbol, about 28 across around 0,0. place: 'middle' of the card, its 'corner',
//                      where it's small, or in the 'court', where it's smaller yet and mostly cut out of something
//   ace(suit)          what goes around the symbol on an ace, and on a ghost card: around
//                      0,0, up to 36 from it
//   court(rank, put, suit)  a jack (11), queen or king, in the panel from 10,38 to 78,120.
//                      put(x, y, size) gives the card's symbol, to have somewhere in it
//   recycle()          the arrow in the place of an empty deck, around 44,64
//   letters            the ranks (decks/letters/), with `bold` for a line around them this wide.
//                      Each: [how far to the next, its path], and maybe a path that shows faintly behind it
//                      (`faint` says how much: 0.1 when it doesn't)
//   paper              what the faces are printed on, over their colour: a CSS image
// In them, "currentColor" is the suit's colour, and these classes give others: k-cut is
// the card's own colour, k-gold is gold, k-soft is half see-through (css/game.css).
/** A suit's symbol, about 28 across around 0,0: the deck's own, or else the shared one. place: see `pip` above. */
export const symbol = (art, suit, place) => art.pip?.(suit, place) ?? `<path class="pip" d="${PIPS[suit]}"/>`;
/** That symbol, this big, around x, y. */
const pip = (art, suit, x, y, size, place = 'middle') =>
  `<g transform="translate(${x} ${y}) scale(${size / 30})">${symbol(art, suit, place)}</g>`;

/** A drawing the size of a card. cls: its class, for css/game.css. */
const svg = (cls, inner) => `<svg class="${cls}" viewBox="0 0 88 128" aria-hidden="true">${inner}</svg>`;
/** The rank in the corner (the 10 squeezed to fit). */
function rankText(r, letters) {
  if (!letters)
    return `<text x="${r === 10 ? 4 : 6.5}" y="28.5" class="rank"${r === 10 ? ' textLength="27" lengthAdjust="spacingAndGlyphs"' : ''}>${RANKS[r - 1]}</text>`;
  const bold = letters.bold ? `stroke="currentColor" stroke-width="${letters.bold}" ` : '';
  // a letter this far to the right
  const letter = (name, x = 0) =>
    (letters[name][2]
      ? `<path opacity="${letters.faint ?? 0.1}" transform="translate(${x} 0)" d="${letters[name][2]}"/>`
      : '') + `<path transform="translate(${x} 0)" d="${letters[name][1]}"/>`;
  if (r !== 10) return `<g ${bold}transform="translate(6 28.5)">${letter(RANKS[r - 1])}</g>`;
  const one = letters[1][0];
  const squeeze = Math.min(1, 29 / (one + letters[0][0]));
  return `<g ${bold}transform="translate(4 28.5) scale(${squeeze.toFixed(3)} 1)">${letter(1)}${letter(0, one)}</g>`;
}

/** A card's face. The rank and suit sit in the top strip, all that shows of a covered card. */
export function faceSvg(c, art = {}) {
  const suit = suitOf(c);
  const r = rankOf(c);
  /** Its own symbol. */
  const put = (x, y, size, place) => pip(art, suit, x, y, size, place);
  let middle;
  if (r === 1) middle = `<g transform="translate(44 79)">${art.ace?.(suit) ?? RING}</g>${put(44, 79, 40)}`;
  else if (r < 11) middle = put(44, 81, 48);
  else
    middle =
      `<rect class="panel" x="10" y="38" width="68" height="82" rx="7"/>` +
      (art.court?.(r, (x, y, size) => put(x, y, size, 'court'), suit) ??
        `<g transform="translate(44 66)">${COURTS[r]}</g>${put(44, 102, 23)}`);
  return svg(
    isRed(c) ? 'face-art red' : 'face-art',
    rankText(r, art.letters) + put(71, 18.5, 18, 'corner') + middle
  );
}
/** A card's name for screen readers, as in "7 of Hearts". */
export const cardName = (c) => tr(`card.${suitOf(c)}`, { rank: RANKS[rankOf(c) - 1] });

/** A foundation before its first card arrives: that card's ghost. It's an ace, or in Canfield one of another rank. */
export const ghostSvg = (suit, art = {}, rank = 1) =>
  svg(
    suit < 2 ? 'ghost-art red' : 'ghost-art',
    `<rect class="fine" x="5" y="5" width="78" height="118" rx="5"/>` +
      (rank === 1
        ? `<g transform="translate(44 64)">${art.ace?.(suit) ?? RING}</g>${pip(art, suit, 44, 64, 38)}`
        : rankText(rank, art.letters) + pip(art, suit, 44, 76, 44))
  );
/** The deck's place once it's empty: turn the drawn cards over again. */
export const recycleSvg = (art = {}) =>
  svg(
    'ghost-art',
    `<rect class="fine" x="5" y="5" width="78" height="118" rx="5"/>${art.recycle?.() ?? '<path class="arrow" d="M64 64a20 20 0 1 1-6-14.2"/><path d="M62 38v16H46Z"/>'}`
  );

// The backs' patterns: [width, height, drawing], for a piece that's repeated all
// over the back. The drawing is a function of l, the line colour. They look the
// same upside down, as cards are dealt both ways up.
export const PATTERNS = {
  lattice: [
    16,
    16,
    (l) =>
      `<path d="M0 8L8 0L16 8L8 16Z" fill="none" stroke="${l}" stroke-width="1.6"/><circle cx="8" cy="8" r="1.8" fill="${l}"/>`,
  ],
  waves: [
    22,
    11,
    (l) =>
      `<path d="M-11 5.5Q-5.5 12 0 5.5T11 5.5T22 5.5T33 5.5" fill="none" stroke="${l}" stroke-width="1.9"/>`,
  ],
  scales: [
    16,
    16,
    (l) =>
      `<path d="M0 0A8 8 0 0 0 16 0M-8 8A8 8 0 0 0 8 8A8 8 0 0 0 24 8" fill="none" stroke="${l}" stroke-width="1.7"/>`,
  ],
  stars: [
    22,
    22,
    (l) =>
      `<path d="M6 .5L7.4 4.6L11.5 6L7.4 7.4L6 11.5L4.6 7.4L.5 6L4.6 4.6Z" fill="${l}"/><circle cx="17" cy="17" r="1.7" fill="${l}"/><circle cx="17" cy="5" r=".9" fill="${l}"/><circle cx="6" cy="17" r=".9" fill="${l}"/>`,
  ],
  leaves: [
    18,
    20,
    (l) =>
      `<path d="M9 1C14 5 14 9 9 13C4 9 4 5 9 1ZM0 11C5 15 5 19 0 23C-5 19-5 15 0 11ZM18 11C23 15 23 19 18 23C13 19 13 15 18 11ZM0-9C5-5 5-1 0 3C-5-1-5-5 0-9ZM18-9C23-5 23-1 18 3C13-1 13-5 18-9Z" fill="${l}" fill-opacity=".8"/>`,
  ],
  rays: [
    88,
    128,
    (l) =>
      Array.from(
        { length: 24 },
        (_, i) =>
          `<path d="M44 64L40 -36H48Z" fill="${l}" fill-opacity="${i % 2 ? 0.35 : 0.9}" transform="rotate(${i * 15} 44 64)"/>`
      ).join(''),
  ],
  grid: [
    14,
    14,
    (l) =>
      `<path d="M0 7H14M7 0V14" stroke="${l}" stroke-width="1.2"/><rect x="5" y="5" width="4" height="4" fill="${l}"/>`,
  ],
  facets: [
    20,
    20,
    (l) =>
      `<path d="M0 0L10 10L0 20Z" fill="${l}" fill-opacity=".75"/><path d="M20 0L10 10L20 20Z" fill="${l}" fill-opacity=".45"/><path d="M0 0H20L10 10Z" fill="${l}" fill-opacity=".2"/>`,
  ],
  rain: [14, 22, (l) => `<path d="M4 2V12M11 13V21" stroke="${l}" stroke-width="2" stroke-linecap="round"/>`],
};

/** A card back with one of those patterns (its name), in a deck's colours (js/deck-maker.js). */
export function backSvg(c, name) {
  const [w, h, draw] = PATTERNS[name];
  const x = 44 - w / 2;
  const y = 64 - h / 2;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 128"><defs><pattern id="p" x="${x}" y="${y}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">` +
    `${name === 'rays' ? `<g>${draw(c.line)}</g>` : draw(c.line)}</pattern></defs>` +
    `<rect width="88" height="128" fill="${c.face}"/><rect x="5" y="5" width="78" height="118" rx="4" fill="${c.back}"/>` +
    `<rect x="5" y="5" width="78" height="118" rx="4" fill="url(#p)"/>` +
    `<circle cx="44" cy="64" r="19" fill="${c.back}" stroke="${c.line}" stroke-width="2.5"/>` +
    `<circle cx="44" cy="64" r="10" fill="${c.emblem}"/><circle cx="44" cy="64" r="14.5" fill="none" stroke="${c.line}" stroke-width="1"/></svg>`
  );
}
