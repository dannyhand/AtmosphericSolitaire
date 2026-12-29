// A game's table in small, for the picker and Help.
import { arrange } from './arrange.js';
import { shuffled, suitOf, isRed, CW, CH } from './kit.js';

const drawings = new Map(); // of each game, once it's drawn: Help shows them twice, and the picker too
/** A game's table just after the deal: an SVG drawing. (Its colours are in css/games.css.) */
export function miniature(R) {
  if (!drawings.has(R)) drawings.set(R, draw(R));
  return drawings.get(R);
}
/** Draw it. */
function draw(R) {
  const option = R.option?.first ?? null;
  const S = R.newState(shuffled(R.pack(option), 11), option);
  const g = R.layout({ wide: false, left: false, high: 480, above: 0, below: 46 });
  const cards = arrange(R, S, g).sort((a, b) => a.z - b.z);
  // the empty places too
  const places = [...(R.ghosts === 'crown' ? g.found.slice(0, 1) : (g.found ?? [])), ...(g.cell ?? [])];
  const all = [...cards, ...places];
  const left = Math.min(...all.map((p) => p.x)) - 3;
  const right = Math.max(...all.map((p) => p.x)) + CW + 3;
  const first = Math.min(...all.map((p) => p.y)) - 3;
  const last = Math.max(...all.map((p) => p.y)) + CH + 3;
  // a card's outline
  const rect = (kind, { x, y }) =>
    `<rect class="mini-${kind}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${CW}" height="${CH}" rx="6"/>`;
  // (as large as fits between the columns beside it)
  const hole = g.hole
    ? `<circle class="mini-hole" cx="${g.hole.x + CW / 2}" cy="${(g.hole.y + CH / 2).toFixed(1)}" r="45"/>`
    : '';
  const drawn = cards.map((card) => {
    if (card.covered) return '';
    if (!card.up) return rect('down', card);
    // (a dot in its colour is enough at this size)
    const dot = `<circle class="mini-suit${isRed(card.c) ? ' red' : ''}" cx="${(card.x + 12).toFixed(1)}" cy="${(card.y + 11).toFixed(1)}" r="${suitOf(card.c) % 2 ? 6 : 5}"/>`;
    return rect('up', card) + dot;
  });
  return (
    `<svg class="mini" viewBox="${left} ${first} ${right - left} ${last - first}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">` +
    `${hole}${places.map((p) => rect('place', p)).join('')}${drawn.join('')}</svg>`
  );
}
