// The market pitches, on the world server (owner 2026-12-03, on owning a business: "yes do both"): the empty
// stalls in the Charter Market at Ansbury (src/data/pitches.ts), let by the week to anyone, lot or no lot. Its
// holder stocks it at their own prices and anyone passing can buy, holder there or not: it sells through the
// Exchange's book exactly as a stall at a lot's gate does (server/exchange.mjs, a stack's shop is the pitch's id).
// One pitch to a character. Paid up to four weeks ahead; when the time runs out the pitch is let go and whatever
// was on it goes home through the Exchange.
//
// Socket messages, client to server:
//   { t: 'pRent', id, weeks }   take a free pitch, or pay more weeks on your own (the browser has taken the marks)
//   { t: 'pGive', id }          give it up; its stock goes home
// Server to client:
//   { t: 'pitches', list, mine } on coming in: every pitch let ({ id: { owner, until } }), and yours
//   { t: 'pitch', id, pitch }    one taken, paid on or let go (pitch null)
//   { t: 'pRented', id, ok, until?, why?, owner? } the answer to pRent

import path from 'node:path';

const ID = /^mkt\d{1,2}$/;
const WEEK = 7 * 864e5;
const MAX_WEEKS = 4;

export function pitchesInit(ctx) {
  const { players, send, readJson, writeJson, dataDir, log, onVacate } = ctx;
  const FILE = path.join(dataDir, 'pitches.json');
  /** id -> { key, owner, until } */
  const book = readJson(FILE)?.pitches ?? {};
  const store = () => writeJson(FILE, { pitches: book });
  const pub = (h) => (h ? { owner: h.owner, until: h.until } : null);
  const tell = (id) => { const msg = { t: 'pitch', id, pitch: pub(book[id]) }; for (const q of players.values()) send(q.ws, msg); };
  const mineOf = (key) => Object.keys(book).find((id) => book[id].key === key) ?? null;

  /** Time run out: let go, and its stock sent home. */
  function lapse() {
    const now = Date.now();
    let n = 0;
    for (const [id, h] of Object.entries(book)) {
      if (h.until > now) continue;
      delete book[id];
      onVacate?.(h.key, id);
      log(`pitches: ${h.owner}'s pitch ${id} let go`);
      tell(id);
      n++;
    }
    if (n) store();
  }
  setTimeout(lapse, 1500);
  setInterval(lapse, 600_000);
  log(`pitches: ${Object.keys(book).length} let`);

  return {
    /** Does this character hold this pitch? (the Exchange asks before a stack goes on it) */
    holds: (key, id) => book[id]?.key === key,
    mineOf,
    join(p) {
      for (const h of Object.values(book)) if (h.key === p.key) h.owner = p.name;
      send(p.ws, { t: 'pitches', list: Object.fromEntries(Object.entries(book).map(([id, h]) => [id, pub(h)])), mine: mineOf(p.key) });
    },
    /** A holder renamed (server/rename.mjs): the pitch follows them. */
    rename(oldKey, newKey, newName) {
      const id = mineOf(oldKey);
      if (!id) return;
      book[id].key = newKey; book[id].owner = newName; store(); tell(id);
    },
    /** A character deleted: their pitch goes. */
    forget(key) {
      const id = mineOf(key);
      if (!id) return;
      delete book[id]; store(); tell(id); onVacate?.(key, id);
    },
    handle(p, msg) {
      switch (msg.t) {
        case 'pRent': {
          const id = typeof msg.id === 'string' && ID.test(msg.id) ? msg.id : null;
          const weeks = Math.max(1, Math.min(MAX_WEEKS, Math.floor(Number(msg.weeks) || 1)));
          if (!id) return true;
          const h = book[id], mine = mineOf(p.key), now = Date.now();
          if (h && h.key !== p.key) { send(p.ws, { t: 'pRented', id, ok: false, why: 'taken', owner: h.owner }); return true; }
          if (!h && mine) { send(p.ws, { t: 'pRented', id, ok: false, why: 'one', mine }); return true; }
          const from = Math.max(now, h?.until ?? now);
          if (from + weeks * WEEK - now > MAX_WEEKS * WEEK + 3600_000) { send(p.ws, { t: 'pRented', id, ok: false, why: 'ahead' }); return true; }
          book[id] = { key: p.key, owner: p.name, until: from + weeks * WEEK };
          store();
          if (!h) log(`pitches: ${p.name} takes ${id}`);
          send(p.ws, { t: 'pRented', id, ok: true, until: book[id].until });
          tell(id);
          return true;
        }
        case 'pGive': {
          const id = typeof msg.id === 'string' ? msg.id : '';
          if (book[id]?.key !== p.key) return true;
          delete book[id];
          store();
          onVacate?.(p.key, id);
          tell(id);
          return true;
        }
      }
      return false;
    },
  };
}
