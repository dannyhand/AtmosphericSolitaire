// Checks the games in js/games/ without a browser: their rules, the solver, the deals, and where the
// cards go at every screen size.
//   node tests/games.mjs                 all of them
//   node tests/games.mjs spider golf     only these
//   node tests/games.mjs --times 20      with 20 times as many games and deals, which takes as much longer
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { GAMES, KINDS, kindOf, optionOf, rulesOf } from '../js/games/index.js';
import * as K from '../js/games/kit.js';
import { after, isEasy, key, search, solve } from '../js/games/solver.js';
import { doJob, spareDeck } from '../js/games/jobs.js';
import { goOnWith, hintFor, lastSure, wayFrom } from '../js/games/hints.js';
import { deckLast } from '../js/games/way.js';
import { dailyDeal } from '../js/games/deals.js';
import { blindWin, solveDeck } from '../js/solver.js';
import { arrange, fit, hiddenIn, sidePlaces } from '../js/games/arrange.js';
import ENGLISH from '../js/i18n/en-US.js';
import { kindOf as kindOfPlace, referee } from './referee.mjs';

const asked = process.argv.slice(2);
const longer = asked.indexOf('--times');
const TIMES = longer < 0 ? 1 : Number(asked.splice(longer, 2)[1]);
assert(TIMES > 0, '--times needs a number');
const kinds = KINDS.filter(({ R }) => !asked.length || asked.includes(R.id));
assert(kinds.length, `there's no game called ${asked}`);

let seed = 1;
/** Random numbers that are the same in every run, so that a problem comes back when the test is run again. */
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
/** One of a list, by chance. */
const any = (list) => list[Math.floor(random() * list.length)];

/** A game that's like R but for `more`, under an id that isn't among the real ones. */
function fake(id, R, more) {
  const game = { ...R, id, ...more };
  // (only for whoever looks for it by that id)
  Object.defineProperty(GAMES, id, { value: game, enumerable: false, configurable: true });
  return game;
}

// ---------------- the rules ----------------
/** Every place that cards can come from or go to. */
const placesOf = (S) => [
  ...S.tab.flatMap((t, i) => [...t.keys(), ...(t.length ? [] : [0])].map((j) => ({ pile: 'tab', i, j }))),
  ...S.found.map((_, i) => ({ pile: 'found', i })),
  ...S.cell.map((_, i) => ({ pile: 'cell', i })),
  { pile: 'waste', i: 0 },
];
/** Those that cards can go to. (Of a column, any of its cards is the same place.) */
const goalsOf = (S) =>
  placesOf(S).filter((dst) => dst.pile !== 'tab' || dst.j === Math.max(0, S.tab[dst.i].length - 1));
/** Every move that the rules allow, whether it makes sense or not. */
function allMoves(R, S) {
  const from = placesOf(S).filter((src) => K.pileAt(S, src).length);
  const to = goalsOf(S);
  return from.flatMap((src) => to.filter((dst) => R.legal(S, src, dst)).map((dst) => ({ src, dst })));
}
/** What must be true of any game at any moment. */
function checkGame(R, S, kind) {
  const all = [S.stock, S.waste, ...S.tab, ...S.cell, ...S.found].flat();
  assert.deepEqual(
    all.slice().sort((a, b) => a - b),
    S.deck.slice().sort((a, b) => a - b),
    `${kind}: every card is there once`
  );
  S.tab.forEach((t, i) => {
    const hidden = hiddenIn(R, S, i);
    assert(hidden >= 0 && hidden <= t.length, `${kind}: as many hidden cards as there are`);
    // (Klondike says of each card whether it's hidden)
    assert(
      !S.up || t.every((c, j) => S.up[c] === j >= hidden),
      `${kind}: the hidden cards lie under the others`
    );
    if (R.id !== 'tripeaks')
      assert(!t.length || hidden < t.length, `${kind}: the last card of a column is face up`);
  });
  assert(
    S.cell.every((c) => c.length < 2),
    `${kind}: a cell holds one card`
  );
  assert(Number.isInteger(S.score) && S.score >= 0, `${kind}: a score is a number, and not below zero`);
  // (in Canfield they begin with any rank)
  if (R.ghosts === 'suits')
    S.found.forEach((f, i) =>
      f.forEach((c, k) =>
        assert.equal(
          K.faceOf(c),
          (i % 4) * 13 + (((S.base ?? 1) - 1 + k) % 13),
          `${kind}: foundations run up in suit`
        )
      )
    );
  if (R.ghosts === 'crown')
    for (const f of S.found) {
      assert([0, 13].includes(f.length), `${kind}: only complete runs leave the table`);
      f.forEach((c, k) =>
        assert(K.rankOf(c) === k + 1 && K.suitOf(c) === K.suitOf(f[0]), `${kind}: a run is of one suit`)
      );
    }
}
/** How many drawn cards lie side by side, as the referee sees it, if there are any. */
const sideOf = (judge, table) => (table.pile.length ? judge.side(table) : null);
/** Does the referee (tests/referee.mjs) see the same on its table as there is in the game? */
function compare(R, S, judge, table, kind) {
  // (in which order cards left the table makes no difference)
  const sorted = (piles) => piles.map((pile) => pile.slice().sort((a, b) => a - b));
  const both = {
    'the columns': [S.tab, table.columns],
    'the hidden cards': [S.tab.map((_, i) => hiddenIn(R, S, i)), table.hidden],
    'the deck': [
      [S.stock, S.waste],
      [table.deck, table.pile],
    ],
    'the cells': [S.cell, table.cells],
    'the cards that are done': [sorted(S.found), sorted(table.done)],
    'the points': [S.score, table.score],
    'whether it is won': [R.isWon(S), judge.won(table)],
    'the drawn cards side by side': [
      R.sideBySide && S.waste.length ? R.sideBySide(S) : null,
      sideOf(judge, table),
    ],
    'whether the deck can be used': [!!R.drawCards && !R.whyNotDraw(S), judge.mayDraw(table)],
  };
  for (const [what, [game, its]] of Object.entries(both))
    assert.deepEqual(game, its, `${kind}: the referee sees it in another way: ${what}`);
}
/** The referee's table for a game that's under way. */
const tableOf = (R, S) => ({
  columns: S.tab,
  hidden: S.tab.map((_, i) => hiddenIn(R, S, i)),
  deck: S.stock,
  pile: S.waste,
  cells: S.cell,
  done: S.found,
  score: S.score,
  chain: S.streak,
  paid: [],
  first: S.base,
});
/** Do both of them say the same about every move there could be? Returns those that are allowed. */
function compareMoves(R, S, judge, table, kind) {
  const from = placesOf(S).filter((src) => K.pileAt(S, src).length);
  const to = goalsOf(S);
  const moves = [];
  for (const src of from)
    for (const dst of to) {
      const may = !!R.legal(S, src, dst);
      assert.equal(
        may,
        judge.may(table, src, dst),
        `${kind}: may ${JSON.stringify([src, dst])}? One says ${may}`
      );
      if (may) moves.push({ src, dst });
    }
  return moves;
}
/** The game after a move and all that follows from it, with its points: what `play` in js/games/play.js does. */
function step(R, S, move) {
  const T = K.copyOf(S);
  const { turned, gone } = K.make(R, T, move);
  for (const c of [...turned, ...gone]) assert(S.deck.includes(c));
  assert.equal(T.moves, S.moves + 1);
  return T;
}
/** The referee's table after the same move. */
const judged = (judge, table, move) =>
  move.draw ? judge.draw(table) : judge.move(table, move.src, move.dst);

// ---------------- positions made by hand ----------------
/** The card of a rank (1 to 13) in a suit: d, h, s or c, as in card('9h'). In another copy, for two decks. */
const card = (name, copy = 0) => copy * 52 + 'dhsc'.indexOf(name.at(-1)) * 13 + parseInt(name) - 1;
/** A pile of cards, bottom to top: pile('13s 12h'). */
const pile = (names) =>
  names
    .split(' ')
    .filter(Boolean)
    .map((n) => card(n));
/** A game with these piles, and nothing else on the table. */
const set = (R, piles, option) => {
  const S = R.newState(R.pack(option), option);
  const empty = {
    tab: S.tab.map(() => []),
    down: S.down.map(() => 0),
    stock: [],
    waste: [],
    cell: S.cell.map(() => []),
    found: S.found.map(() => []),
  };
  const tab = S.tab.map((_, i) => piles.tab?.[i] ?? []);
  return Object.assign(S, empty, { ...piles, tab });
};
/** A tap on a foundation takes its card back to a column that it fits on, but not a king to an empty one. */
function backFromFoundation(R) {
  const spades = pile('1s 2s 3s 4s 5s 6s 7s 8s 9s 10s 11s 12s 13s');
  const places = R.newState(R.pack()).found;
  // the foundation as far as this card, and a king that it fits on in the first column
  const at = (rank) =>
    set(R, {
      tab: [pile(IN_SUIT.includes(R.id) ? '13s' : '13h')],
      found: places.map((_, i) => (i === 2 ? spades.slice(0, rank) : [])),
      up: Array(52).fill(true),
    });
  assert.deepEqual(R.autoTarget(at(12), { pile: 'found', i: 2 }), { pile: 'tab', i: 0 });
  assert.equal(
    R.autoTarget(at(13), { pile: 'found', i: 2 }),
    null,
    `${R.id}: a king that's done stays there`
  );
}
/** The rest goes by itself from this position (or not, when `can` is false), by moves that are allowed, and wins. */
function finishes(R, S, can = true) {
  const plan = R.finishPlan(S);
  assert.equal(!!plan, can, `${R.id}: does the rest go by itself?`);
  for (const move of plan ?? []) {
    assert(move.draw ? !R.whyNotDraw(S) : R.legal(S, move.src, move.dst), `${R.id}: only as it's allowed`);
    S = step(R, S, move);
  }
  assert.equal(R.isWon(S), can);
}
const IN_SUIT = ['eight-off', 'russian', 'forty-thieves']; // where cards go down in suit, and not red on black
/** When the rest goes by itself, in the games with foundations: with every column in order, say, and nothing hidden. */
function finishInOrder(R) {
  // from the kings down to the aces, red and black in turns or in suit, of one deck or two
  const columns = [
    [0, 2],
    [1, 3],
    [2, 0],
    [3, 1],
  ].flatMap((suits) =>
    K.places(R.pack().length / 52, (copy) =>
      K.places(13, (k) => copy * 52 + suits[IN_SUIT.includes(R.id) ? 0 : k % 2] * 13 + 12 - k)
    )
  );
  // the same with other columns, and something else changed
  const but = (tab, more) => set(R, { tab, up: Array(52).fill(true), ...more }, R.option?.first);
  finishes(R, but(columns));
  // (the ace is under a 2, in both decks when there are two)
  const under = (c) => [...c.slice(0, 5), c[12], ...c.slice(5, 12)];
  finishes(R, but(columns.map((c, i) => (i < R.pack().length / 52 ? under(c) : c))), false);
  const [first, ...others] = columns;
  const { cell } = R.newState(R.pack(), R.option?.first);
  if (cell.length)
    finishes(
      R,
      but([first.slice(0, -1), ...others], { cell: cell.map((_, i) => (i ? [] : first.slice(-1))) })
    );
  if (R.id !== 'klondike') finishes(R, but(columns, { down: columns.map((_, i) => (i ? 0 : 1)) }), false);
  if (!R.drawCards) return;
  if (R.id === 'klondike') {
    const up = Array(52).fill(true);
    up[first[0]] = false;
    finishes(R, but(columns, { up }), false);
  }
  // the first column's 3, 2 and ace are in the deck: the ace has to come up first when three are turned over at a time
  const low = first.slice(10);
  const left = [first.slice(0, 10), ...others];
  finishes(R, but(left, { waste: low }));
  finishes(R, but(left, { stock: low.slice().reverse() }), !!R.again);
  finishes(R, but(left, { stock: low }), R.id === 'double-klondike');
}
const BY_HAND = {
  /** What a tap does on a foundation, and finishing. */
  klondike(R) {
    backFromFoundation(R);
    finishInOrder(R);
  },
  /** Two foundations for each suit, a deck that goes round, and which cards the solver knows of in it. */
  'double-klondike'(R) {
    backFromFoundation(R);
    finishInOrder(R);
    const S = set(R, {
      tab: [pile('1s'), [card('2s', 1)], pile('4h 3s 2h')],
      found: K.places(8, (i) => (i === 6 ? [card('1s', 1)] : [])),
      stock: pile('9d 13c 5h'),
      waste: pile('8d'),
      down: [0, 0, 1, 0, 0, 0, 0, 0, 0],
    });
    // the place of card j of column i
    const at = (i, j = 0) => ({ pile: 'tab', i, j });
    assert.deepEqual(R.autoTarget(S, at(0)), { pile: 'found', i: 2 }, 'an ace begins the other foundation');
    assert.deepEqual(R.autoTarget(S, at(1)), { pile: 'found', i: 6 }, 'and a 2 goes where its ace is');
    const two = { ...S, tab: [pile('6h'), pile('5s'), pile('6d'), pile('6h'), [], [], [], [], []] };
    assert.deepEqual(R.autoTarget(two, at(1)), { pile: 'tab', i: 2 }, 'a tap goes to the next column along');
    assert.deepEqual(R.cardsAt(S, at(2, 0)), [], 'a hidden card stays');
    assert.equal(R.cardsAt(S, at(2, 1)).length, 2, 'cards in order move together');
    // (after the 8 come the 5, the king and the 9)
    const T = { ...S, tab: [pile('10s'), pile('6c'), ...K.places(7, () => [])] };
    assert.deepEqual(
      R.ways(T)
        .filter(({ src }) => src.pile === 'waste')
        .map(({ draws, dst }) => [draws, dst.i]),
      [
        [1, 1],
        [2, 2],
        [3, 0],
      ],
      'the solver knows which cards come out of the deck, and when'
    );
    for (let n = 0; n < 3; n++) R.drawCards(S);
    assert(!S.stock.length && !R.whyNotDraw(S), 'the deck can be used again when it is empty');
    R.drawCards(S);
    assert.deepEqual([S.stock, S.waste], [pile('9d 13c 5h 8d'), []], 'and goes round in the same order');
    R.drawCards(S, 7);
    assert.deepEqual([S.stock, S.waste], [pile('9d 13c'), pile('8d 5h')], 'also seven times at once');
  },
  /** Runs that the deck completes, a deck that can always be used in the end, and what moves together. */
  spider(R) {
    const run = pile('13s 12s 11s 10s 9s 8s 7s 6s 5s 4s 3s 2s');
    const ones = K.places(9, (i) => [card('9h', i + 1)]);
    const S = set(
      R,
      { tab: [run, ...ones], stock: [...K.places(9, (i) => card('5d', i + 1)), card('1s')] },
      1
    );
    R.drawCards(S);
    const { gone } = R.settle(S);
    assert(
      gone.length === 13 && gone[0] === card('1s') && !S.tab[0].length,
      'a run that the deck completes leaves the table too'
    );
    assert.equal(
      R.whyNotDraw(set(R, { tab: [pile('5s')], stock: pile('6s') }, 1)),
      null,
      'with too few cards to fill the columns, the deck can be used'
    );
    // (ten cards, but one column is empty)
    const ten = set(R, { tab: [pile('5s 5s'), ...K.places(8, () => pile('9s'))], stock: pile('6s') }, 1);
    assert.deepEqual(R.whyNotDraw(ten), ['say.fillColumns'], 'and with just as many, it waits');
    const mixed = set(R, { tab: [pile('9s 8s 7h 6h'), pile('8d')] }, 4);
    assert.deepEqual(
      [0, 1, 2, 3].map((j) => R.cardsAt(mixed, { pile: 'tab', i: 0, j }).length),
      [0, 0, 2, 1],
      'only the end in one suit moves'
    );
    // where a tap sends the last card of column i
    const goes = (i, ...tab) => R.autoTarget(set(R, { tab }, 4), { pile: 'tab', i, j: tab[i].length - 1 })?.i;
    const full = K.places(7, () => pile('13d'));
    assert.equal(goes(0, pile('5s'), pile('6h'), pile('7s 6s')), 2, 'a tap makes the longest run');
    assert.equal(goes(0, pile('5s'), pile('1d 2d 3d 6s'), pile('7s 6s')), 2, 'not the longest column');
    assert.equal(goes(0, pile('5s'), pile('6h'), pile('6s')), 2, 'or at least one of the same suit');
    assert.equal(goes(0, pile('5s'), pile('6h'), pile('6d')), 1, 'or else it goes to the next column along');
    assert.equal(goes(0, pile('9d 5s'), pile('8h'), [], ...full), 2, 'then to an empty column');
    assert.equal(goes(1, [], pile('9d 5s'), pile('8h'), ...full), 0, 'also the first one');
    assert.equal(goes(0, pile('5s'), pile('8h'), [], ...full), undefined, 'unless it has one to itself');
    // the last two runs, in two parts each
    const runs = K.places(8, (n) => K.places(13, (k) => card(`${13 - k}s`, n)));
    const parts = [runs[6].slice(0, 6), runs[6].slice(6), runs[7].slice(0, 5), runs[7].slice(5)];
    const found = K.places(8, (n) => (n < 6 ? runs[n].slice().reverse() : []));
    finishes(R, set(R, { tab: parts, found }, 1));
    finishes(R, set(R, { tab: parts, found, stock: pile('1s') }, 1), false);
    finishes(R, set(R, { tab: parts, found, down: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0] }, 1), false);
    finishes(R, set(R, { tab: [[...parts[0], ...parts[2]], parts[1], [], parts[3]], found }, 1), false);
  },
  /** How many cards there is room for. */
  freecell(R) {
    backFromFoundation(R);
    finishInOrder(R);
    const run = pile('9s 8h 7s 6h 5s 4h');
    // so many cells with a card
    const cells = (n) => K.places(4, (i) => (i < n ? [card('13d') + i * 13] : []));
    const full = K.places(6, () => pile('2d'));
    // (two empty cells and an empty column: 3 x 2 cards onto a card, and 3 to the empty column itself)
    const S = set(R, { tab: [run, pile('10h'), ...full.slice(1)], cell: cells(2) });
    assert.equal(R.room(S, false), 6);
    assert.equal(R.room(S, true), 3);
    assert(
      R.legal(S, { pile: 'tab', i: 0, j: 0 }, { pile: 'tab', i: 1 }) &&
        !R.legal(S, { pile: 'tab', i: 0, j: 0 }, { pile: 'tab', i: 7 })
    );
    assert(
      R.legal(S, { pile: 'tab', i: 0, j: 3 }, { pile: 'tab', i: 7 }),
      'half as many go to an empty column'
    );
    // (no empty cells, but two empty columns: 2 x 2 cards)
    const two = set(R, { tab: [run, pile('8d'), ...full.slice(2)], cell: cells(4) });
    assert(
      R.room(two, false) === 4 && R.legal(two, { pile: 'tab', i: 0, j: 2 }, { pile: 'tab', i: 1 }),
      'twice as many for each empty column'
    );
    const less = set(R, { tab: [run, pile('10h'), ...full], cell: cells(2) });
    assert.deepEqual(R.whyNotPick(less, { pile: 'tab', i: 0, j: 0 }), ['say.canMove', { n: 3 }]);
    const mixed = set(R, { tab: [pile('2d 9s 8h 7s'), ...full.slice(1)], cell: cells(4) });
    assert(
      R.whyNotPick(mixed, { pile: 'tab', i: 0, j: 1 }) && !R.whyNotPick(mixed, { pile: 'tab', i: 0, j: 0 }),
      'it says how many can move only of cards that lie in order'
    );
  },
  /** How many cards there is room for, and what an empty column takes. */
  'eight-off'(R) {
    backFromFoundation(R);
    finishInOrder(R);
    const S = R.newState(R.pack());
    assert.deepEqual(
      S.cell.map((c) => c.length),
      [1, 1, 1, 1, 0, 0, 0, 0],
      'four cells are taken at the start'
    );
    const run = pile('9s 8s 7s 6s 5s 4s');
    // so many cells with a card, and an empty column
    const with4 = (n, more = pile('10s')) =>
      set(R, {
        tab: [run, more, ...K.places(5, () => pile('2d'))],
        cell: K.places(8, (i) => (i < n ? [card('13d')] : [])),
      });
    assert.equal(R.room(with4(4), false), 5, 'one more than there are empty cells');
    assert.equal(R.room(with4(8), false), 1, 'and an empty column makes no difference');
    const [src, dst] = [
      { pile: 'tab', i: 0, j: 0 },
      { pile: 'tab', i: 1 },
    ];
    assert(R.legal(with4(3), src, dst) && !R.legal(with4(4), src, dst), 'six cards need five cells');
    assert(!R.legal(with4(3, pile('10c')), src, dst), 'in suit, and not only in colour');
    assert(!R.legal(with4(0), src, { pile: 'tab', i: 7 }), 'a 9 stays out of an empty column');
    const king = { pile: 'cell', i: 0 };
    assert(R.legal(with4(1), king, { pile: 'tab', i: 7 }), 'and a king may go there');
    assert.deepEqual(R.autoTarget(with4(1), king), { pile: 'tab', i: 7 });
  },
  /** What comes along, and what turns up. */
  yukon(R) {
    backFromFoundation(R);
    finishInOrder(R);
    const S = set(R, { tab: [pile('2c 13h 4s 9d'), pile('5d'), []], down: [1, 0, 0, 0, 0, 0, 0] });
    assert(
      R.legal(S, { pile: 'tab', i: 0, j: 1 }, { pile: 'tab', i: 2 }),
      'a king goes to an empty column with all that lies on it'
    );
    assert(
      R.legal(S, { pile: 'tab', i: 0, j: 2 }, { pile: 'tab', i: 1 }),
      'cards in any order move together'
    );
    assert(!R.legal(S, { pile: 'tab', i: 0, j: 0 }, { pile: 'tab', i: 2 }), 'but not a hidden one');
    R.moveCards(S, { pile: 'tab', i: 0, j: 1 }, { pile: 'tab', i: 2 });
    assert.deepEqual(R.settle(S).turned, pile('2c'), 'the hidden card turns up');
  },
  /** The same as in Yukon, but in suit. */
  russian(R) {
    backFromFoundation(R);
    finishInOrder(R);
    const S = set(R, { tab: [pile('4s 9d'), pile('5s'), pile('5d'), pile('5c')] });
    const from = { pile: 'tab', i: 0, j: 0 };
    assert.deepEqual(
      [1, 2, 3, 4].map((i) => R.legal(S, from, { pile: 'tab', i })),
      [true, false, false, false],
      'only onto the next one of its suit'
    );
    assert.equal(R.newState(R.pack()).game, 'russian', "and it's kept as a game of its own");
  },
  /** What moves, the deck, and games that are lost. */
  scorpion(R) {
    const S = R.newState(R.pack());
    assert.deepEqual([S.stock.length, S.down], [3, [3, 3, 3, 3, 0, 0, 0]]);
    const [a, b, c] = S.stock.slice().reverse();
    R.drawCards(S);
    assert.deepEqual([0, 1, 2, 3].map((i) => K.top(S.tab[i])).slice(0, 3), [a, b, c]);
    assert.deepEqual(
      S.tab.map((t) => t.length),
      [8, 8, 8, 7, 7, 7, 7]
    );
    assert.deepEqual(R.whyNotDraw(S), ['say.deckEmpty']);
    const from = { pile: 'tab', i: 0, j: 1 };
    const T = set(R, { tab: [pile('2c 4s 9d'), pile('5s'), pile('5c'), []], down: [1, 0, 0, 0, 0, 0, 0] });
    assert.deepEqual(R.autoTarget(T, from), { pile: 'tab', i: 1 }, 'a card takes along what lies on it');
    assert(!R.legal(T, from, { pile: 'tab', i: 2 }), 'only onto the next one of its suit');
    const other = { pile: 'tab', i: 0, j: 2 };
    assert.deepEqual(R.autoTarget(T, other), { pile: 'tab', i: 3 }, 'or else any of them to an empty column');
    // a run that the deck completes
    const run = pile('13s 12s 11s 10s 9s 8s 7s 6s 5s 4s 3s 2s');
    const nearly = set(R, { tab: [pile('9h'), run], stock: pile('5d 1s 6c') });
    R.drawCards(nearly);
    assert.equal(R.settle(nearly).gone.length, 13, 'a run that the deck completes leaves the table too');
    // the last run, in three parts, goes by itself, but not with one of them out of order
    const all = [0, 1, 3].map((suit) => K.places(13, (k) => suit * 13 + k));
    const parts = [run.slice(0, 5), run.slice(5, 9), run.slice(9).concat(card('1s'))];
    finishes(R, set(R, { tab: parts, found: [...all, []] }));
    finishes(R, set(R, { tab: [[...parts[0], ...parts[2]], parts[1]], found: [...all, []] }), false);
  },
  /** One deck and another, runs that move together, and a deck that goes through only once. */
  'forty-thieves'(R) {
    backFromFoundation(R);
    finishInOrder(R);
    const run = pile('9s 8s 7s 6s 5s');
    const S = set(R, {
      tab: [pile('2d 9s 8s 7s 6s 5s'), pile('10s'), pile('10c'), [], [card('1h', 1)]],
      found: K.places(8, (i) => (i === 1 ? pile('1h') : [])),
      stock: pile('2h'),
    });
    const from = { pile: 'tab', i: 0, j: 1 };
    assert.deepEqual(R.cardsAt(S, from), run, 'cards in order move together, however many');
    assert.deepEqual(R.cardsAt(S, { ...from, j: 0 }), [], 'and no others');
    assert(R.legal(S, from, { pile: 'tab', i: 1 }) && !R.legal(S, from, { pile: 'tab', i: 2 }));
    assert(R.legal(S, from, { pile: 'tab', i: 3 }), 'any of them may go to an empty column');
    assert.deepEqual(R.autoTarget(S, { pile: 'tab', i: 4, j: 0 }), { pile: 'found', i: 5 });
    R.drawCards(S);
    assert.deepEqual(R.whyNotDraw(S), ['say.deckEmpty'], 'the deck goes through only once');
    assert.deepEqual(R.autoTarget(S, { pile: 'waste', i: 0 }), { pile: 'found', i: 1 });
  },
  /** Foundations that begin with any rank, the pile, and kings on aces. */
  canfield(R) {
    const S = R.newState([...pile('1c 2c 3c 4c 5c 6c 7c 8c 9c 10c 11c 12c 13c'), ...R.pack().slice(0, 39)]);
    const first = card('13s'); // (it's the last one of the deck)
    assert.deepEqual([S.base, S.found[2]], [13, [first]], 'the first card begins a foundation');
    assert.deepEqual([S.tab[4].length, S.down[4]], [13, 12], 'the pile has 13 cards, and one that shows');
    // (kings, and then an ace)
    const made = (piles) => Object.assign(set(R, piles), { base: 13 });
    // the place of card j of column i
    const at = (i, j = 0) => ({ pile: 'tab', i, j });
    const T = made({ tab: [pile('1h'), pile('13c 12h'), pile('7d'), pile('13s'), pile('2d 5h 9h')] });
    assert.deepEqual(R.autoTarget(T, at(3)), { pile: 'found', i: 2 });
    assert(!R.legal(T, at(0), { pile: 'found', i: 1 }), 'an ace waits for its king');
    T.found = [[], pile('13h'), [], []];
    assert(R.legal(T, at(0), { pile: 'found', i: 1 }), 'and comes after it');
    assert.deepEqual(R.autoTarget(T, at(1)), { pile: 'tab', i: 0 }, 'a king goes on an ace');
    assert(!R.legal(T, at(2), at(4)), 'nothing goes on the pile');
    assert.deepEqual(
      [R.cardsAt(T, at(4, 1)), R.cardsAt(T, at(4, 2))],
      [[], pile('9h')],
      'only its last card moves'
    );
    T.down[4] = 2;
    R.moveCards(T, at(1), at(0));
    assert.deepEqual(R.settle(T).turned, pile('5h'), 'the next card of the pile turns up');
    assert.deepEqual([T.tab[1], T.tab[4], T.down[4]], [pile('9h'), pile('2d 5h'), 1], 'and fills a column');
    const last = made({ tab: [[], pile('7d'), pile('3s'), pile('4s'), []], waste: pile('9c') });
    assert(R.legal(last, at(1), at(0)) && R.legal(last, { pile: 'waste', i: 0 }, at(0)));
    assert.deepEqual(R.settle(last).turned, [], 'without a pile, an empty column takes any card');
    // the rest goes by itself from the kings on, once the pile is used up: all four suits, in order, round the corner
    const columns = [0, 1, 2, 3].map((suit) => K.places(13, (k) => suit * 13 + ((11 - k + 13) % 13)));
    const plan = R.finishPlan(made({ tab: [...columns, []] }));
    assert.equal(plan?.length, 52, 'the rest goes by itself');
    const [a, b, c, d] = columns;
    assert.equal(R.finishPlan(made({ tab: [a, b, c, d.slice(0, 12), d.slice(12)] })), null, 'without a pile');
    const three = d.slice(10); // (its ace, its king...: they come up the wrong way round, so only one of them can go)
    assert.equal(R.finishPlan(made({ tab: [a, b, c, d.slice(0, 10), []], stock: three })), null);
    assert(R.finishPlan(made({ tab: [a, b, c, d.slice(0, 10), []], stock: three.slice().reverse() })));
  },
  /** What lies face up, and what can go. */
  tripeaks(R) {
    const S = R.newState(R.pack());
    assert.deepEqual(S.down, [...Array(18).fill(1), ...Array(10).fill(0)], 'only the last row lies face up');
    const near = set(R, {
      tab: K.places(28, (i) => (i === 9 || i === 18 ? pile(i === 9 ? '1d' : '5h') : [])),
      waste: pile('13s'),
    });
    assert(!R.legal(near, { pile: 'tab', i: 9, j: 0 }, { pile: 'waste' }), 'a card with another on it stays');
    near.tab[18] = [];
    assert(
      R.legal(near, { pile: 'tab', i: 9, j: 0 }, { pile: 'waste' }),
      'and an ace goes on a king when nothing lies on it'
    );
  },
  /** Pairs that lie on each other, kings, and the deck going round. */
  pyramid(R) {
    // (a 6 at the top with its 7 as the only card on it, a king, and a 5 with an 8 from the deck)
    const S = set(R, {
      tab: K.places(28, (i) => pile({ 0: '6d', 2: '7s', 21: '13h', 22: '5c' }[i] ?? '')),
      waste: pile('2d 8h'),
      stock: pile('3c'),
    });
    assert(
      R.legal(S, { pile: 'tab', i: 2, j: 0 }, { pile: 'tab', i: 0 }),
      'a card goes with the one it lies on'
    );
    assert(!R.legal(S, { pile: 'tab', i: 0, j: 0 }, { pile: 'tab', i: 2 }), 'which it frees first');
    assert(R.legal(S, { pile: 'tab', i: 21, j: 0 }, { pile: 'found', i: 0 }), 'a king goes by itself');
    assert(R.legal(S, { pile: 'waste' }, { pile: 'tab', i: 22 }), "the deck's last card can be used");
    R.drawCards(S);
    R.drawCards(S);
    assert.deepEqual([S.stock, S.waste], [pile('3c 8h 2d'), []], 'the deck goes round in the same order');
  },
  /** What goes on the pile. */
  golf(R) {
    const S = set(R, { tab: [pile('4s 13d'), pile('3h'), pile('1c')], waste: pile('1s') });
    assert(
      R.legal(S, { pile: 'tab', i: 0, j: 1 }, { pile: 'waste' }) &&
        !R.legal(S, { pile: 'tab', i: 1, j: 0 }, { pile: 'waste' }),
      'a king goes on an ace, and a 3 does not'
    );
    assert(!R.legal(S, { pile: 'tab', i: 2, j: 0 }, { pile: 'waste' }), 'nor does another ace');
  },
  /** What goes into the hole. */
  'black-hole'(R) {
    const S = R.newState(R.pack());
    assert.deepEqual([S.waste, S.tab.length, S.tab.flat().length], [pile('1s'), 17, 51]);
    const T = set(R, { tab: [pile('2h 13d'), pile('2c'), pile('3h')], waste: pile('1s') });
    // may the card at this place go into the hole?
    const goes = (i, j = 0) => R.legal(T, { pile: 'tab', i, j }, { pile: 'waste' });
    assert(goes(0, 1) && goes(1) && !goes(2), 'a king or a 2 goes on the ace, and a 3 does not');
    assert(!goes(0), 'nor does a card with another on it');
  },
  /** Which places touch, and how the gaps close. */
  'monte-carlo'(R) {
    const S = set(R, {
      tab: K.places(25, (i) => pile({ 1: '4d', 7: '4h', 12: '9s', 24: '9c' }[i] ?? '')),
      stock: pile('1d 2d 3d'),
    });
    assert(R.legal(S, { pile: 'tab', i: 1 }, { pile: 'tab', i: 7 }), 'corner to corner');
    assert(!R.legal(S, { pile: 'tab', i: 12 }, { pile: 'tab', i: 24 }), 'but not from further away');
    const ends = set(R, { tab: K.places(25, (i) => pile({ 4: '4d', 5: '4h' }[i] ?? '')) });
    assert(
      !R.legal(ends, { pile: 'tab', i: 4 }, { pile: 'tab', i: 5 }),
      'nor from the end of a row to the start of the next'
    );
    R.drawCards(S);
    assert.deepEqual(
      S.tab.flat(),
      pile('4d 4h 9s 9c 3d 2d 1d'),
      'the cards close up in order, and the deck fills the end'
    );
    assert(S.tab.every((t, i) => t.length === (i < 7 ? 1 : 0)) && !S.stock.length);
  },
  /** What can go, with the ace as the highest. */
  'aces-up'(R) {
    const S = set(R, { tab: [pile('13h'), pile('3d 1h'), pile('5s'), []] });
    assert(R.legal(S, { pile: 'tab', i: 0, j: 0 }, { pile: 'found', i: 0 }), 'an ace is higher than a king');
    assert(
      !R.legal(S, { pile: 'tab', i: 1, j: 1 }, { pile: 'found', i: 0 }) &&
        !R.legal(S, { pile: 'tab', i: 2, j: 0 }, { pile: 'found', i: 0 })
    );
    assert(
      R.legal(S, { pile: 'tab', i: 1, j: 1 }, { pile: 'tab', i: 3 }),
      'any card goes to an empty column'
    );
  },
};
for (const R of new Set(kinds.map((k) => k.R))) BY_HAND[R.id]?.(R);
console.log('positions made by hand: as the rules say');

let made = 0;
/**
 * Play a game with moves made by chance, and check it after each. The referee plays along, and is asked about every move
 * there could be now and then, as that takes long. Returns the positions there were.
 */
function randomGame({ R, option, kind }, most = 220) {
  let S = R.newState(K.shuffled(R.pack(option), 1 + Math.floor(random() * 1e9)), option);
  const judge = referee(R.id, option);
  let table = judge.deal(S.deck);
  const often = 6 * (R.option?.values.length ?? 1); // (in how many of them, one is)
  const seen = [S];
  const notes = [];
  // the end: from the notes of its moves alone, as they're kept on the device, every position is found again, for undo
  const over = () => {
    const past = K.pastOf(R, JSON.parse(JSON.stringify(S)), JSON.parse(JSON.stringify(notes)));
    assert.deepEqual(past, seen.slice(0, -1), `${kind}: undo knows every position again`);
    const damaged = [null, 5, {}, [5], [[9, 9, 9, 9, 9]], [[0, 99, 0, 1, 0]]];
    for (const other of notes.length ? [notes.slice(1), ...damaged] : [])
      assert.deepEqual(K.pastOf(R, S, other), [], `${kind}: but only when they lead here`);
    return seen;
  };
  for (let n = 0; ; n++) {
    checkGame(R, S, kind);
    compare(R, S, judge, table, kind);
    if (n === most || R.isWon(S)) return over();
    const moves = n % often ? allMoves(R, S) : compareMoves(R, S, judge, table, kind);
    const deck = R.drawCards && !R.whyNotDraw(S);
    if (!moves.length && !deck) return over();
    // (a move that the solver would think of too, more often than any other)
    const wise = R.moves(S).filter((m) => m.src);
    const move =
      deck && (!moves.length || random() < 0.2)
        ? { draw: true }
        : any(wise.length && random() < 0.6 ? wise : moves);
    const was = JSON.stringify(S);
    const T = step(R, S, move);
    assert.equal(
      JSON.stringify(S),
      was,
      `${kind}: a move leaves the game it was made from as it was, for undo`
    );
    const before = table;
    table = judged(judge, table, move);
    assert.deepEqual(R.news?.(T, S) ?? [], judge.news(before, table), `${kind}: what's said about a move`);
    S = T;
    seen.push(S);
    notes.push(K.noteOf(move));
    made++;
  }
}
const positions = kinds.map((k) => ({ ...k, seen: Array.from({ length: 60 }, () => randomGame(k)).flat() }));
for (const k of kinds) for (let n = 1; n < TIMES; n++) for (let g = 0; g < 60; g++) randomGame(k); // (only to be checked)
console.log(
  `rules: ${made} moves made by chance, in ${kinds.length * 60 * TIMES} games of ${kinds.length} kinds. The referee agrees with them all`
);

// a tap goes where it's allowed and where it makes sense, or nowhere; and what can be picked up is what the rules say
for (const { R, option, kind, seen } of positions) {
  const judge = referee(R.id, option);
  for (let n = 0; n < 300; n++) {
    const S = any(seen);
    const table = tableOf(R, S);
    for (const src of placesOf(S)) {
      if (src.pile === 'tab' && src.j < hiddenIn(R, S, src.i))
        assert(!R.cardsAt(S, src).length, `${kind}: a hidden card can't be picked up`);
      const dst = R.autoTarget(S, src);
      if (dst) assert(R.legal(S, src, dst), `${kind}: a tapped card goes only where it may`);
      assert.equal(
        dst && kindOfPlace(table, dst),
        judge.tap(table, src),
        `${kind}: a tapped card goes to the best place: ${JSON.stringify(src)}`
      );
      for (const mate of R.choices?.(S, src) ?? []) assert(R.legal(S, src, mate), `${kind}: a pair is one`);
    }
    for (const m of R.moves(S)) if (m.src) assert(R.legal(S, m.src, m.dst), `${kind}: a hint is allowed`);
    if (!R.ends) continue;
    // it knows when there are no moves left (one card in an empty column after another doesn't count)
    const useful = allMoves(R, S).filter(
      ({ src, dst }) => dst.pile !== 'tab' || S.tab[dst.i].length || src.j
    );
    const over = !useful.length && !(R.drawCards && !R.whyNotDraw(S));
    assert.equal(!R.moves(S).length, over, `${kind}: it knows when there are no moves left`);
    if (!R.sure || R.moves(S)[0]?.dst?.pile === 'found') continue; // (a king goes before anything else)
    // (one empty column is as good as another, and none is of any use for a card that lies where it belongs)
    const same = (a, b) =>
      K.samePlace(a, b) || (a.pile === 'tab' && b.pile === 'tab' && !S.tab[a.i].length && !S.tab[b.i].length);
    // does this card lie on the next one of its suit?
    const settled = ({ pile, i, j }) => pile === 'tab' && j > 0 && K.inSuit(S.tab[i][j], S.tab[i][j - 1]);
    for (const { src, dst } of useful)
      assert(
        (R.id === 'scorpion' && settled(src)) ||
          R.moves(S).some(
            (m) =>
              m.src &&
              ((K.samePlace(m.src, src) && (m.src.j ?? 0) === (src.j ?? 0) && same(m.dst, dst)) ||
                (K.samePlace(m.src, dst) && K.samePlace(m.dst, src)))
          ),
        `${kind}: the solver knows of every move`
      );
  }
}
// where the deck goes round for ever, it's over when nothing can be taken however often it's used
for (const { R, option, kind, seen } of positions) {
  if (!R.isOver) continue;
  const judge = referee(R.id, option);
  const ends = [0, 0]; // how many were over, or not
  for (let n = 0; n < 400; n++) {
    const S = any(seen);
    let table = tableOf(R, S);
    const been = new Set();
    let over = true;
    while (over && !been.has(String(table.deck))) {
      been.add(String(table.deck));
      const from = placesOf(S).filter((src) => (src.pile === 'waste' ? table.pile : K.pileAt(S, src)).length);
      over = !from.some((src) => goalsOf(S).some((dst) => judge.may(table, src, dst)));
      if (judge.mayDraw(table)) table = judge.draw(table);
    }
    assert.equal(R.isOver(S), over, `${kind}: it knows when nothing can be taken any more`);
    ends[+over]++;
  }
  assert(Math.min(...ends) > 9, `${kind}: there were games that were over, and others: ${ends}`);
}
// none of the moves worth trying goes back to an earlier stage of the game: hints rely on that
for (const { R, kind, seen } of positions) {
  if (R.jobs) continue;
  const ways = new Set();
  for (let n = 0; n < 200; n++) {
    const S = any(seen);
    for (const move of R.moves(S)) ways.add(Math.sign(R.stage(after(R, S, move)) - R.stage(S)));
  }
  assert(!(ways.has(1) && ways.has(-1)), `${kind}: its stages only go one way`);
}
console.log('taps, pairs and hints: only what the rules allow');

// ---------------- what's kept on the device ----------------
/** Everything that could be wrong with a saved game: one thing gone or something else, or a card lost or doubled. */
function* damaged(S) {
  // a copy that something is done to
  const but = (change) => {
    const T = JSON.parse(JSON.stringify(S));
    change(T);
    return T;
  };
  yield* [null, 5, 'x', [], {}];
  for (const k of Object.keys(S)) {
    if (S[k] === null) continue; // (as the date is, when it isn't a Daily Deal)
    for (const other of [undefined, null, 5, 'x', {}, [5]]) {
      if (typeof other === typeof S[k] && other !== null && Array.isArray(other) === Array.isArray(S[k]))
        continue;
      yield but((T) => (T[k] = other));
    }
  }
  for (const k of ['deck', 'stock', 'waste']) if (S[k].length) yield but((T) => T[k].pop());
  for (const k of ['tab', 'cell', 'found']) {
    const i = S[k].findIndex((pile) => pile.length);
    if (S[k].length) yield but((T) => T[k].pop());
    if (i < 0) continue;
    yield but((T) => T[k][i].pop());
    yield but((T) => T[k][i].push(T[k][i][0]));
    yield but((T) => (T[k][i] = T[k][i][0]));
  }
}
let refused = 0;
for (const { R, kind, seen } of positions) {
  for (let n = 0; n < 40; n++)
    assert(K.isWhole(R, JSON.parse(JSON.stringify(any(seen)))), `${kind}: any game can be gone on with`);
  for (const S of [seen[0], any(seen)])
    for (const T of damaged(S)) {
      const what = Object.keys(T ?? {}).find((k) => JSON.stringify(T[k]) !== JSON.stringify(S[k]));
      assert(!K.isWhole(R, T), `${kind}: a saved game that isn't whole is thrown away (${what})`);
      refused++;
    }
}
console.log(`saved games: they can be gone on with, and ${refused} that are damaged can't`);

// ---------------- the solver ----------------
for (const { R, option, kind } of kinds) {
  if (R.jobs) continue; // (Klondike's own is tested in tests/rules.mjs)
  let won = 0;
  // (in some of them there are few that can be won, so there it takes more)
  for (let n = 0; n < 12 * TIMES || (won < 3 && n < 100); n++) {
    let S = R.newState(K.shuffled(R.pack(option), 9000 + n), option);
    const path = solve(R, S, 6000);
    if (!path) continue;
    won++;
    const judge = referee(R.id, option);
    let table = judge.deal(S.deck);
    // make a move that the referee allows
    const make = (move, who) => {
      const may = move.draw ? judge.mayDraw(table) : judge.may(table, move.src, move.dst);
      assert(may, `${kind}: ${who} by the rules: ${JSON.stringify(move)}`);
      S = step(R, S, move);
      table = judged(judge, table, move);
      checkGame(R, S, kind);
      compare(R, S, judge, table, kind);
    };
    for (const move of path) make(move, 'the solver plays');
    for (const move of R.finishPlan?.(S) ?? []) make(move, 'finishing by itself is');
    assert(R.isWon(S), `${kind}: and it wins`);
  }
  assert(won > 2, `${kind}: the solver finds ways to win: ${won}`);
  // whatever a simple player wins with the same moves, the solver can win too. (If it says that there's no way, it
  // takes two different positions for the same one: see keyOf in js/games/kit.js.)
  for (let n = 0, easy = 0; n < 1000 && easy < 60; n++) {
    const S = R.newState(K.shuffled(R.pack(option), 20000 + n), option);
    if (!isEasy(R, S)) continue;
    easy++;
    assert.notEqual(
      solve(R, S, 60000),
      false,
      `${kind}: the solver finds that easy deal ${20000 + n} can be won`
    );
  }
}
// in some games it looks ahead in the deck (`ways` in their files). It must never say that a game is lost which can be won by
// the same moves one by one
let could = 0;
for (const { R, option, kind } of kinds) {
  if (!R.ways) continue;
  for (let n = 0; n < 60 * TIMES; n++) {
    const S = R.newState(K.shuffled(R.pack(option), 30000 + n), option);
    const { win } = search({ ...R, ways: undefined }, S, 4000);
    if (!win) continue;
    could++;
    assert(!search(R, S, 20000).lost, `${kind}: deal ${30000 + n} can be won, and the solver says it can't`);
  }
}
// it takes positions for the same when they differ only in the order of the columns or the cells, or in which of two identical
// cards is where. Whatever it takes for the same has to go on the same way. When it doesn't, the game's file has to say what
// sets them apart (see keyOf in js/games/kit.js).
let twins = 0;
for (const { R, option, kind } of kinds) {
  if (R.jobs) continue;
  // the moves worth trying
  const waysOn = (S) => (R.ways ?? R.moves)(S);
  // (where it doesn't matter how far through its deck a game is, it's put back at the start)
  const plain = (S) =>
    R.anywhere ? { ...S, stock: [...S.stock, ...S.waste.slice().reverse()], waste: [] } : S;
  // all the positions that can come next. uses: how often the deck is used first, where it was put back
  const next = (S, uses) => {
    S = plain(S);
    if (R.anywhere) R.drawCards(S, uses);
    const draw = R.drawCards && !R.whyNotDraw(S) ? [{ draw: true }] : [];
    return new Set([...allMoves(R, S), ...draw].map((move) => key(R, after(R, S, move))));
  };
  // when the solver takes these two for the same, are they?
  const compareTwins = (S, T) => {
    if (key(R, S) !== key(R, T) || JSON.stringify(plain(S)) === JSON.stringify(plain(T))) return;
    twins++;
    const uses = Math.floor(random() * 30);
    assert.deepEqual(
      next(S, uses),
      next(T, uses),
      `${kind}: the solver takes two positions for the same that aren't`
    );
  };
  // how many columns could change places. (In TriPeaks and Pyramid the cards stay where they are, and Canfield's last column
  // is the pile of 13)
  const places = { tripeaks: 0, pyramid: 0, canfield: 4 }[R.id] ?? 99;
  for (let n = 0; n < 6 * TIMES; n++) {
    // all the positions there are for a while, from somewhere in a game on
    let S = R.newState(K.shuffled(R.pack(option), 40000 + n), option);
    for (let step = 0; step < 8 * n && waysOn(S).length; step++) S = after(R, S, any(waysOn(S)));
    const seen = new Map([[key(R, S), S]]);
    for (const now of seen.values()) {
      if (seen.size > 1500) break;
      for (const move of waysOn(now)) {
        const T = after(R, now, move);
        const k = key(R, T);
        if (seen.has(k)) compareTwins(seen.get(k), T);
        else seen.set(k, T);
      }
      const T = K.copyOf(now);
      const [i, j] = [any([...T.tab.keys()]), any([...T.tab.keys()])];
      if (Math.max(i, j) >= places) continue;
      for (const list of [T.tab, T.down]) [list[i], list[j]] = [list[j], list[i]];
      compareTwins(now, T);
    }
  }
}
console.log(
  `solver: what it plays is allowed, and wins, and it wins whatever a simple player does${could ? `. ${could} times it could have been wrong about a lost game, and wasn't` : ''}. ${twins} times it took two positions for the same, and they were`
);

// ---------------- deals ----------------
// Players can go back to any day's Daily Deal in the calendar, so those never change. This is what the decks of three days come to
const DAILY_DAYS = ['2026-01-05', '2026-06-15', '2026-12-30'];
const DAILY_DECKS = {
  1: '485c0305',
  3: 'e70d83ab',
  'double-klondike': '1bd60765',
  'spider-1': '02aea2d3',
  'spider-2': '28051a0b',
  'spider-4': 'cb54153d',
  freecell: 'f452e62c',
  'eight-off': '63e2f4f1',
  yukon: 'c69ff887',
  russian: 'bbd0a5cd',
  scorpion: 'c30341ab',
  'forty-thieves': 'def704e9',
  canfield: '0423cfca',
  tripeaks: 'ae07042a',
  pyramid: '391329cf',
  golf: 'a7f0463e',
  'black-hole': '5fae0274',
  'monte-carlo': '05278531',
  'aces-up': 'b7fcc0b6',
};
for (const { R, option, kind } of kinds) {
  const decks = DAILY_DAYS.map((date) => doJob('daily', R.id, option, date));
  const found = createHash('sha1').update(JSON.stringify(decks)).digest('hex').slice(0, 8);
  assert.equal(
    found,
    DAILY_DECKS[kind],
    `${kind}: its Daily Deals aren't the ones that players had. (For a new game, or if there's no way around it, put ${found} in DAILY_DECKS)`
  );
}
for (const { R, option, kind } of kinds) {
  const pack = R.pack(option).sort((a, b) => a - b);
  for (const job of ['winnable', 'easy']) {
    const deck = doJob(job, R.id, option);
    assert.deepEqual(
      deck.slice().sort((a, b) => a - b),
      pack,
      `${kind}: a whole deck`
    );
    if (R.jobs) continue;
    const S = R.newState(deck, option);
    assert(solve(R, S, 40000) || isEasy(R, S), `${kind}: a ${job} deal can be won`);
  }
  const daily = doJob('daily', R.id, option, '2027-01-01');
  assert.deepEqual(
    daily,
    doJob('daily', R.id, option, '2027-01-01'),
    `${kind}: the Daily Deal is the same every time`
  );
  assert.notDeepEqual(
    daily,
    doJob('daily', R.id, option, '2027-01-02'),
    `${kind}: and another one the next day`
  );
  // its own deals, for when the solver has none to give
  const spares = R.option ? R.spares[option] : R.spares;
  assert(new Set(spares).size === spares.length && spares.length > 9, `${kind}: it has spare deals enough`);
  for (const [n, seed] of spares.entries()) {
    const deck = spareDeck(R, option, n);
    const S = R.newState(deck, option);
    // (where no simple player wins, an easy deal is one that the solver doesn't have to look for)
    const most = R.budget?.('easy', option);
    const easy = R.jobs ? blindWin(deck, option) : most ? solve(R, S, most) : isEasy(R, S);
    assert(
      easy && doJob('hint', R.id, S).wins,
      `${kind}: the spare deal ${seed} isn't easy. Find them again: tools/Claude/spare-deals.mjs`
    );
  }
  // a saved game goes on as it was
  const S = R.newState(daily, option);
  assert.deepEqual(JSON.parse(JSON.stringify(S)), S, `${kind}: a game can be saved`);
  assert.equal(rulesOf(S), R);
}
{
  // a solver that finds no deck: it's one of the game's own, and for a Daily Deal everyone gets the same one
  const nothing = Object.fromEntries(['winnable', 'easy', 'daily'].map((job) => [job, () => null]));
  const R = fake('unlucky', GAMES.golf, { jobs: nothing });
  const own = R.spares.map((_, n) => String(spareDeck(R, null, n)));
  assert(
    own.includes(String(doJob('winnable', 'unlucky', null))) &&
      own.includes(String(doJob('easy', 'unlucky', null)))
  );
  const days = Array.from({ length: 28 }, (_, d) =>
    String(doJob('daily', 'unlucky', null, `2027-02-${d + 1}`))
  );
  assert(days.every((deck) => own.includes(deck)) && new Set(days).size > 5, 'another one from day to day');
  assert.equal(days[4], String(doJob('daily', 'unlucky', null, '2027-02-5')), 'but the same one all day');
  // and one that fails: then there's no Daily Deal, instead of one that nobody else has
  const fail = () => {
    throw new Error('the solver broke');
  };
  const broken = fake('broken', R, { jobs: { daily: fail, hint: fail } });
  assert.equal((await dailyDeal(broken, null)).deck, null);
  // without its help, a hint is the most promising move
  const S = R.newState(K.shuffled(R.pack(), 2));
  assert.deepEqual(await hintFor(broken, S), { move: R.moves(S)[0], wins: false, lost: false });
}
assert.equal(
  new Set(KINDS.map(({ kind }) => kind)).size,
  KINDS.length,
  'every kind of game has a name of its own'
);
for (const R of Object.values(GAMES))
  assert.equal(
    kindOf(R, optionOf(R, 'nonsense')),
    kindOf(R, R.option?.first),
    `${R.id}: a choice that isn't there is the first one`
  );
console.log('deals: whole, winnable or easy as asked, and the same Daily Deal every time');

// ---------------- hints ----------------
/** A board as text, to know it again. */
const textOf = (S) => JSON.stringify([S.tab, S.up ?? S.down, S.stock, S.waste, S.cell, S.found]);
/**
 * Follow the hints from S for as long as there are any. Returns { won, unsure, moves }: how many of the moves weren't from a
 * way to win.
 */
async function follow(R, S, kind) {
  const boards = new Set([textOf(S)]);
  let unsure = 0;
  for (let moves = 0; ; moves++) {
    if (R.isWon(S)) return { won: true, unsure, moves };
    assert(moves < 1500, `${kind}: hints go on forever`);
    const { move, wins } = await hintFor(R, S);
    if (!move) return { won: false, unsure, moves };
    assert(
      move.draw ? !R.whyNotDraw(S) : R.legal(S, move.src, move.dst),
      `${kind}: a hint can be followed: ${JSON.stringify(move)}`
    );
    if (!wins) unsure++;
    S = after(R, S, move);
    assert(unsure || !boards.has(textOf(S)), `${kind}: on a way to win, no board comes back`);
    boards.add(textOf(S));
  }
}
const HARD = 26; // the seed of an easy deal of Klondike, Draw 1, in which its solver finds no way to win
let followed = 0;
for (const { R, option, kind } of kinds) {
  // from the first move of a deal that was made to be won, they win
  const decks = K.places(3 * TIMES, (n) => {
    const date = new Date(Date.UTC(2027, 2, 11 + n)).toISOString().slice(0, 10);
    return [
      [doJob('winnable', R.id, option)],
      [doJob('easy', R.id, option)],
      // (the solver looks for longer when it's a Daily Deal)
      [doJob('daily', R.id, option, date), date],
    ];
  }).flat();
  if (kind === '1') {
    const deck = K.shuffled(R.pack(option), HARD);
    decks.push([deck]);
    assert(blindWin(deck, 1) && !solveDeck(deck, 1, 100000), `deal ${HARD} isn't like that any more`);
  }
  for (const [deck, date] of decks) {
    const { won, unsure, moves } = await follow(R, R.newState(deck, option, date), kind);
    assert(won && !unsure, `${kind}: hints win a deal that can be won`);
    followed += moves;
  }
  // the player may go on alone for a while: the hints still know the way, without looking for it again
  let looked = 0;
  // the game's moves, and count how often the solver asks for them
  const moves = (S) => (looked++, R.moves(S));
  const Q = fake('counted', R, { moves });
  if (!R.jobs) {
    const S = R.newState(spareDeck(R, option, 0), option);
    const way = solve(R, S, 15000);
    await hintFor(Q, S);
    looked = 0;
    for (const n of [0, 1, 2, 5, 6].filter((n) => n < way.length)) {
      let T = S;
      for (const move of way.slice(0, n)) T = after(R, T, move);
      assert.deepEqual((await hintFor(Q, T)).move, way[n], `${kind}: the next move of the same way`);
    }
    assert.equal(looked, 0, `${kind}: it doesn't have to look for it again`);
  }
}
// where no win is known (as the solver may hardly look, there are many of those), they still get the player further, and
// come to an end
let tried = 0;
let won = 0;
for (const { R, option, kind } of kinds) {
  if (R.jobs) continue; // (its solver always looks as long as it wants)
  // (with a solver that may look at a hundred positions, and no more)
  const Q = fake(`hasty-${kind}`, R, { budget: () => 100 });
  let helped = 0;
  for (let n = 0; n < 10; n++) {
    const end = await follow(Q, R.newState(K.shuffled(R.pack(option), 70 + n), option), kind);
    tried++;
    won += end.won;
    helped += end.unsure > 0;
  }
  assert(helped, `${kind}: there are hints when no win is known`);
}
// (in all of the games together: in some of them it's far fewer than in others)
if (!asked.length)
  assert(won > tried / 4, `many deals can be won like that too, but only ${won} of ${tried} were`);
// (deals of Klondike in which its solver finds no way to win at first: draw, seed, and whether hints win them after all)
const UNKNOWN = [
  [1, 41, true],
  [1, 28, false],
  [3, 20, true],
  [3, 6, false],
];
for (const { R, option, kind } of kinds)
  for (const [draw, seed, can] of UNKNOWN) {
    if (!R.jobs || draw !== option) continue;
    const { won, unsure } = await follow(R, R.newState(K.shuffled(R.pack(), seed), option), kind);
    assert(
      unsure && won === can,
      `${kind}: deal ${seed} ended in another way, after ${unsure} hints that weren't sure`
    );
  }
{
  // a card that's done is a step forward, even when that makes the rest look worse (the 2 is under five others)
  const { yukon, golf } = GAMES;
  const S = set(yukon, { tab: [pile('13c'), pile('2c 9d 4h 11s 8d 6s 1c')] });
  const { move } = await hintFor(yukon, S);
  assert.deepEqual(move?.dst, { pile: 'found', i: 3 }, 'an ace goes to its foundation');
  // and what can be done without the deck comes first (the 3 goes on the 4, and only then a 9 from the deck helps)
  const T = set(golf, {
    tab: ['3h', '10d', '8d', '13h'].map(pile),
    waste: pile('4s'),
    stock: pile('13s 9c'),
  });
  assert.deepEqual(search(golf, T, 1000).best, [{ src: K.endOf(T, 0), dst: { pile: 'waste' } }]);
  // the player may go on while the solver is still looking: the answer is for the board as it was
  const [draw, seed] = UNKNOWN[1];
  const { klondike } = GAMES;
  const U = klondike.newState(K.shuffled(klondike.pack(), seed), draw);
  const was = K.copyOf(U);
  const answer = hintFor(klondike, U);
  Object.assign(U, { stock: [], waste: [], tab: K.empties(7) });
  const late = await answer;
  assert(klondike.legal(was, late.move.src, late.move.dst), 'a late answer is for the board as it was');
  assert.deepEqual(await hintFor(klondike, was), late, 'and it still holds there');
  const then = await hintFor(klondike, after(klondike, was, late.move));
  assert(then.move, 'and so does the one after it');
}
// a card that went to its foundation too soon is taken back, when that's what it takes to win
{
  const { klondike } = GAMES;
  let helped = 0;
  for (let n = 0; n < 60 * TIMES && helped < 2; n++) {
    let S = klondike.newState(K.shuffled(klondike.pack(), 1000 + n), 1);
    for (let m = 0; m < 150 && helped < 2; m++) {
      const all = klondike.moves(S);
      const home = all.filter(({ dst }) => dst?.pile === 'found');
      if (!all.length) break;
      S = after(klondike, S, any(home.length ? home : all));
      if (m % 25 < 24 || klondike.jobs.hint(S).wins) continue;
      const { move, wins } = await hintFor(klondike, S);
      if (!wins) continue;
      assert.equal(move.src.pile, 'found', 'klondike: only taking a card back wins here');
      assert((await follow(klondike, S, 'klondike')).won, 'klondike: and it does win');
      helped++;
    }
  }
  if (!asked.length || asked.includes('klondike'))
    assert.equal(helped, 2, 'klondike: hints take a card back down when that wins');
}
// what follows from a way to win: the deck comes last, it can be kept, and the way back to it is found
for (const { R, option, kind } of kinds) {
  const start = R.newState(doJob('winnable', R.id, option), option);
  const { move, wins } = await hintFor(R, start);
  assert(move && wins, `${kind}: a way to win`);
  // the same way, from what's kept with the game, and none from one that was damaged
  const kept = JSON.parse(JSON.stringify(wayFrom(R, start)));
  let S = start;
  for (const note of kept) S = after(R, S, K.moveOf(note));
  assert(R.isWon(S), `${kind}: what's kept of a way wins`);
  for (const wrong of [kept.slice(1), kept.slice(0, -1), [[9, 9, 9, 9, 9]], 'no', null, [null]])
    assert.doesNotThrow(() => goOnWith(R, start, wrong), `${kind}: a damaged way is no problem`);
  assert.deepEqual((await hintFor(R, start)).move, move, `${kind}: and changes nothing`);
  // and with the moves on the table before those that need the deck, it still does
  let T = start;
  for (const move of deckLast(R, start, kept.map(K.moveOf))) {
    assert(
      move.draw ? !R.whyNotDraw(T) : R.legal(T, move.src, move.dst),
      `${kind}: a way in another order is allowed`
    );
    T = after(R, T, move);
  }
  assert(R.isWon(T) || R.finishPlan?.(T), `${kind}: a way in another order wins`);
  // leave it, until there's no sure way any more: the last position with one is found again
  const past = [];
  S = start;
  let lost = null;
  for (let n = 0; n < 200 && !lost; n++) {
    const all = R.moves(S);
    if (!all.length || R.isWon(S)) break;
    past.push(S);
    S = after(R, S, any(all));
    if (n % 5 === 4 && !doJob('hint', R.id, S).wins) lost = S;
  }
  if (!lost) continue;
  const n = await lastSure(R, past);
  assert(n >= 0, `${kind}: there's a way back, as the deal can be won`);
  const then = await hintFor(R, past[n]);
  assert(then.wins, `${kind}: from there, the hint is from a way to win`);
  assert((await follow(R, past[n], kind)).won, `${kind}: and that wins`);
}
// Draw 1 and Draw 3 begin with the same board, but not with the same way
if (!asked.length || asked.includes('klondike')) {
  const { klondike } = GAMES;
  const deck = doJob('easy', 'klondike', 3);
  for (const draw of [1, 3, 1]) {
    const { won } = await follow(klondike, klondike.newState(deck, draw), `klondike, draw ${draw}`);
    assert(won || draw === 1, 'klondike: each has its own way');
  }
}
console.log(
  `hints: they win every deal that was made to be won (${followed} moves), and never go round in circles`
);

// ---------------- the instructions ----------------
// What they say in numbers must be what the rules do, so that neither changes without the other. (This goes by the
// English. tests/texts.mjs sees to it that the other languages have the same numbers.)
/**
 * The points for a move. from and to: kinds of piles; i: which of those it comes from; turned: how many hidden cards
 * it turns up; gone: the cards that leave the table.
 */
function points(R, from, to, { i = 9, turned = 0, gone = [], option = R.option?.first } = {}) {
  const S = Object.assign(R.newState(R.pack(option), option), { score: 100 });
  R.scoreMove(S, { pile: from, i, j: 0 }, { pile: to, i: 0 }, 5, turned, gone);
  return S.score - 100;
}
/** The points for three moves in a row, and for one more after the deck was used. */
function chain(R) {
  const S = R.newState(R.pack());
  const scores = [0];
  // take a card away
  const take = () => {
    R.scoreMove(S, { pile: 'tab', i: 9, j: 0 }, { pile: 'found', i: 0 }, 5, 0);
    scores.push(S.score);
  };
  take();
  take();
  take();
  if (R.id === 'monte-carlo') S.tab[3] = []; // (its deck needs a gap)
  R.drawCards(S);
  take();
  return scores.slice(1).map((score, k) => score - scores[k]);
}
/** How often the deck can be used before it's empty. */
const uses = (R) => {
  const S = R.newState(R.pack(R.option?.first), R.option?.first);
  let n = 0;
  for (; S.stock.length; n++) R.drawCards(S);
  return n;
};
/** How many cards the deck turns over at a time. */
function drawn(R) {
  const S = R.newState(R.pack());
  R.drawCards(S);
  return S.waste.length;
}
const { klondike, spider, freecell, yukon, tripeaks, golf, pyramid, russian, scorpion, canfield } = GAMES;
const [double, eightOff, forty] = ['double-klondike', 'eight-off', 'forty-thieves'].map((id) => GAMES[id]);
const hole = GAMES['black-hole'];
const CHAIN = [10, 15, 20, 10];
/** What's written about a game with foundations, whether it's true. */
const sorting = (R) => [
  ['10 for each card on a foundation', points(R, 'tab', 'found') === 10],
  ['costs 15', points(R, 'found', 'tab') === -15],
];
// the same for all of them
const FACTS = {
  'double-klondike': [
    ...sorting(double),
    ['eight foundations', double.newState(double.pack()).found.length === 8],
    ['5 for each hidden card that turns up', points(double, 'tab', 'tab', { turned: 1 }) === 5],
    ['5 for a card of the deck that you place in a column', points(double, 'waste', 'tab') === 5],
    ['the next card', drawn(double) === 1],
    ['as often as you like', double.again],
  ],
  'eight-off': [
    ...sorting(eightOff),
    ['Each of the eight', eightOff.newState(eightOff.pack()).cell.length === 8],
    ['Four are taken', eightOff.newState(eightOff.pack()).cell.filter((c) => c.length).length === 4],
    ['one more than there are empty cells', eightOff.room(eightOff.newState(eightOff.pack())) === 5],
    ['each move under 200', eightOff.par === 200],
  ],
  russian: [
    ...sorting(russian),
    ['5 for each hidden card that turns up', points(russian, 'tab', 'tab', { turned: 1 }) === 5],
    ['each move under 200', russian.par === 200],
  ],
  scorpion: [
    ['four runs', scorpion.newState(scorpion.pack()).found.length === 4],
    ['130 for a complete run', points(scorpion, 'tab', 'tab', { gone: Array(13).fill(0) }) === 130],
    ['5 for each hidden card that turns up', points(scorpion, 'tab', 'tab', { turned: 1 }) === 5],
    ['only three cards', scorpion.newState(scorpion.pack()).stock.length === 3 && uses(scorpion) === 1],
  ],
  'forty-thieves': [
    ...sorting(forty),
    ['eight foundations', forty.newState(forty.pack()).found.length === 8],
    ['the next card', drawn(forty) === 1],
    ['only once', !forty.again],
    ['each move under 300', forty.par === 300],
  ],
  canfield: [
    ...sorting(canfield),
    ['four foundations', canfield.newState(canfield.pack()).found.length === 4],
    ['The pile of 13', canfield.newState(canfield.pack()).tab[4].length === 13],
    ['5 for each hidden card that turns up', points(canfield, 'tab', 'tab', { turned: 1 }) === 5],
    ['the next three cards', drawn(canfield) === 3],
    ['as often as you like', canfield.again],
  ],
  'black-hole': [['10 for each card', points(hole, 'tab', 'waste') === 10]],
  klondike: [
    ['10 for each card on a foundation', points(klondike, 'tab', 'found') === 10],
    ['5 for each hidden card that turns up', points(klondike, 'tab', 'tab', { turned: 1 }) === 5],
    ['5 for a card of the deck that you place in a column', points(klondike, 'waste', 'tab') === 5],
    ['from a foundation costs 15', points(klondike, 'found', 'tab') === -15],
    ['as often as you like', klondike.again],
    ['Draw 1 or Draw 3', klondike.option.values.join() === '1,3'],
  ],
  spider: [
    ['eight runs', spider.newState(spider.pack(1), 1).found.length === 8],
    ['130 for a complete run', points(spider, 'tab', 'tab', { gone: Array(13).fill(0) }) === 130],
    ['5 for each hidden card that turns up', points(spider, 'tab', 'tab', { turned: 1 }) === 5],
    ['each move under 300', spider.par === 300],
    ['five times', uses(spider) === 5],
  ],
  freecell: [
    ['10 for each card on a foundation', points(freecell, 'tab', 'found') === 10],
    ['Taking one back costs 15', points(freecell, 'found', 'tab') === -15],
    ['each move under 200', freecell.par === 200],
    ['The four places without an ace', freecell.newState(freecell.pack()).cell.length === 4],
    ['five while all the cells are empty', freecell.room(set(freecell, { tab: Array(8).fill([1]) })) === 5],
    [
      'fewer with each one that’s taken',
      freecell.room(set(freecell, { tab: Array(8).fill([1]), cell: [[2], [], [], []] })) === 4,
    ],
    ['twice as many with an empty column', freecell.room(set(freecell, { tab: Array(7).fill([1]) })) === 10],
  ],
  yukon: [
    ['10 for each card on a foundation', points(yukon, 'tab', 'found') === 10],
    ['5 for each hidden card that turns up', points(yukon, 'tab', 'tab', { turned: 1 }) === 5],
    ['from a foundation costs 15', points(yukon, 'found', 'tab') === -15],
    ['each move under 200', yukon.par === 200],
  ],
  tripeaks: [
    ['A hidden card that turns up earns 5', points(tripeaks, 'tab', 'waste', { turned: 1 }) === 15],
    ['the top of a peak 50', points(tripeaks, 'tab', 'waste', { i: 0 }) === 10 + 50],
    ['only once', !tripeaks.again],
  ],
  golf: [
    ['only once', !golf.again],
    ['the seven columns', golf.newState(golf.pack()).tab.length === 7],
  ],
  pyramid: [['as often as you like', pyramid.again]],
  'aces-up': [['twelve times', uses(GAMES['aces-up']) === 12]],
};
for (const R of Object.values(GAMES)) {
  assert(
    R.how[0] === 'goal' && R.how.at(-1) === 'tip' && R.how.includes('points'),
    `${R.id}: its instructions go from the goal to a tip, with the points among them`
  );
  assert.equal(new Set(R.how).size, R.how.length, `${R.id}: no two of them are about the same`);
  for (const text of ['intro', ...R.how].map((point) => ENGLISH[`${R.id}.${point}`]))
    assert(/^[A-Z\d].*[.?]$/.test(text), `${R.id}: whole sentences: ${text}`);
  const told = R.how.map((point) => `${ENGLISH[`how.${point}`]}: ${ENGLISH[`${R.id}.${point}`]}`).join(' ');
  for (const [words, fact] of FACTS[R.id] ?? []) {
    assert(told.includes(words), `${R.id}: its instructions don't say "${words}" any more`);
    assert(fact, `${R.id}: "${words}" isn't true any more`);
  }
  if (!told.includes('15 for the next')) continue;
  assert.deepEqual(chain(R), CHAIN, `${R.id}: 10 points, 15 for the next, then 20, until the deck is used`);
}
console.log('instructions: every game has them, and their numbers are those of the rules');

// ---------------- where the cards go ----------------
// (CSS pixels, the same sizes as in tests/play.py)
const SIZES = [
  [256, 560],
  [280, 653],
  [390, 844],
  [412, 883],
  [740, 360],
  [768, 1024],
  [820, 1180],
  [1024, 768],
  [1280, 800],
  [1920, 1080],
];
/** Do these two lie over each other? Both are { x, y, w, h }. */
const overlap = (a, b) =>
  a.x < b.x + b.w - 0.01 && b.x < a.x + a.w - 0.01 && a.y < b.y + b.h - 0.01 && b.y < a.y + a.h - 0.01;
for (const [width, height] of SIZES)
  for (const { R, kind, seen } of positions)
    for (const left of [false, true]) {
      const where = `${kind} at ${width}x${height}${left ? ', deck on the left' : ''}`;
      const space = fit(R, { width, height, barMax: width >= 700 && height >= 760 ? 72 : 60 });
      const g = R.layout({ ...space, left });
      assert.equal(g.width, space.width, `${where}: its size and its layout agree`);
      for (let n = 0; n < 60; n++) {
        const S = any(seen);
        const cards = arrange(R, S, g);
        assert.equal(cards.length, S.deck.length, `${where}: every card has a place`);
        const beside = sidePlaces(g, S.stock.length);
        for (const { c, x, y } of cards) {
          assert(x >= 0 && x + K.CW <= g.width + 0.01, `${where}: card ${c} is off the side`);
          assert(
            y >= 0 && y + K.CH <= g.bottom + 0.6,
            `${where}: card ${c} is off the end: ${y + K.CH} of ${g.bottom}`
          );
        }
        // no column runs into the deck or another pile
        const column = cards.filter(({ z, c }) => z >= 100 && S.tab.some((t) => t.includes(c)));
        for (const { c, x, y } of column)
          for (const p of beside)
            assert(
              !overlap({ x, y, w: K.CW, h: K.CH }, p),
              `${where}: card ${c} of a column lies over another pile`
            );
      }
    }
console.log(
  `places: every card on the screen, and clear of the bar and the other piles, at ${SIZES.length} sizes`
);
