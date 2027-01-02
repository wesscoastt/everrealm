// Everrealm world server.
//
// What it does:
//   - accounts: sign up and sign in with a name and a password, from any browser or device; the
//     account's characters live on the server and come down to wherever you sign in
//   - presence: every connected player sees the others move, with their look and animation
//   - chat: plain text to everyone on the server, rate-limited
//   - groups of up to five and trades between two players (server/social.mjs)
//   - guilds, kept between sessions (server/guilds.mjs)
//   - the Exchange: one auction house book for the realm (server/exchange.mjs)
//   - the Charter Post's letters between characters, with things sent in them (server/mail.mjs)
//   - named pieces: how many of each the realm has given out, and to whom (server/uniques.mjs)
//   - homes: who holds each building lot and Wendside Cottage, and what stands on it (server/homes.mjs)
//   - characters: a copy of each character's save, owned by an account (or, for players without
//     one, claimed by a per-browser secret as before)
//
// What it does not do yet: validate gameplay. The browser is still the authority for inventory,
// skills and quests; the server stores what it is sent, after basic shape and size checks.
//
// HTTP (same port as the socket):
//   POST /api/register {user, pass}      -> {user, token, dev}
//   POST /api/login    {user, pass}      -> {user, token, dev}
//   POST /api/logout                     (Authorization: Bearer <token>)
//   GET  /api/me                         -> {user, dev, characters: [{name, save, updated}], safety}
//
// Keeping an account safe (none of it needs an email address, which the realm never asks for):
//   POST /api/password  {old, pass}      -> {ok}     every other session is signed out
//   POST /api/signout-others             -> {ok, n}  every session but this one
//   POST /api/recovery  {pass}           -> {codes}  eight one-use codes, shown once; replaces any old ones
//   POST /api/recover   {user, code, pass} -> {user, token, dev}  a forgotten password: a recovery code sets a
//                                           new one, turns off two-step sign-in and signs out everywhere else
//   POST /api/2fa/setup {pass}           -> {secret, uri}  an authenticator app's key (TOTP, RFC 6238)
//   POST /api/2fa/enable {code}          -> {ok}     once the app's first code matches
//   POST /api/2fa/disable {pass, code}   -> {ok}
// With two-step sign-in on, /api/login wants {code} too and answers 401 {need2fa: true} without it.
// A session lapses after SESSION_DAYS without being used (each use pushes it on); ten wrong passwords
// for one account in a quarter hour rest that account's sign-in for a quarter hour.
//
// dev is true for the accounts named in DEV_ACCOUNTS (a comma-separated list; the owner's account
// when it isn't set). Their game opens the dev tools on F8. The tools only change the player's own
// character, which the browser already owns (see above), so nothing here trusts the flag further.
//   PUT  /api/characters/<name> {save}   -> {ok}
//   DELETE /api/characters/<name>        -> {ok}
//   /api/hub...                          the games site's friends, presence and cloud saves (server/hub.mjs)
//   /api/made...                         games made in the site's RPG maker, published for others (server/gallery.mjs)
//   GET  /api/vault                      -> {vault, ver}   (the bank vault all the account's characters share)
//   PUT  /api/vault {vault, ver}         -> {ok, ver}, or 409 {vault, ver} when ver is stale
//
// Run: npm run server   (PORT, HOST and EVERREALM_DATA environment variables override the defaults)
//
// Hosts whose disk doesn't last (Render's free plan wipes it on every restart) can keep the realm
// in Upstash Redis: set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN. The files stay the
// working copy; every write is mirrored to Redis, and on start the files are restored from it.

import { WebSocketServer } from 'ws';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { socialInit } from './social.mjs';
import { guildsInit } from './guilds.mjs';
import { exchangeInit } from './exchange.mjs';
import { mailInit } from './mail.mjs';
import { finderInit } from './finder.mjs';
import { musicInit } from './music.mjs';
import { uniquesInit } from './uniques.mjs';
import { signsInit } from './signs.mjs';
import { anglingInit } from './angling.mjs';
import { storeInit } from './store.mjs';
import { homesInit } from './homes.mjs';
import { pitchesInit } from './pitches.mjs';
import { plotsInit } from './plots.mjs';
import { gardensInit } from './gardens.mjs';
import { projectsInit } from './projects.mjs';
import { chronicleInit } from './chronicle.mjs';
import { councilsInit } from './councils.mjs';
import { navalInit } from './naval.mjs';
import { arenaInit } from './arena.mjs';
import { quarrelInit } from './quarrel.mjs';
import { warInit } from './war.mjs';
import { hubInit } from './hub.mjs';
import { galleryInit } from './gallery.mjs';
import { deskInit } from './desk.mjs';

const PORT = Number(process.env.PORT ?? 8787);
// Local only by default; a host (or a PORT given by a hosting service) listens on every interface.
const HOST = process.env.HOST ?? (process.env.PORT ? '0.0.0.0' : '127.0.0.1');
const DATA = path.resolve(process.env.EVERREALM_DATA ?? 'server/data');
const CHAR_DIR = path.join(DATA, 'characters');
const ACC_DIR = path.join(DATA, 'accounts');
const SESSIONS_FILE = path.join(DATA, 'sessions.json');
fs.mkdirSync(CHAR_DIR, { recursive: true });
fs.mkdirSync(ACC_DIR, { recursive: true });

const TICK_MS = 100;            // snapshot rate
const MAX_MSG = 600_000;        // bytes; a save is ~20-60 KB
const MAX_SAVE = 512_000;
const CHAT_GAP_MS = 600;
const SESSION_DAYS = 60;
const MAX_CHARS = 6;
/** Mounts with room for more than the rider, and how many in all (src/data/content/stables.ts and wagons.ts, seats). */
const SEATS = new Map([['halter_cob', 2], ['halter_dray', 2], ['wagon_cart', 3], ['wagon_covered', 5], ['wagon_caravan', 5]]);
// Poll Boll's carts, hitched behind a mount (data/content/carts.ts)
const CART_SEATS = new Map([['cart_open', 3], ['cart_candy', 3], ['cart_tilt', 5], ['cart_rootbeer', 5]]);
const DEV_ACCOUNTS = new Set((process.env.DEV_ACCOUNTS ?? 'wesscoastt').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean));
// The world's edges (src/world/VoxelWorld.ts): the Counties' square, and Morrow's east of it along x
const WORLD = [-3584, 4096], WORLD_X = [-3584, 11776], WORLD_Z = [-3584, 11776]; // (world/VoxelWorld.ts WMIN, WMAX and WMAX_X: the west grew for Verandah, 2026-11-05)
const ANIMS = new Set(['sneak', 'guard', 'idle', 'ride', 'walk', 'run', 'swim', 'tread', 'attack', 'cleave', 'mine', 'chop', 'fishCast', 'fishWait', 'hit', 'dead', 'roll', 'talk', 'hammer', 'bellows', 'jump', 'heal', 'cook', 'wave', 'bow', 'cheer', 'dance', 'sit', 'clap', 'point', 'kneel', 'laugh', 'salute', 'shrug', 'sleep', 'perform', 'seated', 'shoot', 'cast', 'stomp', 'dash', 'throw', 'whistle', 'crouch', 'gather', 'dig', 'open', 'water', 'read', 'cards', 'petting', 'helm', 'tiller', 'golf', 'dribble', 'hoopShot', 'hoopDunk', 'hoopGuard', 'hoopReach', 'hoopPass', 'hoopUp', 'hoopFall', 'climb', 'jig', 'hornpipe', 'clockwork', 'twirl', 'stamp', 'sway', 'cockerel', 'think', 'flex', 'facepalm', 'weep', 'beckon']);
const HELD = new Set(['none', 'sword', 'bronzeSword', 'pickaxe', 'hatchet', 'rod', 'hammer', 'tongs', 'cards']);

const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const hash = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
/** Names are unique case-insensitively; the file key keeps letters, digits, space, apostrophe and hyphen. */
const keyFor = (name) => name.toLowerCase().replace(/[^a-z0-9' -]/g, '').trim().replace(/[ ']/g, '_');
const num = (v, lo, hi) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : null);

// ---------------------------------------------------------------- Storage
const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL, REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
const MIRROR = !!(REDIS_URL && REDIS_TOKEN);
async function redis(cmd) {
  const r = await fetch(REDIS_URL, { method: 'POST', headers: { Authorization: 'Bearer ' + REDIS_TOKEN }, body: JSON.stringify(cmd) });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}
/** The file's key in Redis: its path under the data folder. */
const mirrorKey = (file) => 'er:' + path.relative(DATA, file).split(path.sep).join('/');
function mirror(file, text) {
  if (!MIRROR) return;
  redis(text === null ? ['DEL', mirrorKey(file)] : ['SET', mirrorKey(file), text]).catch((e) => log('mirror failed:', e.message));
}
/** On start: bring every file back from Redis (the disk may be new and empty). */
async function restore() {
  if (!MIRROR) return;
  try {
    const keys = await redis(['KEYS', 'er:*']);
    for (let i = 0; i < keys.length; i += 100) {
      const part = keys.slice(i, i + 100);
      const vals = await redis(['MGET', ...part]);
      part.forEach((k, j) => {
        if (vals[j] == null) return;
        const file = path.join(DATA, ...k.slice(3).split('/'));
        if (!file.startsWith(DATA)) return;
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, vals[j]);
      });
    }
    log(`restored ${keys.length} records from Redis`);
  } catch (e) { log('restore from Redis failed:', e.message); }
}
await restore();

function readJson(file) { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; } }
function writeJson(file, data) {
  const text = JSON.stringify(data);
  fs.writeFileSync(file + '.tmp', text);
  fs.renameSync(file + '.tmp', file);
  mirror(file, text);
}
const loadChar = (key) => readJson(path.join(CHAR_DIR, key + '.json'));

/**
 * Everyone who has played, for the travellers' board at Hollin Ford: one name for each player (their first
 * character that has been played at all), in the order they came, the realm's own accounts (DEV_ACCOUNTS)
 * left off. Character names only: account names are private. Worked out at most every five minutes.
 */
/** The owner's own characters and test characters, left off the board by name (owner 2026-10-31). */
const HIDDEN_TRAVELLERS = new Set(['wes', 'claude', 'test', 'jadetester']);
/**
 * Places on the board held for a name after the keeper let its character go (/api/admin/release): name key
 * to { name, when, pid, for? }. A new character of that name takes the old one's place, and until there is one the
 * name stays on the board where it was (owner 2026-11-04: Billie Eyelash). With 'for' (an account), only that
 * account can make the name again.
 */
const PLACES_FILE = path.join(DATA, 'boardplaces.json');
const boardPlaces = () => readJson(PLACES_FILE) ?? {};
/** Is a name held for another account's player (released for them to make again)? */
const heldFrom = (key, user) => { const p = boardPlaces()[key]; return (!!p?.for && p.for !== (user ? accKey(user) : null)) || !!renamedTo(key); };
/**
 * Names given up by a name change (a store token): old name key to { from, to, toKey, owner, at }. For a month the old
 * name can't be made again by anyone, so a browser still holding the old save can't bring it back as a new character,
 * and friends' lists, ignore lists and Pledges in other saves are carried over by the game itself (GET /api/renames).
 */
const RENAMES_FILE = path.join(DATA, 'renames.json');
const RENAME_HOLD_MS = 30 * 86_400_000;
const renames = () => readJson(RENAMES_FILE) ?? {};
/** What a name changed to, if it was given up lately. */
const renamedTo = (key) => { const r = renames()[key]; return r && Date.now() - r.at < RENAME_HOLD_MS ? r.to : null; };
/** The name rules, as at the creator (src/ui/Frontend.ts nameProblem). */
const nameRule = (n) => (n.length < 2 ? 'At least two letters.' : n.length > 16 ? 'Sixteen characters at most.' : /^[A-Za-z]+(?:[ '-][A-Za-z]+)*$/.test(n) ? null : 'Letters only, with single spaces, hyphens or apostrophes between them.');
let travellersCache = { at: 0, names: [] };
function travellers() {
  if (Date.now() - travellersCache.at < 5 * 60_000) return travellersCache.names;
  const first = new Map(), held = boardPlaces();
  let files = [];
  try { files = fs.readdirSync(CHAR_DIR).filter((f) => f.endsWith('.json')); } catch { /* none yet */ }
  for (const f of files) {
    const rec = readJson(path.join(CHAR_DIR, f));
    if (!rec?.name || !rec.save || !(rec.save.playTime > 0)) continue;
    if (rec.owner && DEV_ACCOUNTS.has(accKey(rec.owner))) continue;
    if (HIDDEN_TRAVELLERS.has(String(rec.name).toLowerCase())) continue;
    const who = rec.owner ? 'a:' + accKey(rec.owner) : 'c:' + rec.name;
    const when = held[keyFor(rec.name)]?.when ?? rec.created ?? rec.updated ?? Date.now();
    const had = first.get(who);
    if (!had || when < had.when) first.set(who, { name: rec.name, when });
  }
  const on = new Set([...first.values()].map((p) => keyFor(p.name)));
  for (const [k, p] of Object.entries(held)) if (!on.has(k) && p?.name && typeof p.when === 'number') first.set('p:' + k, { name: p.name, when: p.when });
  const names = [...first.values()].sort((a, b) => a.when - b.when).slice(0, 500).map((p) => p.name);
  travellersCache = { at: Date.now(), names };
  return names;
}
/**
 * Annot Crowle's book at the Endless Tower: the highest floor each player has reached (their best character),
 * highest first, the same names left off as the travellers' board. Worked out at most every five minutes.
 */
let climbersCache = { at: 0, list: [] };
function climbers() {
  if (Date.now() - climbersCache.at < 5 * 60_000) return climbersCache.list;
  const best = new Map();
  let files = [];
  try { files = fs.readdirSync(CHAR_DIR).filter((f) => f.endsWith('.json')); } catch { /* none yet */ }
  for (const f of files) {
    const rec = readJson(path.join(CHAR_DIR, f));
    const floor = Math.floor(Number(rec?.save?.flags?.['tower:best'] ?? 0));
    if (!rec?.name || !(floor > 0) || floor > 9999) continue;
    if (rec.owner && DEV_ACCOUNTS.has(accKey(rec.owner))) continue;
    if (HIDDEN_TRAVELLERS.has(String(rec.name).toLowerCase())) continue;
    const who = rec.owner ? 'a:' + accKey(rec.owner) : 'c:' + rec.name;
    const had = best.get(who);
    if (!had || floor > had.floor) best.set(who, { name: rec.name, floor });
  }
  const list = [...best.values()].sort((a, b) => b.floor - a.floor || a.name.localeCompare(b.name)).slice(0, 20);
  climbersCache = { at: Date.now(), list };
  return list;
}
/** A save with far less play than the realm's copy (a fresh character made again under the same name, an old
 *  browser's copy): never written over the one with the progress. */
/**
 * The book of deeds (src/data/morality.ts) only ever grows, and no deed weighs more than a deed can: a save that drops
 * a deed, changes one already written, repeats an id, or adds an unlikely number at once is refused. Alignment, traits
 * and regard are worked out from the book, so this is what keeps them honest. Null when the book is sound.
 */
const MORAL_CAP = { a: 25, tr: 10, rep: 30, npc: 40 };
function moralCheck(next, kept) {
  const book = next?.flags?.moral;
  if (book === undefined) return kept?.flags?.moral?.deeds?.length ? 'the book of deeds is missing' : null;
  if (!book || typeof book !== 'object' || !Array.isArray(book.deeds) || book.deeds.length > 5000) return 'a damaged book of deeds';
  const ids = new Set();
  const within = (o, cap) => !o || (typeof o === 'object' && Object.values(o).every((v) => typeof v === 'number' && Math.abs(v) <= cap));
  for (const d of book.deeds) {
    if (!d || typeof d.id !== 'string' || d.id.length > 80 || ids.has(d.id)) return 'a bad or repeated deed';
    ids.add(d.id);
    if (d.a !== undefined && (typeof d.a !== 'number' || Math.abs(d.a) > MORAL_CAP.a)) return 'a deed weighs too much';
    if (!within(d.tr, MORAL_CAP.tr) || !within(d.rep, MORAL_CAP.rep) || !within(d.npc, MORAL_CAP.npc)) return 'a deed weighs too much';
  }
  const old = kept?.flags?.moral?.deeds;
  if (Array.isArray(old)) {
    const now = new Map(book.deeds.map((d) => [d.id, d]));
    const same = (x, y) => JSON.stringify([x.a ?? 0, x.tr ?? null, x.rep ?? null, x.npc ?? null]) === JSON.stringify([y.a ?? 0, y.tr ?? null, y.rep ?? null, y.npc ?? null]);
    for (const d of old) { const n = now.get(d.id); if (!n || !same(n, d)) return 'a deed already written was changed or taken out'; }
    // Choices made long ago are written in all at once, the first time a save loads after they're given weight (their ids
    // start 'choice:'; src/data/oldChoices.ts has about 130 a character can hold). Only what's done in play is counted here.
    const had = new Set(old.map((d) => d.id)), fresh = book.deeds.filter((d) => !had.has(d.id)), past = fresh.filter((d) => d.id.startsWith('choice:')).length;
    if (fresh.length - past > 80 || past > 400) return 'too many deeds at once';
  }
  return null;
}
const behind = (next, kept) => !!kept && Number(kept.playTime ?? 0) - Number(next?.playTime ?? 0) > 600;
/** A character's own id: given the first time it's stored and never changed, so a player is known by more than their name. */
const newPid = () => crypto.randomBytes(6).toString('hex');
const storeChar = (key, rec) => { rec.pid ??= newPid(); writeJson(path.join(CHAR_DIR, key + '.json'), rec); };
const accKey = (user) => user.toLowerCase();
const loadAccount = (user) => readJson(path.join(ACC_DIR, accKey(user) + '.json'));
const storeAccount = (acc) => writeJson(path.join(ACC_DIR, accKey(acc.user) + '.json'), acc);

/** A save is accepted if it is the shape the client writes and belongs to this character. */
function validSave(save, name) {
  if (!save || typeof save !== 'object' || Array.isArray(save)) return 'not an object';
  if (save.name !== name) return 'name mismatch';
  if (!Array.isArray(save.inv) || save.inv.length > 100) return 'bad inventory';
  if (typeof save.marks !== 'number' || save.marks < 0 || save.marks > 1e7) return 'bad marks';
  if (!save.xp || typeof save.xp !== 'object') return 'bad skills';
  if (typeof save.playTime !== 'number') return 'bad play time';
  return null;
}

// ---------------------------------------------------------------- Accounts and sessions
/** Passwords are kept as scrypt hashes with their own salt. */
function hashPass(pass, salt) { return crypto.scryptSync(pass, salt, 32).toString('hex'); }
function passMatches(acc, pass) {
  const a = Buffer.from(hashPass(pass, acc.salt), 'hex'), b = Buffer.from(acc.hash, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
/** Sessions by the hash of their token (the token itself is never stored). */
const sessions = new Map(Object.entries(readJson(SESSIONS_FILE) ?? {}));
function saveSessions() { writeJson(SESSIONS_FILE, Object.fromEntries(sessions)); }
function newSession(user) {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(hash(token), { user, exp: Date.now() + SESSION_DAYS * 864e5 });
  saveSessions();
  return token;
}
function sessionUser(token) {
  if (typeof token !== 'string' || token.length < 32) return null;
  const s = sessions.get(hash(token));
  if (!s) return null;
  const now = Date.now();
  if (s.exp < now) { sessions.delete(hash(token)); saveSessions(); return null; }
  // In use: push the lapse on, a day at a time, so only a long absence ends a session
  if (s.exp - now < (SESSION_DAYS - 1) * 864e5) { s.exp = now + SESSION_DAYS * 864e5; saveSessions(); }
  return s.user;
}
/** The games site's side of an account (server/hub.mjs), set up once everything it leans on is ready. */
let hub = null;
/** Games made in the site's RPG maker (server/gallery.mjs), set up beside the hub. */
let gallery = null;
/** Ends every session of an account's but the one kept (by its token's hash): how many went. */
function endSessions(user, keep = null) {
  let n = 0;
  for (const [k, s] of sessions) if (accKey(s.user) === accKey(user) && k !== keep) { sessions.delete(k); n++; }
  if (n) saveSessions();
  hub?.endPasses(user);
  return n;
}

// ---------------------------------------------------------------- Two-step sign-in (TOTP, RFC 6238)
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function base32(buf) {
  let bits = 0, val = 0, out = '';
  for (const b of buf) { val = (val << 8) | b; bits += 8; while (bits >= 5) { out += B32[(val >>> (bits - 5)) & 31]; bits -= 5; } }
  if (bits > 0) out += B32[(val << (5 - bits)) & 31];
  return out;
}
function unbase32(str) {
  let bits = 0, val = 0; const out = [];
  for (const c of str.replace(/=+$/, '').toUpperCase()) { const i = B32.indexOf(c); if (i < 0) continue; val = (val << 5) | i; bits += 5; if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; } }
  return Buffer.from(out);
}
function totpAt(secret, step) {
  const msg = Buffer.alloc(8); msg.writeBigUInt64BE(BigInt(step));
  const h = crypto.createHmac('sha1', unbase32(secret)).update(msg).digest();
  const o = h[h.length - 1] & 15;
  return String(((h.readUInt32BE(o) & 0x7fffffff) % 1e6)).padStart(6, '0');
}
/** A code from the app, allowing one 30-second step either side for a slow clock; never the same step twice. */
function totpOk(acc, secret, code) {
  if (typeof code !== 'string' || !/^\d{6}$/.test(code.replace(/\s/g, ''))) return false;
  code = code.replace(/\s/g, '');
  const now = Math.floor(Date.now() / 30000);
  for (const step of [now - 1, now, now + 1]) {
    if (step <= (acc.totpLast ?? 0)) continue;
    const a = Buffer.from(totpAt(secret, step)), b = Buffer.from(code);
    if (crypto.timingSafeEqual(a, b)) { acc.totpLast = step; return true; }
  }
  return false;
}

// ---------------------------------------------------------------- Recovery codes
/** Eight codes like K7QM-2XRP, from letters and digits that can't be mistaken for each other. */
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function recoveryCodes() {
  return Array.from({ length: 8 }, () => { const b = crypto.randomBytes(8); let c = ''; for (let i = 0; i < 8; i++) c += CODE_CHARS[b[i] % 32]; return c.slice(0, 4) + '-' + c.slice(4); });
}
/** Codes are kept hashed with a salt of their own (the password's changes when one is used). */
const codeHash = (acc, code) => hash((acc.codeSalt ?? '') + ':' + String(code).toUpperCase().replace(/[^A-Z0-9]/g, ''));

/** Wrong passwords for an account: ten in a quarter hour and its sign-in rests for a quarter hour. */
function resting(acc) {
  const now = Date.now();
  acc.failed = (acc.failed ?? []).filter((t) => now - t < 15 * 60_000);
  return acc.failed.length >= 10 ? Math.ceil((acc.failed[0] + 15 * 60_000 - now) / 60_000) : 0;
}
function failed(acc) { (acc.failed ??= []).push(Date.now()); storeAccount(acc); }
const validUser = (u) => typeof u === 'string' && /^[A-Za-z0-9_]{3,20}$/.test(u);
const validPass = (p) => typeof p === 'string' && p.length >= 8 && p.length <= 200;

/** Ten sign-in attempts a minute from one address, then wait. */
const attempts = new Map();
function limited(ip) {
  const now = Date.now(), a = (attempts.get(ip) ?? []).filter((t) => now - t < 60_000);
  a.push(now);
  attempts.set(ip, a);
  return a.length > 10;
}

// ---------------------------------------------------------------- HTTP: the account API
function reply(res, code, body) {
  res.writeHead(code, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  });
  res.end(JSON.stringify(body));
}
function readBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => { size += c.length; if (size <= MAX_MSG) chunks.push(c); });
    req.on('end', () => { if (size > MAX_MSG) return resolve(null); try { resolve(JSON.parse(Buffer.concat(chunks).toString() || '{}')); } catch { resolve(null); } });
  });
}
const bearer = (req) => (req.headers.authorization ?? '').replace(/^Bearer\s+/i, '');
/** A body as it came, for checking a signature over it (Stripe's webhook). */
function readRaw(req) {
  return new Promise((resolve) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => { size += c.length; if (size <= MAX_MSG) chunks.push(c); });
    req.on('end', () => resolve(size > MAX_MSG ? null : Buffer.concat(chunks).toString('utf8')));
  });
}
const store = storeInit({ loadAccount, storeAccount, log });

async function api(req, res) {
  const url = new URL(req.url, 'http://x');
  const ip = req.headers['x-forwarded-for']?.split(',')[0].trim() ?? req.socket.remoteAddress;
  if (req.method === 'OPTIONS') return reply(res, 204, {});
  if (url.pathname === '/' || url.pathname === '/health') return reply(res, 200, { ok: true, name: 'Everrealm', online: players.size, hub: 2 });

  if (req.method === 'POST' && (url.pathname === '/api/register' || url.pathname === '/api/login')) {
    if (limited(ip)) return reply(res, 429, { error: 'Too many tries. Wait a minute.' });
    const body = await readBody(req);
    const user = body?.user, pass = body?.pass;
    if (!validUser(user)) return reply(res, 400, { error: 'Account names are 3 to 20 letters, digits or underscores.' });
    if (!validPass(pass)) return reply(res, 400, { error: 'Passwords need at least 8 characters.' });
    let acc = loadAccount(user);
    if (url.pathname === '/api/register') {
      if (acc) return reply(res, 409, { error: 'That account name is taken.' });
      const salt = crypto.randomBytes(16).toString('hex');
      acc = { user, salt, hash: hashPass(pass, salt), created: Date.now(), chars: [] };
      storeAccount(acc);
      log(`new account ${user}`);
    } else {
      if (!acc) return reply(res, 401, { error: 'That name and password don\'t match.' });
      const wait = resting(acc);
      if (wait) return reply(res, 429, { error: `Too many wrong passwords for this account. Try again in ${wait} minute${wait === 1 ? '' : 's'}, or use a recovery code.` });
      if (!passMatches(acc, pass)) { failed(acc); return reply(res, 401, { error: 'That name and password don\'t match.' }); }
      if (acc.totp) {
        if (!body.code) return reply(res, 401, { error: 'Enter the six-digit code from your authenticator app.', need2fa: true });
        if (!totpOk(acc, acc.totp, String(body.code))) { failed(acc); return reply(res, 401, { error: 'That code isn\'t right. Codes change every 30 seconds.', need2fa: true }); }
      }
      if (acc.failed?.length) acc.failed = [];
      acc.lastSignIn = Date.now();
      storeAccount(acc);
    }
    return reply(res, 200, { user: acc.user, token: newSession(acc.user), dev: DEV_ACCOUNTS.has(accKey(acc.user)) });
  }

  // A forgotten password: one of the account's recovery codes sets a new one
  if (req.method === 'POST' && url.pathname === '/api/recover') {
    if (limited(ip)) return reply(res, 429, { error: 'Too many tries. Wait a minute.' });
    const body = await readBody(req);
    const user = body?.user, pass = body?.pass;
    if (!validUser(user)) return reply(res, 400, { error: 'Account names are 3 to 20 letters, digits or underscores.' });
    if (!validPass(pass)) return reply(res, 400, { error: 'The new password needs at least 8 characters.' });
    const acc = loadAccount(user);
    const bad = () => reply(res, 401, { error: 'That account and recovery code don\'t match.' });
    if (!acc) return bad();
    const wait = resting(acc);
    if (wait) return reply(res, 429, { error: `Too many wrong tries for this account. Try again in ${wait} minute${wait === 1 ? '' : 's'}.` });
    const h = codeHash(acc, body?.code ?? '');
    const i = (acc.recovery ?? []).indexOf(h);
    if (i < 0) { failed(acc); return bad(); }
    acc.recovery.splice(i, 1);
    acc.salt = crypto.randomBytes(16).toString('hex');
    acc.hash = hashPass(pass, acc.salt);
    delete acc.totp; delete acc.totpPending; acc.failed = [];
    acc.passChanged = Date.now();
    storeAccount(acc);
    endSessions(acc.user);
    log(`account ${acc.user} recovered with a code (${acc.recovery.length} left)`);
    return reply(res, 200, { user: acc.user, token: newSession(acc.user), dev: DEV_ACCOUNTS.has(accKey(acc.user)) });
  }

  // The store (server/store.mjs): anyone may look; Stripe's word that a payment went through is checked by its signature
  if (req.method === 'GET' && url.pathname === '/api/store/catalog') return reply(res, 200, store.catalog());
  // The travellers' board at Hollin Ford: who has played, in the order they came (public; names only)
  if (req.method === 'GET' && url.pathname === '/api/travellers') return reply(res, 200, { names: travellers() });
  // Annot Crowle's book: the tower's highest climbers (public; names and floors only)
  if (req.method === 'GET' && url.pathname === '/api/climbers') return reply(res, 200, { list: climbers() });
  if (req.method === 'POST' && url.pathname === '/api/store/webhook') {
    const raw = await readRaw(req);
    const r = store.webhook(raw ?? '', req.headers['stripe-signature']);
    return reply(res, r.status, r.body);
  }

  // Names changed lately, old to new (public; character names only): the game carries friends, ignores and Pledges over
  if (req.method === 'GET' && url.pathname === '/api/renames') {
    const out = {};
    for (const r of Object.values(renames())) if (Date.now() - r.at < 90 * 86_400_000) out[r.from] = r.to;
    return reply(res, 200, { renames: out });
  }
  const user = sessionUser(bearer(req));
  // The games site, wesscoastt.win: gamertag, friends, what they're playing and cloud saves (server/hub.mjs)
  if (hub && (url.pathname === '/api/hub' || url.pathname.startsWith('/api/hub/'))) {
    const r = await hub.handle(req.method, url.pathname, user, bearer(req), () => readBody(req));
    return reply(res, r.status, r.body);
  }
  // Games people make in the RPG maker and publish (server/gallery.mjs). Anyone may look and play; publishing needs an account
  if (gallery && (url.pathname === '/api/made' || url.pathname.startsWith('/api/made/'))) {
    const r = await gallery.handle(req.method, url.pathname, url.searchParams, user, ip, () => readBody(req));
    return reply(res, r.status, r.body);
  }
  if (url.pathname.startsWith('/api/') && !user) return reply(res, 401, { error: 'Sign in again.' });
  const acc = user && loadAccount(user);
  if (user && !acc) return reply(res, 401, { error: 'Sign in again.' });

  if (req.method === 'POST' && url.pathname === '/api/store/checkout') {
    if (limited(ip)) return reply(res, 429, { error: 'Too many tries. Wait a minute.' });
    const body = await readBody(req);
    const r = await store.checkout(acc.user, String(body?.sku ?? ''));
    return reply(res, r.status, r.body);
  }
  if (req.method === 'POST' && url.pathname === '/api/store/claim') {
    if (limited(ip)) return reply(res, 429, { error: 'Too many tries. Wait a minute.' });
    const body = await readBody(req);
    const r = store.claim(acc.user, String(body?.sku ?? ''));
    return reply(res, r.status, r.body);
  }
  if (req.method === 'GET' && url.pathname === '/api/store/owned') return reply(res, 200, { owned: DEV_ACCOUNTS.has(accKey(acc.user)) ? [...new Set([...store.owned(acc), ...store.everything()])] : store.owned(acc), tokens: store.tokens(acc), ...(DEV_ACCOUNTS.has(accKey(acc.user)) ? { keeper: true } : {}) });
  if (req.method === 'POST' && url.pathname === '/api/logout') {
    sessions.delete(hash(bearer(req)));
    saveSessions();
    return reply(res, 200, { ok: true });
  }
  // Keeping the account safe: each change that matters asks for the password again
  if (req.method === 'POST' && ['/api/password', '/api/signout-others', '/api/recovery', '/api/2fa/setup', '/api/2fa/enable', '/api/2fa/disable'].includes(url.pathname)) {
    if (limited(ip)) return reply(res, 429, { error: 'Too many tries. Wait a minute.' });
    const body = (await readBody(req)) ?? {};
    const me = hash(bearer(req));
    const wait = resting(acc);
    if (wait && url.pathname !== '/api/signout-others') return reply(res, 429, { error: `Too many wrong passwords. Try again in ${wait} minute${wait === 1 ? '' : 's'}.` });
    const checkPass = (pw) => { if (typeof pw === 'string' && passMatches(acc, pw)) return true; failed(acc); return false; };
    switch (url.pathname) {
      case '/api/password': {
        if (!checkPass(body.old)) return reply(res, 401, { error: 'Your current password isn\'t right.' });
        if (!validPass(body.pass)) return reply(res, 400, { error: 'The new password needs at least 8 characters.' });
        if (body.pass === body.old) return reply(res, 400, { error: 'That\'s the password you have now.' });
        acc.salt = crypto.randomBytes(16).toString('hex');
        acc.hash = hashPass(body.pass, acc.salt);
        acc.passChanged = Date.now();
        storeAccount(acc);
        const n = endSessions(acc.user, me);
        log(`account ${acc.user} changed its password (${n} other session(s) ended)`);
        return reply(res, 200, { ok: true, ended: n });
      }
      case '/api/signout-others': return reply(res, 200, { ok: true, n: endSessions(acc.user, me) });
      case '/api/recovery': {
        if (!checkPass(body.pass)) return reply(res, 401, { error: 'That password isn\'t right.' });
        const codes = recoveryCodes();
        acc.codeSalt = crypto.randomBytes(16).toString('hex');
        acc.recovery = codes.map((c) => codeHash(acc, c));
        storeAccount(acc);
        return reply(res, 200, { codes });
      }
      case '/api/2fa/setup': {
        if (!checkPass(body.pass)) return reply(res, 401, { error: 'That password isn\'t right.' });
        if (acc.totp) return reply(res, 400, { error: 'Two-step sign-in is already on.' });
        acc.totpPending = base32(crypto.randomBytes(20));
        storeAccount(acc);
        return reply(res, 200, { secret: acc.totpPending, uri: `otpauth://totp/Everrealm:${encodeURIComponent(acc.user)}?secret=${acc.totpPending}&issuer=Everrealm` });
      }
      case '/api/2fa/enable': {
        if (!acc.totpPending) return reply(res, 400, { error: 'Start again: ask for a new key.' });
        if (!totpOk(acc, acc.totpPending, String(body.code ?? ''))) { storeAccount(acc); return reply(res, 401, { error: 'That code isn\'t right. Check the app shows Everrealm, and try the newest code.' }); }
        acc.totp = acc.totpPending; delete acc.totpPending;
        storeAccount(acc);
        log(`account ${acc.user} turned on two-step sign-in`);
        return reply(res, 200, { ok: true });
      }
      case '/api/2fa/disable': {
        if (!acc.totp) return reply(res, 400, { error: 'Two-step sign-in is already off.' });
        if (!checkPass(body.pass)) return reply(res, 401, { error: 'That password isn\'t right.' });
        if (!totpOk(acc, acc.totp, String(body.code ?? ''))) { failed(acc); return reply(res, 401, { error: 'That code isn\'t right.' }); }
        delete acc.totp;
        storeAccount(acc);
        return reply(res, 200, { ok: true });
      }
    }
  }
  // The realm's keeper puts a guest character into the account of the player it belongs to (when that player
  // signed up on another browser, so their guest secret isn't to hand): only a guest character, never one that
  // already has an account; its save, place and history stay exactly as they are (owner 2026-11-04: Billie Eyelash)
  if (req.method === 'POST' && url.pathname === '/api/admin/restore') {
    if (!DEV_ACCOUNTS.has(accKey(acc.user))) return reply(res, 403, { error: "Only the realm's keeper can do that." });
    const body = (await readBody(req)) ?? {};
    const key = keyFor(String(body.name ?? '').trim()), target = typeof body.to === 'string' ? loadAccount(body.to.trim()) : null;
    const rec = key && loadChar(key);
    if (!rec) return reply(res, 404, { error: `No character called ${body.name} on this realm.` });
    if (rec.owner) return reply(res, 409, { error: `${rec.name} already belongs to an account (${rec.owner}). Nothing was changed.` });
    if (!target) return reply(res, 404, { error: `No account called ${body.to}.` });
    rec.owner = target.user; rec.claimed = Date.now(); rec.restoredBy = acc.user;
    storeChar(key, rec);
    if (!target.chars.includes(key)) { target.chars.push(key); storeAccount(target); }
    log(`${acc.user} restored the guest character ${rec.name} to ${target.user}`);
    return reply(res, 200, { ok: true, name: rec.name, pid: rec.pid ?? null, to: target.user, playTime: rec.save?.playTime ?? 0 });
  }
  // The keeper lets a character go: its save is set aside and the name is free to make again, but the name keeps
  // its place on the travellers' board (when its player has lost it and would rather start over)
  if (req.method === 'POST' && url.pathname === '/api/admin/release') {
    if (!DEV_ACCOUNTS.has(accKey(acc.user))) return reply(res, 403, { error: "Only the realm's keeper can do that." });
    const body = (await readBody(req)) ?? {};
    const key = keyFor(String(body.name ?? '').trim());
    const rec = key && loadChar(key);
    if (!rec) return reply(res, 404, { error: `No character called ${body.name} on this realm.` });
    if ([...players.values()].some((p) => keyFor(p.name) === key)) return reply(res, 409, { error: `${rec.name} is in the world right now. Nothing was changed.` });
    const forAcc = typeof body.for === 'string' && body.for.trim() ? loadAccount(body.for.trim()) : null;
    if (body.for && !forAcc) return reply(res, 404, { error: `No account called ${body.for}.` });
    releaseChar(key, rec, acc.user, forAcc?.user ?? null);
    return reply(res, 200, { ok: true, name: rec.name, pid: rec.pid ?? null, for: forAcc?.user ?? null });
  }
  if (req.method === 'GET' && url.pathname === '/api/me') {
    const characters = acc.chars.map((k) => loadChar(k)).filter((r) => r && r.owner === acc.user).map((r) => ({ name: r.name, save: r.save, updated: r.updated ?? r.created }));
    // How safe the account is, for its page: never the secrets themselves
    let others = 0;
    for (const [k, sn] of sessions) if (accKey(sn.user) === accKey(acc.user) && k !== hash(bearer(req))) others++;
    const safety = { twoStep: !!acc.totp, recoveryLeft: acc.recovery?.length ?? 0, otherSessions: others, created: acc.created ?? null, passChanged: acc.passChanged ?? null };
    return reply(res, 200, { user: acc.user, dev: DEV_ACCOUNTS.has(accKey(acc.user)), characters, safety });
  }
  if (url.pathname === '/api/vault') {
    // (mats: the crafting materials, kept apart from the rest and taking none of its room; always in the answer, which
    // is how the game knows this server keeps them)
    const now = () => ({ vault: { ...(acc.vault ?? { items: {}, marks: 0 }), mats: acc.vault?.mats ?? {} }, ver: acc.vaultVer ?? 0 });
    if (req.method === 'GET') return reply(res, 200, now());
    if (req.method === 'PUT') {
      const body = await readBody(req);
      const v = body?.vault;
      // A change made against an older copy (another of the account's characters got there first)
      if (Number(body?.ver) !== (acc.vaultVer ?? 0)) return reply(res, 409, now());
      const items = {};
      const entries = v && typeof v.items === 'object' && v.items ? Object.entries(v.items) : [];
      const room = Number.isInteger(v?.room) && v.room >= 0 && v.room <= 120 ? v.room : (acc.vault?.room ?? 0);
      if (entries.length > 80 + room) return reply(res, 400, { error: `The vault holds ${80 + room} kinds of things.` });
      for (const [k, n] of entries) if (/^[a-z0-9_]{1,64}$/.test(k) && Number.isInteger(n) && n > 0 && n <= 1e6) items[k] = n;
      const marks = Number.isInteger(v?.marks) && v.marks >= 0 && v.marks <= 1e9 ? v.marks : 0;
      // (a game from before there were any sends none: what's there stays)
      let mats = acc.vault?.mats ?? {};
      if (v && typeof v.mats === 'object' && v.mats && !Array.isArray(v.mats)) {
        const kinds = Object.entries(v.mats);
        if (kinds.length > 1200) return reply(res, 400, { error: 'That\'s more kinds of material than there are.' });
        mats = {};
        for (const [k, n] of kinds) if (/^[a-z0-9_]{1,64}$/.test(k) && Number.isInteger(n) && n > 0) mats[k] = Math.min(n, 1e9);
      }
      acc.vault = { items, marks, room: Math.max(room, acc.vault?.room ?? 0), mats };
      acc.vaultVer = (acc.vaultVer ?? 0) + 1;
      storeAccount(acc);
      return reply(res, 200, { ok: true, ver: acc.vaultVer });
    }
  }
  // A name change, for a token from the store (the keeper's own accounts for nothing): the character takes the new
  // name, and so does everything on the realm that knows them by it (guild, mail sent and kept, trades, house, pitch,
  // plot, garden, named finds, prizes waiting). The old name is held for a month (renamedTo).
  if (req.method === 'POST' && url.pathname === '/api/rename') {
    if (limited(ip)) return reply(res, 429, { error: 'Too many tries. Wait a minute.' });
    const body = (await readBody(req)) ?? {};
    const from = String(body.from ?? '').trim().slice(0, 20), to = String(body.to ?? '').trim().replace(/\s+/g, ' ');
    const oldKey = keyFor(from), newKey = keyFor(to);
    const rec = oldKey && loadChar(oldKey);
    if (!rec || rec.owner !== acc.user) return reply(res, 404, { error: `You have no character called ${from}.` });
    const bad = nameRule(to);
    if (bad) return reply(res, 400, { error: bad });
    if (to === rec.name) return reply(res, 400, { error: `${to} is already their name.` });
    if (newKey !== oldKey && (loadChar(newKey) || heldFrom(newKey, acc.user))) return reply(res, 409, { error: `The name ${to} is taken.` });
    if ([...players.values()].some((p) => p.key === oldKey)) return reply(res, 409, { error: `${rec.name} is in the world right now. Leave the world first.` });
    const free = DEV_ACCOUNTS.has(accKey(acc.user));
    if (!free && !store.spend(acc, 'name')) return reply(res, 402, { error: 'You have no name change token. There is one in the store.' });
    const oldName = rec.name;
    rec.name = to;
    if (rec.save) rec.save.name = to;
    rec.renamed = [...(rec.renamed ?? []), { from: oldName, at: Date.now() }];
    storeChar(newKey, rec);
    if (newKey !== oldKey) {
      fs.rmSync(path.join(CHAR_DIR, oldKey + '.json'), { force: true }); mirror(path.join(CHAR_DIR, oldKey + '.json'), null);
      acc.chars = acc.chars.map((k) => (k === oldKey ? newKey : k));
      const book = renames();
      for (const r of Object.values(book)) if (r.toKey === oldKey) { r.to = to; r.toKey = newKey; } // an older name of theirs points at the newest
      delete book[newKey];
      book[oldKey] = { from: oldName, to, toKey: newKey, owner: accKey(acc.user), at: Date.now() };
      writeJson(RENAMES_FILE, book);
    }
    storeAccount(acc);
    for (const [what, mod] of [['guild', guilds], ['mail', mail], ['exchange', exchange], ['house', homes], ['pitch', pitches], ['plot', plots], ['garden', gardens], ['named finds', uniques], ['angling prizes', angling], ['town projects', projects], ['chronicle', chronicle], ['town votes', councils]]) {
      try { mod.rename(oldKey, newKey, to, oldName); } catch (e) { log(`rename ${oldName} -> ${to}: the ${what} couldn't follow:`, e?.message ?? e); }
    }
    travellersCache.at = 0; climbersCache.at = 0;
    log(`${acc.user} renamed ${oldName} to ${to}${free ? ' (keeper)' : ''}`);
    return reply(res, 200, { ok: true, name: to, tokens: store.tokens(acc) });
  }
  const m = url.pathname.match(/^\/api\/characters\/(.+)$/);
  if (m) {
    const name = decodeURIComponent(m[1]).trim().slice(0, 20), key = keyFor(name);
    if (!key) return reply(res, 400, { error: 'Bad name.' });
    let rec = loadChar(key);
    if (rec && rec.owner !== acc.user) {
      // A name claimed before accounts, by a browser secret: its holder can bring it into an account
      const body = req.method === 'PUT' ? await readBody(req) : null;
      if (!(rec.tokenHash && body?.legacyToken && hash(body.legacyToken) === rec.tokenHash && !rec.owner)) return reply(res, 403, { error: `The name ${name} belongs to someone else on this server.` });
      rec.owner = acc.user; rec.claimed = Date.now();
      // (the guest's own save stays: the upload is whatever this browser has, which may be a fresh copy of the name)
      storeChar(key, rec);
      if (!acc.chars.includes(key)) { acc.chars.push(key); storeAccount(acc); }
      return reply(res, 200, { ok: true });
    }
    if (req.method === 'PUT') {
      const body = await readBody(req);
      const bad = validSave(body?.save, body?.save?.name);
      if (bad || keyFor(body.save.name) !== key) return reply(res, 400, { error: 'That save was refused: ' + (bad ?? 'name mismatch') });
      if (!rec) {
        if (heldFrom(key, acc.user)) { const now = renamedTo(key); return reply(res, now ? 409 : 403, now ? { error: `${body.save.name} goes by ${now} now.`, renamed: now } : { error: `The name ${body.save.name} is held for its player.` }); }
        if (acc.chars.length >= MAX_CHARS) return reply(res, 403, { error: `An account keeps at most ${MAX_CHARS} characters.` });
        rec = { name: body.save.name, owner: acc.user, created: Date.now(), save: null };
        log(`${acc.user} claimed ${rec.name}`);
      }
      if (behind(body.save, rec.save)) return reply(res, 409, { error: 'The realm has more progress for this character than this copy.' });
      { const bad = moralCheck(body.save, rec.save); if (bad) { log(`refused ${body.save.name}'s upload: ${bad}`); return reply(res, 409, { error: `The realm refused this copy: ${bad}.` }); } }
      rec.save = body.save;
      rec.updated = Date.now();
      storeChar(key, rec);
      if (!acc.chars.includes(key)) { acc.chars.push(key); storeAccount(acc); }
      return reply(res, 200, { ok: true });
    }
    if (req.method === 'DELETE') {
      if (rec) { fs.rmSync(path.join(CHAR_DIR, key + '.json'), { force: true }); mirror(path.join(CHAR_DIR, key + '.json'), null); homes.forget(key); pitches.forget(key); }
      acc.chars = acc.chars.filter((k) => k !== key);
      storeAccount(acc);
      return reply(res, 200, { ok: true });
    }
  }
  return reply(res, 404, { error: 'Not found.' });
}

const server = http.createServer((req, res) => { api(req, res).catch((e) => { log('api error', e); reply(res, 500, { error: 'Server error.' }); }); });

// ---------------------------------------------------------------- The world socket
/** id -> session */
const players = new Map();
let nextId = 1;

const wss = new WebSocketServer({ server, maxPayload: MAX_MSG });
/**
 * Let a character go: the record set aside under released/ (not lost), the name free to make again, and its
 * place on the travellers' board kept for whoever makes it next (only the account 'forUser', if one is named).
 */
function releaseChar(key, rec, by, forUser) {
  const places = boardPlaces();
  places[key] = { name: rec.name, when: places[key]?.when ?? rec.created ?? rec.updated ?? Date.now(), pid: rec.pid ?? null, ...(forUser ? { for: accKey(forUser) } : {}), released: Date.now() };
  writeJson(PLACES_FILE, places);
  fs.mkdirSync(path.join(DATA, 'released'), { recursive: true });
  writeJson(path.join(DATA, 'released', key + '-' + Date.now() + '.json'), rec);
  fs.rmSync(path.join(CHAR_DIR, key + '.json'), { force: true }); mirror(path.join(CHAR_DIR, key + '.json'), null); homes.forget(key); pitches.forget(key);
  if (rec.owner) { const owner = loadAccount(rec.owner); if (owner) { owner.chars = owner.chars.filter((k) => k !== key); storeAccount(owner); } }
  travellersCache.at = 0;
  log(`${by} released ${rec.name} (player ${rec.pid ?? 'without an id'}, ${Math.round((rec.save?.playTime ?? 0) / 60)} min)${forUser ? `, the name held for ${forUser}` : ''}; it keeps its place on the board`);
}

/**
 * One-time releases the owner asked for, done when the realm starts (each once: the board place marks it done).
 * Billie Eyelash (owner 2026-11-04): a guest character its player couldn't get back into their account; they'd
 * rather make it again, with the name kept at the top of the board and held for their account.
 */
const RELEASES = [{ name: 'Billie Eyelash', for: 'TyPhizzle' }];
function oneTimeReleases() { for (const r of RELEASES) {
  const key = keyFor(r.name), rec = loadChar(key), done = boardPlaces()[key]?.released;
  if (done || !rec) continue;
  const to = loadAccount(r.for);
  if (rec.owner && to && accKey(rec.owner) === accKey(to.user)) { log(`${rec.name} is already on ${to.user}'s account; not released`); continue; }
  releaseChar(key, rec, 'the realm (one-time release)', to?.user ?? null);
  if (!to) log(`no account called ${r.for}: ${rec.name}'s name is free to anyone`);
} }
// Every character has its player id (the ones made before ids are given theirs now)
try { for (const f of fs.readdirSync(CHAR_DIR).filter((f) => f.endsWith('.json'))) { const rec = readJson(path.join(CHAR_DIR, f)); if (rec && !rec.pid) storeChar(f.slice(0, -5), rec); } } catch { /* no characters yet */ }

hub = hubInit({ DATA, accKey, keyFor, hash, loadAccount, storeAccount, loadChar, readJson, writeJson, redis: MIRROR ? redis : null, players, log });
gallery = galleryInit({ DATA, accKey, hash, loadAccount, readJson, redis: MIRROR ? redis : null, log, owners: DEV_ACCOUNTS });
server.listen(PORT, HOST, () => { try { oneTimeReleases(); } catch (e) { log("one-time releases failed:", e.message); } log(`Everrealm server listening on http://${HOST}:${PORT} and ws://${HOST}:${PORT}  (data in ${DATA})`); });

function send(ws, msg) { if (ws.readyState === 1) ws.send(JSON.stringify(msg)); }
function broadcast(msg, except) {
  const s = JSON.stringify(msg);
  for (const p of players.values()) if (p !== except && p.ws.readyState === 1) p.ws.send(s);
}
const social = socialInit({ players, send });
// What's happened in the realm, and who did it (server/chronicle.mjs)
const chronicle = chronicleInit({ players, send, readJson, writeJson, dataDir: DATA, log });
chronicle.load();
// What the towns are voting on (server/councils.mjs), and the Chronicle hears how it came out
const councils = councilsInit({ players, send, readJson, writeJson, dataDir: DATA, log, decided: chronicle.voted });
councils.load();
const guilds = guildsInit({ tookHall: chronicle.hall, players, send, broadcast, readJson, writeJson, dataDir: DATA, mirrorDelete: (file) => mirror(file, null), log });
// (the homes book and the Exchange know each other: a stall sells through the Exchange, and a lot given up sends its stall's stock home)
let exchange = null;
const homes = homesInit({ players, send, readJson, writeJson, dataDir: DATA, log, onVacate: (key, id) => exchange?.closeStall(key, id) });
const naval = navalInit({ players, send });
// (the market pitches sell through the Exchange the same way: server/pitches.mjs)
const pitches = pitchesInit({ players, send, readJson, writeJson, dataDir: DATA, log, onVacate: (key, id) => exchange?.closeStall(key, id) });
exchange = exchangeInit({ players, send, readJson, writeJson, dataDir: DATA, log, homeOf: (key) => homes.mineOf(key), holds: (key, shop) => homes.mineAll(key).includes(shop) || pitches.holds(key, shop) });
const mail = mailInit({ players, send, readJson, writeJson, dataDir: DATA, keyFor, nameOf: (key) => loadChar(key)?.name ?? null, mirrorDelete: (file) => mirror(file, null), log });
const finder = finderInit({ players, send, log, social });
const uniques = uniquesInit({ found: chronicle.named, players, send, readJson, writeJson, dataDir: DATA, log });
const signs = signsInit({ players, send, readJson, writeJson, dataDir: DATA, log });
const angling = anglingInit({ caught: chronicle.caught, players, send, readJson, writeJson, dataDir: DATA, log });
const music = musicInit({ players, send, social });
// Group plots on the towns' public fields (server/plots.mjs)
const plots = plotsInit({ players, send, readJson, writeJson, dataDir: DATA, social, log });
// Farm hands on a player's home garden (server/gardens.mjs)
const gardens = gardensInit({ players, send, readJson, writeJson, dataDir: DATA, social, log });
// The Arena at Verandah: duels, one to one or two against two (server/arena.mjs)
const arena = arenaInit({ players, send, social, log });
// The Quarrel: five a side, three posts, and the village to fill the empty places (server/quarrel.mjs)
const quarrel = quarrelInit({ players, send, groupOf: (p) => social.groupIds(p)?.members ?? null, log });
// The war in the Debatable Land: what's been taken, kept, and blows between the sides (server/war.mjs)
// What the towns are building between them (server/projects.mjs)
const projects = projectsInit({ built: chronicle.built, players, send, readJson, writeJson, dataDir: DATA, log });
const war = warInit({ players, send, readJson, writeJson, dataDir: DATA, log, states: () => worldStates });
const pub = (p) => ({ land: p.land, id: p.id, name: p.name, look: p.look, x: p.x, y: p.y, z: p.z, yaw: p.yaw, anim: p.anim, held: p.held, mount: p.mount, msex: p.msex ?? 0, steed: p.steed ?? 0, guild: p.guildName ?? null, pillion: p.pillion ?? 0, light: p.light ?? 0, off: p.off ?? 0, perf: music.perfOf(p), comp: p.comp ?? null });

/** A player out of the world: their socket closed, or a new connection of theirs took over. */
function dropPlayer(p) {
  if (p.dropped) return;
  p.dropped = true;
  finder.leave(p);
  naval.leave(p);
  arena.leave(p);
  quarrel.leave(p);
  war.leave(p);
  social.leave(p);
  guilds.leave(p);
  players.delete(p.id);
  broadcast({ t: 'leave', id: p.id });
  broadcast({ t: 'sys', text: `${p.name} has left.` });
  log(`${p.name} left (${players.size} online)`);
}

// The owner's other game, Gulf Heat, introduces its players here: a path of its own, nothing to do with the realm (server/desk.mjs)
const desk = deskInit();

wss.on('connection', (ws, req) => {
  if (desk.take(ws, req)) return;
  let me = null;
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });

  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(raw.toString()); } catch { return; }
    if (!msg || typeof msg.t !== 'string') return;

    if (!me) {
      if (msg.t !== 'hello') return;
      const name = typeof msg.name === 'string' ? msg.name.trim().slice(0, 20) : '';
      const key = keyFor(name);
      if (!key) { send(ws, { t: 'denied', reason: 'That name can\'t be used here.' }); ws.close(); return; }
      let rec = loadChar(key);
      const user = sessionUser(msg.session);
      if (user) {
        // Signed in: the character must be this account's, or a free name it now takes
        // A guest character made before the account, in this same browser (it holds the guest secret for the name):
        // it comes into the account as it is, save, place and history untouched. Without the secret it's someone
        // else's, whatever name is typed (owner 2026-11-04: Billie Eyelash, played as a guest, then signed in)
        if (rec && !rec.owner && rec.tokenHash && typeof msg.token === 'string' && hash(msg.token) === rec.tokenHash) {
          const acc = loadAccount(user);
          rec.owner = user; rec.claimed = Date.now();
          storeChar(key, rec);
          if (acc && !acc.chars.includes(key)) { acc.chars.push(key); storeAccount(acc); }
          log(`${user} brought the guest character ${rec.name} into the account`);
        }
        if (rec && rec.owner !== user) { send(ws, { t: 'denied', reason: `The name ${name} belongs to someone else on this server.` }); ws.close(); return; }
        if (!rec && heldFrom(key, user)) { const now = renamedTo(key); send(ws, { t: 'denied', reason: now ? `${name} goes by ${now} now.` : `The name ${name} is held for its player.`, ...(now ? { renamed: now } : {}) }); ws.close(); return; }
        if (!rec) {
          const acc = loadAccount(user);
          rec = { name, owner: user, created: Date.now(), save: null };
          storeChar(key, rec);
          if (acc && !acc.chars.includes(key)) { acc.chars.push(key); storeAccount(acc); }
        }
      } else {
        if (typeof msg.token !== 'string' || msg.token.length < 16) { send(ws, { t: 'denied', reason: 'That name can\'t be used here.' }); ws.close(); return; }
        if (rec && (rec.owner || rec.tokenHash !== hash(msg.token))) { send(ws, { t: 'denied', reason: `The name ${name} belongs to someone else on this server.` }); ws.close(); return; }
        if (!rec && heldFrom(key, null)) { send(ws, { t: 'denied', reason: `The name ${name} is held for its player.` }); ws.close(); return; }
        if (!rec) { rec = { name, tokenHash: hash(msg.token), created: Date.now(), save: null }; storeChar(key, rec); log(`new character ${name} (player ${rec.pid})`); }
      }
      // The same character again (a reconnect that beat the old socket's close, the menu's connection and the
      // world's, a second tab): the new one takes over and the old one goes, rather than turning the player away
      // to play offline for the rest of their session (owner 2026-11-04: "server says on, then it says offline")
      const old = [...players.values()].find((p) => p.key === key);
      if (old) { send(old.ws, { t: 'denied', reason: 'You came into the world somewhere else.' }); dropPlayer(old); try { old.ws.close(); } catch { /* gone */ } log(`${old.name} replaced by a new connection`); }
      me = {
        id: nextId++, key, pid: rec.pid, name: rec.name, ws, look: msg.look && typeof msg.look === 'object' ? msg.look : {},
        // A page from before the lands were one world says 'morrow' and keeps Morrow's old coordinates: kept apart
        land: msg.land === 'morrow' ? 'morrow' : 'counties',
        x: 0, y: 0, z: 0, yaw: 0, anim: 'idle', held: 'none', mount: null, lastChat: 0, dirty: true,
        // The keeper's own accounts may read reports; what each player said lately goes with a report about them
        dev: !!user && DEV_ACCOUNTS.has(accKey(user)), recent: [], lastReport: 0,
        // For friends on the games site (server/hub.mjs); never sent to other players
        account: user || null, since: Date.now(),
      };
      players.set(me.id, me);
      me.guildName = null;
      send(ws, { t: 'welcome', id: me.id, now: Date.now(), mobs: mobList(), evOut: Object.fromEntries(evOut), states: [...worldStates], players: [...players.values()].filter((p) => p !== me && p.land === me.land).map(pub), save: rec.save ?? null });
      guilds.join(me);
      social.join(me);
      exchange.join(me);
      mail.join(me);
      homes.join(me);
      pitches.join(me);
      signs.join(me);
      angling.join(me);
      finder.join(me);
      for (const p of players.values()) if (p !== me && p.land === me.land) send(p.ws, { t: 'join', player: pub(me) });
      broadcast({ t: 'sys', text: `${me.name} has entered the world.` }, me);
      log(`${me.name} joined${user ? ` (${user})` : ''} from ${req.socket.remoteAddress} (${players.size} online)`);
      return;
    }

    if (arena.handle(me, msg) || quarrel.handle(me, msg) || war.handle(me, msg) || chronicle.handle(me, msg) || councils.handle(me, msg) || social.handle(me, msg) || guilds.handle(me, msg) || exchange.handle(me, msg) || mail.handle(me, msg) || finder.handle(me, msg) || uniques.handle(me, msg) || signs.handle(me, msg) || angling.handle(me, msg) || music.handle(me, msg) || homes.handle(me, msg) || pitches.handle(me, msg) || naval.handle(me, msg) || plots.handle(me, msg) || gardens.handle(me, msg) || projects.handle(me, msg)) return;
    switch (msg.t) {
      case 'state': {
        const x = num(msg.x, WORLD_X[0], WORLD_X[1]), y = num(msg.y, -10, 200), z = num(msg.z, WORLD_Z[0], WORLD_Z[1]), yaw = num(msg.yaw, -100, 100);
        if (x === null || y === null || z === null || yaw === null) return;
        me.x = x; me.y = y; me.z = z; me.yaw = yaw;
        if (ANIMS.has(msg.anim)) me.anim = msg.anim;
        // A tool by name, or a weapon by its item id (drawn from the item in each game)
        if (HELD.has(msg.held) || (typeof msg.held === 'string' && /^[a-z0-9_]{2,64}$/.test(msg.held))) me.held = msg.held;
        // The horse being ridden, by its halter's id (only its look is shared)
        // The light they carry, lit: 1 a torch in the hand, 2 a lantern at the belt (everyone sees it come out and go away)
        me.light = msg.light === 1 || msg.light === 2 ? msg.light : 0;
        // The shield on their arm, by its item id (data/shields.ts), or none
        me.off = typeof msg.off === 'string' && /^s_[a-z]{2,24}_[a-z]{3,10}$/.test(msg.off) ? msg.off : 0;
        // (a cart hitched behind, data/content/carts.ts: "+cart_candy~r84" on the end)
        me.mount = typeof msg.mount === 'string' && /^(halter|mount|wagon|boat)_[a-z][a-z_]{1,39}(\.\d\d)?(\+cart_[a-z_]{1,30}(~[a-z0-9]{2,8})?)?$/.test(msg.mount) ? msg.mount : null;
        // Mare or stallion, for the mount's look (owner 2026-11-27): sent on its own so the mount's key stays as it was
        me.msex = msg.msex === 'm' || msg.msex === 'f' ? msg.msex : 0;
        // Their own horse, not ridden: standing where they left it, or coming at a run to their whistle (owner 2026-11-27:
        // "cant see others mounts following them", "their own horse"); only its look and where it is
        const st = msg.steed, sx = st && num(st.x, WORLD_X[0], WORLD_X[1]), sz = st && num(st.z, WORLD_Z[0], WORLD_Z[1]), sy = st && num(st.y, -10, 200), syaw = st && num(st.yaw, -100, 100);
        me.steed = st && typeof st.k === 'string' && /^(halter|mount)_[a-z][a-z_]{1,39}(\.\d\d)?(\+cart_[a-z_]{1,30}(~[a-z0-9]{2,8})?)?$/.test(st.k) && sx !== null && sz !== null && sy !== null && syaw !== null && Math.hypot(sx - me.x, sz - me.z) < 400
          ? [st.k, st.s === 'm' || st.s === 'f' ? st.s : 0, sx, sy, sz, syaw, st.run ? 1 : 0] : 0;
        // What they've summoned (a Gravecaller's raised dead, a Pathfinder's hound): up to four, near them, as
        // [kind, x, y, z, yaw, act] (owner 2026-12-03: "cant see other peoples summoned things like skeletons")
        me.sum = Array.isArray(msg.sum) ? msg.sum.slice(0, 4).filter((r) => Array.isArray(r) && (r[0] === 'thrall' || r[0] === 'hound')).map((r) => {
          const x = num(r[1], WORLD_X[0], WORLD_X[1]), y = num(r[2], -10, 200), z = num(r[3], WORLD_Z[0], WORLD_Z[1]), yaw = num(r[4], -100, 100);
          return x === null || y === null || z === null || yaw === null || Math.hypot(x - me.x, z - me.z) > 60 ? null : [r[0], x, y, z, yaw, r[5] === 2 ? 2 : 0];
        }).filter(Boolean) : [];
        if (!me.sum.length) me.sum = 0;
        // Riding with someone in your group, close by, on a mount with a seat still free
        const rider = Number.isInteger(msg.pillion) && msg.pillion ? players.get(msg.pillion) : null;
        const group = rider && social.groupIds(me);
        // (every riding mount takes one behind the saddle; the wagons and the big carts their benches)
        const [mk0, hitch] = String(rider?.mount ?? '').split('+'), mk = mk0.split('.')[0], cart = hitch?.split('~')[0];
        const seats = rider ? (cart ? CART_SEATS.get(cart) ?? 3 : SEATS.get(mk) ?? (/^(halter|mount)_/.test(mk) ? 2 : 1)) : 1;
        me.pillion = rider && rider !== me && seats > 1 && group?.members.includes(rider.id) && Math.hypot(rider.x - me.x, rider.z - me.z) < 8
          && [...players.values()].filter((p) => p !== me && p.pillion === rider.id).length < seats - 1 ? rider.id : 0;
        me.dirty = true;
        break;
      }
      case 'rocket': {
        // A New Year rocket let off (game/NewYear.ts): seen by everyone who's near enough to look up at it
        const now = Date.now(), k = Number(msg.k);
        if (!Number.isInteger(k) || k < 0 || k > 1e6 || now - (me.lastRocket ?? 0) < 900) break;
        me.lastRocket = now;
        for (const q of players.values()) if (q !== me && q.land === me.land && Math.hypot(q.x - me.x, q.z - me.z) < 600) send(q.ws, { t: 'rocket', k, x: me.x, y: me.y, z: me.z });
        break;
      }
      case 'revive': {
        // Helping someone up who's down near you (and not down yourself): they're told, and they get up
        const them = Number.isInteger(msg.id) ? players.get(msg.id) : null;
        if (!them || them === me || them.land !== me.land || them.anim !== 'dead' || me.anim === 'dead' || Math.hypot(them.x - me.x, them.z - me.z) > 5 || Math.abs(them.y - me.y) > 3) break;
        send(them.ws, { t: 'revived', by: me.name });
        break;
      }
      case 'fishRoll': {
        // A cast in eligible water: the Ice Spice Fish (cold water) at 1 in 100,000,000 and the Megalodon (the sea)
        // at 1 in 1,000,000, each its own fair roll from the realm's random source, untouched by any bonus. One roll
        // per cast at most (a cast takes seconds), so recasting fast can't buy more of them (data/fish.ts MYTHICS).
        const now = Date.now();
        if (now - (me.lastFishRoll ?? 0) < 2500) { send(ws, { t: 'fishRoll', n: msg.n, pick: null }); return; }
        me.lastFishRoll = now;
        // (53 bits of the realm's random source: 48 from the first six bytes, 5 from the seventh, as a uniform number in [0, 1))
        const u = () => { const b = crypto.randomBytes(7); return (b.readUIntBE(0, 6) * 32 + (b[6] >> 3)) / 2 ** 53; };
        const w = String(msg.water);
        const pick = w === 'cold' && u() < 1e-8 ? 'ice_spice_fish' : (w === 'sea' || w === 'warmsea') && u() < 1e-6 ? 'megalodon' : null;
        if (pick) log(`${me.name} hooked the ${pick === 'megalodon' ? 'Megalodon' : 'Ice Spice Fish'}`);
        send(ws, { t: 'fishRoll', n: msg.n, pick });
        return;
      }
      // Their companion out with them (owner 2026-11-12: "need to be able to see other players' companions"): who,
      // what they look like, what they hold, the horse they ride; drawn following them in everyone else's game
      // The keeper's own accounts give a home to a character by name: { t: 'hGrant', to, id }
      case 'hGrant': {
        if (!me.dev) break;
        const to = typeof msg.to === 'string' ? msg.to.trim().slice(0, 20) : '', id = typeof msg.id === 'string' ? msg.id.trim().toLowerCase() : '';
        const key = keyFor(to), rec = key ? loadChar(key) : null;
        const why = !rec ? `No character called ${to}.` : homes.grant(key, rec.name, id);
        send(ws, { t: 'chat', from: 'The homes book', text: why ? `Not given: ${why}` : `${rec.name} now holds ${id}.`, kind: 'local' });
        break;
      }
      case 'comp': {
        const c = msg.comp;
        const ok = c === null || (c && typeof c === 'object' && typeof c.name === 'string' && c.name.length <= 40 && c.look && typeof c.look === 'object' && JSON.stringify(c).length < 5000);
        if (!ok) break;
        me.comp = c === null ? null : { name: c.name, look: c.look, held: typeof c.held === 'string' && /^[a-z0-9_]{2,64}$/.test(c.held) ? c.held : 'none', steed: c.steed && typeof c.steed === 'object' ? c.steed : null };
        broadcast({ t: 'comp', id: me.id, comp: me.comp }, me);
        break;
      }
      case 'look': {
        if (msg.look && typeof msg.look === 'object' && JSON.stringify(msg.look).length < 4000) { me.look = msg.look; broadcast({ t: 'look', id: me.id, look: me.look }, me); }
        break;
      }
      case 'chat': {
        const now = Date.now();
        // Channels: said to everyone (the default), nearby only (/s), the Trade channel (/trade), an action line (/me)
        const kind = msg.kind === 'emote' || msg.kind === 'local' || msg.kind === 'trade' ? msg.kind : 'say';
        const text = typeof msg.text === 'string' ? msg.text.replace(/\s+/g, ' ').trim().slice(0, kind === 'emote' ? 120 : 200) : '';
        if (!text || now - me.lastChat < CHAT_GAP_MS) return;
        me.lastChat = now;
        me.recent = [...me.recent, `${new Date(now).toISOString().slice(0, 16)} ${text}`].slice(-20);
        // Everyone gets it, the speaker too (that's their confirmation); id puts the bubble over the right head.
        // Nearby is everyone within shouting distance (and the speaker, wherever they are)
        if (kind === 'local') {
          const s = JSON.stringify({ t: 'chat', from: me.name, id: me.id, text, kind });
          for (const q of players.values()) if (q.ws.readyState === 1 && (q === me || (q.x !== undefined && me.x !== undefined && Math.hypot(q.x - me.x, q.z - me.z) < LOCAL_CHAT))) q.ws.send(s);
        } else broadcast({ t: 'chat', from: me.name, id: me.id, text, kind });
        break;
      }
      case 'report': {
        // A player reports another: kept with what the reported player said lately, for the keeper to read
        const now = Date.now();
        if (now - me.lastReport < 30_000) { send(ws, { t: 'sys', text: 'You sent a report a moment ago: wait half a minute before the next.' }); return; }
        const who = typeof msg.name === 'string' ? msg.name.trim().slice(0, 20) : '';
        const reason = typeof msg.reason === 'string' ? msg.reason.replace(/\s+/g, ' ').trim().slice(0, 300) : '';
        if (!who || !reason) return;
        me.lastReport = now;
        const target = [...players.values()].find((p) => p.name.toLowerCase() === who.toLowerCase());
        const file = path.join(DATA, 'reports.json');
        const list = readJson(file) ?? [];
        list.push({ at: new Date(now).toISOString(), by: me.name, who: target?.name ?? who, reason, said: target?.recent ?? [] });
        writeJson(file, list.slice(-500));
        log(`report: ${me.name} about ${who}: ${reason}`);
        send(ws, { t: 'sys', text: `Thank you. Your report about ${target?.name ?? who} has gone to the realm's keeper, with what they've said lately.` });
        break;
      }
      case 'reports': {
        if (!me.dev) return;
        const list = (readJson(path.join(DATA, 'reports.json')) ?? []).slice(-10);
        if (!list.length) { send(ws, { t: 'sys', text: 'No reports.' }); return; }
        for (const r of list) send(ws, { t: 'sys', text: `[${r.at.slice(0, 16)}] ${r.by} about ${r.who}: ${r.reason}${r.said.length ? ' | said: ' + r.said.slice(-3).join(' / ') : ''}` });
        break;
      }
      case 'evStart': {
        // A player is near an event: join the run that's on, or start one if it isn't cooling down
        if (typeof msg.id !== 'string' || !/^ev-[a-z]{2,20}$/.test(msg.id)) return;
        const now = Date.now();
        let ev = events.get(msg.id);
        if (ev && !ev.done) { ev.seen.add(me.name); send(ws, evState(ev)); return; }
        if (ev && now < ev.coolUntil) { send(ws, { t: 'evCool', id: ev.id, left: Math.round((ev.coolUntil - now) / 1000) }); return; }
        const waves = Array.isArray(msg.waves) ? msg.waves.slice(0, 6).map((n) => num(n, 1, 12)) : [];
        const time = num(msg.time, 30, 900), cooldown = num(msg.cooldown, 30, 3600);
        // Work besides kills (fires put out, things carried), the event this one follows on from, and the world states
        // its ending sets and clears: [won set, won clear, lost set, lost clear]
        const extra = msg.extra === undefined ? 0 : num(msg.extra, 0, 40);
        const after = typeof msg.after === 'string' && /^ev-[a-z]{2,20}$/.test(msg.after) ? msg.after : null;
        const ws4 = Array.isArray(msg.ws) ? msg.ws.slice(0, 4).map((w) => (typeof w === 'string' && /^[a-z]{0,24}$/.test(w) && war.may(me, w) ? w : '')) : ['', '', '', ''];
        if ((!waves.length && !extra) || waves.includes(null) || extra === null || time === null || cooldown === null) return;
        const kills = waves.reduce((a, b) => a + b, 0);
        ev = { id: msg.id, waves, kills, extra, work: 0, total: kills + extra, killed: 0, endsAt: now + time * 1000, done: false, coolUntil: 0, cooldown, shares: new Map(), ws: ws4, seen: new Set([me.name]) };
        events.set(ev.id, ev);
        // A follow-up spends the ending it followed (the chain's head can come round again once it's done)
        if (after) evOut.delete(after);
        broadcast(evState(ev));
        break;
      }
      case 'evKill': {
        const ev = events.get(msg.id);
        if (!ev || ev.done) return;
        const now = Date.now();
        if (!me.killWindow || now - me.killWindow.at > 1000) me.killWindow = { at: now, n: 0 };
        if (++me.killWindow.n > 10) return;
        if (ev.killed >= ev.kills) return;
        ev.killed++;
        ev.shares.set(me.name, (ev.shares.get(me.name) ?? 0) + 1);
        if (ev.killed >= ev.kills && ev.work >= ev.extra) endEvent(ev, true); else broadcast(evState(ev));
        break;
      }
      case 'evWork': {
        // A fire put out, a thing carried
        const ev = events.get(msg.id);
        if (!ev || ev.done || ev.work >= ev.extra) return;
        const now = Date.now();
        if (!me.workWindow || now - me.workWindow.at > 1000) me.workWindow = { at: now, n: 0 };
        if (++me.workWindow.n > 4) return;
        ev.work++;
        ev.shares.set(me.name, (ev.shares.get(me.name) ?? 0) + 1);
        if (ev.killed >= ev.kills && ev.work >= ev.extra) endEvent(ev, true); else broadcast(evState(ev));
        break;
      }
      case 'evFail': {
        // What they were holding broke, or too much burned: lost for everyone (only from someone who had a hand in it)
        const ev = events.get(msg.id);
        if (!ev || ev.done || !ev.seen.has(me.name)) return;
        endEvent(ev, false);
        break;
      }
      case 'mobDead': {
        // A creature died at a spawn point: it stays gone for everyone until its time is up
        const key = typeof msg.key === 'string' && MOB_KEY.test(msg.key) ? msg.key : null;
        const secs = num(msg.secs, 10, 3600);
        if (!key || secs === null) return;
        const until = Date.now() + secs * 1000;
        if ((deadMobs.get(key) ?? 0) > Date.now()) return; // already dead: the first kill's clock stands
        if (deadMobs.size > 20000) for (const [k, u] of deadMobs) if (u < Date.now()) deadMobs.delete(k);
        deadMobs.set(key, until);
        broadcast({ t: 'mobDead', key, left: secs * 1000 }, me);
        break;
      }
      case 'mHit': {
        // Blows on a creature at a spawn point (a share of its health): the players near enough to see it
        // take the same off theirs (src/game/SharedMobs.ts). Ten a second from anyone at most.
        const key = typeof msg.key === 'string' && MOB_KEY.test(msg.key) ? msg.key : null;
        const share = num(msg.share, 0.0001, 1);
        if (!key || share === null || me.x === undefined) return;
        const now = Date.now();
        if (!me.mobWindow || now - me.mobWindow.at > 1000) me.mobWindow = { at: now, n: 0 };
        if (++me.mobWindow.n > 10) return;
        const s = JSON.stringify({ t: 'mHit', key, share, from: me.id });
        for (const q of players.values()) if (q !== me && q.ws.readyState === 1 && q.x !== undefined && Math.hypot(q.x - me.x, q.z - me.z) < 110) q.ws.send(s);
        break;
      }
      case 'bossSync': {
        // A player has the boss in front of them: tell them where its health stands
        const b = bossFor(msg.id, msg.cycle, msg.max);
        if (b) send(ws, bossState(b));
        break;
      }
      case 'bossHit': {
        const b = bossFor(msg.id, msg.cycle, msg.max);
        const dmg = num(msg.dmg, 0, BOSS_HIT_MAX);
        if (!b || b.down || !dmg) return;
        const now = Date.now();
        if (!me.hitWindow || now - me.hitWindow.at > 1000) me.hitWindow = { at: now, n: 0 };
        if (++me.hitWindow.n > BOSS_HITS_PER_SEC) return;
        b.hp = Math.max(0, b.hp - Math.round(dmg));
        b.hitters.add(me.name);
        if (b.hp <= 0) {
          b.down = true;
          broadcast({ t: 'bossDown', id: b.id, cycle: b.cycle, by: [...b.hitters] });
          log(`${b.id} (cycle ${b.cycle}) brought down by ${[...b.hitters].join(', ')}`);
        } else broadcast(bossState(b));
        break;
      }
      case 'save': {
        if (raw.length > MAX_SAVE) { send(ws, { t: 'sys', text: 'The server refused your save: too large.' }); return; }
        const bad = validSave(msg.save, me.name);
        if (bad) { log(`rejected save from ${me.name}: ${bad}`); return; }
        const rec = loadChar(me.key);
        if (!rec) return;
        if (behind(msg.save, rec.save)) { log(`kept ${me.name}'s save: the one sent was far behind it`); return; }
        { const bad = moralCheck(msg.save, rec.save); if (bad) { log(`kept ${me.name}'s save: ${bad}`); return; } }
        rec.save = msg.save;
        rec.updated = Date.now();
        storeChar(me.key, rec);
        break;
      }
    }
  });

  ws.on('close', () => { if (me && !me.dropped) dropPlayer(me); });
});

// Creatures at their spawn points are shared in one way: when someone kills one, it stays dead for
// everyone until its respawn time is up (the server keeps the list and hands it to newcomers).
const deadMobs = new Map(); // "type@x,z" -> ms when it's back
function mobList() { const now = Date.now(), out = []; for (const [k, u] of deadMobs) if (u > now) out.push([k, u - now]); else deadMobs.delete(k); return out; }

// World bosses are shared: the server keeps each one's health for the cycle it's up in. Every hit
// is sent here, everyone is told the new health, and the boss falls when the server says so.
const bosses = new Map(); // "wb-id:cycle" -> { id, cycle, hp, max, down, hitters: Set<name>, at }
/** How far a word said nearby (/s) carries, in blocks. */
const LOCAL_CHAT = 60;
/** A creature's spawn point: its kind (rares have an r_), then where it stands (src/game/Game.ts spawnKey). */
const MOB_KEY = /^[a-z0-9_]{2,24}@-?\d{1,5},-?\d{1,5}$/;
const BOSS_HIT_MAX = 600;     // no single blow does more than this
const BOSS_HITS_PER_SEC = 12;
function bossState(b) { return { t: 'boss', id: b.id, cycle: b.cycle, hp: b.hp, max: b.max, down: b.down }; }
function bossFor(id, cycle, max) {
  if (typeof id !== 'string' || !/^wb-[a-z]{2,20}$/.test(id) || !Number.isInteger(cycle) || cycle < 0) return null;
  const key = id + ':' + cycle;
  let b = bosses.get(key);
  if (!b) {
    const m = num(max, 500, 50000);
    if (m === null) return null;
    b = { id, cycle, hp: m, max: m, down: false, hitters: new Set(), at: Date.now() };
    bosses.set(key, b);
  }
  return b;
}
setInterval(() => { const old = Date.now() - 2 * 3600_000; for (const [k, b] of bosses) if (b.at < old) bosses.delete(k); }, 600_000);

// Dynamic events are shared too: one run of each at a time. The first player near it starts it;
// everyone's kills count toward its waves, the clock is the server's, and when it ends each player
// is told their share of the work (which sets their medal).
const events = new Map(); // id -> { id, waves, kills, extra, work, total, killed, endsAt, done, coolUntil, cooldown, shares: Map<name, kills>, ws }
/** How each event last ended ('win' or 'fail'), until a follow-up spends it; and what the chains have left in the world. */
const evOut = new Map();
const worldStates = new Set();
war.load();
projects.load();
function waveOf(ev) { let n = 0; for (let i = 0; i < ev.waves.length; i++) { n += ev.waves[i]; if (ev.killed < n) return i; } return Math.max(0, ev.waves.length - 1); }
function evState(ev) { return { t: 'ev', id: ev.id, killed: ev.killed, total: ev.total, wave: waveOf(ev), left: Math.max(0, Math.round((ev.endsAt - Date.now()) / 1000)), work: ev.work, extra: ev.extra, waves: ev.waves }; }
function endEvent(ev, ok) {
  ev.done = true;
  ev.coolUntil = Date.now() + (ok ? ev.cooldown : 60) * 1000;
  evOut.set(ev.id, ok ? 'win' : 'fail');
  if (ok) chronicle.turnout(ev.id, ev.shares.size);
  const [ws, wc, ls, lc] = ev.ws ?? [];
  if (ok) { if (ws) worldStates.add(ws); if (wc) worldStates.delete(wc); } else { if (ls) worldStates.add(ls); if (lc) worldStates.delete(lc); }
  war.save();
  broadcast({ t: 'evDone', id: ev.id, ok, total: ev.total, shares: Object.fromEntries(ev.shares), states: [...worldStates] });
}
setInterval(() => { const now = Date.now(); for (const ev of events.values()) if (!ev.done && now > ev.endsAt) endEvent(ev, false); }, 1000);

// Movement snapshots: only players who moved, to everyone else.
setInterval(() => {
  const moved = [...players.values()].filter((p) => p.dirty);
  if (!moved.length) return;
  for (const p of moved) p.dirty = false;
  for (const to of players.values()) {
    const rows = moved.filter((p) => p !== to && p.land === to.land).map((p) => [p.id, +p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2), +p.yaw.toFixed(3), p.anim, p.held, p.mount ?? 0, p.pillion ?? 0, p.light ?? 0, p.msex ?? 0, p.steed ?? 0, p.sum ?? 0, p.off ?? 0]);
    if (rows.length) send(to.ws, { t: 'snap', p: rows });
  }
}, TICK_MS);

// Drop connections that stop answering.
setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.isAlive) { ws.terminate(); continue; }
    ws.isAlive = false;
    ws.ping();
  }
}, 30_000);
