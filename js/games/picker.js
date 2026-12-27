// Choosing a game: a tile for each with its table in small, and below them what the chosen one
// is, what there is to choose for it, and its rules.
import { GAMES } from './index.js';
import { arrange } from './arrange.js';
import { shuffled, suitOf, isRed, CW, CH } from './kit.js';

/** A game's table in small, just dealt: an SVG drawing. */
export function miniature(R) {
  const option = R.option?.first ?? null;
  const S = R.newState(shuffled(R.pack(option), 11), option);
  const g = R.layout({ wide: false, left: false, high: 480, above: 0, below: 46 });
  const cards = arrange(R, S, g).sort((a, b) => a.z - b.z);
  // the empty places too
  const places = [...(g.found ?? []).slice(0, R.ghosts === 'crown' ? 1 : 4), ...(g.cell ?? [])];
  const all = [...cards, ...places];
  const left = Math.min(...all.map((p) => p.x)) - 3;
  const right = Math.max(...all.map((p) => p.x)) + CW + 3;
  const first = Math.min(...all.map((p) => p.y)) - 3;
  const last = Math.max(...all.map((p) => p.y)) + CH + 3;
  // a card's outline
  const rect = (kind, { x, y }) =>
    `<rect class="mini-${kind}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${CW}" height="${CH}" rx="6"/>`;
  const drawn = cards.map((card) => {
    if (card.covered) return '';
    if (!card.up) return rect('down', card);
    // (a dot in its colour is enough at this size)
    const dot = `<circle class="mini-suit${isRed(card.c) ? ' red' : ''}" cx="${(card.x + 12).toFixed(1)}" cy="${(card.y + 11).toFixed(1)}" r="${suitOf(card.c) % 2 ? 6 : 5}"/>`;
    return rect('up', card) + dot;
  });
  return (
    `<svg viewBox="${left} ${first} ${right - left} ${last - first}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">` +
    `${places.map((p) => rect('place', p)).join('')}${drawn.join('')}</svg>`
  );
}

/**
 * Fill the page's places for it. tiles: where the tiles go; choice: where the rest goes. on: what to do when the
 * player chooses something: game(id), option(value), play() and how().
 * Returns show(R, { option, play, note }): the game that's chosen now, what's chosen for it, what its Play button
 * says, and a line about it.
 */
export function makePicker(tiles, choice, on) {
  tiles.className = 'game-tiles';
  for (const R of Object.values(GAMES)) {
    const tile = document.createElement('button');
    tile.className = 'game-tile';
    tile.dataset.pick = R.id;
    tile.innerHTML = `${miniature(R)}<span>${R.name}</span>`;
    tile.addEventListener('click', () => on.game(R.id));
    tiles.append(tile);
  }
  choice.className = 'game-choice';
  choice.innerHTML =
    '<h2></h2><p></p><div class="game-options" role="group"></div>' +
    '<div class="game-buttons"><button>How to play</button><button class="main"></button></div>';
  const [name, about, options, buttons] = choice.children;
  const [how, play] = buttons.children;
  how.addEventListener('click', () => on.how());
  play.addEventListener('click', () => on.play());

  return function show(R, { option, play: label, note }) {
    for (const tile of tiles.children) tile.setAttribute('aria-pressed', tile.dataset.pick === R.id);
    name.textContent = R.name;
    about.textContent = note ?? R.about;
    play.textContent = label;
    options.hidden = !R.option;
    if (!R.option) return;
    options.setAttribute('aria-label', R.option.name);
    options.replaceChildren(
      ...Object.entries(R.option.values).map(([value, text]) => {
        const b = document.createElement('button');
        b.textContent = text;
        b.setAttribute('aria-pressed', Number(value) === option);
        b.addEventListener('click', () => on.option(Number(value)));
        return b;
      })
    );
  };
}
