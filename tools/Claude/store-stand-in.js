// Stands in for Google Play's store (cordova-plugin-purchase), to try All Themes where nothing can be bought: in the tests
// (tests/play.py), and on a phone, in the app that `tools/android.py out --test --play` makes. It never asks for money.
//
// window.standIn says how it behaves: { owned, price, answers }. answers is what comes of buying: 'bought', 'cancelled',
// 'failed' or 'pending' (paid when standIn.pay() is called). What was bought is forgotten when the app starts again.
window.standIn = { owned: false, price: '$2.99', answers: 'bought', ...window.standIn };
window.CdvPurchase = (() => {
  const { standIn } = window;
  const heard = {}; // who wants to know about what
  /** Tell them. */
  const tell = (what, about) => heard[what]?.(about);
  /** The only way to order it. */
  const getOffer = () => ({ id: 'all_themes' });
  const when = {};
  for (const what of ['productUpdated', 'approved', 'pending', 'receiptUpdated'])
    when[what] = (fn) => {
      heard[what] = fn;
      return when;
    };
  /** Paid: as the store says it. */
  standIn.pay = () => {
    standIn.owned = true;
    tell('approved', {
      products: [{ id: 'all_themes' }],
      /** The game has given what was bought. */
      finish: () => (standIn.finished = true),
    });
  };
  /** Wait a moment, as for a store. */
  const moment = () => new Promise((done) => setTimeout(done, 300));
  return {
    Platform: { GOOGLE_PLAY: 'android-playstore' },
    ProductType: { NON_CONSUMABLE: 'non consumable' },
    ErrorCode: { PAYMENT_CANCELLED: 6777006 },
    store: {
      /** What the game wants to sell. */
      register: (products) => (standIn.products = products),
      /** Who wants to know about errors. */
      error: (fn) => (heard.error = fn),
      /** What it can tell about. */
      when: () => when,
      /** The game starts: say the price, and what's owned. */
      async initialize() {
        await moment();
        tell('productUpdated');
        tell('receiptUpdated');
      },
      /** The game asks again. */
      async update() {
        await moment();
        tell('productUpdated');
      },
      /** A product, once there's a price for it. */
      get: () => standIn.price && { pricing: { price: standIn.price }, getOffer },
      /** Was it bought? */
      owned: () => standIn.owned,
      /** Buy it. */
      async order() {
        await moment();
        if (standIn.answers === 'cancelled') return { code: 6777006 };
        if (standIn.answers === 'failed') return { code: 1, message: 'It did not work.' };
        if (standIn.answers === 'pending') tell('pending');
        else standIn.pay();
      },
      /** Ask what's owned. */
      async restorePurchases() {
        await moment();
        tell('receiptUpdated');
      },
    },
  };
})();
