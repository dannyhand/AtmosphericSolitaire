// Where everything on the table goes, for any of the games: how big a point is on a screen, and
// where each card lies. It only works it out, without touching the page: table.js moves the cards.
//
// Lengths are in points: a card is 44 x 64.
import { CH, CW, places } from './kit.js';

/**
 * Fit a game's board on a screen. screen: { width, height } in px; barMax: how high the bar gets at most;
 * top and bottom: how much of the screen's edges a phone keeps for itself.
 *
 * Returns wide (is it wider than it's high?), u (the px in a point), width (the board's, in points), barHigh and
 * barOff (how high the bar is, and how far off the bottom, in px), and what layout() asks for in points: high, above
 * and below.
 */
export function fit(R, { width, height, barMax = 60, top = 0, bottom = 0 }) {
  const wide = width > height * 1.15;
  const [w, h] = R.size[wide ? 'wide' : 'tall'];
  const u = Math.min(width / w, height / h);
  // The bar is 38 points high, or as high as it gets, and 3 points off the bottom, or clear of the phone's own edge.
  // (In Klondike's points, so that it's just as big in a game with small cards.)
  const [w1, h1] = wide ? [484, 320] : [320, 480];
  const u1 = Math.min(width / w1, height / h1);
  const barHigh = Math.min(38 * u1, barMax);
  const barOff = Math.max(3 * u1, bottom);
  const below = (barHigh + barOff) / u + 5;
  return { wide, u, width: w, barHigh, barOff, high: height / u, above: top / u, below };
}

/** How many cards of column i are hidden. */
export const hiddenIn = (R, S, i) => R.hidden?.(S, i) ?? S.down[i];
/** The drawn cards look tossed down by hand: how askew this one lies (in degrees), differently in every game. */
export const tossed = (S, c) => (((((c + 1) * 2654435761 + S.seed) >>> 0) % 1000) / 1000 - 0.5) * 9;

/**
 * Where every card of a game goes. g: the game's layout (see `layout` in table.js). deal: as at the start of a deal,
 * when the cards that turn over at the end still lie face down.
 *
 * Returns a list of { c, x, y, z, up, turned, tilt, covered }. z: how high it lies; up: is it face up; turned: does it lie
 * upside down; tilt: how askew it lies; covered: is it exactly under another card, so that it casts no shadow of its own?
 */
export function arrange(R, S, g, deal = false) {
  const all = [];
  // a pile whose cards lie on top of each other
  const pile = (cards, { x, y, z = 0, loose }) => {
    const seen = cards.length - (loose ? 5 : 2); // from this one on
    cards.forEach((c, k) =>
      all.push({ c, x, y, z: 10 + z + k, up: true, tilt: loose ? tossed(S, c) : 0, covered: k < seen })
    );
  };
  g.found?.forEach((p, i) => pile(S.found[i], p));
  g.cell?.forEach((p, i) => pile(S.cell[i], p));
  // the deck, which may be spread out. (A shadow for each card would add up to a dark edge, so only some have
  // one: about as many as in a column.)
  const { x: left, y: high, dx = 0, dy = 0, each = 1 } = g.stock ?? {};
  const shadows = each * Math.ceil(16 / Math.max(0.01, Math.abs(dx + dy)));
  S.stock.forEach((c, k) => {
    const n = Math.floor(k / each);
    const covered = k < S.stock.length - 1 && (k + 1) % shadows > 0;
    all.push({ c, x: left + n * dx, y: high + n * dy, z: 10 + k, up: false, covered });
  });
  // the drawn cards: the last ones side by side, and the older ones under the first of those
  const n = S.waste.length;
  const side = R.sideBySide?.(S) ?? 1;
  S.waste.forEach((c, k) => {
    const { x, y } = typeof g.waste === 'function' ? g.waste(Math.max(0, k - (n - side)), side) : g.waste;
    all.push({ c, x, y, z: 10 + k, up: !(deal && R.late), tilt: tossed(S, c), covered: k < n - side - 4 });
  });
  S.tab.forEach((t, i) => all.push(...column(R, S, g, i, t, deal)));
  return all;
}
/**
 * Where the cards of column i go. A long one closes up to stay on the screen: first its hidden cards, as nobody has
 * to read those, and then the others.
 */
function column(R, S, g, i, t, deal) {
  let { up = 18, down = 7 } = g.fan ?? {};
  const { x, y: start, z = 0 } = g.tab[i];
  const hidden = hiddenIn(R, S, i);
  const shown = Math.max(0, t.length - hidden - 1);
  const room = g.bottom - start - CH;
  if (hidden * down + shown * up > room && hidden) down = Math.max(3, (room - shown * up) / hidden);
  if (hidden * down + shown * up > room && shown)
    up = Math.max(R.tightest ?? 9, (room - hidden * down) / shown);
  let y = start;
  return t.map((c, k) => {
    const card = { c, x, y, z: 100 + z + k, up: k >= hidden && !(deal && R.late) };
    y += k >= hidden ? up : down;
    return { ...card, turned: !card.up };
  });
}

/** The places of the piles besides the columns, with the size of the whole deck when it's spread out: { x, y, w, h }. */
export function sidePlaces(g, stock) {
  const { dx = 0, dy = 0, each = 1 } = g.stock ?? {};
  const n = Math.max(0, Math.ceil(stock / each) - 1);
  const deck = g.stock && {
    x: g.stock.x + Math.min(0, dx * n),
    y: g.stock.y + Math.min(0, dy * n),
    w: CW + Math.abs(dx * n),
    h: CH + Math.abs(dy * n),
  };
  const pile = typeof g.waste === 'function' ? places(3, (p) => g.waste(p, 3)) : g.waste ? [g.waste] : [];
  const rest = [...(g.found ?? []), ...(g.cell ?? []), ...pile].map(({ x, y }) => ({ x, y, w: CW, h: CH }));
  return deck ? [deck, ...rest] : rest;
}
