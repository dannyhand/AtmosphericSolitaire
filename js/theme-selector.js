// The theme selector: a tile for every theme, with a picture of its scene
// (img/themes/, made by tools/theme-previews.py) and its deck. Picking one shows
// it at once behind the selector, on the scene and the menu's card.
import { Settings } from './storage.js';
import { THEMES, MODES, getTheme } from '../themes/js/themes.js';
import { artOf, deckColours, deckBack } from './deck-maker.js';
import { faceSvg } from './card-art.js';

const $ = (id) => document.getElementById(id);
const KINDS = { light: 'Light', semi: 'Semi-dark', dark: 'Dark', special: 'Special' };
const ACE = 26; // of spades
const tiles = new Map();
let decksFor = null; // the Light cards setting the tiles' decks were made for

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
    const others = THEMES.filter((t) => t.id !== getTheme(Settings.get('theme')).id);
    pick(others[Math.floor(Math.random() * others.length)].id);
    show('nearest');
  });
  $('dlg-themes').addEventListener('scroll', markKind, { passive: true });
}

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

const show = (block) => tiles.get(getTheme(Settings.get('theme')).id).scrollIntoView({ block });

export function markTheme(id) {
  tiles.forEach((tile, t) => tile.setAttribute('aria-pressed', t === id));
}

export function openSelector() {
  const light = Settings.get('lightCards');
  if (decksFor !== light) {
    decksFor = light;
    for (const theme of THEMES) {
      const [back, ace] = tiles.get(theme.id).querySelectorAll('i');
      const c = deckColours(theme, light);
      back.style.backgroundImage = deckBack(theme, c);
      ace.style.cssText = `background:${c.face};--card-ink:${c.ink}`;
      ace.innerHTML = faceSvg(ACE, artOf(theme.id));
    }
  }
  $('dlg-themes').showModal();
  show('center');
  tiles.get(getTheme(Settings.get('theme')).id).focus({ preventScroll: true, focusVisible: false });
  markKind();
}
