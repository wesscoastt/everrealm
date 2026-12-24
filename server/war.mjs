// The war in the Debatable Land, as the realm keeps it (docs/DEBATABLE.md; the game's side: src/game/War.ts, src/data/war.ts).
//
// Who holds what is worked out by every game for itself, from the clock and from the list of what players have taken. The takings are
// world states like any other event's ending ('w', the hold, the side, five letters of minutes); this keeps that list on disc, so that
// a campaign outlives the server being restarted, and drops the ones that are two campaigns old.
//
// It also knows which side everybody's on, and passes blows between them. A hit is the attacker's game saying "I struck this player
// this hard", as a share of a life; it's checked (different sides, both on the moor, neither on truce ground, near enough for a bow, no
// faster than anyone can strike) and handed on. The struck game takes it off its own health, and says who put it down.
//
// From a game:  warSide { s: 'c'|'a'|'l'|'' }   warHit { to, power }   warHp { frac }   warDown { by }
// To a game:    warSides { sides: { id: side }, all?, keys? }   warHurt { from, power }   warHp { id, frac }   warFell { name, paid }

import path from 'node:path';

/** A taking: the hold (or 'zz' and whose Seal), who took it, and when (data/war.ts warKey). */
const KEY = /^w(gad|bla|cai|sou|lid|tar|now|hag|win|whi|pen|har|scr|ble|cat|dea|zz[cal])([cal])([a-z]{5})$/;
const EPOCH = Date.UTC(2026, 11, 21), CAMPAIGN = 14 * 24 * 3600 * 1000;
const campaignOf = (ms) => Math.max(1, Math.floor((ms - EPOCH) / CAMPAIGN) + 1);
const madeAt = (k) => { let m = 0; for (const c of k.slice(5)) m = m * 26 + c.charCodeAt(0) - 97; return EPOCH + m * 60000; };
/** The moor, and the ground on it where nobody may lift a hand (data/war.ts TOWNS and CAMPS: x, z, radius). */
export const MOOR = { x: -2330, z: 5560, r: 920, x0: -3284, x1: -1560 };
export const TRUCE = [[-1776, 5880, 58], [-2330, 4920, 58], [-2884, 5880, 58], [-1776, 5240, 62], [-2884, 5240, 62], [-2330, 6200, 62]];
const REACH = 32, MOST = 0.35, A_SECOND = 0.6, HITS = 6, AGAIN = 10 * 60 * 1000;

export function warInit({ players, send, readJson, writeJson, dataDir, log, states }) {
  const file = path.join(dataDir, 'war.json');
  const sides = new Map();   // player id -> side
  const signed = new Map();  // account key -> { n, s }: one side to a campaign
  const strikes = new Map(); // player id -> { at, n, power }
  const paid = new Map();    // `${by}>${who}` -> when they were last paid for putting them down
  let saved = '';

  const onMoor = (p) => p.x > MOOR.x0 && p.x < MOOR.x1 && Math.hypot(p.x - MOOR.x, p.z - MOOR.z) < MOOR.r;
  const truce = (p) => TRUCE.some(([x, z, r]) => Math.hypot(p.x - x, p.z - z) < r);
  const keys = () => [...states()].filter((k) => KEY.test(k));
  const tell = (msg, but) => { for (const p of players.values()) if (p !== but) send(p.ws, msg); };

  /** Drop what's two campaigns old (or dated in the future), and write the rest down if it's changed. */
  function save() {
    const now = Date.now(), n = campaignOf(now), all = states();
    for (const k of keys()) { const at = madeAt(k); if (campaignOf(at) < n - 1 || at > now + 120000) all.delete(k); }
    for (const [k, v] of signed) if (v.n < n) signed.delete(k);
    const text = JSON.stringify({ keys: keys(), signed: [...signed] });
    if (text === saved) return;
    saved = text;
    try { writeJson(file, JSON.parse(text)); } catch (e) { log('war: not saved:', e.message); }
  }
  function load() {
    const d = readJson(file); if (!d) return;
    for (const k of Array.isArray(d.keys) ? d.keys : []) if (KEY.test(k)) states().add(k);
    for (const [k, v] of Array.isArray(d.signed) ? d.signed : []) signed.set(k, v);
    save(); log(`war: ${keys().length} takings kept`);
  }

  return {
    load, save,
    /** Whether this player may have an event write this down: a taking has to be by somebody who's in the war, and dated now. */
    may(me, key) { return !KEY.test(key) || (sides.has(me.id) && Math.abs(madeAt(key) - Date.now()) < 3 * 60 * 1000); },
    leave(p) { if (sides.delete(p.id)) tell({ t: 'warSides', sides: { [p.id]: '' } }, p); strikes.delete(p.id); },
    handle(me, msg) {
      switch (msg.t) {
        case 'warSide': {
          const n = campaignOf(Date.now()), was = signed.get(me.key); let s = ['c', 'a', 'l'].includes(msg.s) ? msg.s : '';
          if (s && was && was.n === n && was.s !== s) s = was.s; // (signed is signed)
          if (s) { signed.set(me.key, { n, s }); sides.set(me.id, s); save(); } else sides.delete(me.id);
          send(me.ws, { t: 'warSides', all: true, sides: Object.fromEntries(sides), keys: keys() });
          tell({ t: 'warSides', sides: { [me.id]: s } }, me);
          return true;
        }
        case 'warHit': {
          const them = players.get(msg.to), a = sides.get(me.id), b = them && sides.get(them.id), power = Number(msg.power);
          if (!a || !b || a === b || !(power > 0) || me.land !== them.land) return true;
          if (!onMoor(me) || !onMoor(them) || truce(me) || truce(them)) return true;
          if (Math.hypot(them.x - me.x, them.z - me.z) > REACH || Math.abs(them.y - me.y) > 14) return true;
          const now = Date.now(); let w = strikes.get(me.id);
          if (!w || now - w.at > 1000) { w = { at: now, n: 0, power: 0 }; strikes.set(me.id, w); }
          const p = Math.min(power, MOST, A_SECOND - w.power);
          if (++w.n > HITS || p <= 0) return true;
          w.power += p;
          send(them.ws, { t: 'warHurt', from: me.id, power: p });
          return true;
        }
        case 'warHp': {
          const f = Number(msg.frac); if (!sides.has(me.id) || !(f >= 0 && f <= 1) || !onMoor(me)) return true;
          for (const p of players.values()) if (p !== me && p.land === me.land && Math.hypot(p.x - me.x, p.z - me.z) < 60) send(p.ws, { t: 'warHp', id: me.id, frac: f });
          return true;
        }
        case 'warDown': {
          const by = players.get(msg.by), a = sides.get(me.id), b = by && sides.get(by.id);
          if (!a || !b || a === b || !onMoor(me) || !onMoor(by)) return true;
          // (the same person's only worth something once in ten minutes)
          const k = `${by.key}>${me.key}`, now = Date.now(), pays = now - (paid.get(k) ?? 0) > AGAIN;
          if (pays) { if (paid.size > 5000) paid.clear(); paid.set(k, now); }
          send(by.ws, { t: 'warFell', name: me.name, paid: pays });
          return true;
        }
        default: return false;
      }
    },
  };
}
