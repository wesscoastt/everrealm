// The Chronicle of the Realm (owner's Living World brief, system 19): what's happened in the realm, and who did it. The words are the
// game's (src/data/chronicle.ts); this keeps the facts, in order, and the same for everybody.
//
//   deed   { f, name, n, old? }   one of the first three to do something worth the ink. `old`: they'd done it before the book was opened
//   built  { p, stage, by }       a stage of a town's project finished, and the three who'd given most
//   named  { id, n, name }        one of the realm's numbered pieces found
//   hall   { guild, hall }        a guild took a hall
//   catch  { name, lb, fish }     an angling match's heaviest fish, if it beat the one before it in the book
//   turn   { ev, n }              an event a good crowd turned out for
//   war    { n, o, s }            a campaign in the Debatable Land: the sides in order, and their scores
//   vote   { q, won, a, b }      a town's vote, once it's counted (server/councils.mjs)
//   tale   { w, land }            what people are saying. Nobody's name is kept with it, here or anywhere.
//
// From a game:  chGet {}   chDeed { f, old? }   chTale { w, land }   chWar { n, o, s }
// To a game:    chAll { list, opened }   chNew { e }
import path from 'node:path';
import { DEEDS, PLACES, TALES } from './chronicleKinds.mjs';

const KEEP = 900, TALES_KEPT = 60, SENT = 320, CROWD = 4, HOUR = 3600 * 1000;
const EPOCH = Date.UTC(2026, 11, 21), CAMPAIGN = 14 * 24 * HOUR; // (data/war.ts)

export function chronicleInit({ players, send, readJson, writeJson, dataDir, log, now = Date.now }) {
  const file = path.join(dataDir, 'chronicle.json');
  let book = { opened: now(), list: [] }, dirty = false;
  const lastTale = new Map(); // account key -> when they last had one put about
  const said = new Map();     // campaign -> { answer: Set of account keys, at }
  const save = () => { if (!dirty) return; dirty = false; try { writeJson(file, book); } catch (e) { dirty = true; log('chronicle: not saved:', e.message); } };
  setInterval(save, 20_000).unref?.(); // (and a moment after each new entry, so a restart loses nothing)

  function add(k, a) {
    const e = { k, at: now(), ...a }; book.list.push(e); dirty = true; setTimeout(save, 1500).unref?.();
    // (tales are forgotten first; then the oldest of what isn't somebody's deed)
    const tales = book.list.filter((q) => q.k === 'tale'); if (tales.length > TALES_KEPT) { const gone = new Set(tales.slice(0, tales.length - TALES_KEPT)); book.list = book.list.filter((q) => !gone.has(q)); }
    while (book.list.length > KEEP) { const i = book.list.findIndex((q) => q.k !== 'deed' && q.k !== 'named' && q.k !== 'war'); book.list.splice(i < 0 ? 0 : i, 1); }
    for (const p of players.values()) send(p.ws, { t: 'chNew', e });
    return e;
  }
  return {
    save,
    load() { const d = readJson(file); if (d && Array.isArray(d.list)) book = { opened: Number(d.opened) || now(), list: d.list.filter((e) => e && typeof e.k === 'string') }; else dirty = true; log(`chronicle: ${book.list.length} entries`); },
    get list() { return book.list; },
    rename(_a, _b, to, from) { for (const e of book.list) { if (e.name === from) { e.name = to; dirty = true; } if (Array.isArray(e.by) && e.by.includes(from)) { e.by = e.by.map((n) => (n === from ? to : n)); dirty = true; } } },
    // ---- what the realm itself sees happen
    built(p, stage, by) { add('built', { p, stage, by: Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n]) => n) }); },
    named(id, n, name) { add('named', { id, n, name }); },
    hall(guild, hall) { add('hall', { guild, hall }); },
    caught(name, lb, fish) { const best = book.list.filter((e) => e.k === 'catch').reduce((m, e) => Math.max(m, e.lb), 0); if (lb > best) add('catch', { name, lb, fish }); },
    voted(q, won, a, b) { add('vote', { q, won, a, b }); },
    turnout(ev, n) { if (n < CROWD || book.list.some((e) => e.k === 'turn' && e.ev === ev && now() - e.at < 7 * 24 * HOUR)) return; add('turn', { ev, n }); },
    // ---- what a game says
    handle(me, msg) {
      switch (msg.t) {
        case 'chGet': send(me.ws, { t: 'chAll', list: book.list.slice(-SENT), opened: book.opened }); return true;
        case 'chDeed': {
          const f = String(msg.f); if (!DEEDS.includes(f)) return true;
          const had = book.list.filter((e) => e.k === 'deed' && e.f === f);
          if (had.length >= PLACES || had.some((e) => e.name === me.name)) return true;
          // (done before the book was opened: that's only said of anybody in its first month)
          add('deed', { f, name: me.name, n: had.length + 1, ...(msg.old === true && now() - book.opened < 30 * 24 * HOUR ? { old: true } : {}) }); return true;
        }
        case 'chTale': {
          const w = String(msg.w), land = String(msg.land); if (!TALES.includes(w) || !/^[a-z_]{3,16}$/.test(land)) return true;
          if (now() - (lastTale.get(me.key) ?? 0) < HOUR / 4 || book.list.some((e) => e.k === 'tale' && e.w === w && e.land === land && now() - e.at < 20 * HOUR)) return true;
          if (lastTale.size > 5000) lastTale.clear(); lastTale.set(me.key, now()); add('tale', { w, land }); return true;
        }
        case 'chWar': {
          // Every game works the war out for itself, from the same list. Two have to say the same before it's written down, or one, if nobody's said different in a day
          const n = Number(msg.n), o = String(msg.o), s = Array.isArray(msg.s) ? msg.s.map(Number) : [], cur = Math.max(1, Math.floor((now() - EPOCH) / CAMPAIGN) + 1);
          if (n !== cur - 1 || !/^(?=.*c)(?=.*a)(?=.*l)[cal]{3}$/.test(o) || s.length !== 3 || !s.every((v) => Number.isFinite(v) && v >= 0 && v < 1e6) || s[0] < s[1] || s[1] < s[2] || book.list.some((e) => e.k === 'war' && e.n === n)) return true;
          const b = said.get(n) ?? new Map(), key = o + s.join(), r = b.get(key) ?? { who: new Set(), at: now() }; r.who.add(me.key); b.set(key, r); said.set(n, b);
          if (r.who.size >= 2 || (b.size === 1 && now() - r.at > 24 * HOUR)) { add('war', { n, o, s }); said.delete(n); }
          return true;
        }
        default: return false;
      }
    },
  };
}
