// The theme selector: a tile for every theme, with a picture of its scene
// (img/themes/, made by tools/theme-previews.py) and its deck. Picking one shows
// it at once behind the selector, on the scene and the menu's card.
import { Settings } from './storage.js';
import { THEMES, MODES } from '../themes/js/themes.js';
import { artOf, deckColours, backDrawing } from './deck-maker.js';
import { faceSvg } from './card-art.js';
import { whenIdle } from './idle.js';

/** The element with this id. */
const $ = (id) => document.getElementById(id);
const KINDS = { light: 'Light', semi: 'Semi-dark', dark: 'Dark', special: 'Special' };
const ACE = 26; // of spades
const tiles = new Map();
let current = null; // the id of the theme on the screen

/** A theme's tile, without its deck yet (see drawDecks). */
function makeTile(theme, pick) {
  const tile = document.createElement('button');
  tile.className = 'tile';
  tile.dataset.theme = theme.id;
  tile.style.setProperty('--tile-bg', theme.vars.bg);
  tile.innerHTML = `<span class="view"><img alt="" loading="lazy" decoding="async" width="180" height="240"><i></i><i></i></span>`;
  tile.append(theme.englishName);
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
  // a kind we have no name for yet (a new one in Lettersphere) still gets its place
  for (const { id } of MODES) {
    const name = KINDS[id] ?? id;
    const section = document.createElement('section');
    section.innerHTML = `<h3>${name}</h3><div class="tiles"></div>`;
    section.lastChild.append(...THEMES.filter((t) => t.mode === id).map((t) => makeTile(t, pick)));
    const jump = document.createElement('button');
    jump.textContent = name;
    jump.addEventListener('click', () => section.scrollIntoView({ block: 'start' }));
    section.jump = jump;
    $('theme-kinds').append(jump);
    $('theme-list').append(section);
  }
  $('theme-any').addEventListener('click', () => {
    const others = THEMES.filter((t) => t.id !== current);
    pick(others[Math.floor(Math.random() * others.length)].id);
    show('nearest');
  });
  $('dlg-themes').addEventListener('scroll', markKind, { passive: true });
}

// ---------------- the tiles' decks ----------------
let drawnFor = null; // the Light cards setting they're drawn for
let drawn = 0; // how many tiles have theirs
/** Draw the decks on the tiles, until they all have one or enough() says to stop. */
function drawDecks(enough = () => false) {
  const light = Settings.get('lightCards');
  if (drawnFor !== light) {
    drawnFor = light;
    drawn = 0;
  }
  while (drawn < THEMES.length && !enough()) {
    const theme = THEMES[drawn++];
    const [back, ace] = tiles.get(theme.id).querySelectorAll('i');
    const c = deckColours(theme, light);
    back.innerHTML = backDrawing(theme, c);
    ace.style.cssText = `background:${c.face};--card-ink:${c.ink}`;
    ace.innerHTML = faceSvg(ACE, artOf(theme.id));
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
