// All Themes in the app from Google Play: its button in the theme selector, and the page that opens for a locked theme.
// That one shows the theme itself behind it, alive and with its deck, until the page is closed again. (js/app.js only loads
// this file in that app.)
import { LOCKED, anyLocked, isOpen } from './locks.js';
import * as Purchases from './purchases.js';
import { tr } from './i18n.js';

/** The element with this id. */
const $ = (id) => document.getElementById(id);
let wanted = null; // the theme that the player tapped (its id), or null when it was the button for all of them
let message = ''; // what the store said to the last thing that the player wanted (one of NOTES)
// the line above the buttons: what's going on, or went wrong
const NOTES = {
  loading: 'unlock.loading',
  waiting: 'unlock.waiting',
  unreachable: 'unlock.unreachable',
  failed: 'unlock.failed',
  pending: 'unlock.pending',
  none: 'unlock.none',
};

/** Write everything as it is now: the button in the selector, and the page. */
export function draw() {
  const price = Purchases.price();
  const n = LOCKED.length;
  $('all-themes').hidden = !anyLocked();
  $('all-themes-about').textContent = tr('unlock.about', { n });
  $('all-themes-price').textContent = price;
  $('unlock-theme').textContent = wanted
    ? tr('unlock.theme', { theme: tr(`theme.${wanted}`), n })
    : tr('unlock.themes', { n });
  $('btn-unlock').textContent = price ? tr('unlock.buyFor', { price }) : tr('unlock.buy');
  $('btn-unlock').disabled = !price || Purchases.isBusy();
  $('btn-restore').disabled = Purchases.isBusy();
  const waiting = price ? '' : Purchases.isAsking() ? 'loading' : 'unreachable';
  const note = Purchases.isBusy() ? 'waiting' : message || waiting;
  $('unlock-note').textContent = note && tr(NOTES[note]);
}

let preview = () => {}; // puts a theme on the screen (startUnlock's show)
/** Open the page, for a locked theme (its id) or for all of them. */
export function openUnlock(id = null) {
  wanted = id;
  message = '';
  Purchases.refresh();
  draw();
  $('dlg-unlock').scrollTop = 0;
  $('dlg-unlock').showModal();
  if (id) preview(id);
}

/** Do what a button is for, and show what comes of it. */
async function ask(what) {
  message = '';
  message = (await what()) ?? message;
  draw();
}

/**
 * Get it going. show(id) puts a theme on the screen for as long as the page is open, and show(null) the player's again.
 * opened(id) is called when the themes are open, with the one that the player wanted, or null.
 */
export function startUnlock({ show, opened }) {
  preview = show;
  $('all-themes').addEventListener('click', () => openUnlock());
  $('btn-unlock').addEventListener('click', () => ask(Purchases.buy));
  $('btn-restore').addEventListener('click', () => ask(Purchases.restore));
  // closed, in whatever way: back to the player's theme
  $('dlg-unlock').addEventListener('close', () => {
    if (wanted && !isOpen(wanted)) show(null);
    wanted = null;
  });
  Purchases.start({
    onChange: draw,
    /** Bought: go on with the theme that the player wanted, if that page is still open. */
    onBought() {
      const theme = $('dlg-unlock').open ? wanted : null;
      opened(theme);
      $('dlg-unlock').close();
    },
    /** The payment takes a while. */
    onPending() {
      message = 'pending';
      draw();
    },
  });
}
