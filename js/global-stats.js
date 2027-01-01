// Global Stats: everybody's deals together, for today, this week, this month and all time. The statistics have a button for
// it, and this is only fetched when that's used. js/counting.js sends this player's own deals, and api/index.php adds them
// all up: { period: { what: { of what: how many } } }.
import { Settings } from './storage.js';
import { askTotals } from './counting.js';
import { KINDS } from './games/index.js';
import { titleOf } from './games/texts.js';
import { minutes } from './menu.js';
import { language, tr } from './i18n.js';
import { THEMES } from '../themes/js/themes.js';

/** The element with this id. */
const $ = (id) => document.getElementById(id);
const PERIODS = ['global.day', 'global.week', 'global.month', 'global.all'];
const ENOUGH = 20; // deals that have to be over before a game can be the hardest or the easiest one
let period = 'all'; // the one that shows
let totals = null; // the last ones that came
let asked = 0; // counts how often they were asked for

/** A number, written as in the player's language. how: as for Intl.NumberFormat. */
const num = (n, how) => new Intl.NumberFormat(language(), how).format(n);
/** A part of something in per cent, or a dash when there's nothing. digits: behind the point. */
const part = (n, all, digits = 0) =>
  all
    ? num(n / all, { style: 'percent', minimumFractionDigits: digits, maximumFractionDigits: digits })
    : '–';
/** Seconds in hours, or in minutes when it's less than one. */
const hours = (t) =>
  num(Math.floor(t / (t < 3600 ? 60 : 3600)), {
    style: 'unit',
    unit: t < 3600 ? 'minute' : 'hour',
    unitDisplay: 'long',
  });
/** All of these counts together. */
const sum = (counts) => Object.values(counts ?? {}).reduce((a, b) => a + b, 0);

/** What there is to say about the games in a period: { title, started, won, left }, for those that were played. */
const gamesIn = (now) =>
  KINDS.map(({ R, option, kind }) => ({
    title: titleOf(R, option),
    started: now.started?.[kind] ?? 0,
    won: now.won?.[kind] ?? 0,
    left: now.left?.[kind] ?? 0,
  })).filter(({ started, won, left }) => started + won + left);

/** The table of numbers for a period: a list of [what it is, how much]. */
function figures(now) {
  const games = gamesIn(now);
  const [won, left] = [sum(now.won), sum(now.left)];
  const most = games.reduce((a, b) => (b.started > (a?.started ?? 0) ? b : a), null);
  // (of the deals that are over, as others may still be won)
  const ease = (game) => game.won / (game.won + game.left);
  const known = games.filter((g) => g.won + g.left >= ENOUGH).sort((a, b) => ease(a) - ease(b));
  // (one alone is neither)
  const [hardest, easiest] = known.length > 1 ? [known[0], known.at(-1)] : [];
  /** A game's name with how often it's won. */
  const said = (game) => (game ? `${game.title} (${part(game.won, game.won + game.left)})` : '–');
  const [theme] = themesIn(now).filter(({ id }) => id !== 'shuffle');
  return [
    ['global.players', num(now.players?.[period] ?? 0)],
    ['global.started', num(sum(now.started))],
    ['global.won', num(won)],
    ['global.left', num(left)],
    ['stats.rate', part(won, won + left)],
    ['global.clean', num(sum(now.clean))],
    ['stats.daily', num(sum(now.daily))],
    ['global.winTime', won ? minutes(Math.round(sum(now.winTime) / won)) : '–'],
    ['global.time', hours(sum(now.time))],
    ['global.moves', num(sum(now.moves))],
    ['global.hints', num(sum(now.hints))],
    ['global.undos', num(sum(now.undos))],
    ['global.topGame', most?.title ?? '–'],
    ['global.hardest', said(hardest)],
    ['global.easiest', said(easiest)],
    ['global.topTheme', theme?.name ?? '–'],
  ];
}
/** The themes that were picked in a period, and Theme Shuffle: { id, name, n }, the most popular first. */
const themesIn = (now) =>
  [{ id: 'shuffle', name: tr('menu.shuffle') }, ...THEMES.map(({ id }) => ({ id, name: tr(`theme.${id}`) }))]
    .map((theme) => ({ ...theme, n: now.theme?.[theme.id] ?? 0 }))
    .filter(({ n }) => n)
    .sort((a, b) => b.n - a.n);

/**
 * A list with a bar for each: { name, n, says (beside its name), full (how much of its bar is filled, from 0 to 1), more (a
 * line under it) }, the largest first.
 */
function bars(list) {
  if (!list.length) return `<p class="note">${tr('global.none')}</p>`;
  const most = list[0].n;
  const items = list.map(
    ({ name, n, says, full = 1, more }) =>
      `<li><span>${name}</span><b>${says}</b>` +
      `<i style="--long: ${(n / most).toFixed(4)}; --full: ${full.toFixed(4)}"></i>` +
      (more ? `<small>${more}</small>` : '') +
      '</li>'
  );
  return `<ol>${items.join('')}</ol>`;
}

/** Show the period that's chosen. */
function draw() {
  for (const button of $('global-periods').children)
    button.setAttribute('aria-pressed', button.dataset.period === period);
  if (!totals) return;
  const now = totals[period] ?? {};
  const games = gamesIn(now)
    .sort((a, b) => b.started - a.started)
    .map(({ title, started, won, left }) => ({
      name: title,
      n: started,
      says: num(started),
      full: started ? Math.min(1, won / started) : 0,
      more: tr('global.ends', { won: num(won), left: num(left) }),
    }));
  const themes = themesIn(now);
  const all = themes.reduce((n, theme) => n + theme.n, 0);
  $('global-body').innerHTML =
    `<table class="figures">${figures(now)
      .map(([what, how]) => `<tr><th scope="row">${tr(what)}</th><td>${how}</td></tr>`)
      .join('')}</table>` +
    `<p class="note">${tr('global.utc')}</p>` +
    `<h3>${tr('global.games')}</h3>${bars(games)}` +
    `<h3>${tr('global.themes')}</h3><p class="note">${tr('global.themesNote')}</p>` +
    bars(themes.map(({ name, n }) => ({ name, n, says: `${num(n)} (${part(n, all, 1)})` })));
}

/** Ask for the numbers, and show them. Those from before stay meanwhile, and when there are no new ones. */
async function load() {
  const mine = ++asked;
  const body = $('global-body');
  if (!totals) body.innerHTML = `<p class="note">${tr('global.loading')}</p>`;
  const answer = await askTotals().catch(() => null);
  if (mine !== asked) return; // (it was asked for again meanwhile)
  totals = answer ?? totals;
  if (totals) return draw();
  body.innerHTML = `<p class="note">${tr('global.failed')}</p><button class="wide">${tr('global.retry')}</button>`;
  body.querySelector('button').addEventListener('click', load);
}

/** Open it. */
export function openGlobal() {
  $('global-periods').innerHTML = PERIODS.map(
    (key) => `<button data-period="${key.slice(7)}">${tr(key)}</button>`
  ).join('');
  $('dlg-global').querySelector('[data-setting]').checked = Settings.get('globalStats');
  draw();
  $('dlg-global').showModal();
  load();
}
// another period
$('global-periods').addEventListener('click', ({ target }) => {
  if (!target.dataset.period) return;
  ({ period } = target.dataset);
  draw();
});
