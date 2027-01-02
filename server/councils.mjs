// The towns' votes (server/councilVotes.mjs says what's asked and when). The realm keeps what everybody's said, counts it at the week's end with the
// townspeople's own hands, and has the Chronicle write down how it came out.
//
// From a game:  cnGet {}   cnSay { q, s: 'a' | 'b', n }        (the same side again with a bigger n adds to it; sides can't be changed)
// To a game:    cnAll { w, said: { q: { a, b } }, last: { q: { a, b } }, mine: { q: { s, n } } }   cnOne { w, q, a, b }
import path from 'node:path';
import { count, openIn, SAY_MOST, SUPPER, weekOf } from './councilVotes.mjs';

export function councilsInit({ players, send, readJson, writeJson, dataDir, log, decided, now = Date.now }) {
  const file = path.join(dataDir, 'councils.json');
  let all = {}, told = -1, dirty = false; // week -> question -> account key -> { s, n }; and the last week the Chronicle's heard about
  const save = () => { if (!dirty) return; dirty = false; try { writeJson(file, { all, told }); } catch (e) { dirty = true; log('councils: not saved:', e.message); } };
  const sum = (w, q) => { const t = { a: 0, b: 0 }; for (const v of Object.values(all[w]?.[q] ?? {})) t[v.s] += v.n; return t; };
  const sums = (w) => Object.fromEntries(openIn(w).map((q) => [q, sum(w, q)]));
  /** The week's over: say how it came out, once, and forget the weeks before. */
  function turn() {
    const w = weekOf(now()) - 1;
    if (told < 0) { told = w; dirty = true; return; }
    if (told >= w) return;
    for (const q of openIn(w)) { const c = count(q, w, sum(w, q)); decided?.(q, c.won, c.a, c.b); }
    told = w; for (const k of Object.keys(all)) if (Number(k) < w) delete all[k]; dirty = true; save();
    for (const p of players.values()) send(p.ws, view(p));
  }
  const view = (p) => { const w = weekOf(now()), mine = {}; for (const q of openIn(w)) { const v = all[w]?.[q]?.[p.key]; if (v) mine[q] = v; } return { t: 'cnAll', w, said: sums(w), last: sums(w - 1), mine }; };
  setInterval(() => { turn(); save(); }, 20_000).unref?.();
  return {
    save, turn,
    load() { const d = readJson(file); if (d && d.all && typeof d.all === 'object') { all = d.all; told = Number.isFinite(d.told) ? d.told : -1; } turn(); log(`councils: week ${weekOf(now())}, ${openIn(weekOf(now())).join(', ')}`); },
    rename(oldKey, newKey) { for (const wk of Object.values(all)) for (const q of Object.values(wk)) if (q[oldKey]) { q[newKey] = q[oldKey]; delete q[oldKey]; dirty = true; } },
    handle(me, msg) {
      if (msg.t === 'cnGet') { turn(); send(me.ws, view(me)); return true; }
      if (msg.t !== 'cnSay') return false;
      turn(); const w = weekOf(now()), q = String(msg.q), s = msg.s === 'a' ? 'a' : msg.s === 'b' ? 'b' : null, n = Math.floor(Number(msg.n));
      if (!s || !openIn(w).includes(q) || !(n >= 1 && n <= SAY_MOST + SUPPER)) return true;
      const by = ((all[w] ??= {})[q] ??= {}), was = Object.hasOwn(by, me.key) ? by[me.key] : null;
      if (was && (was.s !== s || was.n >= n)) { send(me.ws, view(me)); return true; }
      by[me.key] = { s, n }; dirty = true; setTimeout(save, 1500).unref?.(); const t = sum(w, q);
      for (const p of players.values()) send(p.ws, { t: 'cnOne', w, q, ...t });
      return true;
    },
  };
}
