// Games people make in the RPG maker on wesscoastt.win, published for others to play.
//
//   GET    /api/made?sort=new|top|played&q=words&page=0   -> {games: [card], more}      anyone
//   GET    /api/made/<id>                                 -> {card, recipe}             anyone
//   POST   /api/made/<id>/play                            -> {ok}                       anyone; counted once a day from one address
//   GET    /api/made/mine                                 -> {games: [card]}            signed in
//   POST   /api/made            {recipe, id?}             -> {card}                     signed in; with an id, a new version of your own
//   DELETE /api/made/<id>                                 -> {ok}                       your own, or the site's owner
//   POST   /api/made/<id>/like  {on}                      -> {card}                     signed in
//   POST   /api/made/<id>/report {why}                    -> {ok}                       signed in
//   GET    /api/made/reports                              -> {games: [card + reports]}  the site's owner
//   POST   /api/made/<id>/judge {do: 'keep' | 'hide'}     -> {ok}                       the site's owner
//
// A card is {id, title, blurb, by, at, plays, likes, liked, mine, look}. `by` is a gamertag, or empty: account names are never sent.
// A game is a recipe: plain data, a few KB, read again strictly by the page that plays it. No code or pictures are taken.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const MAX_RECIPE = 150_000;      // characters
const MAX_EACH = 20;             // games one account can have up
const MAX_ALL = 5000;
const PAGE = 24;
const HIDE_AT = 3;               // reports from different accounts before a game waits for the owner to look
const WHY = ['rude', 'hateful', 'sexual', 'copied', 'broken', 'other'];
const ID = /^[a-z0-9]{10}$/;

/** Words that keep a game from being published, looked for in every line of it. Slurs are matched as roots; add more in GALLERY_WORDS. */
const ROOTS = ['bmlnZ2Vy', 'bmlnZ2E=', 'ZmFnZ290', 'dHJhbm55', 'a2lrZQ==', 'Y2hpbms=', 'c3BpYw==', 'd2V0YmFjaw==', 'cmV0YXJk', 'Y3VudA==', 'ZnVjaw==', 'c2hpdA==', 'cmFwZQ==', 'cGVkbw==', 'cG9ybg==', 'aGVpbCBoaXRsZXI=', 'a2lsbCB5b3Vyc2VsZg=='].map((w) => Buffer.from(w, 'base64').toString());
/** Ordinary words that have one of those inside. */
const FINE = /\b(spic(e|es|ed|y|ier|ing|ery)|auspic\w*|suspic\w*|conspic\w*|despic\w*|hospic\w*|perspic\w*|grape\w*|drape\w*|scrape\w*|trapez\w*|chinks?|retard(ant|ation)\w*|torped\w*|scunthorpe|snigger\w*|shitake|mishit\w*|encyclopedo\w*|orthopedo\w*|rapes?eed)\b/g;
const plainly = (s) => s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g, '').replace(FINE, ' ').replace(/[@4]/g, 'a').replace(/[1!|]/g, 'i').replace(/3/g, 'e').replace(/0/g, 'o').replace(/[$5]/g, 's').replace(/7/g, 't').replace(/[^a-z ]+/g, ' ').replace(/ +/g, ' ').replace(/\b(?:[a-z] ){2,}[a-z]\b/g, (m) => m.replace(/ /g, ''));
/** Every piece of writing in a recipe. */
function* lines(x, depth = 0) { if (typeof x === 'string') yield x; else if (x && typeof x === 'object' && depth < 8) for (const v of Object.values(x)) yield* lines(v, depth + 1); }

export function galleryInit({ DATA, accKey, hash, loadAccount, readJson, redis, log, owners = new Set(), extraWords = process.env.GALLERY_WORDS ?? '' }) {
  const DIR = path.join(DATA, 'made'); fs.mkdirSync(DIR, { recursive: true });
  const words = [...ROOTS, ...extraWords.split(',').map((w) => plainly(w).trim()).filter((w) => w.length > 2)];
  /** id -> {id, title, blurb, look, owner, at, first, plays, likes: [], reports: {}, hidden, kept} */
  const games = new Map(), slow = new Map(), played = new Map();
  const file = (id) => path.join(DIR, id + '.json'), cardFile = (id) => path.join(DIR, id + '.card.json');
  const mark = (k) => hash('made:' + k).slice(0, 16);              // who liked or reported: never an account name
  function busy(who, kind, max, ms = 60_000) { const key = kind + ':' + who, t = Date.now(), a = (slow.get(key) ?? []).filter((x) => t - x < ms); a.push(t); slow.set(key, a); if (slow.size > 20_000) slow.clear(); return a.length > max; }

  // ---------------------------------------------------------------- Keeping them
  // Cards live in one Redis hash and are all read on start. Recipes are fetched one at a time, when somebody plays.
  function putCard(g) { const text = JSON.stringify(g); fs.writeFileSync(cardFile(g.id), text); if (redis) redis(['HSET', 'made:cards', g.id, text]).catch((e) => log('gallery: a card was not mirrored: ' + e.message)); }
  async function putRecipe(id, text) { if (redis) await redis(['SET', 'made:game:' + id, text]); fs.writeFileSync(file(id), text); }
  async function getRecipe(id) { const have = readJson(file(id)); if (have || !redis) return have; const text = await redis(['GET', 'made:game:' + id]); if (!text) return null; fs.writeFileSync(file(id), text); return JSON.parse(text); }
  async function drop(id) { games.delete(id); fs.rmSync(file(id), { force: true }); fs.rmSync(cardFile(id), { force: true }); if (redis) { await redis(['HDEL', 'made:cards', id]); await redis(['DEL', 'made:game:' + id]); } }
  const ready = (async () => {
    for (const f of fs.readdirSync(DIR)) if (f.endsWith('.card.json')) { const g = readJson(path.join(DIR, f)); if (g?.id) games.set(g.id, g); }
    if (redis) try { let at = '0'; do { const [next, got] = await redis(['HSCAN', 'made:cards', at, 'COUNT', '200']); for (let i = 0; i < got.length; i += 2) { const g = JSON.parse(got[i + 1]); games.set(g.id, g); } at = String(next); } while (at !== '0'); } catch (e) { log('gallery: the list could not be read: ' + e.message); }
    if (games.size) log(`gallery: ${games.size} games`);
  })();
  // Plays are counted in memory and written down now and then.
  const counted = new Set(), timer = setInterval(() => { for (const id of counted) { const g = games.get(id); if (g) putCard(g); } counted.clear(); if (played.size > 50_000) played.clear(); }, 60_000); timer.unref?.();

  const tagOf = (k) => loadAccount(k)?.hub?.tag || '';
  const card = (g, k) => ({ id: g.id, title: g.title, blurb: g.blurb, look: g.look, by: tagOf(g.owner), at: g.at, plays: g.plays, likes: g.likes.length, ...(k ? { liked: g.likes.includes(mark(k)), mine: g.owner === k } : {}), ...(g.hidden && (g.owner === k || owners.has(k)) ? { waiting: true } : {}) });
  /** The few facts a card's picture is drawn from. */
  const lookOf = (r) => ({ mood: ['bright', 'plain', 'grim'].includes(r.mood) ? r.mood : 'plain', seed: parseInt(crypto.createHash('sha1').update(String(r.title)).digest('hex').slice(0, 6), 16), kinds: (Array.isArray(r.places) ? r.places : []).slice(0, 10).map((p) => String(p?.biome ?? p?.style ?? p?.climate ?? p?.kind ?? '').replace(/[^a-z]/g, '').slice(0, 10)), quests: Array.isArray(r.quests) ? Math.min(r.quests.length, 24) : 0, castle: Array.isArray(r.places) && r.places.some((p) => p?.kind === 'castle') });
  const clean = (s, most) => (typeof s === 'string' ? s.normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]+/g, ' ').replace(/ {2,}/g, ' ').trim().slice(0, most).trim() : '');
  function refuse(r, text) {
    if (!r || typeof r !== 'object' || r.v !== 1 || !Array.isArray(r.places) || !r.places.length || !Array.isArray(r.quests) || !Array.isArray(r.people)) return 'That isn’t a game from the maker.';
    if (text.length > MAX_RECIPE) return 'This game is too big to publish. Take away some of what you placed.';
    if (!clean(r.title, 48) || /^untitled$/i.test(clean(r.title, 48))) return 'Give your game a name first.';
    for (const l of lines(r)) { const p = plainly(l), tight = p.replace(/ /g, ''); const w = words.find((x) => p.includes(x) || (l.length < 60 && x.length > 5 && tight.includes(x.replace(/ /g, '')))); if (w) return `Something in it can’t be published here: “${clean(l, 60)}”`; }
    if ([...lines(r)].some((l) => /https?:|www\.|\b[a-z0-9-]+\.(com|net|org|io|gg|ru|xyz|win)\b/i.test(l))) return 'Games can’t have web addresses in them.';
    return '';
  }

  /** One request: {status, body}. `user` is the signed-in account or nothing; `ip` is where it came from. */
  async function handle(method, pathname, query, user, ip, readBody) {
    await ready;
    const R = (status, body) => ({ status, body }), op = pathname.slice('/api/made'.length).replace(/^\//, ''), k = user ? accKey(user) : null, boss = !!k && owners.has(k);
    if (busy(k ?? hash(String(ip)), 'any', 120)) return R(429, { error: 'Too many requests. Wait a minute.' });
    const signIn = () => R(401, { error: 'Sign in first. It’s the same account as the rest of the site.' });
    if (method === 'GET' && op === '') {
      const q = plainly(String(query.get('q') ?? '').slice(0, 60)).trim().split(' ').filter(Boolean), sort = query.get('sort'), page = Math.max(0, Math.min(500, parseInt(query.get('page') ?? '0', 10) || 0)), now = Date.now();
      let all = [...games.values()].filter((g) => !g.hidden && (!q.length || q.every((w) => plainly(`${g.title} ${g.blurb} ${tagOf(g.owner)}`).includes(w))));
      // "Top" favours what's liked now over what was liked once.
      const warm = (g) => (g.likes.length + 1) / Math.pow((now - g.first) / 864e5 + 2, 0.6);
      all = all.sort(sort === 'top' ? (a, b) => warm(b) - warm(a) : sort === 'played' ? (a, b) => b.plays - a.plays : (a, b) => b.at - a.at);
      return R(200, { games: all.slice(page * PAGE, (page + 1) * PAGE).map((g) => card(g, k)), more: all.length > (page + 1) * PAGE, count: all.length });
    }
    if (method === 'GET' && op === 'mine') return k ? R(200, { games: [...games.values()].filter((g) => g.owner === k).sort((a, b) => b.at - a.at).map((g) => card(g, k)), owner: boss }) : signIn();
    if (method === 'GET' && op === 'reports') return boss ? R(200, { games: [...games.values()].filter((g) => Object.keys(g.reports).length).sort((a, b) => Object.keys(b.reports).length - Object.keys(a.reports).length).map((g) => ({ ...card(g, k), hidden: !!g.hidden, reports: Object.values(g.reports) })) }) : R(403, { error: 'That’s for the site’s owner.' });
    if (method === 'POST' && op === '') {
      if (!k) return signIn();
      if (busy(k, 'publish', 10, 3600_000)) return R(429, { error: 'That’s a lot of publishing. Try again in an hour.' });
      const b = await readBody(), r = b?.recipe, text = r ? JSON.stringify(r) : '', no = refuse(r, text); if (no) return R(400, { error: no });
      let g = b.id === undefined || b.id === null ? null : games.get(String(b.id)); if (b.id && (!g || g.owner !== k)) return R(404, { error: 'That game of yours isn’t here any more. Publish it as a new one.', gone: true });
      if (g && g.hidden && !g.kept) return R(403, { error: 'This game was reported and is waiting to be looked at, so it can’t be changed just now.' });
      if (!g) {
        if ([...games.values()].filter((x) => x.owner === k).length >= MAX_EACH) return R(403, { error: `You have ${MAX_EACH} games up. Take one down first.` });
        if (games.size >= MAX_ALL) return R(507, { error: 'The shelves are full. Tell the site’s owner.' });
        let id; do id = Array.from(crypto.randomBytes(10), (x) => 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]).join(''); while (games.has(id));
        g = { id, owner: k, first: Date.now(), plays: 0, likes: [], reports: {} };
      }
      await putRecipe(g.id, text);
      Object.assign(g, { title: clean(r.title, 48), blurb: clean(r.blurb, 240), look: lookOf(r), at: Date.now() }); games.set(g.id, g); putCard(g); log(`gallery: published ${g.id}`);
      return R(200, { card: card(g, k) });
    }
    const m = op.match(/^([a-z0-9]{10})(?:\/(play|like|report|judge))?$/), g = m && ID.test(m[1]) ? games.get(m[1]) : null, act = m?.[2];
    if (!g || (g.hidden && g.owner !== k && !boss)) return R(404, { error: 'That game isn’t here any more.' });
    if (method === 'GET' && !act) { const recipe = await getRecipe(g.id); return recipe ? R(200, { card: card(g, k), recipe }) : R(404, { error: 'That game isn’t here any more.' }); }
    if (method === 'DELETE' && !act) { if (!k) return signIn(); if (g.owner !== k && !boss) return R(403, { error: 'That one isn’t yours.' }); await drop(g.id); log(`gallery: took down ${g.id}`); return R(200, { ok: true }); }
    if (method === 'POST' && act === 'play') { const key = `${g.id}|${hash(String(ip)).slice(0, 16)}`, last = played.get(key) ?? 0; if (Date.now() - last > 864e5) { played.set(key, Date.now()); g.plays++; counted.add(g.id); } return R(200, { ok: true }); }
    if (method !== 'POST' || !act) return R(405, { error: 'Not allowed.' });
    if (!k) return signIn();
    const b = (await readBody()) ?? {}, me = mark(k);
    if (act === 'like') { if (g.owner === k) return R(400, { error: 'You can’t like your own. Everyone would.' }); g.likes = g.likes.filter((x) => x !== me); if (b.on !== false) g.likes.push(me); putCard(g); return R(200, { card: card(g, k) }); }
    if (act === 'report') {
      if (!WHY.includes(b.why)) return R(400, { error: 'Say what’s wrong with it.' }); if (busy(k, 'report', 10, 3600_000)) return R(429, { error: 'That’s a lot of reports. Try again later.' });
      g.reports[me] = { why: b.why, at: Date.now() }; if (!g.kept && Object.keys(g.reports).length >= HIDE_AT) g.hidden = true; putCard(g); return R(200, { ok: true });
    }
    if (!boss) return R(403, { error: 'That’s for the site’s owner.' });
    if (b.do === 'keep') { g.hidden = false; g.kept = true; g.reports = {}; } else if (b.do === 'hide') { g.hidden = true; g.kept = false; } else return R(400, { error: 'keep or hide' });
    putCard(g); return R(200, { ok: true });
  }
  /** An account is being deleted: so is what it published. */
  async function forget(user) { for (const g of [...games.values()]) if (g.owner === accKey(user)) await drop(g.id); }
  return { handle, forget, ready };
}
