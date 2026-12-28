// The theme selector: a tile for every theme, with a picture of its scene
// (img/themes/, made by tools/theme-previews.py) and its deck. Picking one shows
// it at once behind the selector, on the scene and the menu's card.
import { Settings } from './storage.js';
import { THEMES, MODES } from '../themes/js/themes.js';
import { artOf, deckColours, backDrawing } from './deck-maker.js';
import { HANDMADE, loadDeck } from './decks.js';
import { faceSvg } from './card-art.js';
import { whenIdle } from './idle.js';
import { tr } from './i18n.js';

/** The element with this id. */
const $ = (id) => document.getElementById(id);
const ACE = 26; // of spades
const tiles = new Map();
let current = null; // the id of the theme on the screen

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
  tile.append(named('span', `theme.${theme.id}`));
  const img = tile.querySelector('img');
  // (a new theme may not have a picture yet: its colour shows instead)
  img.onerror = () => img.remove();
  img.src = new URL(`../img/themes/${theme.id}.webp`, import.meta.url).href;
  tile.addEventListener('click', () => pick(theme.id));
  tiles.set(theme.id, tile);
  return tile;
}

/** Fill the selector: the kinds of themes and their tiles. pick(id) is called when one is chosen. */
export function makeSelector(pick) {
  for (const { id } of MODES) {
    const section = document.createElement('section');
    section.innerHTML = '<div class="tiles"></div>';
    section.lastChild.append(...THEMES.filter((t) => t.mode === id).map((t) => makeTile(t, pick)));
    section.prepend(named('h3', `themes.mode.${id}`));
    const jump = named('button', `themes.mode.${id}`);
    jump.addEventListener('click', () => section.scrollIntoView({ block: 'start' }));
    section.jump = jump;
    $('theme-kinds').append(jump);
    $('theme-list').append(section);
  }
  // any of the others, for who can't choose
  $('theme-any').addEventListener('click', () => {
    const others = THEMES.filter((t) => t.id !== current);
    pick(others[Math.floor(Math.random() * others.length)].id);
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
/** Light up the kind that's being looked at. */
function markKind() {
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
  $('dlg-themes').showModal();
  show('center');
  tiles.get(current).focus({ preventScroll: true, focusVisible: false });
  markKind();
}
