// Klondike solver: proves a deal winnable (draw 1 or draw 3, unlimited passes
// through the deck). It has a fixed budget and no randomness, so the same deal
// gives the same answer on every device, which the Daily Deal relies on. The
// game runs it in a worker (js/games/worker.js).
//
// Cards are numbers, as in rules.js: suit * 13 + (rank - 1), suits d h s c.

/** A card's suit: 0 diamonds, 1 hearts, 2 spades, 3 clubs. */
const suit = (c) => (c / 13) | 0;
/** A card's rank: 1 (ace) to 13 (king). */
const rank = (c) => (c % 13) + 1;
/** Is it a diamond or a heart? */
const red = (c) => suit(c) < 2;

/** Deal a deck the way rules.js does: { tab: the seven columns, stock: what's left }. */
export function layout(deck) {
  const d = deck.slice(),
    tab = [[], [], [], [], [], [], []];
  for (let i = 0; i < 7; i++) for (let j = i; j < 7; j++) tab[j].push(d.pop());
  return { tab, stock: d };
}

/**
 * Look for a way to win from here, one position after another, going back whenever it's stuck.
 *
 * g: { tab: the columns (bottom to top), down: how many cards of each are hidden, stock and
 * waste (their top card last), found: how many cards each foundation has, mode: draw 1 or 3 }.
 * budget: how many positions to try at most.
 * Returns true when there is a way (with wantPath: its moves, see undoLog), false when none was
 * found in time.
 */
export function solve(g, budget, wantPath) {
  const mode = g.mode === 3 ? 3 : 1;
  const found = (g.found || [0, 0, 0, 0]).slice();
  const cols = g.tab.map((t) => t.slice()),
    down = g.down.slice();
  // talon: everything in draw order; waste is T[0..i-1] (top T[i-1]), stock is T[i..]
  const T = (g.waste || []).concat(g.stock.slice().reverse());
  let i = (g.waste || []).length;
  const seen = new Set();
  let nodes = 0;

  // may c go on its foundation?
  const canFound = (c) => found[suit(c)] === rank(c) - 1;
  // may c go on card t in a column?
  const canOn = (c, t) => red(c) !== red(t) && rank(t) === rank(c) + 1;
  // safe to auto-play: aces/twos, or both opposite-colour foundations are high enough that nothing needs it
  const safe = (c) => {
    const r = rank(c);
    if (r <= 2) return true;
    const o = red(c) ? [2, 3] : [0, 1];
    return found[o[0]] >= r - 1 && found[o[1]] >= r - 1;
  };
  // the position as text, to know it again (the order of the columns doesn't matter)
  const key = () => {
    const cs = cols
      .map((t, k) => down[k] + ':' + t.join(','))
      .sort()
      .join('|');
    return found.join(',') + '#' + cs + '#' + T.join(',') + '@' + i;
  };
  // talon positions reachable by drawing (with recycling): position p means waste top = T[p-1]
  const reach = () => {
    const out = new Set(),
      n = T.length;
    if (!n) return [];
    if (i > 0) out.add(i);
    for (let p = i; p < n;) {
      p = Math.min(p + mode, n);
      out.add(p);
    }
    for (let p = 0; p < n;) {
      p = Math.min(p + mode, n);
      out.add(p);
    }
    return [...out];
  };

  // The search changes one position in place, and undoes it to go back. undoLog has what was
  // done: ['tf', column, card, turned one up?] column to foundation; ['tt', from, to, how many
  // cards, turned one up?] column to column; ['wf', place, place before, card] drawn card to
  // foundation; ['wt', place, place before, column] drawn card to column.
  const undoLog = [];
  // put on the foundations whatever is safe there, and say how many cards that were
  function autoplay() {
    let moved = 0,
      again = true;
    while (again) {
      again = false;
      for (let k = 0; k < 7; k++) {
        const t = cols[k];
        if (t.length > down[k] && canFound(t[t.length - 1]) && safe(t[t.length - 1])) {
          const c = t.pop();
          found[suit(c)]++;
          let flip = false;
          if (t.length && down[k] === t.length) {
            down[k]--;
            flip = true;
          }
          undoLog.push(['tf', k, c, flip]);
          moved++;
          again = true;
        }
      }
    }
    return moved;
  }
  // take back moves until there are n left in the log
  function undoTo(n) {
    while (undoLog.length > n) {
      const u = undoLog.pop();
      if (u[0] === 'tf') {
        const [, k, c, flip] = u;
        if (flip) down[k]++;
        cols[k].push(c);
        found[suit(c)]--;
      } else if (u[0] === 'tt') {
        const [, a, b, n2, flip] = u;
        if (flip) down[a]++;
        cols[a].push(...cols[b].splice(cols[b].length - n2));
      } else if (u[0] === 'wf') {
        const [, p, oldI, c] = u;
        T.splice(p - 1, 0, c);
        i = oldI;
        found[suit(c)]--;
      } else if (u[0] === 'wt') {
        const [, p, oldI, b] = u;
        T.splice(p - 1, 0, cols[b].pop());
        i = oldI;
      }
    }
  }
  // won, or certain to be: with no hidden cards and no deck, the rest goes by itself
  const won = () =>
    found[0] + found[1] + found[2] + found[3] === 52 || (down.every((d) => d === 0) && T.length === 0);

  // every move worth trying from here, the most promising first: [how promising (0 is best), its kind, ...]
  function moves() {
    const m = [];
    // 1. tableau -> foundation
    for (let k = 0; k < 7; k++) {
      const t = cols[k];
      if (t.length > down[k] && canFound(t[t.length - 1])) m.push([0, 'tf', k]);
    }
    // 2. talon -> foundation
    for (const p of reach()) if (canFound(T[p - 1])) m.push([1, 'wf', p]);
    // 3. tableau -> tableau: whole face-up runs (reveals a card / empties a column), or partial runs that free a foundation card
    for (let a = 0; a < 7; a++) {
      const t = cols[a];
      if (t.length === down[a]) continue;
      for (let j = down[a]; j < t.length; j++) {
        const c = t[j],
          whole = j === down[a];
        if (!whole && !canFound(t[j - 1])) continue;
        for (let b = 0; b < 7; b++) {
          if (b === a) continue;
          const u = cols[b];
          if (u.length ? canOn(c, u[u.length - 1]) : rank(c) === 13 && !(whole && down[a] === 0)) {
            m.push([whole ? (down[a] ? 2 : 4) : 3, 'tt', a, b, t.length - j]);
            if (!u.length) break; // all empty columns are equivalent
          }
        }
      }
    }
    // 4. talon -> tableau
    for (const p of reach()) {
      const c = T[p - 1];
      for (let b = 0; b < 7; b++) {
        const u = cols[b];
        if (u.length ? canOn(c, u[u.length - 1]) : rank(c) === 13) {
          m.push([u.length ? 3 : 4, 'wt', p, b]);
          if (!u.length) break;
        }
      }
    }
    m.sort((x, y) => x[0] - y[0]);
    return m;
  }
  // make one of those moves
  function apply(mv) {
    const t = mv[1];
    if (t === 'tf') {
      const k = mv[2],
        col = cols[k],
        c = col.pop();
      found[suit(c)]++;
      let flip = false;
      if (col.length && down[k] === col.length) {
        down[k]--;
        flip = true;
      }
      undoLog.push(['tf', k, c, flip]);
    } else if (t === 'tt') {
      const [, , a, b, n] = mv;
      cols[b].push(...cols[a].splice(cols[a].length - n));
      let flip = false;
      if (cols[a].length && down[a] === cols[a].length) {
        down[a]--;
        flip = true;
      }
      undoLog.push(['tt', a, b, n, flip]);
    } else if (t === 'wf') {
      const p = mv[2],
        c = T[p - 1],
        oldI = i;
      T.splice(p - 1, 1);
      i = p - 1;
      found[suit(c)]++;
      undoLog.push(['wf', p, oldI, c]);
    } else if (t === 'wt') {
      const [, , p, b] = mv,
        c = T[p - 1],
        oldI = i;
      T.splice(p - 1, 1);
      i = p - 1;
      cols[b].push(c);
      undoLog.push(['wt', p, oldI, b]);
    }
  }

  // the search, depth first: `stack` has the position at each depth, and which of its moves were tried
  autoplay();
  if (won()) return wantPath ? undoLog.slice() : true;
  seen.add(key());
  const stack = [{ mark: undoLog.length, list: moves(), idx: 0 }];
  while (stack.length) {
    if (++nodes > budget) return false;
    const fr = stack[stack.length - 1];
    if (fr.idx >= fr.list.length) {
      stack.pop();
      if (stack.length) undoTo(stack[stack.length - 1].child);
      continue;
    }
    const mv = fr.list[fr.idx++];
    fr.child = undoLog.length;
    apply(mv);
    autoplay();
    if (won()) return wantPath ? undoLog.slice() : true;
    const k = key();
    if (seen.has(k)) {
      undoTo(fr.child);
      continue;
    }
    seen.add(k);
    stack.push({ mark: undoLog.length, list: moves(), idx: 0 });
  }
  return false;
}

/** A deck that has just been dealt, in the form that solve takes. mode: draw 1 or 3. */
export function start(deck, mode) {
  const { tab, stock } = layout(deck);
  return { tab, down: tab.map((t) => t.length - 1), stock, waste: [], found: [0, 0, 0, 0], mode };
}
/** The same as solve for a deck that's still to be dealt. */
export const solveDeck = (deck, mode, budget, wantPath) => solve(start(deck, mode), budget, wantPath);

/** Random numbers (0 to 1) that are the same for the same seed, on every device. (Its name is mulberry32.) */
function mulberry32(a) {
  // the next number
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** A shuffled deck that's always the same for the same seed. */
export function seededDeck(seed) {
  const r = mulberry32(seed),
    d = Array.from({ length: 52 }, (_, k) => k);
  for (let k = 51; k > 0; k--) {
    const j = Math.floor(r() * (k + 1));
    [d[k], d[j]] = [d[j], d[k]];
  }
  return d;
}
/** A number made from a text, to use as a seed (FNV-1a). */
function hashStr(s) {
  let h = 2166136261;
  for (let k = 0; k < s.length; k++) {
    h ^= s.charCodeAt(k);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
/** The Daily Deal of a date: the first of its decks that can be won, the same on every device. { deck, attempt }, or null. */
export function dailyDeck(dateStr, mode, budget) {
  for (let n = 0; n < 500; n++) {
    const d = seededDeck(hashStr(`atmospheric-${dateStr}-d${mode}-${n}`));
    if (solveDeck(d, mode, budget)) return { deck: d, attempt: n };
  }
  return null;
}

// ---------------- a simple player ----------------
const COLUMNS = [0, 1, 2, 3, 4, 5, 6];
/** A pile's top card. */
const top = (pile) => pile[pile.length - 1];
/** May card c lie on card t in a column? */
const fits = (c, t) => red(c) !== red(t) && rank(t) === rank(c) + 1;

/**
 * The moves of a simple player who never peeks at hidden cards, if they win from here. That player plays to the
 * foundations whenever it can, prefers moves that uncover a hidden card, puts kings into empty columns only to
 * free a hidden card, plays the drawn cards onto the board, and otherwise draws, until a whole time through the
 * deck changes nothing. g is what solve takes, and the moves are in its form (without what's only there to undo
 * them), or null.
 */
export function blindPath(g) {
  const cols = g.tab.map((t) => t.slice());
  const down = g.down.slice();
  const found = g.found.slice();
  const st = g.stock.slice();
  const wa = g.waste.slice();
  const path = [];
  // may c go on its foundation?
  const toF = (c) => found[suit(c)] === rank(c) - 1;
  // the first column that c may go to, other than column a: one with cards, or else an empty one for a king
  const goal = (c, a) =>
    COLUMNS.find((b) => b !== a && cols[b].length && fits(c, top(cols[b]))) ??
    (rank(c) === 13 ? COLUMNS.find((b) => !cols[b].length) : undefined);
  // turn up column k's last card, if it's hidden
  const flip = (k) => {
    if (cols[k].length && down[k] >= cols[k].length) down[k] = cols[k].length - 1;
  };
  // make the first move there is, and say whether there was one
  const move = () => {
    // 1. anything to a foundation
    for (const k of COLUMNS)
      if (cols[k].length > down[k] && toF(top(cols[k]))) {
        const c = cols[k].pop();
        path.push(['tf', k, c]);
        found[suit(c)]++;
        flip(k);
        return true;
      }
    if (wa.length && toF(top(wa))) {
      path.push(['wf', wa.length]);
      found[suit(wa.pop())]++;
      return true;
    }
    // 2. a whole face-up run off hidden cards (from the column with the most of them first)
    const hiding = COLUMNS.filter((k) => down[k] > 0 && cols[k].length > down[k]);
    for (const a of hiding.sort((x, y) => down[y] - down[x])) {
      const b = goal(cols[a][down[a]], a);
      if (b === undefined) continue;
      path.push(['tt', a, b, cols[a].length - down[a]]);
      cols[b].push(...cols[a].splice(down[a]));
      flip(a);
      return true;
    }
    // 3. the drawn card onto the board
    const b = wa.length ? goal(top(wa)) : undefined;
    if (b === undefined) return false;
    path.push(['wt', wa.length, null, b]);
    cols[b].push(wa.pop());
    return true;
  };
  let idle = 0; // how often the deck was turned over since the last move
  for (let guard = 0; guard < 4000; guard++) {
    if (found.every((f) => f === 13)) return path;
    if (down.every((d) => d <= 0) && !st.length && !wa.length) return path; // everything face-up: just finish
    if (move()) idle = 0;
    // 4. draw, or turn the deck over; give up after a whole time through it with nothing to do
    else if (st.length) for (let k = 0; k < g.mode && st.length; k++) wa.push(st.pop());
    else if (!wa.length || ++idle > 1) return null;
    else while (wa.length) st.push(wa.pop());
  }
  return null;
}
/** Does that player win this deck? Then it's an easy one. */
export const blindWin = (deck, mode) => !!blindPath(start(deck, mode));

/**
 * The next move that helps, for when no way to win is known: in the form of solve's moves, or null when a whole time
 * through the deck offers nothing. Each of these is a step forward that none of the others takes back, so whoever
 * follows them never goes round in circles. g is what solve takes.
 */
export function nextMove({ tab, down, found, stock, waste, mode }) {
  // may c go on its foundation?
  const toF = (c) => found[suit(c)] === rank(c) - 1;
  // is it a king?
  const king = (c) => rank(c) === 13;
  // the columns that c may go to, other than column a. For a king: only the first empty one
  const goals = (c, a) =>
    king(c)
      ? COLUMNS.filter((k) => !tab[k].length).slice(0, 1)
      : COLUMNS.filter((k) => k !== a && tab[k].length && fits(c, top(tab[k])));
  // the cards of the deck that can come up, each with its place: in what's left of this time through, then in the next
  const all = waste.concat(stock.slice().reverse());
  const places = new Set(waste.length ? [waste.length] : []);
  for (const from of [waste.length, 0])
    for (let p = from; p < all.length;) places.add((p = Math.min(p + mode, all.length)));
  const deck = [...places].map((p) => [p, all[p - 1]]);
  // the columns with hidden cards, those with the most first
  const hiding = COLUMNS.filter((k) => down[k]).sort((a, b) => down[b] - down[a]);

  // 1. the top card of a column to its foundation
  for (const a of COLUMNS) if (tab[a].length && toF(top(tab[a]))) return ['tf', a, top(tab[a])];
  // 2. uncover a hidden card
  for (const a of hiding) {
    const [b] = goals(tab[a][down[a]], a);
    if (b !== undefined) return ['tt', a, b, tab[a].length - down[a]];
  }
  // 3. lift the end of a run off a card that can go to its foundation
  for (const a of COLUMNS)
    for (let j = down[a] + 1; j < tab[a].length; j++) {
      const [b] = toF(tab[a][j - 1]) ? goals(tab[a][j], a) : [];
      if (b !== undefined) return ['tt', a, b, tab[a].length - j];
    }
  // 4. empty a column when a king is waiting for one
  if (hiding.some((a) => king(tab[a][down[a]])) || deck.some(([, c]) => king(c)))
    for (const a of COLUMNS) {
      const [b] = tab[a].length && !down[a] && !king(tab[a][0]) ? goals(tab[a][0], a) : [];
      if (b !== undefined) return ['tt', a, b, tab[a].length];
    }
  // 5. a card of the deck on which something can go that uncovers a hidden card, or else the first one that has a place
  for (const [p, c] of deck)
    for (const b of goals(c))
      if (hiding.some((a) => a !== b && fits(tab[a][down[a]], c))) return ['wt', p, null, b];
  for (const [p, c] of deck) {
    if (toF(c)) return ['wf', p];
    const [b] = goals(c);
    if (b !== undefined) return ['wt', p, null, b];
  }
  return null;
}
/** A random deck that the simple player wins, or null when `tries` of them had none. */
export function easyDeck(mode, tries) {
  for (let n = 0; n < (tries || 3000); n++) {
    const d = seededDeck((Math.random() * 4294967296) >>> 0);
    if (blindWin(d, mode)) return d;
  }
  return null;
}
