// The one thing that the app from Google Play sells: All Themes, bought once and kept for good. js/unlock.js shows it, and
// js/locks.js knows what it opens. The website and the other apps never load this file.
//
// The store is reached through cordova-plugin-purchase, which tools/android.py puts into that app alone. It's the same as in
// Lettersphere, and gives the page a global CdvPurchase. Nobody checks a purchase but the store: what it says is bought is
// opened, and then the purchase is marked as finished. (Google gives the money back for one that isn't within three days.)
// tools/play-store.md says how it's set up in Play Console.
import { anyLocked, openAll } from './locks.js';

const PRODUCT = 'all_themes'; // its id in Play Console, which can never change
const PATIENCE = 15000; // ms for an answer from the store before the buttons can be used again
const HOPE = 8000; // ms to go on saying that the price is on its way

let P = null; // CdvPurchase, once it's here
let ready = false; // the store was asked what there is
let asked = 0; // when that was
let busy = false; // is a purchase, or getting one back, on its way?
let late = 0; // the timer that stops waiting for that
let changed = () => {}; // something is different now
let bought = () => {}; // All Themes was just opened

/** Wait for the plugin. (Cordova says when it's there, and says so again to who asks late.) */
const pluginHere = () =>
  new Promise((found) => {
    if (globalThis.CdvPurchase) return found();
    document.addEventListener('deviceready', () => found(), { once: true });
  });
/** What the store knows about All Themes: its price, and how to order it. */
const product = () => P?.store.get(PRODUCT, P.Platform.GOOGLE_PLAY);
/** It's the player's: open the themes, and say so. */
function give() {
  busy = false;
  if (anyLocked()) {
    openAll();
    bought();
  }
  changed();
}

/** Is something on its way that the player has to wait for? */
export const isBusy = () => busy;
/** Is there still hope for a price, or was the store asked too long ago? */
export const isAsking = () => Date.now() - asked < HOPE;
/**
 * Is it paid for, but the money isn't there yet (cash at a shop, say)? Google only says so in the purchase itself, and says
 * nothing more until it's paid or given up, which can take days.
 */
export const isPending = () =>
  !!P?.store.localTransactions.some((t) => t.isPending && t.state === P.TransactionState.INITIATED);
/** The price as the store writes it, like $2.99, or nothing while it isn't known. */
export const price = () => product()?.pricing?.price ?? '';

/**
 * Connect to the store. onChange() is called when the price is here, or something else is different, and onBought() when All
 * Themes was opened.
 */
export async function start({ onChange, onBought }) {
  changed = onChange;
  bought = onBought;
  asked = Date.now();
  setTimeout(changed, HOPE); // (when there's still no price by then)
  await pluginHere();
  P = globalThis.CdvPurchase;
  if (!P) return;
  const { store, Platform, ProductType } = P;
  store.register([{ id: PRODUCT, type: ProductType.NON_CONSUMABLE, platform: Platform.GOOGLE_PLAY }]);
  // (without a connection it isn't worth a word until the player wants something from it)
  store.error(() => changed());
  store
    .when()
    .productUpdated(() => changed())
    // paid, just now or since the last time
    .approved((transaction) => {
      give();
      transaction.finish();
    })
    // what this account has bought before, or is still paying for
    .receiptUpdated(() => {
      if (store.owned(PRODUCT)) return give();
      if (isPending()) busy = false;
      changed();
    });
  // (as long as Google Play can't be reached, this goes on trying)
  await store.initialize([Platform.GOOGLE_PLAY]).catch(() => {});
  ready = true;
  changed();
}

/** Ask for the price again, if it never came. */
export function refresh() {
  if (!ready || price() || isAsking()) return;
  asked = Date.now();
  P.store.update();
  setTimeout(changed, HOPE);
}

/** Wait for the store with this, but not forever. Gives its error, or nothing. */
async function wait(answer) {
  busy = true;
  changed();
  /** Enough: the player can go on. */
  const enough = () => {
    busy = false;
    changed();
  };
  clearTimeout(late);
  late = setTimeout(enough, PATIENCE);
  const error = await answer().catch((e) => e);
  if (error) {
    clearTimeout(late);
    busy = false;
  }
  changed();
  return error;
}

/** Buy it: the store's own page opens. Says 'failed' when that didn't work, but nothing when the player changed their mind. */
export async function buy() {
  const offer = product()?.getOffer();
  if (busy || !offer) return null;
  const error = await wait(() => P.store.order(offer));
  return error && error.code !== P.ErrorCode.PAYMENT_CANCELLED ? 'failed' : null;
}

/** Get it back, on a new phone for example. Says 'unreachable' or 'none' when that didn't work. */
export async function restore() {
  if (busy) return null;
  if (!ready) return 'unreachable';
  const error = await wait(() => P.store.restorePurchases());
  busy = false;
  if (P.store.owned(PRODUCT)) give();
  changed();
  if (!anyLocked()) return null;
  return error ? 'unreachable' : 'none';
}
