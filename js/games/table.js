// The table: where the cards lie, how they move, taps and drags. It works for any of the games: where
// its piles are comes from the game's own file (its `size` and `layout`), through arrange.js.
//
// Lengths are in points: a card is 44 x 64, and U is how many px a point is.
import { Settings } from '../storage.js';
import { faceSvg, ghostSvg, recycleSvg, cardName } from '../card-art.js';
import { sound } from '../sound.js';
import { tr } from '../i18n.js';
import { spark, sizeSparks } from '../sparks.js';
import { Motion } from '../../themes/js/motion.js';
import { arrange, fit, hiddenIn, sidePlaces, tossed } from './arrange.js';
import { CW, CH, faceOf, top } from './kit.js';
import { hang, swing } from './sway.js';

export { CW, CH };
export const board = document.getElementById('board');
export const cardEls = []; // by the card's number, with holes for the cards that this game doesn't have
export const slotEls = {}; // the places of the piles: t0, t1... f0... c0... stock, and the hole of Black Hole
export let U = 1;
export let positions = {}; // card -> { x, y }
let R = null; // the rules of the game that the table is set for
let S = null; // the game on it
let art = {}; // the theme's own drawings, if it has any (js/decks.js)
let space = null; // the room there is on the screen: see `fit` in arrange.js
let begins = 1; // the rank that the foundations begin with, as their ghosts show it: the ace, but for Canfield
let dealtAt = 0; // when the deal's animation ends
let drag = null; // what's being held with a finger, and since where
/** Are the cards still being dealt? */
export const dealing = () => performance.now() < dealtAt;
/** A sound of the cards, unless the player has left the table. */
const hear = (name, how) => !board.closest('[hidden]') && sound(name, how);
/** A length in points, as px for CSS. */
export const px = (v) => (v * U).toFixed(2) + 'px';
/** The CSS transform that puts something at x, y (in points). */
const at = (x, y) => `translate3d(${px(x)},${px(y)},0)`;

// ---------------- setting the table ----------------
/** Set the table for a game (its rules): the places of its piles. Its cards come when they're dealt. */
export function setGame(rules) {
  if (rules === R) return;
  clearBoard();
  R = rules;
  board.dataset.game = R.id; // (for css/games.css)
  sizeBoard();
  Object.keys(slotEls).forEach((name) => {
    slotEls[name].remove();
    delete slotEls[name];
  });
  // a place for a pile. label: what it's called, for screen readers (a text's key)
  const slot = (name, label) => {
    const el = document.createElement('div');
    el.className = `slot ${name.replace(/\d/g, '')}-slot`;
    if (label) {
      el.dataset.i18nAttr = `aria-label:${label}`;
      el.setAttribute('aria-label', tr(label));
    }
    board.append(el);
    slotEls[name] = el;
  };
  const g = layout();
  if (g.hole) slot('hole');
  g.found?.forEach((_, f) =>
    slot(`f${f}`, R.ghosts === 'suits' ? `table.foundation.${f % 4}` : 'table.done')
  );
  g.cell?.forEach((_, c) => slot(`c${c}`, 'table.cell'));
  if (g.stock) slot('stock', 'table.deck');
  if (!R.bare) g.tab.forEach((p, t) => p.bare || slot(`t${t}`));
  drawGhosts();
  placeSlots(g);
}

/** Where a complete run goes: the ghost of a crown, as a king ends up on top. */
const CROWN =
  '<svg class="ghost-art" viewBox="0 0 88 128" aria-hidden="true"><rect class="fine" x="5" y="5" width="78" height="118" rx="5"/>' +
  '<g class="k-gold"><path d="M23 78L18 54L33 65.5L44 46.5L55 65.5L70 54L65 78C52 81.5 36 81.5 23 78Z"/>' +
  '<circle cx="17.5" cy="50" r="3.6"/><circle cx="44" cy="42" r="4.2"/><circle cx="70.5" cy="50" r="3.6"/></g></svg>';
/** Draw what shows in the empty places: the ghost cards, and the arrow where the deck can be used again. */
function drawGhosts() {
  for (const name in slotEls) {
    if (name === 'stock') slotEls.stock.innerHTML = R.again ? recycleSvg(art) : '';
    if (name[0] === 'f' && R.ghosts)
      slotEls[name].innerHTML = R.ghosts === 'crown' ? CROWN : ghostSvg(+name.slice(1) % 4, art, begins);
  }
}
/** Draw the faces and ghosts. drawings: the theme's own, if it has any (js/decks.js). */
export function drawArt(drawings = {}) {
  art = drawings;
  drawGhosts();
  cardEls.forEach((el, c) => (el.face.innerHTML = faceSvg(faceOf(c), art)));
}
let brought = null; // the deck that the cards on the table are for
/** Have the cards of the game that's on the table, and no others. */
function bringCards() {
  if (brought === S.deck) return;
  brought = S.deck;
  const deck = S.deck.slice().sort((a, b) => a - b);
  cardEls.forEach((el, c) => {
    if (deck.includes(c)) return;
    el.remove();
    delete cardEls[c];
  });
  if (deck.every((c) => cardEls[c])) return;
  // (always in the same order, as that decides which of two cards just as high goes over the other)
  for (const c of deck) board.append((cardEls[c] ??= makeCard(c)));
}
/** Make a card. */
function makeCard(c) {
  const el = document.createElement('div');
  el.className = 'card';
  el.dataset.c = c;
  el.face = document.createElement('div');
  el.face.innerHTML = faceSvg(faceOf(c), art);
  el.append(el.face);
  return el;
}

/** Fit the board to the window. */
export function sizeBoard() {
  const { style } = document.documentElement;
  const css = getComputedStyle(document.documentElement);
  // one of the stylesheet's own lengths, in px
  const read = (name) => parseFloat(css.getPropertyValue(name)) || 0;
  space = fit(R, {
    width: innerWidth,
    height: innerHeight,
    barMax: read('--bar-max'),
    top: read('--safe-top'),
    bottom: read('--safe-bottom'),
  });
  U = space.u;
  style.setProperty('--u', `${U}px`);
  style.setProperty('--board-w', space.width);
  style.setProperty('--bar-high', `${space.barHigh}px`);
  style.setProperty('--bar-off', `${space.barOff}px`);
  sizeSparks();
  placeSlots(layout());
  render(S, { instant: true });
}

/** Take the cards off the table, until the next deal. */
export function clearBoard() {
  letGo(); // (a card may still be held, by a player who went to the menu with another finger)
  endHint();
  S = null;
  slotEls.stock?.classList.remove('spent');
  board.classList.add('empty');
}
/** Is the table without cards? */
export const isClear = () => board.classList.contains('empty');

/**
 * Where everything goes, in points, from the game's own file:
 *   width     how wide the board is
 *   bottom    where the columns must end
 *   tab       the columns: a list of { x, y }
 *   fan       how far apart the cards of a column lie: { up, down }, for the hidden ones
 *   found, cell   more lists of { x, y }
 *   stock     the deck: { x, y }. With dx or dy it's spread out that much, a card at a time (or `each` cards)
 *   waste     the pile beside it: { x, y }, or a function (p, n) for the p-th of n cards side by side
 *   hole      where the hole of Black Hole is: { x, y }, under its pile
 * A place can also have z, how much higher its cards lie, `loose`, for cards tossed down by hand, and `bare`, when nothing
 * shows there once it's empty.
 */
export const layout = () => R.layout({ ...space, left: Settings.get('leftHanded') });

// ---------------- the cards ----------------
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
 * middle would hold up every frame for a moment.) wait: ms before it starts.
 */
function flip(face, up, turned, wait = 0) {
  face.next = [up, turned];
  if (face.flipping) return;
  if (!wait) hear('flip', { throttle: 0.035, gain: 0.8 });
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
    { duration: WHOLE, delay: wait }
  );
  face.flipping = turn;
  // show the side it was last asked to show, which may have changed on the way
  const change = () => face.flipping === turn && dress(face, ...face.next);
  turn.ready.then(
    () => setTimeout(change, wait + HALF),
    () => {} // (it was called off before it began)
  );
  // it's over, or was called off
  turn.onfinish = turn.oncancel = () => {
    change();
    face.flipping = null;
  };
}

/**
 * Put a card somewhere (it slides there: css/game.css): x, y in points; z: how high it
 * lies; up: is it face up; animate: turn it over if that changed; turned: upside down;
 * tilt: how askew it lies, in degrees; wait: ms before it goes.
 */
function place(el, x, y, z, up, animate, turned, tilt, wait = 0) {
  el.style.transitionDelay = wait ? `${wait}ms` : '';
  el.style.transform = at(x, y) + (tilt ? ` rotate(${tilt.toFixed(2)}deg)` : '');
  el.style.zIndex = z;
  const face = el.face;
  const was = el.up;
  el.up = up;
  if (animate && was !== undefined && was !== up && !Motion.reduced) flip(face, up, turned, wait);
  else if (face.flipping) face.next = [up, turned];
  else dress(face, up, turned);
  el.setAttribute('aria-label', up ? cardName(faceOf(+el.dataset.c)) : tr('card.hidden'));
}

/** Put the empty places (under the cards) where they go. */
function placeSlots(g) {
  // put one there, if there's such a place
  const spot = (name, p) => slotEls[name] && (slotEls[name].style.transform = at(p.x, p.y));
  g.found?.forEach((p, i) => spot(`f${i}`, p));
  g.cell?.forEach((p, i) => spot(`c${i}`, p));
  g.tab.forEach((p, i) => spot(`t${i}`, p));
  if (g.stock) spot('stock', g.stock);
  if (g.hole) spot('hole', g.hole);
}

let lifted = new Map(); // the cards on their way, and how much higher they go than they'll lie...
let landing = 0; // ...the timer for when they're there...
let landsAt = 0; // ...and when that is
/**
 * Have cards that are on their way go over the others, for so many ms. Those that still are from the move before go on
 * doing so, but under these: what leaves last goes over everything. (With less motion they're in their place at once. There
 * a card that a new deal leaves where it was would be covered by those that it lies on.)
 */
function lift(cards, ms) {
  if (Motion.reduced) return;
  const higher = Math.max(0, ...lifted.values()) + 400;
  cards.forEach((c) => lifted.set(cardEls[c], higher));
  if (!lifted.size) return;
  lifted.forEach((by, el) => (el.style.zIndex = by + el.z));
  clearTimeout(landing);
  // (those from the move before may take longer)
  const now = performance.now();
  if (cards.length) landsAt = Math.max(landsAt, now + ms);
  // when the last one has landed, they all go back between the others
  landing = setTimeout(() => {
    lifted.forEach((_, el) => {
      el.style.transitionDelay = '';
      if (!el.classList.contains('dragged')) el.style.zIndex = el.z;
    });
    lifted.clear();
  }, landsAt - now);
}

/**
 * Put every card where the game says it is.
 * instant: without moving there (a resize). deal: with the deal's animation. inTurn: the cards that
 * move go one after another, `step` ms apart, and the first after `wait` ms: all of them (true), or
 * these in this order while the others go at once.
 */
export function render(state, { instant = false, deal = false, inTurn, step = 45, wait = 0 } = {}) {
  S = state;
  letGo(); // (a move taken back with another finger, say: what's held may not lie there any more)
  if (!S || board.classList.contains('winning')) return;
  bringCards();
  if (begins !== (S.base ?? 1)) {
    begins = S.base ?? 1;
    drawGhosts();
  }
  board.classList.remove('empty');
  deal &&= !Motion.reduced;
  const g = layout();
  placeSlots(g);
  slotEls.stock?.classList.toggle('spent', !S.stock.length && !!R.whyNotDraw(S));
  // (css/games.css shows only the next of Spider's places for complete runs)
  const next = S.found.findIndex((f) => !f.length);
  g.found?.forEach((_, i) => slotEls[`f${i}`].classList.toggle('next', i === next));

  const all = arrange(R, S, g, deal);
  const moved = all.filter(({ c, x, y }) => positions[c]?.x !== x || positions[c]?.y !== y).map(({ c }) => c);
  const waits = new Map(); // card -> ms before it goes
  if (inTurn && !Motion.reduced)
    (inTurn === true ? moved : inTurn).forEach((c, k) => {
      waits.set(c, wait + k * step);
      if (k % 2 === 0) setTimeout(() => hear('place', { gain: 0.5, throttle: 0.05 }), wait + k * step);
    });
  positions = {};
  for (const { c, x, y, z, up, turned, tilt, covered } of all) {
    const el = cardEls[c];
    if (instant) el.classList.add('still');
    el.classList.toggle('covered', !!covered);
    el.z = z;
    place(el, x, y, z, up, !instant && !deal, !!turned, tilt, waits.get(c));
    positions[c] = { x, y };
  }
  if (deal) dealOut(g);
  else if (instant) {
    void board.offsetWidth;
    cardEls.forEach((el) => el.classList.remove('still'));
  } else lift(moved, 230 + wait + waits.size * step);
}

/** Cards stream out of the deck in an arc, row by row, then the top ones turn over from left to right. */
function dealOut(g) {
  const FLY = 380;
  const order = [];
  const rows = Math.max(...S.tab.map((t) => t.length));
  for (let r = 0; r < rows; r++) for (const t of S.tab) if (r < t.length) order.push(t[r]);
  order.push(...S.found.flat(), ...S.waste);
  const STEP = Math.min(34, 952 / order.length); // (more cards go faster, so that nobody has to wait longer)
  const landed = order.length * STEP + FLY;
  // the ones to turn over at the end
  const late = R.late ? [...S.tab.filter((t, i) => t.length > hiddenIn(R, S, i)).map(top), ...S.waste] : [];
  dealtAt = performance.now() + landed + late.length * 90 + (R.late ? 300 : 60);
  cardEls.forEach((el) => {
    el.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    el.classList.add('still');
  });
  // from the deck, or from below the screen in a game that has none
  const from = positions[top(S.stock)] ?? { x: g.width / 2 - CW / 2, y: space.high + 6 };
  order.forEach((c, i) => {
    const el = cardEls[c];
    const p = positions[c];
    const mid =
      at(from.x + (p.x - from.x) * 0.55, from.y + (p.y - from.y) * 0.25 - 10) +
      ` rotate(${-8 + Math.random() * 6}deg)`;
    el.animate(
      [{ transform: at(from.x, from.y) }, { transform: mid, offset: 0.5 }, { transform: el.style.transform }],
      { duration: FLY, delay: i * STEP, easing: 'cubic-bezier(.3,.55,.35,1)', fill: 'backwards' }
    );
    // hidden until it leaves the deck, or the shadows of them all would make a dark ring around it
    el.animate([{ opacity: 0 }, { opacity: 0 }], i * STEP);
    if (i % 3 === 0)
      setTimeout(() => hear('place', { gain: 0.35, vary: 0.15, throttle: 0.08 }), i * STEP + FLY * 0.4);
  });
  setTimeout(() => cardEls.forEach((el) => el.classList.remove('still')), 50);
  const game = S.seed;
  // the top ones turn over when all have landed, from left to right
  late.forEach((c, i) =>
    setTimeout(
      () => {
        // (unless this game is gone meanwhile, or the card)
        if (S?.seed !== game || cardEls[c].up) return;
        const tilt = S.waste.includes(c) ? tossed(S, c) : 0;
        place(cardEls[c], positions[c].x, positions[c].y, cardEls[c].z, true, true, false, tilt);
      },
      landed + i * 90
    )
  );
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

/** Make cards or a button glow for a moment: a card that can't go anywhere, say. */
export function flash(...els) {
  for (const el of els) {
    if (!el) continue;
    clearTimeout(el.glowing); // (from a moment ago: it would put this one out)
    el.classList.remove('flash');
    void el.offsetWidth;
    el.classList.add('flash');
    el.glowing = setTimeout(() => el.classList.remove('flash'), 1100);
  }
}
let pointing = 0; // the timer for a hint's goal
/**
 * Show a hint: light up the cards to move, and a moment later the place they go to (if there is one). They stay lit, and
 * flash now and then (css/game.css), until endHint.
 */
export function showHint(cards, goal) {
  endHint();
  void board.offsetWidth; // (so that the same hint flashes from the start again)
  cards.forEach((el) => el.classList.add('pointed'));
  if (goal) pointing = setTimeout(() => goal.classList.add('pointed'), 250);
}
/** The hint isn't needed any more: a card was picked up, or the cards have changed. */
export function endHint() {
  clearTimeout(pointing);
  board.querySelectorAll('.pointed').forEach((el) => el.classList.remove('pointed'));
}
/** What a place shows: its top card, or the place itself when it's empty. (For showHint.) */
export function elementAt(state, { pile, i = 0 }) {
  if (pile === 'waste') return cardEls[top(state.waste)];
  const names = { tab: 't', found: 'f', cell: 'c' };
  const cards = state[pile][i];
  return cards.length ? cardEls[top(cards)] : slotEls[names[pile] + i];
}
/** In the games with pairs: show that a card was picked, and which ones it goes with. No card: none is any more. */
export function markPair(card, mates = []) {
  cardEls.forEach((el, c) => {
    el.classList.toggle('picked', c === card);
    el.classList.toggle('mate', mates.includes(c));
  });
}

// ---------------- tapping and dragging ----------------
const DOUBLE = 300; // ms: a second tap in the same spot within this time belongs to the first one
const SAME = 16; // px: what's nearer than this is the same spot. That's also how far a finger may slip in a tap...
const TAP = 500; // ...that takes less than this (ms)
const HELD = 1e6; // how high a card is that's being held: over all the others (see lift)
/**
 * The finger is up, or the drag is over some other way: what was held, no longer held. From here it goes over the other
 * cards, whether to a new place or back to its own, and is straight again when it gets there.
 */
function letGo() {
  const d = drag;
  drag = null;
  cancelAnimationFrame(d?.frame);
  d?.cards.forEach((c) => cardEls[c].classList.remove('dragged'));
  if (d?.moved) lift(d.cards, 230);
  return d;
}
/** Put the cards that are held where the finger has them, turned around it as far as they sway. */
function hold() {
  const { cards, from, grip, dx, dy, sway } = drag;
  const angle = sway?.angle ?? 0;
  const [sin, cos] = [Math.sin((angle * Math.PI) / 180), Math.cos((angle * Math.PI) / 180)];
  cards.forEach((c, k) => {
    // from the finger to the middle of the card, which is what CSS turns it around
    const x = from[k].x + CW / 2 - grip.x;
    const y = from[k].y + CH / 2 - grip.y;
    const left = grip.x + dx + x * cos - y * sin - CW / 2;
    const above = grip.y + dy + x * sin + y * cos - CH / 2;
    cardEls[c].style.transform = at(left, above) + ` rotate(${angle.toFixed(2)}deg)`;
  });
}
/** Have the cards that are held sway, frame by frame, until they hang still: the finger's next move starts it again. */
function swayOn() {
  if (!drag.sway || drag.frame) return;
  let last = performance.now();
  // one frame (`now` may be a little before the finger's last move)
  const step = (now) => {
    const moving = swing(drag.sway, { x: drag.dx, y: drag.dy }, (now - last) / 1000);
    last = Math.max(last, now);
    hold();
    drag.frame = moving ? requestAnimationFrame(step) : 0;
  };
  drag.frame = requestAnimationFrame(step);
}
/**
 * Listen for taps and drags on the board, and say what they mean through `on`:
 *   busy()             may nothing be touched now?
 *   pick(card)         the cards that come along when this one is picked up: { src, cards }, or null
 *   stock()            the deck was tapped
 *   stuck(card)        a card was tapped that can't be picked up
 *   tap(src)           one that can was tapped
 *   drop(src, places)  ...or let go over these places, the likeliest first
 */
export function listen(on) {
  // is this point (in points) on the deck, spread out or not?
  const onDeck = (x, y) => {
    const g = layout();
    const [deck] = sidePlaces(g, S.stock.length);
    return g.stock && x >= deck.x && x <= deck.x + deck.w && y >= deck.y && y <= deck.y + deck.h;
  };
  // The card that's meant by a finger here (x, y: the same in points): the top one that shows there and belongs there. (One
  // that's still landing does, and one that's only passing by on its way to another place doesn't.)
  const cardAt = (e, x, y) => {
    const cards = document
      .elementsFromPoint(e.clientX, e.clientY)
      .map((el) => el.closest('.card'))
      .filter(Boolean);
    const edge = 3; // (some lie a little askew)
    // is this spot where the card belongs?
    const belongs = ({ dataset: { c } }) => {
      const p = positions[c];
      return x > p.x - edge && x < p.x + CW + edge && y > p.y - edge && y < p.y + CH + edge;
    };
    return cards.find(belongs) ?? cards[0];
  };
  let last = null; // when and where a card was tapped: { time, x, y }
  /**
   * Is this the second tap of a double one? Who's used to those, as other games want them, means one card, and not also
   * the one below it, which shows after the first tap. (The deck isn't asked: it may be tapped as fast as one likes.)
   */
  const isDouble = ({ timeStamp: time, clientX: x, clientY: y }) => {
    const double = !!last && time - last.time < DOUBLE && Math.hypot(x - last.x, y - last.y) < SAME;
    last = double ? null : { time, x, y };
    return double;
  };
  // a finger (or the mouse) goes down: on the deck, or on cards that can be picked up
  board.addEventListener('pointerdown', (e) => {
    if (drag || e.button || on.busy()) return;
    const r = board.getBoundingClientRect();
    const [x, y] = [(e.clientX - r.left) / U, (e.clientY - r.top) / U];
    if (onDeck(x, y)) return on.stock();
    const el = cardAt(e, x, y);
    if (!el || isDouble(e)) return; // (a tap beside the cards is no tap, so the next one counts)
    const held = on.pick(+el.dataset.c);
    if (!held) return on.stuck?.(+el.dataset.c);
    endHint();
    drag = { ...held, x: e.clientX, y: e.clientY, id: e.pointerId, time: e.timeStamp };
    Object.assign(drag, { dx: 0, dy: 0, moved: false, far: 0 });
    drag.from = held.cards.map((c) => ({ ...positions[c] }));
    drag.grip = { x, y }; // (where the finger has them)
    board.setPointerCapture(e.pointerId);
  });
  // it moves, and the cards with it, once it's far enough to be no tap
  board.addEventListener('pointermove', (e) => {
    if (e.pointerId !== drag?.id) return;
    const dx = (e.clientX - drag.x) / U;
    const dy = (e.clientY - drag.y) / U;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    if (!drag.moved) {
      drag.cards.forEach((c, k) => {
        cardEls[c].classList.add('dragged');
        cardEls[c].style.zIndex = HELD + k;
      });
      const { from, grip } = drag;
      const high = from.at(-1).y - from[0].y + CH;
      if (!Motion.reduced) drag.sway = hang(grip.x - from[0].x, grip.y - from[0].y, high, { x: dx, y: dy });
    }
    Object.assign(drag, { moved: true, dx, dy, far: Math.max(drag.far, Math.hypot(dx, dy) * U) });
    hold();
    swayOn();
  });
  // it's lifted: that was a tap, or the cards are let go over something
  board.addEventListener('pointerup', (e) => {
    if (e.pointerId !== drag?.id) return;
    const d = letGo();
    if (!d.moved) return on.tap(d.src);
    if (d.far < SAME) {
      // it's still where it was: the finger slipped a little in a tap, or picked it up and put it down again
      render(S);
      return e.timeStamp - d.time < TAP ? on.tap(d.src) : undefined;
    }
    last = null; // (it was no tap)
    // the piles it was let go over, the one it covers most first
    const g = layout();
    const x = d.from[0].x + d.dx;
    const y = d.from[0].y + d.dy;
    const piles = S.tab.map((t, i) => ({
      dst: { pile: 'tab', i, j: Math.max(0, t.length - 1) },
      ...(t.length ? positions[top(t)] : g.tab[i]),
    }));
    for (const pile of ['found', 'cell']) g[pile]?.forEach((p, i) => piles.push({ dst: { pile, i }, ...p }));
    if (S.waste.length) piles.push({ dst: { pile: 'waste', i: 0 }, ...positions[top(S.waste)] });
    // how much of a pile it covers
    const covers = (p) => Math.max(0, CW - Math.abs(x - p.x)) * Math.max(0, CH - Math.abs(y - p.y));
    const over = piles
      .filter((p) => covers(p) > 0)
      .sort((a, b) => covers(b) - covers(a))
      .map((p) => p.dst);
    // (nobody has to aim well: a column takes it anywhere above its last card too, and whichever foundation it's let go
    // over, the right one takes it)
    const column = piles.find(
      ({ dst, x: left, y: end }) =>
        dst.pile === 'tab' && Math.abs(x - left) < CW / 2 && y < end && y > g.tab[dst.i].y - CH
    );
    if (column) over.push(column.dst);
    if (over.some((dst) => dst.pile === 'found')) over.push(...S.found.map((_, i) => ({ pile: 'found', i })));
    on.drop(d.src, over);
  });
  // the browser or the device has taken over: the cards go back
  board.addEventListener('pointercancel', (e) => {
    if (e.pointerId === drag?.id) render(S); // (which lets go of it)
  });
}
