// The decks. Every theme gets one made from its own colours (js/deck-maker.js),
// new themes included, so this file only holds what's special about a theme's.
//
// A deck's entry can have:
//   pattern   the card back's pattern (a name in PATTERNS, js/card-art.js);
//             without one the theme's id picks it
//   colours   any of face, ink, red, edge, back, line, emblem, instead of the
//             ones worked out
//   hollow    true: hearts and diamonds are drawn as outlines, for themes where
//             colour can't tell the suits apart
//   fixed     true: the deck stays as it is with Light cards on
//   art       { back(colours), pip(suit), court(rank) }: handmade drawings (SVG)
//             to use instead of the shared ones
//   handmade  true: finished by hand. tools/sync-themes.mjs --list names the
//             themes that don't have this yet.

const PATTERN_FOR = {
  waves: 'lagoon seaside reef deep-sea coral treasure lighthouse storm glacier',
  scales: 'plumage dunes canyon swamp temple',
  stars: 'midnight cosmos constellations fireworks winter-lights lantern night-red noir ringworld',
  leaves: 'mint sage forest autumn greenhouse lavender lilac blossom plum meadow sunflower',
  lattice: 'castle library tavern theater porcelain clay daylight dusk stone',
  rays: 'neon volcano ember campfire citrus fairground aurora',
  grid: 'circuit blueprint notebook picnic newspaper neon-blue neon-orange neon-yellow alleycat graphite',
  facets: 'crystal-cave origami prism watercolor clockwork potion-shop glowshrooms contrast mono color-safe',
  rain: 'rainy-window',
};

export const DECKS = {
  // no hue to go by in these two
  mono: { hollow: true },
  'night-red': { hollow: true, fixed: true },
  contrast: { fixed: true, colours: { ink: '#ffffff', red: '#ff7a7a' } },
  // orange and navy are told apart with any kind of colour blindness
  'color-safe': { colours: { red: '#b34a00' } },
};
for (const [pattern, ids] of Object.entries(PATTERN_FOR))
  for (const id of ids.split(' ')) DECKS[id] = { pattern, ...DECKS[id] };
