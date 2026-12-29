// What the rules of all the games share: the cards, shuffling them, moving them from one
// pile to another, the points, and where piles lie. Nothing here touches the page.
// GAMES.md says what a game's own file has to have.
//
// A game is a plain object, as in js/rules.js, so it can be saved as it is:
//   game, option   which game it is (the id in its file), and what was chosen for it, like Spider's suits
//   tab            the columns, each with its top card last. In a pyramid or a grid: its places, with a card or none
//   down           how many cards of each column are hidden: they're the first ones
//   stock, waste   the deck, face down, and the cards turned over from it
//   cell           the cells of FreeCell and Eight Off, with a card or none
//   found          where cards go when they're done with
//   fan            how many of the drawn cards lie side by side, in the games where they do
//   streak         how many moves there were in a row, in the games where that counts
//   base           the rank that the foundations begin with, in Canfield (elsewhere it's the ace)
//   dealt          how its deck was chosen, once it's on the table (see `suits` in play.js)
// and deck, seed, moves, time, score, paid, daily, started and won, which are what they are in Klondike.
//
// A pile is never changed, only replaced by another. So a copy of a game can share them (see
// copyOf), which keeps undo and the solver light.
//
// A card is a number, as in js/rules.js: suit * 13 + (rank - 1), with 52 more for every further
// copy of the same card. So Spider's eight kings of spades are eight different numbers.

/** The card's picture, whichever copy it is: 0 to 51. */
export const faceOf = (c) => c % 52;
/** A card's suit: 0 diamonds, 1 hearts, 2 spades, 3 clubs. */
export const suitOf = (c) => Math.floor((c % 52) / 13);
/** A card's rank: 1 (ace) to 13 (king). */
export const rankOf = (c) => (c % 13) + 1;
/** Is it a diamond or a heart? */
export const isRed = (c) => c % 52 < 26;
/** The top card of a pile: the last one. */
export const top = (pile) => pile[pile.length - 1];

// ---------------- the deck ----------------
/** The cards of these suits, this many times over, in order. */
export const cardsOf = (suits, times = 1) =>
  Array.from({ length: times }, (_, n) =>
    suits.map((suit) => Array.from({ length: 13 }, (_, r) => n * 52 + suit * 13 + r))
  ).flat(2);
/** One deck of 52, in order. */
export const oneDeck = () => cardsOf([0, 1, 2, 3]);

/** Random numbers (0 to 1) that are the same for the same seed, on every device. (Its name is mulberry32.) */
function randomFrom(seed) {
  // the next number
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** These cards shuffled, always the same way for the same seed. */
export function shuffled(cards, seed) {
  const deck = cards.slice();
  const random = randomFrom(seed);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
/** A seed that's different every time. */
export const anySeed = () => crypto.getRandomValues(new Uint32Array(1))[0];
/** A seed made from a text, always the same for the same text. (Its name is FNV-1a.) */
export function seedOf(text) {
  let h = 2166136261;
  for (let k = 0; k < text.length; k++) h = Math.imul(h ^ text.charCodeAt(k), 16777619);
  return h >>> 0;
}

// ---------------- a new game ----------------
/** A game with all its cards still in the deck. Each game's newState goes on from here. */
export const undealt = (game, deck, option, daily) => ({
  game,
  option,
  tab: [],
  down: [],
  stock: deck.slice(),
  waste: [],
  cell: [],
  found: [],
  daily, // the date, for a Daily Deal
  deck: deck.slice(), // to deal the same game again
  seed: Math.floor(Math.random() * 1e9), // how the drawn cards happen to lie
  moves: 0,
  time: 0,
  score: 0,
  streak: 0,
  paid: {}, // what each card has scored for already
  started: false,
  won: false,
});
/**
 * Deal the columns, row by row, from the top of the deck. sizes: how many cards each column
 * gets. hidden: how many of those lie face down.
 */
export function dealColumns(S, sizes, hidden = sizes.map(() => 0)) {
  const cards = S.stock.slice();
  const tab = empties(sizes.length);
  for (let row = 0; row < Math.max(...sizes); row++)
    sizes.forEach((size, i) => row < size && tab[i].push(cards.pop()));
  Object.assign(S, { tab, down: hidden.slice(), stock: cards });
}
/** This many empty piles. */
export const empties = (n) => Array.from({ length: n }, () => []);

/** A copy of a game, to try something on or to come back to. (It shares the piles, as those never change.) */
export const copyOf = (S) => ({
  ...S,
  tab: S.tab.slice(),
  down: S.down.slice(),
  cell: S.cell.slice(),
  found: S.found.slice(),
  paid: { ...S.paid },
});

/** Are these the cards that a game is played with, each of them once? */
export function isDeck(R, option, cards) {
  // the cards in order, as a text
  const sorted = (list) =>
    list
      .slice()
      .sort((a, b) => a - b)
      .join();
  return Array.isArray(cards) && sorted(cards) === sorted(R.pack(option));
}
/**
 * Can a saved game be gone on with: has it all that a new one has, and every card once? If not, it may be from another
 * version of the game, which kept it in another way.
 */
export function isWhole(R, S) {
  if (!S || (R.option && !R.option.values.includes(S.option))) return false;
  const fresh = R.newState(R.pack(S.option), S.option);
  // what something is: a list (of so many, but for the deck and the cards from it), a number, a text...
  const kind = (v, k) => {
    if (!Array.isArray(v)) return v === null ? 'nothing' : typeof v;
    return ['stock', 'waste'].includes(k) ? 'a list' : `a list of ${v.length}`;
  };
  return (
    Object.keys(fresh).every((k) => fresh[k] === null || kind(S[k], k) === kind(fresh[k], k)) &&
    [...S.tab, ...S.cell, ...S.found].every(Array.isArray) &&
    isDeck(R, S.option, S.deck) &&
    isDeck(R, S.option, [S.stock, S.waste, ...S.tab, ...S.cell, ...S.found].flat())
  );
}

// ---------------- piles ----------------
// A place that cards come from or go to is { pile: 'tab' | 'found' | 'cell' | 'waste', i, j }: i is
// which one of those piles, and j (in a column) the first card that's meant.

/** The pile at a place. */
export const pileAt = (S, { pile, i }) => (pile === 'waste' ? S.waste : S[pile][i]);
/** Put another pile in its place. */
function setPile(S, { pile, i }, cards) {
  if (pile === 'waste') S.waste = cards;
  else S[pile][i] = cards;
}
/** Are these two the same place? */
export const samePlace = (a, b) => a.pile === b.pile && (a.i ?? 0) === (b.i ?? 0);
/** The place of the last card of column i. */
export const endOf = (S, i) => ({ pile: 'tab', i, j: S.tab[i].length - 1 });

/** Move the cards at src to dst, without asking whether they may. */
export function moveCards(S, src, dst) {
  const from = pileAt(S, src);
  const j = src.pile === 'tab' ? src.j : from.length - 1;
  setPile(S, src, from.slice(0, j));
  setPile(S, dst, [...pileAt(S, dst), ...from.slice(j)]);
}
/** Turn over the next card of the deck. */
export function turnNext(S) {
  S.waste = [...S.waste, top(S.stock)];
  S.stock = S.stock.slice(0, -1);
}
/** Turn up the hidden cards that lie on top of a column now, and say which they were. */
export function turnUp(S) {
  const turned = [];
  S.tab.forEach((t, i) => {
    if (!t.length || S.down[i] < t.length) return;
    S.down[i] = t.length - 1;
    turned.push(top(t));
  });
  return turned;
}

/** The number of the first empty column, or -1. */
export const emptyColumn = (S) => S.tab.findIndex((t) => !t.length);
/** The numbers of all columns, starting with the next one after column i and going round. */
export const columnsAfter = (S, i) => S.tab.map((_, k) => (i + 1 + k) % S.tab.length);

// ---------------- making a move ----------------
/**
 * Make a move in a game, { src, dst } or { draw: true } for the deck, with all that follows from it by itself and its points.
 * Returns { moved, turned, gone }: the game after the move itself, without the rest, and which cards turned up or left the
 * table.
 */
export function make(R, S, { src, dst, draw }) {
  const card = draw ? undefined : R.cardsAt(S, src)[0];
  if (draw) R.drawCards(S);
  else R.moveCards(S, src, dst);
  const moved = copyOf(S);
  const { turned, gone } = R.settle(S);
  if (!draw || turned.length || gone.length) R.scoreMove(S, src, dst, card, turned.length, gone);
  S.moves++;
  return { moved, turned, gone };
}
// A game keeps a note of every move, to take them back also when it's gone on with another day. It's a few numbers:
// where the cards came from (which kind of pile, which of those, and from which card on) and where they went, or none
// for the deck.
const KINDS = ['tab', 'found', 'cell', 'waste'];
/** The note of a move. */
export const noteOf = ({ src, dst }) =>
  src ? [KINDS.indexOf(src.pile), src.i ?? 0, src.j ?? 0, KINDS.indexOf(dst.pile), dst.i ?? 0] : [];
/** ...and the move again. */
export const moveOf = ([from, i, j, to, k]) =>
  from === undefined ? { draw: true } : { src: { pile: KINDS[from], i, j }, dst: { pile: KINDS[to], i: k } };
/**
 * Every position that a game went through before the one it's in, by the notes of its moves: they're all made again, from the
 * deal on. None when that doesn't lead to this very position.
 */
export function pastOf(R, S, notes) {
  const past = [];
  try {
    let T = { ...S, ...R.newState(S.deck, S.option, S.daily), seed: S.seed };
    for (const note of notes) {
      past.push(T);
      T = copyOf(T);
      make(R, T, moveOf(note));
    }
    const same = ['stock', 'waste', 'tab', 'down', 'up', 'cell', 'found', 'moves', 'score'];
    return same.every((k) => String(JSON.stringify(T[k])) === String(JSON.stringify(S[k]))) ? past : [];
  } catch {
    return [];
  }
}

// ---------------- one step up or down (Golf, TriPeaks and Black Hole) ----------------
/** Are the ranks of these two next to each other? A king and an ace are too. */
export const nextTo = (a, b) => [1, 12].includes(Math.abs(rankOf(a) - rankOf(b)));
/** Is every column empty? */
export const clearTable = (S) => S.tab.every((t) => !t.length);

// ---------------- columns ----------------
// How cards lie on each other in the columns is different from game to game. What depends on it takes a function that
// says so, `lies`: may card c lie on card `under`? It's one of these three.

/** One lower, in the other colour. */
export const fits = (c, under) => isRed(c) !== isRed(under) && rankOf(under) === rankOf(c) + 1;
/** One lower, in the other colour, and a king goes on an ace. */
export const fitsRound = (c, under) => isRed(c) !== isRed(under) && under % 13 === (c + 1) % 13;
/** One lower, in the same suit. */
export const inSuit = (c, under) => suitOf(c) === suitOf(under) && rankOf(under) === rankOf(c) + 1;
/** Where the run at the end of column i starts: its last cards that lie on each other like that, with none of them hidden. */
export function runStart(S, i, lies) {
  const t = S.tab[i];
  let j = t.length - 1;
  while (j > S.down[i] && lies(t[j], t[j - 1])) j--;
  return j;
}

/**
 * The complete runs, from king to ace in one suit, that lie at the end of a column leave the table, each to a place of its
 * own. Returns their cards, ace first.
 */
export function takeRuns(S) {
  const gone = [];
  S.tab.forEach((t, i) => {
    if (t.length < 13 || rankOf(top(t)) > 1 || t.length - runStart(S, i, inSuit) < 13) return;
    const run = t.slice(-13).reverse();
    S.found[S.found.findIndex((f) => !f.length)] = run;
    S.tab[i] = t.slice(0, -13);
    gone.push(...run);
  });
  return gone;
}

// ---------------- foundations ----------------
// They go up from the ace, each in its suit: 0 to 3 for diamonds, hearts, spades and clubs. With two decks there are
// eight, and 4 to 7 are for the same suits again. (In Canfield they begin with another rank, S.base, and go on from the
// king to the ace.)

/** How many cards are on a foundation when it's card c's turn to go there. */
export const turnOf = (S, c) => (rankOf(c) - (S.base ?? 1) + 13) % 13;
/** The number of the foundation that takes card c now, or -1. */
export function foundFor(S, c) {
  const turn = turnOf(S, c);
  for (let i = suitOf(c); i < S.found.length; i += 4) if (S.found[i].length === turn) return i;
  return -1;
}
/** May card c go on a foundation? */
export const canFound = (S, c) => foundFor(S, c) >= 0;
/** May these cards go on foundation i? Only one at a time, and it has to be the next one of its suit there. */
export const mayFound = (S, cards, i) =>
  cards.length === 1 && i % 4 === suitOf(cards[0]) && S.found[i].length === turnOf(S, cards[0]);
/** Is every card on its foundation? */
export const allFound = (S) => S.found.every((f) => f.length === 13);
/**
 * Is card c of no more use in the columns? That's when all the cards that could lie on it there are done with. Then it can
 * go to its foundation without a second thought. (With two decks it may now and then be better to let the other card like it
 * go first. But without thinking about that, the solver gets further in the same time, and wins more deals.)
 */
export const isSpare = (S, c, lies = fits) => {
  const turn = turnOf(S, c);
  const before = (n) => (n + 12) % 13; // one less, and 12 before 0
  // (what lies on the second one of a suit is always the first one of another, which can go at once)
  return (
    turn === 1 || S.found.every((f, i) => f.length > before(turn) || !lies((i % 4) * 13 + before(c % 13), c))
  );
};
/**
 * The moves to a foundation there are: { src, dst }. Only the first one, if nothing else needs that card. several: does the
 * deck turn over several cards at a time? Then that's never so for a drawn one, as it changes which cards come up after it.
 */
export function toFoundations(S, lies = fits, several = false) {
  const moves = [];
  // the top card of one pile
  const look = (src, pile) => {
    const c = top(pile);
    const i = pile.length ? foundFor(S, c) : -1;
    if (i >= 0) moves.push({ src, dst: { pile: 'found', i } });
    return i >= 0 && isSpare(S, c, lies);
  };
  for (let i = 0; i < S.tab.length; i++) if (look(endOf(S, i), S.tab[i])) return moves.slice(-1);
  for (let i = 0; i < S.cell.length; i++) if (look({ pile: 'cell', i }, S.cell[i])) return moves.slice(-1);
  if (look({ pile: 'waste', i: 0 }, S.waste) && !several) return moves.slice(-1);
  return moves;
}
/**
 * The moves that finish the game when there's nothing left to do but put the cards on the
 * foundations, or null when it isn't that far yet. use: how the deck is used, if it goes round. (Where it doesn't, it has
 * to be empty.)
 */
export function finishPlan(S, use = null) {
  if (S.down.some(Boolean) || allFound(S) || (S.stock.length && !use)) return null;
  const sim = copyOf(S);
  const steps = [];
  let idle = 0; // how often the deck was used since the last card went
  while (!allFound(sim)) {
    const [step] = toFoundations(sim);
    if (step) {
      steps.push(step);
      moveCards(sim, step.src, step.dst);
      idle = 0;
      continue;
    }
    // (once it has gone round twice with nothing for them, it never will have)
    if (!use || idle++ > 2 * (sim.stock.length + sim.waste.length + 1)) return null;
    steps.push({ draw: true });
    use(sim);
  }
  return steps;
}

// ---------------- a deck that goes round ----------------
/**
 * Turn over the next n cards of the deck. When it's empty, the drawn cards become the deck again. times: do that so many
 * times.
 */
export function goRound(S, n, times = 1) {
  const all = [...S.waste, ...S.stock.slice().reverse()];
  let place = S.waste.length;
  for (; times; times--) {
    const next = place < all.length ? Math.min(place + n, all.length) : 0;
    S.fan = Math.max(0, next - place);
    place = next;
  }
  S.waste = all.slice(0, place);
  S.stock = all.slice(place).reverse();
}
/** Move the cards at src to dst, as moveCards does. When it's a drawn card, one less of them lies side by side. */
export function moveDrawn(S, src, dst) {
  moveCards(S, src, dst);
  if (src.pile === 'waste') S.fan = Math.max(S.waste.length ? 1 : 0, S.fan - 1);
}
/**
 * The cards of the deck that can come up, with n of them turned over at a time: [card, how often the deck has to be used
 * until it's the top one]. First come those from here to the end of the deck, then the others of the next time through.
 */
export function comingUp(S, n) {
  const all = [...S.waste, ...S.stock.slice().reverse()];
  const uses = new Map(); // place -> how often
  let used = 0;
  let place = S.waste.length;
  if (place) uses.set(place, 0);
  for (let round = 0; round < 2; round++) {
    while (place < all.length) {
      place = Math.min(place + n, all.length);
      used++;
      if (!uses.has(place)) uses.set(place, used);
    }
    // (and now it's put back)
    place = 0;
    used++;
  }
  return [...uses].map(([at, times]) => [all[at - 1], times]);
}

// ---------------- points ----------------
// The same in every game: 10 for a card that's done with, 5 for a hidden card turned up, and 15
// off for taking a card back from a foundation. A card is paid once, so moving it back and forth
// earns nothing.

/** Add points to the score, which never gets below zero. */
const addPoints = (S, points) => (S.score = Math.max(0, S.score + points));
/** Score a move of `card` from src to dst, which turned up `turned` hidden cards. */
export function scoreMove(S, src, dst, card, turned) {
  let points = turned * 5;
  if (dst.pile === 'found' && !S.paid[card]) {
    S.paid[card] = 1;
    points += 10;
  }
  if (src.pile === 'found') points -= 15;
  addPoints(S, points);
}
/**
 * Score a move that takes cards off the table, in the games where that's all there is to do: 10, and
 * 5 more for each one before it since the deck was last touched. turned: how many hidden cards it
 * turned up.
 */
export function scoreStreak(S, turned = 0) {
  addPoints(S, 10 + 5 * S.streak + 5 * turned);
  S.streak++;
}

// ---------------- short messages ----------------
// The rules know no language. What they have to say is the key of a text in js/i18n/, with what to fill in there:
// ['say.runs', { n: 3 }].

/** What to say about the suits that a move has just completed. before: the game as it was before it. */
export const suitsDone = (S, before) =>
  S.found.flatMap((f, i) => (f.length === 13 && before.found[i].length < 13 ? [[`say.suit.${i % 4}`]] : []));

// ---------------- where the piles lie ----------------
// In points, as in table.js: a card is 44 x 64. A game's layout(space) says where its piles are.
// `space` is what there is: wide (is the screen wide?), left (is the deck to be on the left?), high (the
// screen's height), above and below (what to keep clear at the top, and for the bar).

export const CW = 44;
export const CH = 64;
/** How far from the left the i-th of a row of cards side by side is. */
export const col = (i) => 3 + i * 45;
/** A list of n places: where(i) says where the i-th one is. */
export const places = (n, where) => Array.from({ length: n }, (_, i) => where(i));
/** Where the first row lies: a little lower on a high screen, and clear of a phone's own status bar. */
export const firstRow = ({ wide, high, above }) =>
  wide ? 8 + above : Math.max(8 + Math.min(28, Math.max(0, (high - 480) * 0.12)), 4 + above);
/** The same for a game that needs only `size` points of height: further down, where a thumb gets to it. */
export function lowerRow(space, size) {
  const y = firstRow(space);
  const over = space.high - space.below - y - size;
  return y + Math.max(0, over * (space.wide ? 0.4 : 0.3));
}
/**
 * The deck spread out, and the pile beside it, in the middle of the board. y: how far down. cards: how
 * many the deck has at first; apart: how far apart they lie.
 */
export function deckAndPile({ left }, width, y, { cards, apart }) {
  const spread = (cards - 1) * apart;
  const start = (width - spread - 2 * CW - 12) / 2;
  return left
    ? { stock: { x: start + 12 + CW + spread, y, dx: -apart }, waste: { x: start, y } }
    : { stock: { x: start, y, dx: apart }, waste: { x: start + spread + CW + 12, y } };
}

// ---------------- for the solver (js/games/solver.js) ----------------
/**
 * How much there is still to sort out before every card is on its foundation: the lower the better.
 * (For the games like FreeCell and Yukon. It doesn't look at hidden cards.) lies: how they lie on each other in the columns.
 */
export function disorder(S, lies = fits) {
  let far = 0;
  for (const f of S.found) far += 13 - f.length;
  S.tab.forEach((t, i) => {
    if (!t.length) return (far -= 3);
    far += S.down[i] * 4;
    let lowest = 14; // of the cards so far
    for (let j = S.down[i]; j < t.length; j++) {
      const r = rankOf(t[j]);
      if (j > S.down[i] && !lies(t[j], t[j - 1])) far++;
      // it lies on one that's needed sooner
      if (r > lowest) far++;
      else lowest = r;
      // the next one that its foundation needs: what lies on it is in the way
      if (canFound(S, t[j])) far += (t.length - 1 - j) * 0.5;
    }
  });
  return far;
}
/** Stir a number into a hash. */
function stir(h, v) {
  const x = Math.imul(h ^ v, 0x9e3779b1);
  return x ^ (x >>> 15);
}
/**
 * A number that stands for a position, to know it again. The order of the columns and of the cells makes no difference,
 * nor does which of two identical cards is where. What does make one:
 *
 * - also: a list of numbers, for whatever isn't seen otherwise. The drawn cards are, as they're those that aren't anywhere
 *   else, but not when there are two decks.
 * - deck: how far the game is through its deck.
 * - onto: how many columns the deck still deals cards to. It matters which of those is where.
 *
 * (Two positions can get the same number, but that's less than one in a million searches.)
 */
export function keyOf(S, also = [], deck = S.stock.length, onto = 0) {
  let a = deck;
  let b = ~a;
  // a pile, in the order it's in. (cards: is it one? The other numbers are taken as they are)
  const add = (pile, kind, cards = true) => {
    let x = kind;
    let y = ~kind;
    for (const c of pile) {
      const v = cards ? faceOf(c) : c;
      x = stir(x, v + 1);
      y = stir(y, v + 99);
    }
    a = (a + stir(x, 11)) | 0;
    b = (b + stir(y, 12)) | 0;
  };
  S.tab.forEach((t, i) => add(t, S.down[i] + 1 + (i < onto ? 4000 + 100 * i : 0)));
  for (const c of S.cell) add(c, 1000);
  S.found.forEach((f, i) => add([f.length], 2000 + (i % 4))); // (which of two foundations of a suit it is doesn't matter)
  add(also, 3000, false);
  return (a >>> 0) * 2097152 + (b >>> 11);
}
