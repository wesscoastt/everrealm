// The Everrealm store: cosmetics for real money, to keep the realm running. Nothing in it makes
// anyone stronger: mounts all keep the same pace, and the rest is looks.
//
// How a purchase stays safe:
//  - The game never sees a card. "Buy" asks this server for a checkout; the server asks Stripe for a
//    Checkout Session (Stripe's own hosted payment page) and sends the player there. Card numbers are
//    typed into Stripe's page, never into ours.
//  - The server decides the price. The player only names what they want; the amount comes from the
//    catalog below, so a doctored request can't buy anything cheaper.
//  - Nothing is granted when the player comes back from the payment page (that page can be faked).
//    It's granted when Stripe tells the server the payment went through, in a webhook signed with a
//    secret only Stripe and the server know. The signature and its timestamp are checked before
//    anything is read, and each payment is granted once however many times Stripe repeats it.
//  - What you own lives with your account on the server, so it follows you to every character and
//    device, and the game asks the server what you own rather than trusting the browser.
//  - A refund or a chargeback takes the order back: a full refund (charge.refunded) or a dispute opened
//    (charge.dispute.created) removes what that order granted, unless another order of the account's
//    also granted it; a dispute that goes the store's way (charge.dispute.closed, won) gives it back.
//    The order is found from the payment through Stripe's own record of the checkout.
//
// The keys are the owner's: STRIPE_SECRET_KEY (sk_test_... while testing, sk_live_... once open),
// STRIPE_WEBHOOK_SECRET (whsec_..., from the webhook's page in Stripe's dashboard, pointed at
// <realm>/api/store/webhook for checkout.session.completed, checkout.session.async_payment_succeeded,
// charge.refunded, charge.dispute.created and charge.dispute.closed), and STORE_RETURN_URL (the game's page).
// They're set in the host's environment (Render), never in the repository or the browser. Without
// them the store shows its goods and says it isn't open yet.

import crypto from 'node:crypto';

/** What's for sale, by its id: the price in cents (USD), and the game items it grants. */
export const CATALOG = {
  starstag: { cat: 'mounts', name: 'Starlit stag', price: 999, items: ['mount_store_starstag'], blurb: 'A stag the colour of the night sky, its antlers lit from within. Keeps the same pace as every other mount.' },
  lanterncat: { cat: 'mounts', name: 'Lantern kilncat', price: 999, items: ['mount_store_lanterncat'], blurb: 'A kilncat whose stripes glow like coals in a lantern. Keeps the same pace as every other mount.' },
  gildgriffin: { cat: 'mounts', name: 'Gilded griffin', price: 1499, items: ['mount_store_gildgriffin'], blurb: 'A tower griffin in gold and white, its eyes bright. Keeps the same pace as every other mount.' },
  kilnplate: { cat: 'costumes', name: 'Kilnfolk forge plate', price: 799, items: ['costume_kilnplate'], blurb: 'Brass plate from the Kiln\'s own anvils, the Wheel\'s marks still glowing in it, a horned helm with an ember plume and the cog on the cloak. A costume: worn over your gear, looks only.' },
  towerknight: { cat: 'costumes', name: 'Callis tower knight', price: 799, items: ['costume_towerknight'], blurb: 'White plate and gold, a great helm with the towers\' light in its sight, a blue plume, the Assembly\'s tabard and the Two Stones on the cloak. A costume: worn over your gear, looks only.' },
  barrowguard: { cat: 'costumes', name: 'Kingsbarrow honour guard', price: 799, items: ['costume_barrowguard'], blurb: 'Blackened scale, barrow-light behind the visor and in the runes, and a burial cloak gone to rags. A costume: worn over your gear, looks only.' },
  heldfur: { cat: 'costumes', name: 'Held herder\'s furs', price: 599, items: ['costume_heldfur'], blurb: 'A long white coat, fur at the shoulders and a sabre cat\'s pelt for a hood, fangs and all. A costume: worn over your gear, looks only.' },
  corsair: { cat: 'costumes', name: 'Saltpenny corsair', price: 699, items: ['costume_corsair'], blurb: 'A red coat with the braid still on it, a brigandine and bandolier under it, a plumed hat and a gold earring. Nobody in the Keys asks. A costume: worn over your gear, looks only.' },
  forester: { cat: 'costumes', name: 'Hagworm forester', price: 599, items: ['costume_forester'], blurb: 'Waxed leather, a green hood, a full quiver and a bramble-torn cloak with the oak leaf on it. A costume: worn over your gear, looks only.' },
  starmagus: { cat: 'costumes', name: 'Starwatch magus', price: 799, items: ['costume_starmagus'], blurb: 'Midnight robes with runes that light at night, a tall star-reader\'s hat with a crystal star, a standing collar and a book of the sky chained at the hip. A costume: worn over your gear, looks only.' },
  wallarcher: { cat: 'costumes', name: 'Northgate wall archer', price: 799, items: ['costume_wallarcher'], blurb: 'Charcoal leather, a cowl and a red scarf over the face, crow feathers at the shoulder, a full quiver and a wind-torn cloak. A costume: worn over your gear, looks only.' },
  gravecaller: { cat: 'costumes', name: 'Scarrow Tor gravecaller', price: 799, items: ['costume_gravecaller'], blurb: 'Torn black robes, a skull mask with a crown of bone, skulls at the shoulders, a lantern of borrowed breath and a light in the eyes. A costume: worn over your gear, looks only.' },
  wardrobe: { cat: 'bundles', name: 'The realm\'s wardrobe', price: 3499, items: ['costume_kilnplate', 'costume_towerknight', 'costume_barrowguard', 'costume_heldfur', 'costume_corsair', 'costume_forester', 'costume_starmagus', 'costume_wallarcher', 'costume_gravecaller'], blurb: 'All nine store costumes, for little more than the price of four. Change between them any time under Costume with Change look.' },
  hen: { cat: 'pets', name: 'Speckled hen', price: 0, items: ['pet_hen'], blurb: 'A pet hen who has decided you\'re hers. She follows you everywhere, dungeons included, and is no help at all. Free, once per account.' },
  kitten: { cat: 'pets', name: 'Hearth kitten', price: 399, items: ['pet_kitten'], blurb: 'A ginger kitten at your heels. Sits on every warm stone you pass. Looks only: pets never fight.' },
  pup: { cat: 'pets', name: 'Shepherd\'s pup', price: 399, items: ['pet_pup'], blurb: 'A black and white collie pup from the fells, too young to work and too keen to sit still. Looks only.' },
  duckling: { cat: 'pets', name: 'Puddle duckling', price: 399, items: ['pet_duckling'], blurb: 'A yellow duckling who thinks you\'re its mother. Waddles to keep up. Looks only.' },
  hare: { cat: 'pets', name: 'Moon hare', price: 499, items: ['pet_hare'], blurb: 'A white hare the dales say is a witch who forgot her way home. Looks only.' },
  piglet: { cat: 'pets', name: 'Truffle piglet', price: 399, items: ['pet_piglet'], blurb: 'A small pink piglet, certain there\'s something buried under every tree you stop by. Looks only.' },
  petpack: { cat: 'bundles', name: 'The whole litter', price: 1299, items: ['pet_kitten', 'pet_pup', 'pet_duckling', 'pet_hare', 'pet_piglet'], blurb: 'All five store pets at once, for less than four of them. Change which one follows you any time.' },
  founders: { cat: 'bundles', name: 'Founder\'s pack', price: 2499, items: ['mount_store_starstag', 'mount_store_lanterncat', 'mount_store_gildgriffin', 'cape_founder'], blurb: 'All three store mounts and the Founder\'s cloak, a lamp with its light round it, to say you were here early and helped keep the lights on.' },
  // Tokens: not an item but a use, counted on the account and spent on any of its characters (owner 2026-12-05:
  // "name change and race change tokens, $5.99 each"; the look itself changes for nothing at the looking glasses)
  namechange: { cat: 'services', name: 'Name change', price: 599, items: [], tokens: { name: 1 }, blurb: 'A new name for one of your characters. Friends, guild, mail, house and trades all follow the new name, and the old one is kept so nobody else can take it for a month. Spend it from the character list.' },
  racechange: { cat: 'services', name: 'Race change', price: 599, items: [], tokens: { race: 1 }, soon: 'Comes with Serra, when the elves open.', blurb: 'A character of yours becomes one of another people, at the creator, keeping everything they have done and own. A race is looks only: nobody is stronger for it.' },
};

const SKEY = () => process.env.STRIPE_SECRET_KEY ?? '';
const WHSEC = () => process.env.STRIPE_WEBHOOK_SECRET ?? '';
const RETURN = () => process.env.STORE_RETURN_URL ?? '';
/** The store's terms and refund policy (public/legal), linked from the checkout tick box. */
const TERMS_URL = 'https://everrealm.quest/legal/terms.html', REFUNDS_URL = 'https://everrealm.quest/legal/refunds.html';
/** How old a webhook's signature may be before it's turned away (seconds). */
const TOLERANCE = 300;

export function storeInit({ loadAccount, storeAccount, log }) {
  /** Gives an account what a paid order bought, once per order. */
  function grant(user, sku, order, pi = null) {
    const acc = loadAccount(user);
    const item = CATALOG[sku];
    if (!acc || !item) { log(`store: order ${order} for unknown ${user}/${sku}`); return false; }
    acc.store ??= { owned: [], orders: {} };
    if (acc.store.orders[order]) return true; // already granted (Stripe repeats itself)
    acc.store.orders[order] = { sku, at: Date.now(), ...(pi ? { pi } : {}) };
    for (const id of item.items) if (!acc.store.owned.includes(id)) acc.store.owned.push(id);
    for (const [k, n] of Object.entries(item.tokens ?? {})) { acc.store.tokens ??= {}; acc.store.tokens[k] = (acc.store.tokens[k] ?? 0) + n; }
    storeAccount(acc);
    log(`store: ${user} bought ${sku} (${order})`);
    return true;
  }

  /**
   * Takes an order back (refunded, or disputed), or gives it again (a dispute won): what the account owns
   * is what its standing orders granted, so an item another order also bought stays.
   */
  function standing(user, order, revoked, why) {
    const acc = loadAccount(user);
    const o = acc?.store?.orders?.[order];
    if (!o) { log(`store: ${why} for an order not on ${user}'s books (${order})`); return; }
    if (!!o.revoked === revoked) return;
    if (revoked) o.revoked = why; else delete o.revoked;
    const keep = new Set();
    for (const r of Object.values(acc.store.orders)) if (!r.revoked) for (const id of CATALOG[r.sku]?.items ?? []) keep.add(id);
    acc.store.owned = [...keep];
    // tokens: what is still unspent comes back off the count (a spent one can't be, and is noted); a dispute won returns them
    for (const [k, n] of Object.entries(CATALOG[o.sku]?.tokens ?? {})) {
      acc.store.tokens ??= {};
      if (revoked) { const take = Math.min(n, acc.store.tokens[k] ?? 0); acc.store.tokens[k] = (acc.store.tokens[k] ?? 0) - take; o.tokensTaken = take; if (take < n) log(`store: ${user}'s ${o.sku} (${order}) was already spent`); }
      else { acc.store.tokens[k] = (acc.store.tokens[k] ?? 0) + (o.tokensTaken ?? n); delete o.tokensTaken; }
    }
    storeAccount(acc);
    log(`store: ${user}'s ${o.sku} (${order}) ${revoked ? 'taken back: ' + why : 'given back: ' + why}`);
  }

  /** The checkout (and so the account and the order) behind a payment, from Stripe's record of it. */
  async function sessionFor(pi) {
    if (!pi || !SKEY()) return null;
    const r = await fetch(`https://api.stripe.com/v1/checkout/sessions?payment_intent=${encodeURIComponent(pi)}&limit=1`, { headers: { Authorization: `Bearer ${SKEY()}` } });
    const j = await r.json().catch(() => ({}));
    const sess = j?.data?.[0];
    return sess ? { user: sess.metadata?.user ?? sess.client_reference_id, order: sess.id } : null;
  }
  async function retake(pi, revoked, why) {
    try {
      const f = await sessionFor(pi);
      if (f?.user) standing(f.user, f.order, revoked, why);
      else log(`store: ${why}, but no checkout found for ${pi}`);
    } catch (e) { log('store: couldn\'t look up a payment for', why, e?.message ?? e); }
  }

  /** Stripe's signature on a webhook: v1 = HMAC-SHA256(secret, timestamp + "." + body), recent. */
  function verified(raw, header) {
    const secret = WHSEC();
    if (!secret || !header) return false;
    const parts = Object.fromEntries(String(header).split(',').map((p) => p.split('=')).filter((p) => p.length === 2).map(([k, v]) => [k.trim(), v.trim()]));
    const t = Number(parts.t);
    if (!Number.isFinite(t) || Math.abs(Date.now() / 1000 - t) > TOLERANCE) return false;
    const want = crypto.createHmac('sha256', secret).update(`${t}.${raw}`).digest('hex');
    const sigs = String(header).split(',').filter((p) => p.trim().startsWith('v1=')).map((p) => p.trim().slice(3));
    return sigs.some((s) => s.length === want.length && crypto.timingSafeEqual(Buffer.from(s), Buffer.from(want)));
  }

  /** Asks Stripe for a hosted checkout page for one item; the price comes from the catalog. */
  async function checkout(user, sku) {
    const item = CATALOG[sku];
    const form = new URLSearchParams({
      mode: 'payment',
      success_url: `${RETURN()}?store=thanks`,
      cancel_url: `${RETURN()}?store=cancelled`,
      client_reference_id: user,
      'metadata[user]': user,
      'metadata[sku]': sku,
      'line_items[0][quantity]': '1',
      'line_items[0][price_data][currency]': 'usd',
      'line_items[0][price_data][unit_amount]': String(item.price),
      'line_items[0][price_data][product_data][name]': `Everrealm: ${item.name}`,
      'line_items[0][price_data][product_data][description]': item.blurb,
    });
    // The tick box before paying: the terms, and delivery at once with no right to cancel after
    // (what UK and EU law asks for before digital goods are handed over straight away). Stripe needs
    // the account's terms of service link set in its dashboard to show it; without that, sell anyway.
    const consent = new URLSearchParams(form);
    consent.set('consent_collection[terms_of_service]', 'required');
    consent.set('custom_text[terms_of_service_acceptance][message]', `I agree to the [terms of sale](${TERMS_URL}). My item is delivered to my account at once, and I give up the right to cancel once it has been. All sales are final, as the [refund policy](${REFUNDS_URL}) explains.`);
    const ask = (body) => fetch('https://api.stripe.com/v1/checkout/sessions', { method: 'POST', headers: { Authorization: `Bearer ${SKEY()}`, 'Content-Type': 'application/x-www-form-urlencoded' }, body });
    let r = await ask(consent);
    let j = await r.json().catch(() => ({}));
    if (!r.ok && /terms of service/i.test(j.error?.message ?? '')) {
      log('store: no terms of service link set in Stripe, so no consent box:', j.error.message);
      r = await ask(form);
      j = await r.json().catch(() => ({}));
    }
    if (!r.ok || !j.url) { log('store: checkout refused', r.status, j.error?.message ?? ''); return null; }
    return j.url;
  }

  return {
    /** The goods, for the store page (no account needed to look). */
    catalog() {
      return { open: !!(SKEY() && WHSEC() && RETURN()), items: Object.entries(CATALOG).map(([id, c]) => ({ id, cat: c.cat ?? 'other', name: c.name, price: c.price, blurb: c.blurb, items: c.items, ...(c.tokens ? { tokens: c.tokens } : {}), ...(c.soon ? { soon: c.soon } : {}) })) };
    },
    /** The account's unspent tokens ({ name: 1, race: 0 }). */
    tokens(acc) { return { ...(acc.store?.tokens ?? {}) }; },
    /** Spends one token of a kind, if the account has one (the caller stores the account). */
    spend(acc, kind) {
      const n = acc.store?.tokens?.[kind] ?? 0;
      if (n < 1) return false;
      acc.store.tokens[kind] = n - 1;
      return true;
    },
    /** What an account owns, for the game to hand out. */
    owned(acc) { return acc.store?.owned ?? []; },
    /** Every item the store sells: the owner's account (DEV_ACCOUNTS) has them all, without paying. */
    everything() { return [...new Set(Object.values(CATALOG).flatMap((c) => c.items))]; },
    /** A free item: given at once, once per account, no payment page. */
    claim(user, sku) {
      const item = CATALOG[sku];
      if (!item) return { status: 400, body: { error: 'Nothing like that in the store.' } };
      if (item.price !== 0) return { status: 400, body: { error: 'That one isn\'t free.' } };
      const acc = loadAccount(user);
      if (acc?.store?.orders?.['free:' + sku]) return { status: 200, body: { ok: true, again: true } };
      grant(user, sku, 'free:' + sku);
      return { status: 200, body: { ok: true } };
    },
    async checkout(user, sku) {
      if (!CATALOG[sku]) return { status: 400, body: { error: 'Nothing like that for sale.' } };
      if (CATALOG[sku].price === 0) return { status: 400, body: { error: 'That one\'s free: claim it instead.' } };
      if (CATALOG[sku].soon) return { status: 400, body: { error: CATALOG[sku].soon } };
      if (!SKEY() || !RETURN()) return { status: 503, body: { error: 'The store isn\'t open yet.' } };
      const url = await checkout(user, sku);
      return url ? { status: 200, body: { url } } : { status: 502, body: { error: 'The payment page couldn\'t be opened just now. Nothing was charged.' } };
    },
    /** Stripe's word that a payment went through (raw body, its signature header). */
    webhook(raw, sig) {
      if (!verified(raw, sig)) return { status: 400, body: { error: 'bad signature' } };
      let ev;
      try { ev = JSON.parse(raw); } catch { return { status: 400, body: { error: 'bad body' } }; }
      const s = ev?.data?.object;
      if ((ev.type === 'checkout.session.completed' || ev.type === 'checkout.session.async_payment_succeeded') && s?.payment_status === 'paid') {
        const user = s.metadata?.user ?? s.client_reference_id, sku = s.metadata?.sku;
        if (user && sku) grant(user, sku, s.id, s.payment_intent ?? null);
      }
      // Money back: all of it refunded, or a chargeback opened, takes the order back; a dispute won restores it
      // (looked up after the reply: Stripe only needs to hear the webhook arrived)
      if (ev.type === 'charge.refunded' && s?.refunded && s.amount_refunded >= s.amount) void retake(s.payment_intent, true, 'refunded');
      if (ev.type === 'charge.dispute.created') void retake(s?.payment_intent, true, 'disputed');
      if (ev.type === 'charge.dispute.closed' && s?.status === 'won') void retake(s?.payment_intent, false, 'dispute won');
      return { status: 200, body: { received: true } };
    },
  };
}
