// The theme selector: a tile for every theme, with a picture of its scene
// (img/themes/, made by tools/theme-previews.py) and its deck. Picking one shows
// it at once behind the selector, on the scene and the menu's card. Each tile has a
// heart, for the player's favorites, and the heart at the top shows only those. In the app from Google Play some have a
// lock too (js/locks.js).
import { Settings } from './storage.js';
import { THEMES, MODES } from '../themes/js/themes.js';
import { artOf, deckColours, backDrawing } from './deck-maker.js';
import { HANDMADE, loadDeck } from './decks.js';
import { faceSvg } from './card-art.js';
import { whenIdle } from './idle.js';
import { tr } from './i18n.js';
import { favorites, like } from './theme-shuffle.js';
import { isOpen } from './locks.js';
import { Motion } from '../themes/js/motion.js';

/** The element with this id. */
const $ = (id) => document.getElementById(id);
const ACE = 26; // of spades
const tiles = new Map();
let current = null; // the id of the theme on the screen
const HEART =
  '<svg viewBox="0 0 24 24"><path d="M12 20.3S3.6 15.5 3.6 9.3A4.7 4.7 0 0 1 12 6.5a4.7 4.7 0 0 1 8.4 2.8c0 6.2-8.4 11-8.4 11Z"/></svg>';

const LOCK =
  '<svg viewBox="0 0 24 24"><path d="M8 11V8a4 4 0 0 1 8 0v3"/><rect x="5.5" y="11" width="13" height="9.5" rx="2.2"/></svg>';

/** An element with a text on it (its key), which changes with the language: see js/i18n.js. */
function named(tag, key) {
  const el = document.createElement(tag);
  el.dataset.i18n = key;
  el.textContent = tr(key);
  return el;
}

/** A theme's tile, without its deck yet (see drawDecks). */
function makeTile(theme, pick) {
  const tile = document.createElement('button');
  tile.className = 'tile';
  tile.dataset.theme = theme.id;
  tile.style.setProperty('--tile-bg', theme.vars.bg);
  tile.innerHTML = `<span class="view"><img alt="" loading="lazy" decoding="async" width="180" height="240"><i></i><i></i></span>`;
  const name = named('span', `theme.${theme.id}`);
  name.id = `name-${theme.id}`;
  tile.append(name);
  const img = tile.querySelector('img');
  // (a new theme may not have a picture yet: its colour shows instead)
  img.onerror = () => img.remove();
  img.src = new URL(`../img/themes/${theme.id}.webp`, import.meta.url).href;
  tile.addEventListener('click', () => pick(theme.id));
  if (!isOpen(theme.id)) {
    const lock = document.createElement('span');
    lock.className = 'lock';
    lock.innerHTML = LOCK;
    tile.append(lock);
    tile.setAttribute('aria-describedby', 'themes-locked'); // (for a screen reader: "Kayak, locked")
  }
  tiles.set(theme.id, tile);
  return tile;
}

/** The heart on a theme's tile. changed() is called after a tap on it. */
function makeHeart({ id }, changed) {
  const heart = document.createElement('button');
  heart.className = 'heart';
  heart.innerHTML = HEART;
  // (for a screen reader it's called "Favorite Forest")
  heart.setAttribute('aria-labelledby', `themes-favorite name-${id}`);
  heart.setAttribute('aria-pressed', favorites().includes(id));
  // a tap gives the theme a heart, or takes it away
  heart.addEventListener('click', () => {
    const on = heart.getAttribute('aria-pressed') !== 'true';
    heart.setAttribute('aria-pressed', on);
    like(id, on);
    changed();
  });
  return heart;
}

/** A theme's place in the list: its tile, with its heart over it. */
function makePlace(theme, pick, changed) {
  const place = document.createElement('div');
  place.className = 'place';
  place.append(makeTile(theme, pick), makeHeart(theme, changed));
  return place;
}

let onlyThose = false; // are only the favorites showing, or on their way?
/** Show only the favorites, or all of the themes. (One that loses its heart meanwhile stays, in case that was a mistake.) */
function showFavorites(on) {
  const hearts = favorites();
  for (const [id, tile] of tiles) tile.parentElement.hidden = on && !hearts.includes(id);
  $('theme-list').classList.toggle('favorites', on);
  $('theme-kinds').hidden = on;
  $('only-favorites').hidden = !on || !hearts.length;
  $('no-favorites').hidden = !on || !!hearts.length;
  $('locked-favorites').hidden = !on || hearts.every(isOpen);
  $('all-themes').classList.toggle('away', on);
  $('theme-hearts').setAttribute('aria-pressed', on);
  const title = $('themes-title');
  title.dataset.i18n = on ? 'themes.favorites' : 'menu.themes';
  title.textContent = tr(title.dataset.i18n);
}

let slides = []; // what's moving while one makes way for the other
let was = null; // where the player was among all of the themes: { top, theme }
/** Stop that, wherever it is. */
function stopSlides() {
  slides.forEach((slide) => slide.cancel());
  slides = [];
}
/**
 * Go to the favorites, or back to all of the themes: one slides away and the other comes in, as if the favorites lay to
 * the right. Going back, the player is where they were, unless another theme was chosen meanwhile.
 */
async function goTo(on) {
  const box = $('dlg-themes');
  onlyThose = on;
  if (on && !$('theme-kinds').hidden) was = { top: box.scrollTop, theme: current };
  $('theme-hearts').setAttribute('aria-pressed', on);
  /** Move everything but the buttons at the top, over this many px. Says when it's done, or false if it was stopped. */
  const slide = (from, to, ms, easing) => {
    // (of the row over the list only what's in it: its background hides the tiles that have scrolled under it)
    const rows = [...$('theme-kinds').children, ...$('only-favorites').children];
    const parts = [$('themes-title'), ...rows, $('no-favorites'), $('locked-favorites'), $('theme-list')];
    const steps = [from, to].map((x) => ({ opacity: x ? 0 : 1, translate: `${x}px 0` }));
    const now = parts.map((part) => part.animate(steps, { duration: ms, easing, fill: 'forwards' }));
    slides.push(...now);
    return Promise.all(now.map((s) => s.finished)).catch(() => false);
  };
  stopSlides();
  const side = on ? 1 : -1;
  if (!Motion.reduced && !(await slide(0, -30 * side, 90, 'ease-in'))) return;
  showFavorites(on);
  box.scrollTop = on || was?.theme !== current ? 0 : was.top;
  if (!on && was?.theme !== current) show('center');
  markKind();
  stopSlides();
  if (!Motion.reduced && (await slide(30 * side, 0, 200, 'cubic-bezier(0.2, 0.8, 0.3, 1)'))) stopSlides();
}
/** The player goes back (the phone's button, or Esc): from the favorites to all of the themes. Says whether there was that to do. */
export function backToThemes() {
  if (!onlyThose) return false;
  goTo(false);
  return true;
}

/**
 * Fill the selector: the kinds of themes and their tiles. pick(id) is called when one is chosen, and changed() when a
 * theme got a heart or lost it.
 */
export function makeSelector(pick, changed) {
  $('theme-hearts').innerHTML = HEART;
  // the heart at the top: only the favorites, or all of them again
  $('theme-hearts').addEventListener('click', () => goTo(!onlyThose));
  // Esc, or a browser's own way back
  $('dlg-themes').addEventListener('cancel', (e) => backToThemes() && e.preventDefault());
  for (const { id } of MODES) {
    const section = document.createElement('section');
    section.innerHTML = '<div class="tiles"></div>';
    section.lastChild.append(...THEMES.filter((t) => t.mode === id).map((t) => makePlace(t, pick, changed)));
    section.prepend(named('h3', `themes.mode.${id}`));
    const jump = named('button', `themes.mode.${id}`);
    jump.addEventListener('click', () => section.scrollIntoView({ block: 'start' }));
    section.jump = jump;
    $('theme-kinds').append(jump);
    $('theme-list').append(section);
  }
  // any of the others (that are showing, and open), for who can't choose
  $('theme-any').addEventListener('click', () => {
    const others = [...tiles].filter(
      ([id, tile]) => id !== current && isOpen(id) && !tile.parentElement.hidden
    );
    if (!others.length) return;
    pick(others[Math.floor(Math.random() * others.length)][0]);
    show('nearest');
  });
  $('dlg-themes').addEventListener('scroll', markKind, { passive: true });
}

// ---------------- the tiles' decks ----------------
let drawnFor = null; // the Light cards setting they're drawn for
let drawn = 0; // how far down the themes the automatic ones are drawn
/** Draw a theme's deck on its tile. */
function drawDeck(theme) {
  const tile = tiles.get(theme.id);
  const [back, ace] = tile.querySelectorAll('i');
  const c = deckColours(theme, Settings.get('lightCards'));
  const art = artOf(theme.id);
  tile.style.setProperty('--card-edge', c.edge);
  back.innerHTML = backDrawing(theme, c);
  ace.style.cssText = `background:${art.paper ?? 'none'} ${c.face};--card-face:${c.face};--card-ink:${c.ink};--card-gold:${c.gold}`;
  ace.innerHTML = faceSvg(ACE, art);
}
// The handmade ones have to be fetched. So they wait until their tile comes into view, or near it while the
// page is quiet: opening the selector is work enough without the decks that can't be seen yet.
const toDraw = new Set(); // the tiles that wait for theirs
const nearby = []; // those near the view
let drawingNearby = false;
/** Fetch a tile's handmade deck and draw it, unless that has been done. */
function drawHandmade(tile) {
  if (!toDraw.delete(tile)) return null;
  seen.unobserve(tile);
  near.unobserve(tile);
  const theme = THEMES.find((t) => t.id === tile.dataset.theme);
  return loadDeck(theme.id).then(() => drawDeck(theme));
}
/** Do so for the tiles near the view, one at a time. */
function drawNearby() {
  if (drawingNearby || !nearby.length) return;
  drawingNearby = true;
  whenIdle(async () => {
    await drawHandmade(nearby.shift());
    drawingNearby = false;
    drawNearby();
  });
}
/** Call found(tiles) with the tiles that come into view, or this far from it. */
const watch = (found, far) =>
  new IntersectionObserver((entries) => found(entries.filter((e) => e.isIntersecting).map((e) => e.target)), {
    root: $('dlg-themes'),
    rootMargin: far,
  });
// the tiles in view get their deck at once, and those near it when the page is quiet
const seen = watch((shown) => shown.forEach(drawHandmade), '0px');
const near = watch((close) => {
  nearby.push(...close);
  drawNearby();
}, '300px 0px');
/** Draw the automatic decks, until they're all there or enough() says to stop. */
function drawDecks(enough = () => false) {
  const light = Settings.get('lightCards');
  if (drawnFor !== light) {
    drawnFor = light;
    drawn = 0;
    for (const [id, tile] of tiles) {
      if (!HANDMADE.has(id)) continue;
      toDraw.add(tile);
      seen.observe(tile);
      near.observe(tile);
    }
  }
  while (drawn < THEMES.length && !enough()) {
    const theme = THEMES[drawn++];
    if (!HANDMADE.has(theme.id)) drawDeck(theme);
  }
}

let drawing = false;
/** Draw them bit by bit while the page is quiet, so the selector opens at once. */
function drawAhead() {
  if (drawing) return;
  drawing = true;
  whenIdle((left) => {
    drawing = false;
    drawDecks(() => left.timeRemaining() < 3);
    if (drawn < THEMES.length) drawAhead();
  });
}

// ---------------- using it ----------------
/** All themes are open now: take their locks away. */
export function takeLocksOff() {
  for (const tile of tiles.values()) {
    tile.querySelector('span.lock')?.remove();
    tile.removeAttribute('aria-describedby');
  }
  $('locked-favorites').hidden = true;
}

/** Light up the kind that's being looked at. */
function markKind() {
  if (onlyThose) return;
  const box = $('dlg-themes');
  const sections = [...$('theme-list').children];
  const line = box.getBoundingClientRect().top + 130;
  const atEnd = box.scrollTop + box.clientHeight >= box.scrollHeight - 2;
  const now =
    atEnd && box.scrollTop
      ? sections.at(-1)
      : (sections.findLast((s) => s.getBoundingClientRect().top <= line) ?? sections[0]);
  for (const s of sections) s.jump.setAttribute('aria-current', s === now);
}

/** Scroll to the current theme's tile. block: where in the selector it should come ('center', or 'nearest' for no further than needed). */
const show = (block) => tiles.get(current).scrollIntoView({ block });

/** This theme (its id) is on the screen now: ring its tile. */
export function markTheme(id) {
  current = id;
  tiles.forEach((tile, t) => tile.setAttribute('aria-pressed', t === id));
  if (drawnFor !== Settings.get('lightCards')) drawAhead();
}

/** Open it at the current theme. */
export function openSelector() {
  drawDecks();
  stopSlides();
  if ($('theme-kinds').hidden) showFavorites(false);
  onlyThose = false;
  $('dlg-themes').showModal();
  show('center');
  tiles.get(current).focus({ preventScroll: true, focusVisible: false });
  markKind();
}
