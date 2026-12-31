// The decks. Every theme gets one made from its own colours (js/deck-maker.js),
// new themes included. The themes in HANDMADE have one drawn by hand as well, each
// in a file of its own, decks/<id>.js, which is fetched when it's needed. Until it's
// here, the theme wears its automatic deck. (All have one now, so that's for new ones,
// and for when one can't be had.)
//
// A deck can have:
//   pattern   the automatic back's pattern (a name in PATTERNS, js/card-art.js);
//             without one the theme's id picks it
//   colours   any of face, ink, red, edge, back, line, emblem and gold, instead of
//             the ones worked out
//   hollow    true: hearts and diamonds are drawn as outlines, for themes where
//             colour can't tell the suits apart
//   fixed     true: the deck stays as it is with Light cards on
//   art       the drawings of a handmade one, as SVG. js/card-art.js says what's in it.
export const HANDMADE = new Set([
  'seaside',
  'blossom',
  'library',
  'reef',
  'midnight',
  'forest',
  'alleycat',
  'blueprint',
  'aurora',
  'lantern',
  'autumn',
  'potion-shop',
  'deep-sea',
  'constellations',
  'crystal-cave',
  'circuit',
  'daylight',
  'glacier',
  'sunflower',
  'porcelain',
  'notebook',
  'dunes',
  'citrus',
  'fairground',
  'swamp',
  'clockwork',
  'temple',
  'volcano',
  'theater',
  'campfire',
  'cosmos',
  'glowshrooms',
  'castle',
  'treasure',
  'neon',
  'neon-blue',
  'neon-orange',
  'neon-yellow',
  'newspaper',
  'prism',
  'winter-lights',
  'mint',
  'coral',
  'meadow',
  'watercolor',
  'lavender',
  'origami',
  'greenhouse',
  'picnic',
  'dusk',
  'sage',
  'clay',
  'lilac',
  'lagoon',
  'stone',
  'storm',
  'plumage',
  'canyon',
  'tavern',
  'graphite',
  'plum',
  'ember',
  'noir',
  'ringworld',
  'rainy-window',
  'lighthouse',
  'fireworks',
  'contrast',
  'mono',
  'color-safe',
  'night-red',
  'airmail',
  'prehistoric',
  'sonata',
  'burrow',
  'needlework',
  'shortwave',
  'museum',
  'embroidery',
  'lava-lamp',
  'pharaoh',
  'blanket-fort',
  'haunted',
  'mardi-gras',
  'night-walk',
  'starboard',
  'portbound',
  'chart-table',
  'kayak',
  'seaside-station',
  'after-the-rain',
  'balloons',
  'popup',
  'bakery',
  'diner',
  'drive-in',
  'emerald-jig',
  'bluegrass',
  'valentine',
]);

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

// (What a handmade deck has goes over this, so hollow and fixed are for both, and these
// colours for the automatic one.)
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

const coming = new Map(); // id -> its handmade deck, on its way or here
/**
 * Fetch a theme's handmade deck, if it has one that isn't here yet. The promise is kept
 * when it's here, or can't be had (then the automatic one stays, and it's tried again
 * another time).
 */
export function loadDeck(id) {
  if (!HANDMADE.has(id)) return Promise.resolve();
  if (!coming.has(id))
    coming.set(
      id,
      import(`../decks/${id}.js`).then(
        (m) => Object.assign((DECKS[id] ??= {}), m.default),
        () => coming.delete(id)
      )
    );
  return coming.get(id);
}
/** Is there nothing to wait for: is its handmade deck here, or has it none? */
export const deckHere = (id) => !HANDMADE.has(id) || !!DECKS[id]?.art;
/** Fetch it and wait for it, but no longer than this (ms). */
export const waitForDeck = (id, ms) =>
  deckHere(id) ? null : Promise.race([loadDeck(id), new Promise((enough) => setTimeout(enough, ms))]);
