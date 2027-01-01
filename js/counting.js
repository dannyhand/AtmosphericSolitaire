// Counts this player's deals for Global Stats, the numbers of everybody together (js/global-stats.js shows them).
//
// When a deal begins (with its first move), and when it's won or left for another, a few numbers about it go to the game's
// server: which game and theme it was, how long it took, and so on. api/index.php adds them to the totals and keeps nothing
// else. There's no name or ID in it, and nothing that says which deals were the same player's. Whether the player is new
// today, this week, this month or altogether is worked out here, so that they can be counted without one.
//
// What can't be sent now waits for the next time. Nothing in the game waits for any of this. A switch at the end of Global
// Stats turns it off. What the privacy page says about it (privacy/) has to stay true.
import { Store, Settings } from './storage.js';
import { Native } from './native.js';
import { picked } from './theme-shuffle.js';
import { whenIdle } from './idle.js';

/**
 * Where it's counted, or null for nowhere. The website's files and the server are together, and the beta has its own. The
 * apps need the whole address. Where the game is being worked on nothing is counted, unless the page is opened with
 * #test-global, as tests/global.py does.
 */
const SERVER = Native.isApp
  ? 'https://atmosolitaire.com/api/'
  : location.protocol === 'https:' || location.hash === '#test-global'
    ? new URL('../api/', import.meta.url).href
    : null;
const AT_ONCE = 50; // deals in one message, at most (MOST_DEALS in api/index.php)
const MOST = 500; // deals that wait, at most: the oldest go first
const PATIENCE = 15000; // ms until an answer that doesn't come is given up
const DAY = 86400000;

/**
 * What's kept: { waiting: the deals that weren't sent yet, sending: { key, deals } that are on their way (they're sent again
 * with the same key when no answer came, and the server counts them once), seen: when this player was last counted }. It's
 * read anew each time, as the game can be open twice.
 */
const kept = () => ({ waiting: [], sending: null, seen: null, ...Store.get('global', null) });
/** Change some of that. */
const keep = (changes) => Store.set('global', { ...kept(), ...changes });

/** The days on which the day, the week and the month of a time begin, as numbers. (UTC, as on the server; weeks begin on Monday.) */
function startsOf(time) {
  const day = Math.floor(time / DAY);
  const date = new Date(time);
  return { day, week: day - ((date.getUTCDay() + 6) % 7), month: day - date.getUTCDate() + 1 };
}
/** In which periods has this player not been counted yet? From now on they have. */
function firstIn(time) {
  const { seen } = kept();
  const starts = startsOf(time);
  keep({ seen: starts });
  // ("all" is for all time)
  return seen
    ? Object.keys(starts).filter((period) => starts[period] > seen[period])
    : [...Object.keys(starts), 'all'];
}

/** Put a deal in line, to be sent in a moment. */
function add(deal) {
  keep({ waiting: [...kept().waiting, deal].slice(-MOST) });
  soon();
}
/** A deal of this kind of game (kindOf in js/games/index.js) has begun. Says whether it's counted: only then does its end count too. */
export function countStart(kind) {
  if (!SERVER || !Settings.get('globalStats')) return false;
  const at = Date.now();
  add({ what: 'started', kind, at, theme: picked(), first: firstIn(at) });
  return true;
}
/** One that was counted is over: what became of it is 'won' or 'left'. */
export function countEnd(what, kind, { time, moves, hints = 0, undos = 0, daily }) {
  if (!SERVER || !Settings.get('globalStats')) return;
  add({ what, kind, at: Date.now(), time, moves, hints, undos, daily: !!daily });
}

let timer = 0;
/** Send what's waiting when the cards have come to rest. */
function soon() {
  clearTimeout(timer);
  timer = setTimeout(() => whenIdle(() => send()), 2000);
}
let going = null; // the sending that's going on
/** Send all that's waiting, if that's possible just now. Resolves when there's no more to do. */
export function send() {
  return (going ??= sendAll().finally(() => (going = null)));
}
/** Send one message after another, until nothing is left or one doesn't get through. */
async function sendAll() {
  while (SERVER && Settings.get('globalStats')) {
    let { waiting, sending } = kept();
    if (!sending) {
      if (!waiting.length) return;
      sending = { key: newKey(), deals: waiting.slice(0, AT_ONCE) };
      keep({ sending, waiting: waiting.slice(AT_ONCE) });
    }
    const now = Date.now();
    // (how long ago each was, as a device's clock can be wrong)
    const deals = sending.deals.map(({ at, ...deal }) => ({
      ...deal,
      ago: Math.max(0, Math.round((now - at) / 1000)),
    }));
    try {
      const answer = await ask({
        method: 'POST',
        body: JSON.stringify({ key: sending.key, deals }),
        keepalive: true, // (also when the game is closed just then)
      });
      // busy, or something is wrong there: another time. (What it doesn't want at all is dropped, or nothing would ever get past it)
      if (answer.status === 429 || answer.status >= 500 || answer.status === 404) return;
    } catch {
      return; // (no connection)
    }
    if (kept().sending?.key === sending.key) keep({ sending: null });
  }
}
/** A text that no other message has. (crypto.randomUUID is too new for some phones.) */
const newKey = () =>
  [...crypto.getRandomValues(new Uint8Array(16))].map((n) => n.toString(16).padStart(2, '0')).join('');
/** Ask the server something, but not for ever. */
function ask(how) {
  const giveUp = new AbortController();
  const late = setTimeout(() => giveUp.abort(), PATIENCE);
  return fetch(SERVER, { ...how, signal: giveUp.signal }).finally(() => clearTimeout(late));
}

/** Everybody's totals, as api/index.php has them, with this player's own in there. It throws when they can't be had. */
export async function askTotals() {
  await send();
  const answer = SERVER && (await ask({ cache: 'no-store' }));
  if (!answer?.ok) throw new Error('no answer');
  return answer.json();
}
/** Forget what's still waiting: the player doesn't want to be counted any more. */
export const forget = () => keep({ waiting: [], sending: null });

/** Start: what's left from the last time goes now, and what can't be sent goes when there's a connection again. */
export function startCounting() {
  if (!SERVER) return;
  addEventListener('online', soon);
  if (kept().waiting.length || kept().sending) soon();
}
