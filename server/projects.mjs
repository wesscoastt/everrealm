// Town projects (owner 2026-12-31, "Build it"): eight towns are each putting something up, and everybody brings the timber, the
// metal and the leather for it. The realm keeps what's been given, so it goes up for everyone at once and stays up. What each
// stage wants is in projectNeeds.mjs, which the game reads too; the game's side is src/game/Projects.ts.
//
// From a game:  projGet {}   projGive { id, item, n }
// To a game:    projAll { p: { id: { stage, got, by, until } } }   projOne { id, p, who?, item?, n?, done? }   projTook { id, item, n }
import path from 'node:path';
import { freshProject, giveTo, NEEDS } from './projectNeeds.mjs';

const TOP = 12;

export function projectsInit({ players, send, readJson, writeJson, dataDir, log, built }) {
  const file = path.join(dataDir, 'projects.json');
  const all = Object.fromEntries(Object.keys(NEEDS).map((id) => [id, freshProject()]));
  const last = new Map(); // player id -> when they last gave
  let dirty = false;
  const save = () => { if (!dirty) return; dirty = false; try { writeJson(file, all); } catch (e) { dirty = true; log('projects: not saved:', e.message); } };
  setInterval(save, 15_000);

  const num = (v, lo, hi) => (Number.isFinite(Number(v)) ? Math.min(hi, Math.max(lo, Number(v))) : lo);
  function load() {
    const d = readJson(file); if (!d) return;
    for (const id of Object.keys(all)) {
      const s = d[id]; if (!s || typeof s !== 'object') continue;
      all[id] = { stage: Math.floor(num(s.stage, 0, NEEDS[id].stages.length)), got: { ...(s.got ?? {}) }, by: { ...(s.by ?? {}) }, until: num(s.until, 0, 1e15) };
    }
    log(`projects: ${Object.values(all).reduce((n, p) => n + p.stage, 0)} stages built`);
  }
  /** What a game needs to know: only the dozen who've given most. */
  const view = (p) => ({ stage: p.stage, got: p.got, until: p.until, by: Object.fromEntries(Object.entries(p.by).sort((a, b) => b[1] - a[1]).slice(0, TOP)) });

  return {
    load, save, all,
    leave(p) { last.delete(p.id); },
    rename(_oldKey, _newKey, to, oldName) { for (const p of Object.values(all)) if (p.by[oldName]) { p.by[to] = (p.by[to] ?? 0) + p.by[oldName]; delete p.by[oldName]; dirty = true; } },
    handle(me, msg) {
      if (msg.t === 'projGet') { send(me.ws, { t: 'projAll', p: Object.fromEntries(Object.entries(all).map(([id, p]) => [id, view(p)])) }); return true; }
      if (msg.t !== 'projGive') return false;
      const id = String(msg.id), item = String(msg.item), n = Math.floor(num(msg.n, 0, 500)), now = Date.now();
      const p = Object.hasOwn(all, id) ? all[id] : null;
      // (every asking gets its answer, even if it's nought: the game's holding the goods till it hears)
      if (!p || now - (last.get(me.id) ?? 0) < 150) { send(me.ws, { t: 'projTook', id, item, n: 0 }); return true; }
      last.set(me.id, now);
      const was = p.stage, r = giveTo(id, p, item, n, me.name, now);
      send(me.ws, { t: 'projTook', id, item, n: r.took });
      if (r.took) { dirty = true; for (const q of players.values()) send(q.ws, { t: 'projOne', id, p: view(p), who: me.name, item, n: r.took, done: r.done }); if (r.done) { save(); if (p.stage > was) built?.(id, p.stage, p.by); } }
      return true;
    },
  };
}
