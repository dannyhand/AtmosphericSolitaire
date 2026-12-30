// The calendar of the Daily Deals: the days on which they were won, the earlier ones to play after all, and how many days
// in a row there have been. The button beside Daily Deal on the menu opens it.
//
// Every game has Daily Deals of its own, so a day is full when the chosen game's was won, and has a dot when only another
// game's was. For the days in a row, any game's will do. An earlier one counts for its own day, whenever it was won: a gap
// can be closed later. Nothing is kept for all this but the best scores in the statistics (`daily` in js/games/play.js), and
// each deal is worked out from its date (js/games/deals.js).
import { R, chosenFor, onTable, stats, today } from './games/play.js';
import { dateOf } from './games/deals.js';
import { KINDS, kindOf } from './games/index.js';
import { titleOf } from './games/texts.js';
import { language, tr } from './i18n.js';
import { Motion } from '../themes/js/motion.js';

/** The element with this id. */
const $ = (id) => document.getElementById(id);
const FIRST = '2026-01-01'; // the earliest one that can be played
let month = null; // the first day of the month that shows (a Date)
let chosen = null; // the day that's chosen, as in 2027-01-31

/** The day that a date like 2027-01-31 means. (At noon, as some days have no midnight when the clocks change.) */
const dayOf = (date) => new Date(...date.split('-').map((n, i) => n - (i === 1)), 12);
/** The day that's this many days after another one. */
const after = (day, n) => new Date(day.getFullYear(), day.getMonth(), day.getDate() + n, 12);
const writers = {}; // what writes dates, for each language and way (making one for every day would hold up the page)
/** A day as text, in the player's language. how: as for toLocaleDateString. */
const say = (day, how) => {
  const writer = (writers[language() + JSON.stringify(how)] ??= new Intl.DateTimeFormat(language(), how));
  const text = writer.format(day);
  return text[0].toUpperCase() + text.slice(1); // (Spanish begins months and weekdays with a small letter)
};
/** Which day a week begins with where the player is: 0 for Sunday, and 1 for Monday. */
function weekStart() {
  try {
    const here = new Intl.Locale(navigator.language);
    return (here.getWeekInfo?.() ?? here.weekInfo).firstDay % 7;
  } catch {
    return /^(en-US|es-(MX|US|419)|pt-BR|ja|he)/.test(navigator.language) ? 0 : 1; // (an older browser)
  }
}

/** The best score in the chosen game's Daily Deal of a date, or undefined when it wasn't won. */
const scoreOf = (date) => stats.daily[`${date}-${kindOf(R, chosenFor())}`];
/** The name of a game whose Daily Deal of this date was won, or undefined. */
function wonIn(date) {
  const game = KINDS.find(({ kind }) => stats.daily[`${date}-${kind}`] !== undefined);
  return game && titleOf(game.R, game.option);
}
/** The dates on which any Daily Deal was won. */
const wonDates = () => new Set(Object.keys(stats.daily).map((key) => key.slice(0, 10)));

/** How many days in a row had a win: { now, most }. Today only counts once it's won: until then the row isn't broken. */
function rows() {
  const won = wonDates();
  /** How many there are in a row up to this day, back from there. */
  const upTo = (day) => {
    let n = 0;
    while (won.has(dateOf(after(day, -n)))) n++;
    return n;
  };
  const now = dayOf(today());
  // (a row's last day is one with no win on the day after it)
  const ends = [...won].map(dayOf).filter((day) => !won.has(dateOf(after(day, 1))));
  return { now: upTo(won.has(today()) ? now : after(now, -1)), most: Math.max(0, ...ends.map(upTo)) };
}

/** Say what there is to know about the chosen day, and what the button does with it. */
function showDay() {
  for (const day of $('days').children) day.setAttribute('aria-pressed', day.dataset.date === chosen);
  $('day-date').textContent = say(dayOf(chosen), { weekday: 'short', month: 'short', day: 'numeric' });
  const score = scoreOf(chosen);
  const here = onTable(chosen);
  const other = wonIn(chosen);
  const how = here
    ? 'calendar.here'
    : score !== undefined
      ? 'calendar.won'
      : other
        ? 'calendar.other'
        : 'calendar.open';
  $('day-how').textContent = tr(how, { points: score, game: other });
  $('day-play').textContent = tr(
    here ? 'menu.continue' : score === undefined ? 'menu.play' : 'calendar.again'
  );
}

/** A day in the calendar. */
function makeDay(day, won) {
  const el = document.createElement('button');
  const date = dateOf(day);
  el.dataset.date = date;
  el.innerHTML = `<span>${day.getDate()}</span>`;
  el.disabled = date > today() || date < FIRST;
  const mine = scoreOf(date) !== undefined;
  const others = !mine && won.has(date);
  el.classList.toggle('done', mine);
  el.classList.toggle('dotted', others);
  if (date === today()) el.setAttribute('aria-current', 'date');
  // (a screen reader says the whole date, and whether it was won)
  const what = mine ? tr('calendar.done') : others ? tr('calendar.other', { game: wonIn(date) }) : '';
  el.setAttribute('aria-label', [say(day, { dateStyle: 'full' }), what].filter(Boolean).join('. '));
  // it's chosen
  el.addEventListener('click', () => {
    chosen = date;
    showDay();
  });
  return el;
}

/** Show the month, with the chosen day if it's in there, or else its last day that can be played. */
function showMonth() {
  const next = new Date(month.getFullYear(), month.getMonth() + 1, 1, 12);
  $('calendar-title').textContent = say(month, { month: 'long', year: 'numeric' });
  $('month-back').disabled = dateOf(month) <= FIRST;
  $('month-on').disabled = dateOf(next) > today();
  const won = wonDates();
  const days = [];
  for (let day = month; day < next; day = after(day, 1)) days.push(makeDay(day, won));
  days[0].style.gridColumnStart = ((month.getDay() - weekStart() + 7) % 7) + 1;
  $('days').replaceChildren(...days);
  const open = days.filter((el) => !el.disabled).map((el) => el.dataset.date);
  if (!open.includes(chosen)) chosen = open.at(-1);
  showDay();
}

/** Go this many months on, or back. They come in from that side. */
function turnMonth(n) {
  if ($(n < 0 ? 'month-back' : 'month-on').disabled) return;
  month = new Date(month.getFullYear(), month.getMonth() + n, 1, 12);
  showMonth();
  if (Motion.reduced) return;
  for (const id of ['days', 'calendar-title'])
    $(id).animate(
      [
        { opacity: 0, translate: `${30 * n}px 0` },
        { opacity: 1, translate: '0 0' },
      ],
      { duration: 200, easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)' }
    );
}

/** Have the calendar ready. play(date) is called when the player wants the Daily Deal of a day. */
export function makeCalendar(play) {
  $('month-back').addEventListener('click', () => turnMonth(-1));
  $('month-on').addEventListener('click', () => turnMonth(1));
  // play the chosen day's
  $('day-play').addEventListener('click', () => {
    $('dlg-calendar').close();
    play(chosen);
  });
  // a finger can push the months along too: where it came down, or null
  let from = null;
  // it comes down...
  $('days').addEventListener(
    'pointerdown',
    (e) => (from = e.isPrimary ? { x: e.clientX, y: e.clientY } : null)
  );
  // ...and goes up again, further to one side
  $('days').addEventListener('pointerup', (e) => {
    if (!from) return;
    const [x, y] = [e.clientX - from.x, e.clientY - from.y];
    from = null;
    if (Math.abs(x) > 45 && Math.abs(x) > 2 * Math.abs(y)) turnMonth(x < 0 ? 1 : -1);
  });
}

/** Open it at today. */
export function openCalendar() {
  chosen = today();
  const now = dayOf(chosen);
  month = new Date(now.getFullYear(), now.getMonth(), 1, 12);
  // the names of the days of the week, each as short as it gets
  const sunday = new Date(2026, 1, 1, 12);
  $('weekdays').replaceChildren(
    ...Array.from({ length: 7 }, (_, i) => {
      const el = document.createElement('span');
      el.textContent = after(sunday, weekStart() + i).toLocaleDateString(language(), { weekday: 'narrow' });
      return el;
    })
  );
  $('calendar-game').textContent = titleOf(R, chosenFor());
  const { now: row, most } = rows();
  $('calendar-row').textContent = row ? tr('calendar.row', { n: row }) : tr('calendar.noRow');
  $('calendar-most').textContent = most > row ? tr('calendar.most', { n: most }) : '';
  showMonth();
  $('dlg-calendar').showModal();
}
