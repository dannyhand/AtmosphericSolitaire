// Works out a deck's colours from a theme's, making sure they can be read:
// both suit colours have a contrast of at least 4.5 to 1 on the card.
import { DECKS } from './decks.js';
import { PATTERNS, backSvg } from './card-art.js';

/** A colour like #abc or #aabbcc as [red, green, blue], each 0 to 255. */
const rgb = (hex) => {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? [...h].map((x) => x + x).join('') : h;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
};
/** And back again. */
const hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
/** `t` of the way from colour a to colour b. */
export const mix = (a, b, t) => {
  const y = rgb(b);
  return hex(rgb(a).map((v, i) => v + (y[i] - v) * t));
};
/** How light a colour looks: 0 (black) to 1 (white). */
export const luminance = (c) => {
  const [r, g, b] = rgb(c).map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** The contrast between two colours: 1 (none) to 21. Text needs 4.5 to be read easily. */
export const contrast = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
const READABLE = 4.6;

/** The strongest red that can be read on `face`, or null. */
function redOn(face, dark) {
  for (let t = 0; t <= 0.25; t += 0.05) {
    const red = dark ? mix('#ff4d5e', '#ffffff', t) : mix('#d9213b', '#000000', t);
    if (contrast(red, face) >= READABLE) return red;
  }
  return null;
}

/**
 * The colours of a theme's deck: face, ink (spades and clubs, and what's on the face), red
 * (diamonds and hearts), edge, gold (a handmade deck's crowns), and for the back: back, line
 * and emblem. light: light cards, even on a dark theme.
 */
export function deckColours(theme, light = false) {
  const own = DECKS[theme.id] || {};
  const v = theme.vars;
  const darkTheme = theme.scheme !== 'light';
  const dark = darkTheme && !(light && !own.fixed);
  let face = dark ? mix(v.surface, v.text, 0.03) : darkTheme ? mix('#ffffff', v.accent, 0.06) : v.surface;
  let ink = dark || !darkTheme ? v.text : mix(v.bg, '#000000', 0.25);
  // a card in the middle of the range is made darker until red shows on it
  let red = redOn(face, dark);
  for (let i = 0; !red && i < 20; i++) {
    face = mix(face, dark ? '#000000' : '#ffffff', 0.08);
    red = redOn(face, dark);
  }
  for (let i = 0; contrast(ink, face) < 7 && i < 12; i++) ink = mix(ink, dark ? '#ffffff' : '#000000', 0.15);
  if (own.hollow) red = ink;
  // the back: the theme's main colour, calmed so a stack of them isn't glaring
  let back = darkTheme ? mix(v.accent, v.bg, 0.62) : v.accent;
  if (!darkTheme && luminance(back) > 0.35) back = mix(back, '#000000', 0.25);
  const line = darkTheme ? mix(v.accent, back, 0.25) : mix(back, '#ffffff', 0.42);
  const chosen = own.colours ?? {};
  const c = { face, ink, red, back, line, emblem: v['accent-2'], gold: v['accent-2'], ...chosen };
  // (light cards on a dark theme: only the back keeps the chosen colours, and gold is deeper on white)
  if (darkTheme && !dark) {
    Object.assign(c, { face, ink, red, edge: null });
    if (chosen.gold) c.gold = mix(chosen.gold, '#d98c0a', 0.5);
  }
  c.edge ??= mix(c.face, c.ink, dark ? 0.3 : 0.2);
  return c;
}

/** The back's pattern: the one chosen for the theme, or one its id picks. */
export function patternOf(id) {
  const names = Object.keys(PATTERNS);
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return DECKS[id]?.pattern ?? names[h % names.length];
}

/** The drawing of a theme's card back (SVG), in these colours. */
const backOf = (theme, c) => artOf(theme.id).back?.(c) ?? backSvg(c, patternOf(theme.id));
/** A theme's card back, as a picture for CSS. */
export const deckBack = (theme, c) => `url("data:image/svg+xml,${encodeURIComponent(backOf(theme, c))}")`;
/**
 * The same, to go in the page itself: far quicker than a picture when there are many.
 * Its ids get the theme's in front, so they aren't mixed up with another back's.
 */
export const backDrawing = (theme, c) =>
  backOf(theme, c).replace(/( id="|url\(#|href="#)/g, `$1${theme.id}-`);

const SHARED = {};
/** A theme's own drawings, if its deck has any (js/decks.js). */
export const artOf = (id) => DECKS[id]?.art ?? SHARED;

/** Dress the cards for a theme: colours and the back, as CSS variables. */
export function applyDeck(theme, light) {
  const c = deckColours(theme, light);
  const root = document.documentElement;
  for (const k of ['face', 'ink', 'red', 'edge', 'gold']) root.style.setProperty(`--card-${k}`, c[k]);
  root.style.setProperty('--card-paper', artOf(theme.id).paper ?? 'none');
  root.style.setProperty('--card-back', deckBack(theme, c));
  root.classList.toggle('hollow-suits', !!DECKS[theme.id]?.hollow);
}
