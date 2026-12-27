// The cards on the screen: where they lie and how they move. Brought over from
// Awesome Solitaire, with its timings: the deal's arc, the two-way card flips
// and the drawn cards that lie loosely, each a little askew.
//
// Lengths are in points: a card is 44 x 64, and U is how many px a point is.
// Upright screens get a board 320 points wide; wide ones 484, with the
// foundations and the deck at the sides.
//
// For another card game: makeBoard, layout, render and dealOut are where
// Klondike's piles are; the rest works for any.
import { Settings } from './storage.js';
import { SUITS, top } from './rules.js';
import { faceSvg, ghostSvg, recycleSvg, cardName } from './card-art.js';
import { sound } from './sound.js';
import { spark, sizeSparks } from './sparks.js';
import { Motion } from '../themes/js/motion.js';

export const CW = 44;
export const CH = 64;
const PORTRAIT = 320;
const WIDE = 484;

export const board = document.getElementById('board');
export const cardEls = [];
export const slotEls = {};
export let U = 1;
let H = 480; // the screen's height in points
let above = 0; // points kept clear at the top, for a phone's own status bar
let below = 46; // ...and at the bottom, for the game's bar
let wide = false;
export let positions = {}; // card -> { x, y }
let S = null;
let dealtAt = 0; // when the deal's animation ends
/** Are the cards still being dealt? */
export const dealing = () => performance.now() < dealtAt;
/** A sound of the cards, unless the player has left the table. */
const hear = (name, how) => !board.closest('[hidden]') && sound(name, how);
/** A length in points, as px for CSS. */
export const px = (v) => (v * U).toFixed(2) + 'px';
/** The CSS transform that puts something at x, y (in points). */
const at = (x, y) => `translate3d(${px(x)},${px(y)},0)`;

/** Make the cards and their places, all still blank (see drawArt). */
export function makeBoard() {
  // a place for a pile. label: what it's called, for screen readers
  const slot = (name, label) => {
    const el = document.createElement('div');
    el.className = 'slot';
    if (label) el.setAttribute('aria-label', label);
    board.append(el);
    slotEls[name] = el;
  };
  for (let f = 0; f < 4; f++) slot(`f${f}`, `${SUITS[f]} foundation`);
  slot('stock', 'Deck');
  for (let t = 0; t < 7; t++) slot(`t${t}`);
  for (let c = 0; c < 52; c++) {
    const el = document.createElement('div');
    el.className = 'card';
    el.dataset.c = c;
    el.face = document.createElement('div');
    el.append(el.face);
    board.append(el);
    cardEls.push(el);
  }
}

/** Draw the faces and ghosts. `art`: the theme's own drawings, if it has any (js/decks.js). */
export function drawArt(art) {
  for (let f = 0; f < 4; f++) slotEls[`f${f}`].innerHTML = ghostSvg(f, art);
  slotEls.stock.innerHTML = recycleSvg(art);
  cardEls.forEach((el, c) => (el.face.innerHTML = faceSvg(c, art)));
}

/** Fit the board to the window. */
export function sizeBoard() {
  wide = innerWidth > innerHeight * 1.15;
  const bw = wide ? WIDE : PORTRAIT;
  U = Math.min(innerWidth / bw, innerHeight / (wide ? 320 : 480));
  H = innerHeight / U;
  const { style } = document.documentElement;
  const css = getComputedStyle(document.documentElement);
  // one of the stylesheet's own lengths, in px
  const read = (name) => parseFloat(css.getPropertyValue(name)) || 0;
  // the bar is 38 points high, or as high as it gets, and 3 points off the
  // bottom, or clear of the phone's own edge (css/game.css says how much that is)
  const high = Math.min(38 * U, read('--bar-max'));
  const off = Math.max(3 * U, read('--safe-bottom'));
  below = (high + off) / U + 5;
  above = read('--safe-top') / U;
  style.setProperty('--u', `${U}px`);
  style.setProperty('--board-w', bw);
  style.setProperty('--bar-high', `${high}px`);
  style.setProperty('--bar-off', `${off}px`);
  sizeSparks();
  placeSlots(layout());
  render(S, { instant: true });
}

/** Take the cards off the table, until the next deal. */
export function clearBoard() {
  S = null;
  slotEls.stock.classList.remove('spent');
  board.classList.add('empty');
}
/** Is the table without cards? */
export const isClear = () => board.classList.contains('empty');

/**
 * Where everything goes, in points: how wide the board is, where the columns start
 * (tabX(i), tabY) and must end (bottom), the foundations (found), the deck (stock),
 * and waste(p, n): the p-th of n drawn cards side by side.
 */
export function layout() {
  const left = Settings.get('leftHanded');
  const bottom = H - below;
  // the i-th of seven cards side by side
  const col = (i) => 3 + i * 45;
  if (wide) {
    const y = 8 + above;
    const side = 3 + (left ? CW : 92) + 12;
    const fx = left ? WIDE - 95 : 3;
    const sx = left ? 3 : WIDE - 3 - CW;
    return {
      width: WIDE,
      tabY: y,
      bottom,
      tabX: (i) => side + i * 45, // between the two sides
      found: [0, 1, 2, 3].map((f) => ({ x: fx + (f % 2) * 48, y: y + Math.floor(f / 2) * (CH + 8) })),
      stock: { x: sx, y },
      waste: (p) => ({ x: sx, y: y + CH + 10 + p * 18 }), // under the deck
    };
  }
  const y = Math.max(8 + Math.min(28, Math.max(0, (H - 480) * 0.12)), 4 + above);
  return {
    width: PORTRAIT,
    tabY: y + CH + 12,
    bottom,
    tabX: col,
    found: [0, 1, 2, 3].map((f) => ({ x: col(left ? f + 3 : f), y })),
    stock: { x: col(left ? 0 : 6), y },
    waste: (p, n) => ({ x: left ? col(1) + p * 13 : col(5) - (n - 1 - p) * 13, y }), // beside the deck
  };
}

/** Show a card's front or back (up), upside down or not (turned), at once. */
function dress(face, up, turned) {
  face.className = `face${up ? '' : ' back'}${turned ? ' turned' : ''}`;
}

const HALF = 120; // ms until a card that's turning over is edge-on...
const WHOLE = 250; // ...and until it's done
/**
 * Turn a card over, in two halves: edge-on showing the old side, then the new
 * side round from there. A hidden card in a column lies upside down, so it
 * flips over its top edge and lands the right way up; a card from the deck
 * turns sideways. (Both halves are one animation: starting a second one in the
 * middle would hold up every frame for a moment.)
 */
function flip(face, up, turned) {
  face.next = [up, turned];
  if (face.flipping) return;
  hear('flip', { throttle: 0.035, gain: 0.8 });
  const was = face.classList.contains('turned');
  const axis = was !== turned ? 'rotateX' : 'rotateY';
  // turned this far (and a little bigger, as if it's lifted)
  const at = (upsideDown, deg, size) => ({
    transform: `perspective(${px(260)}) ${upsideDown ? 'rotate(180deg) ' : ''}${axis}(${deg}deg) scale(${size})`,
  });
  const turn = face.animate(
    [
      { ...at(was, 0, 1), easing: 'ease-in' },
      { ...at(was, 90, 1.08), offset: HALF / WHOLE },
      { ...at(turned, -90, 1.08), offset: HALF / WHOLE, easing: 'ease-out' },
      at(turned, 0, 1),
    ],
    WHOLE
  );
  face.flipping = turn;
  // show the side it was last asked to show, which may have changed on the way
  const change = () => face.flipping === turn && dress(face, ...face.next);
  turn.ready.then(
    () => setTimeout(change, HALF),
    () => {} // (it was called off before it began)
  );
  turn.onfinish = turn.oncancel = () => {
    change();
    face.flipping = null;
  };
}

/**
 * Put a card somewhere (it slides there: css/game.css): x, y in points; z: how high it
 * lies; up: is it face up; animate: turn it over if that changed; turned: upside down;
 * tilt: how askew it lies, in degrees.
 */
function place(el, x, y, z, up, animate, turned, tilt) {
  el.style.transform = at(x, y) + (tilt ? ` rotate(${tilt.toFixed(2)}deg)` : '');
  el.style.zIndex = z;
  const face = el.face;
  const was = el.up;
  el.up = up;
  if (animate && was !== undefined && was !== up && !Motion.reduced) flip(face, up, turned);
  else if (face.flipping) face.next = [up, turned];
  else dress(face, up, turned);
  el.setAttribute('aria-label', up ? cardName(+el.dataset.c) : 'Hidden card');
}

/** The drawn cards look tossed down by hand: how askew this one lies, differently in every game. */
const tossed = (c) => (((((c + 1) * 2654435761 + S.seed) >>> 0) % 1000) / 1000 - 0.5) * 9;

/** Put the empty places (under the cards) where they go. */
function placeSlots(g) {
  // put one there
  const spot = (name, p) => (slotEls[name].style.transform = at(p.x, p.y));
  g.found.forEach((p, f) => spot(`f${f}`, p));
  spot('stock', g.stock);
  for (let t = 0; t < 7; t++) spot(`t${t}`, { x: g.tabX(t), y: g.tabY });
}

/**
 * Put every card where the game says it is.
 * instant: without moving there (a resize). deal: with the deal's animation.
 */
export function render(state, { instant = false, deal = false } = {}) {
  S = state;
  if (!S || board.classList.contains('winning')) return;
  board.classList.remove('empty');
  deal &&= !Motion.reduced;
  const g = layout();
  positions = {};
  // put a card there. covered: exactly under another card, so it casts no shadow of its own
  const put = (c, x, y, z, up, { turned = false, tilt = 0, covered = false } = {}) => {
    const el = cardEls[c];
    if (instant) el.classList.add('still');
    el.classList.toggle('covered', covered);
    place(el, x, y, z, up, !instant && !deal, turned, tilt);
    positions[c] = { x, y };
  };
  placeSlots(g);
  slotEls.stock.classList.toggle('spent', !S.waste.length && !S.stock.length);

  S.found.forEach((p, f) =>
    p.forEach((c, k) => put(c, g.found[f].x, g.found[f].y, 10 + k, true, { covered: k < p.length - 2 }))
  );
  S.stock.forEach((c, k) => put(c, g.stock.x, g.stock.y, 10 + k, false, { covered: k < S.stock.length - 1 }));
  const w = S.waste;
  const side = S.draw === 3 ? Math.min(Math.max(S.fan, 1), 3, w.length) : 1;
  w.forEach((c, k) => {
    const p = g.waste(Math.max(0, k - (w.length - side)), side); // (older ones lie under the first)
    put(c, p.x, p.y, 10 + k, true, { tilt: tossed(c), covered: k < w.length - side - 4 });
  });
  S.tab.forEach((t, i) => {
    // a long column closes up to stay on the screen: first its hidden cards, as nobody has to
    // read those, and then the others
    let down = 7;
    let up = 18;
    const hidden = t.filter((c) => !S.up[c]).length;
    const shown = Math.max(0, t.length - hidden - 1);
    const room = g.bottom - g.tabY - CH;
    if (hidden * down + shown * up > room && hidden) down = Math.max(3, (room - shown * up) / hidden);
    if (hidden * down + shown * up > room && shown) up = Math.max(9, (room - hidden * down) / shown);
    let y = g.tabY;
    t.forEach((c, k) => {
      const faceUp = S.up[c] && !deal; // (dealt face down; the top ones turn over after)
      put(c, g.tabX(i), y, 100 + k, faceUp, { turned: !faceUp });
      y += S.up[c] ? up : down;
    });
  });
  if (deal) dealOut(g);
  else if (instant) {
    void board.offsetWidth;
    cardEls.forEach((el) => el.classList.remove('still'));
  }
}

/** Cards stream out of the deck in an arc, row by row, then the top ones turn over from left to right. */
function dealOut(g) {
  const STEP = 34;
  const FLY = 380;
  const order = [];
  for (let r = 0; r < 7; r++) for (let j = r; j < 7; j++) order.push(S.tab[j][r]);
  const landed = order.length * STEP + FLY;
  dealtAt = performance.now() + landed + 7 * 90 + 300;
  cardEls.forEach((el) => {
    el.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    el.classList.add('still');
  });
  order.forEach((c, i) => {
    const el = cardEls[c];
    const p = positions[c];
    const mid =
      at(g.stock.x + (p.x - g.stock.x) * 0.55, g.stock.y + (p.y - g.stock.y) * 0.25 - 10) +
      ` rotate(${-8 + Math.random() * 6}deg)`;
    el.animate(
      [
        { transform: at(g.stock.x, g.stock.y) },
        { transform: mid, offset: 0.5 },
        { transform: el.style.transform },
      ],
      { duration: FLY, delay: i * STEP, easing: 'cubic-bezier(.3,.55,.35,1)', fill: 'backwards' }
    );
    // hidden until it leaves the deck, or the shadows of them all would make a dark ring around it
    el.animate([{ opacity: 0 }, { opacity: 0 }], i * STEP);
    if (i % 3 === 0)
      setTimeout(() => hear('place', { gain: 0.35, vary: 0.15, throttle: 0.08 }), i * STEP + FLY * 0.4);
  });
  setTimeout(() => cardEls.forEach((el) => el.classList.remove('still')), 50);
  const game = S.seed;
  S.tab.forEach((t, i) => {
    const c = top(t);
    const z = 99 + t.length;
    setTimeout(
      () => {
        // (unless another game was dealt meanwhile)
        if (S.seed === game && S.up[c])
          place(cardEls[c], positions[c].x, positions[c].y, z, true, true, false, 0);
      },
      landed + i * 90
    );
  });
}

/** Sparkles over a card that has just been turned up, in the theme's colours. */
export function glint(c) {
  const p = positions[c];
  if (!p || Motion.reduced) return;
  const r = board.getBoundingClientRect();
  spark(r.left + (p.x + CW / 2) * U, r.top + (p.y + CH * 0.45) * U, U, {
    n: 15,
    sx: CW * 0.75,
    sy: CH * 0.55,
    speed: [6, 26],
    dir: -Math.PI / 3,
    fan: 2.4,
    life: [1.1, 1.8],
    size: [3, 6],
    colours: sparkColours(),
    delay: 0.3,
    rise: 6,
  });
}
/** The theme's two bright colours, for sparkles. */
export function sparkColours() {
  const v = getComputedStyle(document.documentElement);
  return ['--accent', '--accent-2'].map((k) => v.getPropertyValue(k).trim());
}

/** Make cards or a place glow for a moment: a hint, or a card that can't go anywhere. */
export function flash(...els) {
  for (const el of els) {
    el.classList.remove('flash');
    void el.offsetWidth;
    el.classList.add('flash');
    setTimeout(() => el.classList.remove('flash'), 1100);
  }
}

// ---------------- tapping and dragging ----------------
/**
 * Listen for taps and drags on the board, and say what they mean through `on`:
 *   busy()             may nothing be touched now?
 *   pick(card)         the cards that come along when this one is picked up: { src, cards }, or null
 *   stock()            the deck was tapped
 *   tap(src)           a card that can be picked up was tapped
 *   drop(src, places)  ...or let go over these places, the likeliest first
 */
export function listen(on) {
  let drag = null; // what's being held, and since where
  // the finger is up, or the drag is over some other way: what was held, no longer held
  const letGo = () => {
    drag?.cards.forEach((c) => cardEls[c].classList.remove('dragged'));
    const d = drag;
    drag = null;
    return d;
  };
  board.addEventListener('pointerdown', (e) => {
    if (drag || e.button || on.busy()) return;
    const r = board.getBoundingClientRect();
    const x = (e.clientX - r.left) / U;
    const y = (e.clientY - r.top) / U;
    const deck = layout().stock;
    if (x >= deck.x && x <= deck.x + CW && y >= deck.y && y <= deck.y + CH) return on.stock();
    const el = e.target.closest('.card');
    const held = el && on.pick(+el.dataset.c);
    if (!held) return;
    drag = { ...held, x: e.clientX, y: e.clientY, id: e.pointerId, dx: 0, dy: 0, moved: false };
    drag.from = held.cards.map((c) => ({ ...positions[c] }));
    board.setPointerCapture(e.pointerId);
  });
  board.addEventListener('pointermove', (e) => {
    if (e.pointerId !== drag?.id) return;
    const dx = (e.clientX - drag.x) / U;
    const dy = (e.clientY - drag.y) / U;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    Object.assign(drag, { moved: true, dx, dy });
    drag.cards.forEach((c, k) => {
      const el = cardEls[c];
      el.classList.add('dragged');
      el.style.zIndex = 800 + k;
      el.style.transform = at(drag.from[k].x + dx, drag.from[k].y + dy);
    });
  });
  board.addEventListener('pointerup', (e) => {
    if (e.pointerId !== drag?.id) return;
    const d = letGo();
    if (!d.moved) return on.tap(d.src);
    // the piles it was let go over, the one it covers most first
    const g = layout();
    const x = d.from[0].x + d.dx;
    const y = d.from[0].y + d.dy;
    const piles = g.found.map((p, i) => ({ dst: { pile: 'found', i }, ...p }));
    S.tab.forEach((t, i) =>
      piles.push({ dst: { pile: 'tab', i }, x: g.tabX(i), y: t.length ? positions[top(t)].y : g.tabY })
    );
    // how much of a pile it covers
    const covers = (p) => Math.max(0, CW - Math.abs(x - p.x)) * Math.max(0, CH - Math.abs(y - p.y));
    on.drop(
      d.src,
      piles
        .filter((p) => covers(p) > 0)
        .sort((a, b) => covers(b) - covers(a))
        .map((p) => p.dst)
    );
  });
  board.addEventListener('pointercancel', (e) => {
    if (e.pointerId !== drag?.id) return;
    letGo();
    render(S);
  });
}
