// The rules of Klondike, with nothing about the screen. A game is a plain
// object (see newState), so saving and undo are just copies of it. Another card
// game would have a file like this one instead.
//
// A card is a number: suit * 13 + (rank - 1). Suits: 0 diamonds, 1 hearts,
// 2 spades, 3 clubs, which is also the order of the foundations.
export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
/** A card's suit: 0 to 3, as said above. */
export const suitOf = (c) => Math.floor(c / 13);
/** A card's rank: 1 (ace) to 13 (king). */
export const rankOf = (c) => (c % 13) + 1;
/** Is it a diamond or a heart? */
export const isRed = (c) => suitOf(c) < 2;
/** The top card of a pile: the last one. */
export const top = (pile) => pile[pile.length - 1];

/** A shuffled deck: the 52 cards in a random order. */
export function newDeck() {
  const d = Array.from({ length: 52 }, (_, i) => i);
  const r = crypto.getRandomValues(new Uint32Array(52));
  for (let i = 51; i > 0; i--) {
    const j = r[i] % (i + 1);
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}

/**
 * A game just dealt from `deck`, before the first move. draw: how many cards are
 * drawn at a time. daily: the date, for a Daily Deal.
 */
export function newState(deck, draw, daily = null) {
  const cards = deck.slice();
  const S = {
    stock: [],
    waste: [],
    found: [[], [], [], []],
    tab: [[], [], [], [], [], [], []],
    up: Array(52).fill(false), // face up?
    fan: 0, // how many drawn cards lie side by side
    draw,
    daily, // the date, for a Daily Deal
    deck: deck.slice(), // to deal the same game again
    seed: Math.floor(Math.random() * 1e9), // how the drawn cards happen to lie
    moves: 0,
    time: 0,
    score: 0,
    paid: {}, // what each card has scored for already
    started: false,
    won: false,
  };
  for (let i = 0; i < 7; i++) for (let j = i; j < 7; j++) S.tab[j].push(cards.pop());
  for (const t of S.tab) S.up[top(t)] = true;
  S.stock = cards;
  return S;
}

// ---------------- moving cards ----------------
// A place cards come from or go to is { pile: 'tab' | 'found' | 'waste', i, j }: i is
// which one of the piles, and j (in a column) the first card that's meant.

/** May card c go on foundation f? (Its own suit's, and it's the next rank up.) */
export const canFound = (S, c, f) => suitOf(c) === f && rankOf(c) === S.found[f].length + 1;
/** May card c go on column i? (On the next rank up in the other colour, or a king in an empty one.) */
export function canTab(S, c, i) {
  const t = S.tab[i];
  if (!t.length) return rankOf(c) === 13;
  const under = top(t);
  return S.up[under] && isRed(under) !== isRed(c) && rankOf(under) === rankOf(c) + 1;
}

/** The cards that move together from src: part of a column, if it's face up, or the top card of another pile. */
export function cardsAt(S, src) {
  if (src.pile === 'tab') return S.up[S.tab[src.i][src.j]] ? S.tab[src.i].slice(src.j) : [];
  const pile = src.pile === 'waste' ? S.waste : S.found[src.i];
  return pile.length ? [top(pile)] : [];
}

/** May the cards at src go to dst? */
export function legal(S, src, dst) {
  const cards = cardsAt(S, src);
  if (!cards.length || (dst.pile === src.pile && dst.i === src.i)) return false;
  if (dst.pile === 'found') return cards.length === 1 && canFound(S, cards[0], dst.i);
  return dst.pile === 'tab' && canTab(S, cards[0], dst.i);
}

/** Where the cards at src go by themselves when they're tapped, or null: a foundation first, then a column. */
export function autoTarget(S, src) {
  const cards = cardsAt(S, src);
  if (!cards.length) return null;
  const c = cards[0];
  if (cards.length === 1 && src.pile !== 'found')
    for (let f = 0; f < 4; f++) if (canFound(S, c, f)) return { pile: 'found', i: f };
  // onto a card first, starting with the next column along
  for (let k = 1; k <= 7; k++) {
    const i = ((src.pile === 'tab' ? src.i : -1) + k + 7) % 7;
    if (src.pile === 'tab' && i === src.i) continue;
    if (S.tab[i].length && canTab(S, c, i)) return { pile: 'tab', i };
  }
  // then an empty column, for a king that isn't at the bottom of one already, or done
  if (src.pile !== 'found' && !(src.pile === 'tab' && src.j === 0))
    for (let i = 0; i < 7; i++) if (!S.tab[i].length && canTab(S, c, i)) return { pile: 'tab', i };
  return null;
}

/** Turn over the next one or three cards of the deck. When it's empty, the drawn cards become the deck again. */
export function drawCards(S) {
  if (S.stock.length) {
    const n = Math.min(S.draw, S.stock.length);
    for (let k = 0; k < n; k++) {
      const c = S.stock.pop();
      S.up[c] = true;
      S.waste.push(c);
    }
    S.fan = n;
  } else {
    while (S.waste.length) {
      const c = S.waste.pop();
      S.up[c] = false;
      S.stock.push(c);
    }
    S.fan = 0;
  }
}

/** Move the cards at src to dst, without asking whether they may. */
export function moveCards(S, src, dst) {
  let cards;
  if (src.pile === 'tab') cards = S.tab[src.i].splice(src.j);
  else if (src.pile === 'waste') {
    cards = [S.waste.pop()];
    S.fan = Math.max(S.waste.length ? 1 : 0, S.fan - 1);
  } else cards = [S.found[src.i].pop()];
  (dst.pile === 'found' ? S.found : S.tab)[dst.i].push(...cards);
}

/** Turn up the cards left on top of the columns, and say which they were. */
export function turnUp(S) {
  const turned = S.tab.filter((t) => t.length && !S.up[top(t)]).map(top);
  turned.forEach((c) => (S.up[c] = true));
  return turned;
}

/**
 * Score a move of `card` from src to dst, which turned up `turned` hidden cards.
 *
 * Points: a card to a foundation 10, from the deck to a column 5, a hidden card
 * turned up 5, and 15 off for taking one back from a foundation. Each card is
 * paid once for each, so moving one back and forth earns nothing.
 */
export function scoreMove(S, src, dst, card, turned) {
  // the points, the first time only
  const once = (key, points) => (S.paid[key] ? 0 : ((S.paid[key] = 1), points));
  let points = turned * 5;
  if (dst.pile === 'found') points += once(`f${card}`, 10);
  else if (src.pile === 'waste') points += once(`t${card}`, 5);
  else if (src.pile === 'found') points -= 15;
  S.score = Math.max(0, S.score + points);
}

/** Is every card on its foundation? */
export const isWon = (S) => S.found.every((f) => f.length === 13);

/**
 * With every card in the columns face up, the moves that finish the game by
 * themselves: a list of { draw: true } or { src, dst }. null when it can't yet.
 */
export function finishPlan(S) {
  if (!S.tab.every((t) => t.every((c) => S.up[c]))) return null;
  const sim = JSON.parse(JSON.stringify(S));
  const steps = [];
  let passes = 0;
  while (!isWon(sim)) {
    let src = null;
    for (let i = 0; i < 7 && !src; i++)
      if (sim.tab[i].length && canFound(sim, top(sim.tab[i]), suitOf(top(sim.tab[i]))))
        src = { pile: 'tab', i, j: sim.tab[i].length - 1 };
    if (!src && sim.waste.length && canFound(sim, top(sim.waste), suitOf(top(sim.waste))))
      src = { pile: 'waste', i: 0 };
    if (src) {
      const dst = { pile: 'found', i: suitOf(cardsAt(sim, src)[0]) };
      steps.push({ src, dst });
      moveCards(sim, src, dst);
      passes = 0;
      continue;
    }
    if (!sim.stock.length && (!sim.waste.length || ++passes > 2)) return null;
    steps.push({ draw: true });
    drawCards(sim);
  }
  return steps;
}
