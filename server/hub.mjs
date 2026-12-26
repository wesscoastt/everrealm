// The games site (wesscoastt.win): one Everrealm account for all of Wesscoastt's games. A signed-in player keeps a
// gamertag, a friends list, what they are playing now, and a cloud copy of each game's save.
//
//   GET  /api/hub                      -> {tag, hide, chars, friends, in, out, suggest, saves}
//   POST /api/hub/tag    {tag}         -> {tag}     one of the account's characters, or any free name
//   POST /api/hub/pic    {pic}         -> {pic}     one of the site's profile pictures, by its short name
//   POST /api/hub/hide   {hide}        -> {hide}    look offline to friends
//   POST /api/hub/friend {name} | {id, do: 'add' | 'accept' | 'decline' | 'remove'}  -> the lists again
//   POST /api/hub/play   {game, join}  -> {ok}      sent about once a minute while a game is open; game '' for leaving
//   GET | PUT | DELETE /api/hub/save/<game>         {data, ver} (text, up to MAX_DATA); PUT with an old ver -> 409
//   GET  /api/hub/ping                 -> {at}      changes when there is something new to fetch; cheap, for asking often
//   GET  /api/hub/who/<id>             -> a friend's page: {tag, pic, now, seen, score, awards, realm}
//   POST /api/hub/awards {list, score} -> {awards}  achievements the site read from this player's saves: {game: [ids]}
//   GET  /api/hub/chat/<id>            -> {m: [{n, me, at, text} | {n, me, at, game, join}]}, and marks it read
//   POST /api/hub/say    {id, text} | {id, game, join}  -> the same list: a message, or an invitation to a game
//   POST /api/hub/ticket {game}        -> {ticket}  one use, two minutes: carries a sign-in to a game on another site
//   POST /api/hub/redeem {ticket}      -> {token, tag}  a pass for that one game's saves and presence, nothing else
//
// Everrealm friends count here by themselves when both have the other on a character's friends list. Account names are
// never shown: friends see a gamertag, and the lists carry opaque ids. Presence is only ever sent to accepted friends.
// Messages go between friends only, one to one. Taking someone off the list deletes the conversation for both.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const MAX_DATA = 560_000;        // characters; the site sends saves gzipped, so a few MB of game data fits
const MAX_GAMES = 24;            // saves kept for one account
const FRESH_MS = 100_000;        // presence lapses this long after the last word
const TICKET_MS = 120_000;
const PASS_DAYS = 60;
const MAX_FRIENDS = 200;
const MAX_SAY = 400, KEEP_SAID = 100;    // characters in a message, and messages kept for one pair
const MAX_AWARDS = 400;          // achievements kept for one game

export function hubInit({ DATA, accKey, keyFor, hash, loadAccount, storeAccount, loadChar, readJson, writeJson, redis, players, log }) {
  const DIR = path.join(DATA, 'cloud'), PASSES = path.join(DATA, 'hubpasses.json'), TAGS = path.join(DATA, 'hubtags.json');
  const CHATS = path.join(DATA, 'chats'); fs.mkdirSync(DIR, { recursive: true }); fs.mkdirSync(CHATS, { recursive: true });
  const passes = new Map(Object.entries(readJson(PASSES) ?? {}));   // token hash -> {user, game, exp}
  const tags = readJson(TAGS) ?? {};                                // tag key -> account key
  const tickets = new Map(), now = new Map(), seen = new Map(), slow = new Map(), graph = new Map();
  const savePasses = () => writeJson(PASSES, Object.fromEntries(passes));
  const idOf = (k) => hash('hub:' + k).slice(0, 20);
  const ids = new Map();                                            // id -> account key, for ids this server has handed out
  const id = (k) => { const i = idOf(k); ids.set(i, k); return i; };
  const validGame = (g) => typeof g === 'string' && /^[a-z0-9-]{1,32}$/.test(g);

  /** So many calls a minute from one account. */
  function busy(k, kind, max) { const key = kind + ':' + k, t = Date.now(), a = (slow.get(key) ?? []).filter((x) => t - x < 60_000); a.push(t); slow.set(key, a); return a.length > max; }

  // ---------------------------------------------------------------- Saves
  // Kept out of the realm's own mirror ('er:*', read back whole on start): these are bigger, and fetched one at a time.
  const cloudKey = (k, game) => `cloud:${k}/${game}`, cloudFile = (k, game) => path.join(DIR, `${k}__${game}.json`);
  async function getCloud(k, game, prev = false) {
    const f = cloudFile(k, game + (prev ? '.prev' : '')), have = readJson(f); if (have) return have;
    if (!redis) return null;
    const text = await redis(['GET', cloudKey(k, game + (prev ? '.prev' : ''))]); if (!text) return null;
    fs.writeFileSync(f, text); return JSON.parse(text);
  }
  async function putCloud(k, game, rec, prev = false) {
    const name = game + (prev ? '.prev' : ''), text = JSON.stringify(rec);
    if (redis) await redis(['SET', cloudKey(k, name), text]);
    fs.writeFileSync(cloudFile(k, name), text);
  }
  async function dropCloud(k, game) { for (const n of [game, game + '.prev']) { if (redis) await redis(['DEL', cloudKey(k, n)]); fs.rmSync(cloudFile(k, n), { force: true }); } }

  // ---------------------------------------------------------------- What friends say to each other
  // One record for a pair, kept beside the cloud saves: fetched when a conversation is opened, never mirrored whole.
  const chats = new Map(), pairOf = (a, b) => hash('chat:' + [a, b].sort().join('|')).slice(0, 32), chatFile = (p) => path.join(CHATS, p + '.json');
  function getChat(a, b) {
    const p = pairOf(a, b); let c = chats.get(p);
    if (!c) { c = (async () => { let d = readJson(chatFile(p)); if (!d && redis) { try { const t = await redis(['GET', 'chat:' + p]); if (t) d = JSON.parse(t); } catch (e) { chats.delete(p); throw e; } } return { at: Date.now(), m: Array.isArray(d?.m) ? d.m : [] }; })(); chats.set(p, c); }
    return c;
  }
  function putChat(a, b, c) { const p = pairOf(a, b), text = JSON.stringify({ m: c.m }); fs.writeFileSync(chatFile(p), text); if (redis) redis(['SET', 'chat:' + p, text]).catch((e) => log('hub: a conversation was not mirrored: ' + e.message)); }
  function dropChat(a, b) { const p = pairOf(a, b); chats.delete(p); fs.rmSync(chatFile(p), { force: true }); if (redis) redis(['DEL', 'chat:' + p]).catch(() => {}); }
  const said = (k, c) => c.m.map((x) => ({ n: x.n, me: x.by === k, at: x.at, ...(x.game ? { game: x.game, ...(x.join ? { join: x.join } : {}) } : { text: x.text }) }));
  const asks = new Map(), ASK_MS = 600_000;                        // `${to}|${from}` -> the newest invitation, good for ten minutes
  /** Moves on for a player whenever their lists would read differently. */
  const born = Date.now().toString(36), stamps = new Map(), bump = (k) => stamps.set(k, (stamps.get(k) ?? 0) + 1);

  // ---------------------------------------------------------------- Who knows whom
  const hubOf = (acc) => (acc.hub ??= { tag: '', friends: [], in: [], out: [], saves: {} });
  const charsOf = (acc) => (acc.chars ?? []).map((c) => loadChar(c)).filter((r) => r && r.owner === acc.user);
  function tagOf(acc) { const h = hubOf(acc); return h.tag || charsOf(acc)[0]?.name || ''; }
  /** Names on the friends lists of an account's characters, and the characters' own names; kept five minutes. */
  function circle(k) {
    const g = graph.get(k); if (g && Date.now() - g.at < 300_000) return g;
    const acc = loadAccount(k), recs = acc ? charsOf(acc) : [], out = { at: Date.now(), mine: new Set(recs.map((r) => keyFor(r.name))), likes: new Map() };
    for (const r of recs) { const f = r.save?.flags?.friends; if (Array.isArray(f)) for (const n of f.slice(0, 100)) if (typeof n === 'string') out.likes.set(keyFor(n), n); }
    graph.set(k, out); return out;
  }
  const owner = (charKey) => { const r = charKey && loadChar(charKey); return r?.owner ? accKey(r.owner) : null; };
  /** An account's Everrealm friends: both ways, and one way (theirs to add). */
  function fromRealm(k) {
    const g = circle(k); if (g.both) return g; g.both = new Set(); g.one = new Map();
    for (const [c, name] of g.likes) { const o = owner(c); if (!o || o === k) continue; const back = circle(o); if ([...g.mine].some((m) => back.likes.has(m))) g.both.add(o); else g.one.set(o, name); }
    return g;
  }
  function friendsOf(k, h) { const dropped = new Set(h.gone ?? []); return [...new Set([...h.friends, ...[...fromRealm(k).both].filter((o) => !dropped.has(o) && !(loadAccount(o)?.hub?.gone ?? []).includes(k))])]; }
  function find(name) { const k = keyFor(String(name ?? '').slice(0, 24)); if (!k) return null; return tags[k] ?? owner(k); }

  // ---------------------------------------------------------------- What everyone is playing
  function status(k, acc) {
    if (acc?.hub?.hide) return null;
    for (const p of players.values()) if (p.account && accKey(p.account) === k) return { game: 'everrealm', as: p.name, since: p.since ?? null };
    const s = now.get(k); if (!s || Date.now() - s.at > FRESH_MS) return null;
    return { game: s.game, since: s.since, ...(s.join ? { join: s.join } : {}) };
  }
  const card = (k) => { const acc = loadAccount(k); if (!acc) return null; const st = status(k, acc); return { id: id(k), tag: tagOf(acc) || 'New player', pic: acc.hub?.pic ?? '', now: st, seen: acc.hub?.hide ? null : seen.get(k) ?? acc.hub?.seen ?? null, score: acc.hub?.score ?? 0 }; };
  function lists(k, acc) {
    const h = hubOf(acc), fr = friendsOf(k, h), known = new Set([...fr, ...h.in, ...h.out, k]);
    return { friends: fr.map((o) => { const c = card(o); return c && { ...c, unread: h.unread?.[o] ?? 0, talk: h.talk?.[o] ?? 0, ...(Date.now() - (asks.get(k + '|' + o)?.at ?? 0) < ASK_MS ? { ask: asks.get(k + '|' + o) } : {}) }; }).filter(Boolean), in: h.in.map(card).filter(Boolean).map((c) => ({ id: c.id, tag: c.tag, pic: c.pic })), out: h.out.map(card).filter(Boolean).map((c) => ({ id: c.id, tag: c.tag, pic: c.pic })), suggest: [...fromRealm(k).one].filter(([o]) => !known.has(o)).slice(0, 20).map(([o, name]) => ({ id: id(o), tag: name, pic: loadAccount(o)?.hub?.pic ?? '' })) };
  }
  /** Everrealm's own achievements, from every character on the account: {id: when}. */
  function featsOf(acc) { const out = {}; for (const r of charsOf(acc)) for (const [f, v] of Object.entries(r.save?.flags ?? {})) if (f.startsWith('feat:') && v) { const i = f.slice(5), t = Number(v) || 1; if (!out[i] || t < out[i]) out[i] = t; } return out; }
  const without = (a, x) => (a ?? []).filter((y) => y !== x);
  function join(aK, bK) { for (const [x, y] of [[aK, bK], [bK, aK]]) { const acc = loadAccount(x), h = hubOf(acc); h.in = without(h.in, y); h.out = without(h.out, y); h.gone = without(h.gone, y); if (!h.friends.includes(y)) h.friends.push(y); storeAccount(acc); bump(x); } }
  function part(aK, bK) { for (const [x, y] of [[aK, bK], [bK, aK]]) { const acc = loadAccount(x); if (!acc) continue; const h = hubOf(acc); h.in = without(h.in, y); h.out = without(h.out, y); h.friends = without(h.friends, y); if (h.unread) delete h.unread[y]; if (h.talk) delete h.talk[y]; asks.delete(aK + '|' + bK); asks.delete(bK + '|' + aK); bump(x); if (x === aK) h.gone = [...without(h.gone, y), y].slice(-200); storeAccount(acc); } dropChat(aK, bK); }

  // ---------------------------------------------------------------- Passes for games on other sites
  function passFor(token) { const p = typeof token === 'string' && token.length >= 32 ? passes.get(hash(token)) : null; if (!p) return null; if (p.exp < Date.now()) { passes.delete(hash(token)); savePasses(); return null; } return p; }
  /** The password changed or the account signed out everywhere: every game's pass goes too. */
  function endPasses(user) { let n = 0; for (const [k, p] of passes) if (accKey(p.user) === accKey(user)) { passes.delete(k); n++; } if (n) savePasses(); }

  /** One request: {status, body}. `user` is the signed-in account, if the token was a full session. */
  async function handle(method, pathname, user, token, readBody) {
    const op = pathname.slice('/api/hub'.length).replace(/^\//, ''), R = (s, b) => ({ status: s, body: b });
    if (method === 'POST' && op === 'redeem') {
      const b = await readBody(), t = tickets.get(String(b?.ticket ?? '')); tickets.delete(String(b?.ticket ?? ''));
      if (!t || t.exp < Date.now()) return R(401, { error: 'That sign-in link has run out. Open the game from the site again.' });
      const tok = crypto.randomBytes(32).toString('hex'); passes.set(hash(tok), { user: t.user, game: t.game, exp: Date.now() + PASS_DAYS * 864e5 }); savePasses();
      const acc = loadAccount(t.user); return R(200, { token: tok, tag: acc ? tagOf(acc) : '', game: t.game });
    }
    const pass = user ? null : passFor(token), who = user ?? pass?.user; if (!who) return R(401, { error: 'Sign in again.' });
    const k = accKey(who); let acc = loadAccount(who); if (!acc) return R(401, { error: 'Sign in again.' });
    const save = op.match(/^save\/([a-z0-9-]{1,32})$/);
    if (pass && !(save && save[1] === pass.game) && op !== 'play') return R(403, { error: 'This pass is for one game.' });
    if (method === 'GET' && op === 'ping') return busy(k, 'ping', 40) ? R(429, { error: 'Too many requests. Wait a minute.' }) : R(200, { at: `${born}.${stamps.get(k) ?? 0}` });
    if (busy(k, 'any', 90)) return R(429, { error: 'Too many requests. Wait a minute.' });

    if (save) {
      const game = save[1];
      if (method === 'GET') { const rec = await getCloud(k, game); return rec ? R(200, rec) : R(404, { error: 'No save here yet.' }); }
      if (method === 'PUT') {
        const b = await readBody(); if (!b || typeof b.data !== 'string' || !b.data) return R(400, { error: 'That save could not be read.' });
        if (b.data.length > MAX_DATA) return R(413, { error: 'This save is too big for the cloud.' });
        if (busy(k + game, 'save', 6)) return R(429, { error: 'Saved a moment ago. Try again in a minute.' });
        const old = await getCloud(k, game), ver = old?.ver ?? 0;
        if (Number(b.ver ?? 0) !== ver) return R(409, { error: 'The cloud has a different save.', ver, at: old?.at ?? null });
        acc = loadAccount(who); const h = hubOf(acc); if (!h.saves[game] && Object.keys(h.saves).length >= MAX_GAMES) return R(403, { error: 'Your cloud is full. Delete a save first.' });
        // The copy it replaces is kept, once an hour at most, so one bad save never costs a player everything
        if (old && (!h.saves[game]?.kept || Date.now() - h.saves[game].kept > 3_600_000)) { await putCloud(k, game, old, true); (h.saves[game] ??= {}).kept = Date.now(); }
        const rec = { data: b.data, ver: ver + 1, at: Date.now(), from: String(b.from ?? '').replace(/[^\w ,.'()-]/g, '').slice(0, 40) };
        await putCloud(k, game, rec); acc = loadAccount(who); const s = hubOf(acc).saves; s[game] = { ...s[game], ...(h.saves[game] ?? {}), at: rec.at, ver: rec.ver, size: b.data.length, from: rec.from }; storeAccount(acc);
        return R(200, { ok: true, ver: rec.ver, at: rec.at });
      }
      if (method === 'DELETE') { await dropCloud(k, game); acc = loadAccount(who); delete hubOf(acc).saves[game]; storeAccount(acc); return R(200, { ok: true }); }
    }
    if (method === 'GET' && op.match(/^save\/[a-z0-9-]{1,32}\/previous$/)) { const rec = await getCloud(k, op.split('/')[1], true); return rec ? R(200, rec) : R(404, { error: 'No earlier copy.' }); }
    if (method === 'GET' && op === '') return R(200, { tag: tagOf(acc), chosen: !!acc.hub?.tag, pic: acc.hub?.pic ?? '', hide: !!acc.hub?.hide, chars: charsOf(acc).map((r) => r.name), saves: acc.hub?.saves ?? {}, awards: acc.hub?.awards ?? {}, realm: featsOf(acc), score: acc.hub?.score ?? 0, at: `${born}.${stamps.get(k) ?? 0}`, ...lists(k, acc) });
    const page = method === 'GET' && op.match(/^(who|chat)\/([a-f0-9]{8,64})$/);
    /** A friend by the id the lists gave out. After a restart the ids are learned again from this player's own list. */
    const friendBy = (i) => { const fr = friendsOf(k, hubOf(acc)); return fr.find((o) => idOf(o) === String(i ?? '')) ?? null; };
    if (page) {
      const other = friendBy(page[2]); if (!other || !loadAccount(other)) return R(404, { error: 'You are not friends.' });
      if (page[1] === 'who') { const o = loadAccount(other); return R(200, { ...card(other), awards: o.hub?.awards ?? {}, realm: featsOf(o) }); }
      const c = await getChat(k, other); acc = loadAccount(who); const h = hubOf(acc); if (h.unread?.[other]) { delete h.unread[other]; storeAccount(acc); bump(k); } return R(200, { m: said(k, c) });
    }
    if (method !== 'POST') return R(404, { error: 'Not found.' });
    const b = (await readBody()) ?? {}; acc = loadAccount(who); const h = hubOf(acc);
    if (op === 'play') {
      const game = b.game === '' ? '' : pass ? pass.game : b.game; if (game !== '' && !validGame(game)) return R(400, { error: 'Unknown game.' });
      const t = Date.now(), was = now.get(k);
      const tell = () => { if (!h.hide) for (const o of friendsOf(k, h)) bump(o); };
      if (!game) { if (was && (!b.of || was.game === b.of)) { now.delete(k); tell(); } return R(200, { ok: true }); }
      // A join link is a room code only; the site turns it into an address on the game's own page
      const code = typeof b.join === 'string' && /^[A-Za-z0-9_-]{3,64}$/.test(b.join) ? b.join : '';
      now.set(k, { game, join: code, at: t, since: was && was.game === game && t - was.at < FRESH_MS ? was.since : t }); seen.set(k, t); if (!was || was.game !== game || was.join !== code) tell();
      if (!h.seen || t - h.seen > 3_600_000) { h.seen = t; storeAccount(acc); }
      return R(200, { ok: true });
    }
    if (op === 'ticket') { if (!validGame(b.game)) return R(400, { error: 'Unknown game.' }); if (busy(k, 'ticket', 12)) return R(429, { error: 'Wait a minute.' }); for (const [x, t] of tickets) if (t.exp < Date.now()) tickets.delete(x); const t = crypto.randomBytes(24).toString('hex'); tickets.set(t, { user: acc.user, game: b.game, exp: Date.now() + TICKET_MS }); return R(200, { ticket: t }); }
    if (op === 'say') {
      if (busy(k, 'say', 20)) return R(429, { error: 'That is a lot of messages. Wait a minute.' });
      const other = friendBy(b.id); if (!other || !loadAccount(other)) return R(404, { error: 'You are not friends.' });
      const text = typeof b.text === 'string' ? b.text.replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\n{3,}/g, '\n\n').trim() : '';
      if (b.game !== undefined ? !validGame(b.game) : !text) return R(400, { error: 'Nothing to send.' }); if (text.length > MAX_SAY) return R(400, { error: `Keep it under ${MAX_SAY} characters.` });
      const c = await getChat(k, other), at = Date.now(), n = (c.m[c.m.length - 1]?.n ?? 0) + 1, code = typeof b.join === 'string' && /^[A-Za-z0-9_-]{3,64}$/.test(b.join) ? b.join : '';
      c.m.push({ n, by: k, at, ...(b.game !== undefined ? { game: b.game, ...(code ? { join: code } : {}) } : { text }) }); if (c.m.length > KEEP_SAID) c.m.splice(0, c.m.length - KEEP_SAID); putChat(k, other, c); if (b.game !== undefined) asks.set(other + '|' + k, { game: b.game, at, ...(code ? { join: code } : {}) });
      const o = loadAccount(other), oh = hubOf(o); (oh.unread ??= {})[k] = Math.min(99, (oh.unread[k] ?? 0) + 1); (oh.talk ??= {})[k] = at; storeAccount(o); bump(other);
      acc = loadAccount(who); (hubOf(acc).talk ??= {})[other] = at; storeAccount(acc); return R(200, { m: said(k, c) });
    }
    if (op === 'awards') {
      if (busy(k, 'awards', 20)) return R(429, { error: 'Wait a minute.' });
      const mine = (h.awards ??= {}), t = Date.now(); let fresh = 0;
      if (b.list && typeof b.list === 'object') for (const [g, l] of Object.entries(b.list).slice(0, 40)) { if (!validGame(g) || !Array.isArray(l) || (!mine[g] && Object.keys(mine).length >= 40)) continue; const m = (mine[g] ??= {}); for (const i of l) if (typeof i === 'string' && /^[a-z0-9_-]{1,32}$/i.test(i) && !Object.hasOwn(m, i) && Object.keys(m).length < MAX_AWARDS) { m[i] = t; fresh++; } }
      const score = Math.max(0, Math.min(1e6, Math.floor(Number(b.score) || 0))); if (fresh || score !== (h.score ?? 0)) { h.score = score; storeAccount(acc); }
      return R(200, { awards: mine, score });
    }
    if (op === 'hide') { h.hide = b.hide === true; storeAccount(acc); return R(200, { hide: h.hide }); }
    if (op === 'pic') { const pic = String(b.pic ?? ''); if (!/^[a-z0-9-]{0,24}$/.test(pic)) return R(400, { error: 'Unknown picture.' }); h.pic = pic; storeAccount(acc); return R(200, { pic }); }
    if (op === 'tag') {
      const tag = String(b.tag ?? '').trim().replace(/\s+/g, ' '), key = keyFor(tag);
      if (!/^[A-Za-z0-9][A-Za-z0-9' -]{1,18}[A-Za-z0-9]$/.test(tag) || !key) return R(400, { error: 'A gamertag is 3 to 20 letters and digits.' });
      const has = tags[key], ch = owner(key), taken = loadChar(key); if ((has && has !== k) || (ch && ch !== k) || (taken && !ch)) return R(409, { error: `${tag} is taken.` });
      for (const [x, o] of Object.entries(tags)) if (o === k) delete tags[x]; tags[key] = k; writeJson(TAGS, tags); h.tag = tag; storeAccount(acc); return R(200, { tag });
    }
    if (op === 'friend') {
      if (busy(k, 'friend', 20)) return R(429, { error: 'That is a lot of requests. Wait a minute.' });
      const other = b.id ? ids.get(String(b.id)) : find(b.name), act = b.do ?? 'add';
      if (!other || !loadAccount(other)) return R(404, { error: b.name ? `Nobody goes by ${String(b.name).slice(0, 24)}. Use their gamertag or the name of their Everrealm character.` : 'That player could not be found.' });
      if (other === k) return R(400, { error: 'That is you.' });
      if (act === 'remove') part(k, other);
      else if (act === 'decline') { h.in = without(h.in, other); h.out = without(h.out, other); storeAccount(acc); const o = loadAccount(other), oh = hubOf(o); oh.out = without(oh.out, k); oh.in = without(oh.in, k); storeAccount(o); }
      else if (friendsOf(k, h).includes(other)) { /* already */ }
      else if (h.in.includes(other) || (act === 'add' && (loadAccount(other).hub?.out ?? []).includes(k))) join(k, other);
      else if (act === 'accept') return R(409, { error: 'That request is gone.' });
      else {
        if (h.friends.length >= MAX_FRIENDS || h.out.length >= 50) return R(403, { error: 'Your friends list is full.' });
        const o = loadAccount(other), oh = hubOf(o); h.gone = without(h.gone, other);
        // Someone who took this player off their list isn't asked again; to the one asking it looks the same
        if (!(oh.gone ?? []).includes(k) && !oh.in.includes(k)) { oh.in = [...oh.in, k].slice(-100); storeAccount(o); bump(other); }
        if (!h.out.includes(other)) h.out.push(other); storeAccount(acc);
      }
      log(`hub: ${act} between two accounts`); return R(200, lists(k, loadAccount(who)));
    }
    return R(404, { error: 'Not found.' });
  }
  setInterval(() => { const t = Date.now(); for (const [k, a] of slow) if (t - a[a.length - 1] > 60_000) slow.delete(k); for (const [k, s] of now) if (t - s.at > FRESH_MS) now.delete(k); for (const [k, g] of graph) if (t - g.at > 300_000) graph.delete(k); if (chats.size > 500) chats.clear(); for (const [q, a] of asks) if (t - a.at > ASK_MS) asks.delete(q); }, 60_000).unref();
  return { handle, endPasses };
}
