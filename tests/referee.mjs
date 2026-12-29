// A referee: the rules of all the games a second time, written from what Help tells the players (js/i18n/en-US.js) and
// from how these games are played everywhere, without a look at js/games/. tests/games.mjs plays thousands of games and
// lets both of them decide about everything. So a mistake in one of them shows, as the other hasn't made the same one.
//
// Don't copy anything from js/games/ to here, or the other way round. When the rules of a game change, change what Help
// says, and then this, from that.
//
// It sees a game as a table: { columns, hidden, deck, pile, cells, done, score, chain, paid }. Each pile is a list of cards,
// with the top one last. hidden: how many cards of each column lie face down. pile: the cards turned over from the deck.
// done: the places for cards that are done with. chain: how many moves there were in a row without the deck. paid: what has
// earned its points already. (Canfield has `first` too: the rank that its foundations begin with. Its pile of 13 is a fifth
// column.) A place on it is { pile, i, j } as in the game: 'tab' (a column, from its card j on), 'found', 'cell' or 'waste'.

// ---------------- cards ----------------
/** What a card is: its rank (1 for an ace to 13), its suit (diamonds, hearts, spades or clubs) and whether it's red. */
function look(card) {
  let rest = card;
  while (rest >= 52) rest -= 52; // (from the second deck, or a later one)
  const suit = ['diamonds', 'hearts', 'spades', 'clubs'][Math.trunc(rest / 13)];
  return { rank: (rest % 13) + 1, suit, red: ['diamonds', 'hearts'].includes(suit) };
}
const SUITS = ['diamonds', 'hearts', 'spades', 'clubs']; // whose foundation is where
/** The last of a list. */
const last = (list) => list[list.length - 1];
/** Is card a one lower than card b? */
const oneLower = (a, b) => look(a).rank + 1 === look(b).rank;
/** Is it one lower, and red on black or black on red? */
const inTurns = (a, b) => oneLower(a, b) && look(a).red !== look(b).red;
/** Is it one lower, and of the same suit? */
const inSuit = (a, b) => oneLower(a, b) && look(a).suit === look(b).suit;
/** Is it red on black or black on red, and one lower or a king on an ace? */
const inTurnsRound = (a, b) =>
  look(a).red !== look(b).red && (oneLower(a, b) || (look(a).rank === 13 && look(b).rank === 1));
/** Does each of these cards lie on the one before it as it should? how: one of the four above. */
const inOrder = (cards, how) => cards.every((card, k) => k === 0 || how(card, cards[k - 1]));
/** Is one of these two a step up or down from the other? The ace is next to the 2, and to the king. */
const isStep = (a, b) => {
  const ranks = [look(a).rank, look(b).rank];
  return Math.max(...ranks) - Math.min(...ranks) === 1 || (ranks.includes(1) && ranks.includes(13));
};

// ---------------- the table ----------------
/** So many empty places. */
const places = (n) => Array.from({ length: n }, () => []);
/** Deal the deck, row by row, onto columns of these sizes. hidden: how many cards of each lie face down. */
function deal(cards, sizes, hidden, { cells = 0, done = 0 } = {}) {
  const deck = [...cards];
  const columns = places(sizes.length);
  for (let row = 0; row < 52; row++)
    for (let i = 0; i < sizes.length; i++) if (sizes[i] > row) columns[i].push(deck.pop());
  const table = { columns, hidden, deck, pile: [], cells: places(cells), done: places(done) };
  return { ...table, score: 0, chain: 0, paid: [] };
}
/** The same table again, to change it. */
const copy = (t) => structuredClone(t);
/** The list of cards that lie at a place. */
const listAt = (t, { pile, i }) =>
  pile === 'waste' ? t.pile : { tab: t.columns, found: t.done, cell: t.cells }[pile][i];
/** The cards that come along when one is picked up: from a column all that lie on it too. None that's face down. */
function lifted(t, from) {
  const list = listAt(t, from);
  if (from.pile !== 'tab') return list.slice(-1);
  return from.j < t.hidden[from.i] ? [] : list.slice(from.j);
}
/** Is it the same pile? (There's only one of those from the deck.) */
const isSame = (a, b) => a.pile === b.pile && (a.pile === 'waste' || a.i === b.i);
/** Turn up the cards that lie face down with nothing on them any more, and say how many. */
function turnUp(t) {
  let n = 0;
  t.columns.forEach((column, i) => {
    if (column.length === 0 || column.length > t.hidden[i]) return;
    t.hidden[i] = column.length - 1;
    n++;
  });
  return n;
}
/** Points for the next in a row of moves: 10, then 15, then 20, and so on. */
const forChain = (t) => 10 + 5 * t.chain++;
/** Points that a card earns only once. what: what for. */
function once(t, what, points) {
  if (t.paid.includes(what)) return 0;
  t.paid.push(what);
  return points;
}
/** Give the columns a card each, from the deck. */
const dealRow = (t) => t.columns.forEach((column) => t.deck.length && column.push(t.deck.pop()));

// ---------------- what several games share ----------------
/**
 * May these cards go on foundation i? One at a time, from ace to king, each in its own suit. With two decks there are two for
 * each suit. In Canfield they all begin with the same other rank, and an ace comes after a king.
 */
function isNext(t, cards, i) {
  if (cards.length !== 1 || t.done[i].length === 13) return false;
  const { rank, suit } = look(cards[0]);
  let due = t.first ?? 1;
  for (let k = 0; k < t.done[i].length; k++) due = due === 13 ? 1 : due + 1;
  return rank === due && suit === [...SUITS, ...SUITS][i];
}
/** Is every card on its foundation? */
const allSorted = (t) => t.done.every((pile) => pile.length === 13);
/** Points for a move in a game with foundations: 10 for a card that gets there the first time, and 15 off for taking one back. */
const forFoundation = (t, from, to, card) =>
  (to.pile === 'found' ? once(t, `${card} done`, 10) : 0) - (from.pile === 'found' ? 15 : 0);

/** Say which suits a move has completed. */
const newSuits = (before, after) =>
  after.done.flatMap((pile, i) =>
    before.done[i].length < 13 && pile.length === 13
      ? [[`say.suit.${SUITS.indexOf(look(pile[0]).suit)}`]]
      : []
  );
/** Say how many of something are still to go (after) when a move has made them fewer, but not when it was the last. */
function toGo(text, before, after) {
  return after > 0 && after < before ? [[text, { n: after }]] : [];
}
/** How many of these piles have cards. */
const filled = (piles) => piles.filter((pile) => pile.length > 0).length;

/** Which places lie on each other, from rows of cards: rows[r] says how far from the left its cards are, in cards. */
function whatLiesOn(rows) {
  const all = rows.flatMap((row, r) => row.map((x) => ({ x, r })));
  // (a card lies on those of the row above that it covers half of)
  return all.map(({ x, r }) =>
    all.flatMap((other, k) => (other.r === r + 1 && Math.abs(other.x - x) === 0.5 ? [k] : []))
  );
}
/** A row of n cards, the first of them this far from the left. */
const row = (n, from) => Array.from({ length: n }, (_, k) => from + k);
const PEAKS = whatLiesOn([[1.5, 4.5, 7.5], [1, 2, 4, 5, 7, 8], row(9, 0.5), row(10, 0)]);
const PYRAMID = whatLiesOn([1, 2, 3, 4, 5, 6, 7].map((n) => row(n, (7 - n) / 2)));

/** Is there anything left of the deck? */
const hasDeck = (t) => t.deck.length > 0;
/** Turn over the next card of the deck. */
const turnOver = (t) => t.pile.push(t.deck.pop());
/** Is every column empty? */
const isClear = (t) => t.columns.flat().length === 0;

// ---------------- the games ----------------
// What each has: deal (a new table from a deck), may (may these cards go from here to there?), points (for a move that turned
// up so many cards and completed so many runs), won, and with a deck mayDraw and draw. pairs: do two cards go together? runs:
// do complete ones leave the table? follow: what else follows from a move by itself. news: what's said about a move, from the
// tables before and after it, as the key of a text and what to fill in.
const GAMES = {
  /** Seven columns, four foundations, and a deck that goes through as often as you like. */
  klondike: (perDraw) => ({
    /** One to seven cards in a column, with the last one of each face up. */
    deal: (cards) => deal(cards, [1, 2, 3, 4, 5, 6, 7], [0, 1, 2, 3, 4, 5, 6], { done: 4 }),
    /** One card to its foundation. Cards in order go on one that's higher and of the other colour, and a king to an empty column. */
    may(t, cards, from, to) {
      if (to.pile === 'found') return from.pile !== 'found' && isNext(t, cards, to.i);
      if (to.pile !== 'tab' || !inOrder(cards, inTurns)) return false;
      const under = last(t.columns[to.i]);
      return under === undefined ? look(cards[0]).rank === 13 : inTurns(cards[0], under);
    },
    /** 5 for a hidden card that turns up, and 5 for a card of the deck in a column, besides those for foundations. */
    points: (t, from, to, card, turned) =>
      5 * turned +
      forFoundation(t, from, to, card) +
      (from.pile === 'waste' && to.pile === 'tab' ? once(t, `${card} placed`, 5) : 0),
    /** As long as there's a card in it or beside it. */
    mayDraw: (t) => hasDeck(t) || t.pile.length > 0,
    /** One card or three. When there are none left, all of them go back. */
    draw(t) {
      const before = t.pile.length;
      if (!hasDeck(t)) [t.deck, t.pile] = [t.pile.reverse(), []];
      else for (let k = 0; k < perDraw && hasDeck(t); k++) turnOver(t);
      t.drawn = t.pile.slice(before);
    },
    /** Those that were drawn together lie side by side. When they're gone, the card before them shows by itself. */
    side: (t) => Math.max(1, (t.drawn ?? []).filter((card) => t.pile.includes(card)).length),
    won: allSorted,
    news: newSuits,
  }),
  /** Klondike with two decks: nine columns, eight foundations, and one card at a time from the deck. */
  'double-klondike': () => ({
    ...GAMES.klondike(1),
    /** One to nine cards in a column, with the last one of each face up. */
    deal: (cards) => deal(cards, [1, 2, 3, 4, 5, 6, 7, 8, 9], [0, 1, 2, 3, 4, 5, 6, 7, 8], { done: 8 }),
    /** (There's only ever one to see.) */
    side: () => null,
  }),
  /** Ten columns, eight runs to complete, and a deck that gives each column a card. */
  spider: () => ({
    runs: true,
    /** 54 cards, with the last one of each column face up. */
    deal: (cards) => deal(cards, [6, 6, 6, 6, 5, 5, 5, 5, 5, 5], [5, 5, 5, 5, 4, 4, 4, 4, 4, 4], { done: 8 }),
    /** Cards in order and of one suit go on any card that's one higher, and to an empty column. */
    may(t, cards, from, to) {
      if (from.pile !== 'tab' || to.pile !== 'tab' || !inOrder(cards, inSuit)) return false;
      const under = last(t.columns[to.i]);
      return under === undefined || oneLower(cards[0], under);
    },
    /** 5 for a hidden card that turns up, and 130 for a complete run. */
    points: (t, from, to, card, turned, runs) => 5 * turned + 130 * runs,
    /** Not while a column is empty, unless there are too few cards to fill them all. */
    mayDraw: (t) => hasDeck(t) && (t.columns.every((c) => c.length > 0) || t.columns.flat().length < 10),
    draw: dealRow,
    /** Are all eight runs complete? */
    won: (t) => t.done.every((run) => run.length === 13),
    /** (Seven of them, after the first.) */
    news: (before, after) => toGo('say.runs', 8 - filled(before.done), 8 - filled(after.done)),
  }),
  /** Eight columns with every card face up, four cells and four foundations. */
  freecell: () => ({
    /** Seven cards in the first four columns, and six in the others. */
    deal: (cards) => deal(cards, [7, 7, 7, 7, 6, 6, 6, 6], Array(8).fill(0), { cells: 4, done: 4 }),
    /** Like in Klondike, but any card may go to an empty column, or a cell, and there has to be room for cards that go together. */
    may(t, cards, from, to) {
      // as many as could go one by one: one and one more for each empty cell, and twice that for each empty column on the way
      let most = 1 + t.cells.filter((cell) => cell.length === 0).length;
      t.columns.forEach((column, i) => {
        if (column.length === 0 && !(to.pile === 'tab' && to.i === i)) most *= 2;
      });
      if (cards.length > most || !inOrder(cards, inTurns)) return false;
      if (to.pile === 'found') return isNext(t, cards, to.i);
      if (to.pile === 'cell') return cards.length === 1 && t.cells[to.i].length === 0;
      const under = last(listAt(t, to));
      return to.pile === 'tab' && (under === undefined || inTurns(cards[0], under));
    },
    points: forFoundation,
    won: allSorted,
    news: newSuits,
  }),
  /** FreeCell with eight cells, but in suit, and with only kings for an empty column. */
  'eight-off': () => ({
    /** Six cards in each of the eight columns, and the last four in cells. */
    deal(cards) {
      const t = deal(cards, Array(8).fill(6), Array(8).fill(0), { cells: 8, done: 4 });
      while (hasDeck(t)) t.cells.find((cell) => cell.length === 0).push(t.deck.pop());
      return t;
    },
    /** Cards in order go together if there are enough empty cells: one more than there are of those. */
    may(t, cards, from, to) {
      const empty = t.cells.filter((cell) => cell.length === 0).length;
      if (cards.length > empty + 1 || !inOrder(cards, inSuit)) return false;
      if (to.pile === 'found') return isNext(t, cards, to.i);
      if (to.pile === 'cell') return cards.length === 1 && t.cells[to.i].length === 0;
      const under = last(listAt(t, to));
      return (
        to.pile === 'tab' && (under === undefined ? look(cards[0]).rank === 13 : inSuit(cards[0], under))
      );
    },
    points: forFoundation,
    won: allSorted,
    news: newSuits,
  }),
  /** Klondike without a deck, in which any card that's face up moves with all that lies on it. */
  yukon: () => ({
    /** One card in the first column, and five face up in all the others, on one more hidden card in each. */
    deal: (cards) => deal(cards, [1, 6, 7, 8, 9, 10, 11], [0, 1, 2, 3, 4, 5, 6], { done: 4 }),
    /** As in Klondike, only that the cards needn't be in order. */
    may(t, cards, from, to) {
      if (to.pile === 'found') return isNext(t, cards, to.i);
      const under = last(listAt(t, to));
      return (
        to.pile === 'tab' && (under === undefined ? look(cards[0]).rank === 13 : inTurns(cards[0], under))
      );
    },
    /** 5 for a hidden card that turns up, besides those for foundations. */
    points: (t, from, to, card, turned) => 5 * turned + forFoundation(t, from, to, card),
    won: allSorted,
    news: newSuits,
  }),
  /** Yukon, but a card only goes on the next one of its own suit. */
  russian: () => ({
    ...GAMES.yukon(),
    /** Any cards that lie on each other, to the next one of the first one's suit. A king goes to an empty column. */
    may(t, cards, from, to) {
      if (to.pile === 'found') return isNext(t, cards, to.i);
      if (to.pile !== 'tab') return false;
      const under = last(t.columns[to.i]);
      return under === undefined ? look(cards[0]).rank === 13 : inSuit(cards[0], under);
    },
  }),
  /** Seven columns, four runs to complete, and any card that's face up moves with all that lies on it. */
  scorpion: () => ({
    runs: true,
    /** Seven cards in each column. In the first four of them, three lie face down. */
    deal: (cards) => deal(cards, Array(7).fill(7), [3, 3, 3, 3, 0, 0, 0], { done: 4 }),
    /** Onto the next card of the same suit, or to an empty column. */
    may(t, cards, from, to) {
      if (from.pile !== 'tab' || to.pile !== 'tab') return false;
      const under = last(t.columns[to.i]);
      return under === undefined || inSuit(cards[0], under);
    },
    /** 5 for a hidden card that turns up, and 130 for a complete run. */
    points: (t, from, to, card, turned, runs) => 5 * turned + 130 * runs,
    /** (Whenever one likes.) */
    mayDraw: hasDeck,
    /** (It has three cards, so they go to the first three columns.) */
    draw: dealRow,
    /** Are all four runs complete? */
    won: (t) => t.done.every((run) => run.length === 13),
    /** (Three of them, after the first.) */
    news: (before, after) => toGo('say.runs', 4 - filled(before.done), 4 - filled(after.done)),
  }),
  /** Two decks, ten columns with every card face up, eight foundations, and a deck that goes through once. */
  'forty-thieves': () => ({
    /** Four cards in each column. */
    deal: (cards) => deal(cards, Array(10).fill(4), Array(10).fill(0), { done: 8 }),
    /** Cards in order and of one suit go together, on the next one of that suit or to an empty column. */
    may(t, cards, from, to) {
      if (to.pile === 'found') return from.pile !== 'found' && isNext(t, cards, to.i);
      if (to.pile !== 'tab' || !inOrder(cards, inSuit)) return false;
      const under = last(t.columns[to.i]);
      return under === undefined || inSuit(cards[0], under);
    },
    points: forFoundation,
    mayDraw: hasDeck,
    draw: turnOver,
    won: allSorted,
    news: newSuits,
  }),
  /** Four columns, a pile of 13 cards, and foundations that begin with any rank. Three cards at a time from the deck. */
  canfield: () => ({
    ...GAMES.klondike(3),
    /** The first card begins a foundation. Then one in each column, and 13 in the pile, with only the last one face up. */
    deal(cards) {
      const rest = [...cards];
      const card = rest.pop();
      const t = deal(rest, [1, 1, 1, 1, 13], [0, 0, 0, 0, 12], { done: 4 });
      t.done[SUITS.indexOf(look(card).suit)].push(card);
      return { ...t, first: look(card).rank };
    },
    /** As in Klondike, but a king goes on an ace, and any card to an empty column. None go to the pile. */
    may(t, cards, from, to) {
      if (to.pile === 'found') return isNext(t, cards, to.i);
      if (to.pile !== 'tab' || to.i === 4 || !inOrder(cards, inTurnsRound)) return false;
      const under = last(t.columns[to.i]);
      return under === undefined || inTurnsRound(cards[0], under);
    },
    /** 5 for a hidden card that turns up, besides those for foundations. */
    points: (t, from, to, card, turned) => 5 * turned + forFoundation(t, from, to, card),
    /** The pile's top card goes to an empty column. */
    follow(t) {
      const [pile] = t.columns.slice(4);
      for (const column of t.columns.slice(0, 4))
        if (column.length === 0 && pile.length > 0) column.push(pile.pop());
    },
  }),
  /** Three peaks, from which cards go to the pile one step up or down at a time. */
  tripeaks: () => ({
    /** Four rows of 3, 6, 9 and 10 cards, with the last one face up, and a card to begin the pile. */
    deal(cards) {
      const t = deal(cards, Array(28).fill(1), [...Array(18).fill(1), ...Array(10).fill(0)]);
      turnOver(t);
      return t;
    },
    /** A card with nothing on it goes to the pile, when it's a step up or down. */
    may: (t, cards, from, to) =>
      from.pile === 'tab' &&
      to.pile === 'waste' &&
      PEAKS[from.i].every((k) => t.columns[k].length === 0) &&
      isStep(cards[0], last(t.pile)),
    /** Cards turn up as soon as nothing lies on them. */
    turnUp: (t) =>
      t.hidden.reduce((n, hidden, i) => {
        if (!hidden || PEAKS[i].some((k) => t.columns[k].length > 0)) return n;
        t.hidden[i] = 0;
        return n + 1;
      }, 0),
    /** 5 for a hidden card that turns up, and 50 for the top of a peak, besides those for a chain. */
    points: (t, from, to, card, turned) => forChain(t) + 5 * turned + (from.i < 3 ? 50 : 0),
    mayDraw: hasDeck,
    draw: turnOver,
    won: isClear,
    /** (The tops of the peaks are the first three places.) */
    news: (before, after) =>
      toGo('say.peaks', filled(before.columns.slice(0, 3)), filled(after.columns.slice(0, 3))),
  }),
  /** Pairs that make 13. A card can go with the one it lies on, and the deck goes through as often as you like. */
  pyramid: () => ({
    pairs: true,
    /** Rows of one to seven cards, all of them face up. */
    deal: (cards) => deal(cards, Array(28).fill(1), Array(28).fill(0), { done: 1 }),
    /** Two cards with nothing on them, or only each other, that make 13. A king goes by itself. */
    may(t, cards, from, to) {
      // does nothing but the card at `but` lie on the one at this place?
      const free = ({ pile, i }, but) =>
        pile === 'waste' ||
        (pile === 'tab' &&
          PYRAMID[i].every((k) => t.columns[k].length === 0 || (but?.pile === 'tab' && but.i === k)));
      if (!free(from)) return false;
      if (to.pile === 'found') return look(cards[0]).rank === 13;
      const mate = last(listAt(t, to));
      return mate !== undefined && look(cards[0]).rank + look(mate).rank === 13 && free(to, from);
    },
    points: forChain,
    /** As long as there's a card in it or beside it. */
    mayDraw: (t) => hasDeck(t) || t.pile.length > 0,
    /** One card. When there are none left, all of them go back. */
    draw(t) {
      if (hasDeck(t)) turnOver(t);
      else [t.deck, t.pile] = [t.pile.reverse(), []];
    },
    won: isClear,
  }),
  /** Seven columns, from whose ends cards go to the pile one step up or down at a time. */
  golf: () => ({
    /** Five cards in each column, all of them face up, and a card to begin the pile. */
    deal(cards) {
      const t = deal(cards, Array(7).fill(5), Array(7).fill(0));
      turnOver(t);
      return t;
    },
    /** The last card of a column goes to the pile, when it's a step up or down. */
    may: (t, cards, from, to) =>
      from.pile === 'tab' && to.pile === 'waste' && cards.length === 1 && isStep(cards[0], last(t.pile)),
    points: forChain,
    mayDraw: hasDeck,
    draw: turnOver,
    won: isClear,
    /** (Not until there are only three.) */
    news: (before, after) =>
      filled(after.columns) > 3 ? [] : toGo('say.columns', filled(before.columns), filled(after.columns)),
  }),
  /** Cards that go into a hole one step up or down at a time, beginning with the ace of spades. There's no deck. */
  'black-hole': () => ({
    /** The ace of spades lies in the hole, and the others in 17 groups of three, all of them face up. */
    deal(cards) {
      // is it the ace of spades?
      const isFirst = (card) => look(card).rank === 1 && look(card).suit === 'spades';
      const rest = cards.filter((card) => !isFirst(card));
      return { ...deal(rest, Array(17).fill(3), Array(17).fill(0)), pile: cards.filter(isFirst) };
    },
    /** A card that nothing lies on goes there, when it's a step up or down. */
    may: (t, cards, from, to) =>
      from.pile === 'tab' && to.pile === 'waste' && cards.length === 1 && isStep(cards[0], last(t.pile)),
    /** 10 for every card. */
    points: () => 10,
    won: isClear,
  }),
  /** A square of cards, from which pairs of the same rank go that touch. The deck closes the gaps. */
  'monte-carlo': () => ({
    pairs: true,
    /** Five rows of five cards. */
    deal: (cards) => deal(cards, Array(25).fill(1), Array(25).fill(0), { done: 1 }),
    /** Two cards of the same rank whose places touch, also corner to corner. */
    may(t, cards, from, to) {
      if (from.pile !== 'tab' || to.pile !== 'tab' || t.columns[to.i].length === 0) return false;
      const [a, b] = [from.i, to.i].map((i) => ({ x: i % 5, y: Math.trunc(i / 5) }));
      const touch = Math.abs(a.x - b.x) <= 1 && Math.abs(a.y - b.y) <= 1;
      return touch && look(cards[0]).rank === look(t.columns[to.i][0]).rank;
    },
    points: forChain,
    /** Only when that changes anything: there's a gap, and a card that comes after it or out of the deck. */
    mayDraw(t) {
      const gap = t.columns.findIndex((c) => c.length === 0);
      return gap >= 0 && (hasDeck(t) || t.columns.slice(gap).flat().length > 0);
    },
    /** The cards move up in order, and new ones fill the end. */
    draw(t) {
      const cards = t.columns.flat();
      while (cards.length < 25 && hasDeck(t)) cards.push(t.deck.pop());
      t.columns = places(25).map((_, i) => (i < cards.length ? [cards[i]] : []));
    },
    /** Are they all gone, the deck's too? */
    won: (t) => isClear(t) && !hasDeck(t),
  }),
  /** Four columns, from whose ends every card goes that's lower than another one of its suit. Aces are high. */
  'aces-up': () => ({
    /** A card in each column. */
    deal: (cards) => deal(cards, [1, 1, 1, 1], [0, 0, 0, 0], { done: 1 }),
    /** The last card of a column goes away when there's a higher one of its suit, or else to an empty column. */
    may(t, cards, from, to) {
      if (from.pile !== 'tab' || cards.length > 1) return false;
      if (to.pile === 'tab') return t.columns[to.i].length === 0;
      // how high a card is
      const height = (card) => (look(card).rank === 1 ? 14 : look(card).rank);
      const [card] = cards;
      return (
        to.pile === 'found' &&
        t.columns.some(
          (c) => c.length > 0 && look(last(c)).suit === look(card).suit && height(last(c)) > height(card)
        )
      );
    },
    /** Nothing for a card that only moves. */
    points: (t, from, to) => (to.pile === 'found' ? forChain(t) : 0),
    mayDraw: hasDeck,
    draw: dealRow,
    /** Are only the four aces left? */
    won: (t) => t.done[0].length === 48,
  }),
};

/** The complete runs that are on the table (in Spider and Scorpion) leave it. Says how many. */
function takeRuns(t) {
  let n = 0;
  t.columns.forEach((column, i) => {
    const run = column.slice(-13);
    if (run.length < 13 || column.length - 13 < t.hidden[i] || !inOrder(run, inSuit)) return;
    if (look(run[0]).rank !== 13) return;
    column.length -= 13;
    t.done.find((pile) => pile.length === 0).push(...run);
    n++;
  });
  return n;
}

/** What kind of place it is: 'done', 'cell', 'empty' (a column) or 'card', when there's one to lie on or to go with. */
export function kindOf(t, { pile, i }) {
  if (pile === 'found') return 'done';
  if (pile === 'cell') return 'cell';
  return pile === 'tab' && t.columns[i].length === 0 ? 'empty' : 'card';
}
/** The referee for a game (its id) with what's chosen for it, like Spider's suits. */
export function referee(id, option) {
  const game = GAMES[id](option);
  /** What follows from a move by itself: { turned, runs }. */
  const follow = (t) => {
    const runs = game.runs ? takeRuns(t) : 0;
    game.follow?.(t);
    return { turned: (game.turnUp ?? turnUp)(t), runs };
  };
  return {
    /** The table at the start. */
    deal: (cards) => game.deal(cards),
    /** May the cards at one place go to another? */
    may(t, from, to) {
      const cards = lifted(t, from);
      return cards.length > 0 && !isSame(from, to) && game.may(t, cards, from, to);
    },
    /** The table after that move. */
    move(t, from, to) {
      const after = copy(t);
      const cards = lifted(after, from);
      // take what's meant by a place off its pile
      const take = (place) => {
        const list = listAt(after, place);
        return list.splice(place.pile === 'tab' ? list.length - lifted(after, place).length : -1);
      };
      if (game.pairs) after.done[0].push(...take(from), ...(to.pile === 'found' ? [] : take(to)));
      else listAt(after, to).push(...take(from));
      const { turned, runs } = follow(after);
      after.score = Math.max(0, t.score + game.points(after, from, to, cards[0], turned, runs));
      return after;
    },
    /** Can the deck be used now? */
    mayDraw: (t) => !!game.mayDraw?.(t),
    /** The table after that. */
    draw(t) {
      const after = copy(t);
      game.draw(after);
      after.chain = 0;
      const { turned, runs } = follow(after);
      after.score += 5 * turned + 130 * runs;
      return after;
    },
    /** Is it won? */
    won: (t) => game.won(t),
    /** How many cards from the deck lie side by side, in the games where they do. */
    side: (t) => game.side?.(t) ?? null,
    /** What's said about a move, if anything. */
    news: (before, after) => game.news?.(before, after) ?? [],
    /**
     * What kind of place a tap sends a card to: a foundation ('done', or away, in the games where cards go away), else another
     * card, else a cell, else an empty column. null: nowhere, as there's no such place that would make any difference: a
     * whole column that goes to an empty one, a card from one cell to another, or one that's done and fits on no card.
     */
    tap(t, from) {
      const places = [
        ...t.columns.map((column, i) => ({ pile: 'tab', i, j: Math.max(0, column.length - 1) })),
        ...t.done.map((_, i) => ({ pile: 'found', i })),
        ...t.cells.map((_, i) => ({ pile: 'cell', i })),
        { pile: 'waste', i: 0 },
      ];
      const kinds = places.filter((to) => this.may(t, from, to)).map((to) => kindOf(t, to));
      const whole = from.pile === 'tab' && from.j === 0;
      if (from.pile === 'found') return kinds.includes('card') ? 'card' : null;
      return (
        ['done', 'card', 'cell', 'empty'].find(
          (kind) =>
            kinds.includes(kind) && !(kind === 'cell' && from.pile === 'cell') && !(kind === 'empty' && whole)
        ) ?? null
      );
    },
  };
}
