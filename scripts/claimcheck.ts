// People more than one quest needs: can each quest still get what it needs out of them, whatever the other is up to?
//
//   npm run quests, then: npm run claims     (--old: by the rule before 2026-12-26, the newest quest's line always first)
//
// The quest walk leaves every state in which somebody has business with you, or is only waiting (.walker/claims*.json).
// Here each quest's business with a person is laid over every other quest's hold on the same person, and you talk to
// them, down every branch, until they come round to it. Joan Harrowgate never did (Dead Weight couldn't be finished by
// anyone who had done her survey: owner 2026-12-26), and this is what would have said so.
import fs from 'node:fs';
import { DIALOGUE } from '../src/data/dialogue';
import { QUESTS } from '../src/data/quests';
import { ITEMS } from '../src/data/items';
import { elsewhere, openings } from '../src/data/content/opening';
import type { DNode, GameApi } from '../src/game/api';

interface State { quests: Record<string, string>; flags: Record<string, unknown>; inv: Record<string, number>; marks: number }
interface Claim { who: string; quest: string; stage: string; open: string; moves: boolean; s: State }
const old = process.argv.includes('--old');
const copy = (s: State): State => ({ quests: { ...s.quests }, flags: { ...s.flags }, inv: { ...s.inv }, marks: s.marks });

/** A game that keeps quests, flags and a pack, and shrugs at everything else. */
function game(s: State): GameApi {
  const own: Record<string, unknown> = {
    playerName: 'Tester', get marks() { return s.marks; },
    flag: (k: string) => s.flags[k], setFlag: (k: string, v: unknown = true) => { s.flags[k] = v; },
    stage: (q: string) => s.quests[q],
    setStage: (q: string, st: string) => { if (s.quests[q] === st) return; s.quests[q] = st; const n = QUESTS[q]?.next; if (st === 'done' && n && !s.quests[n[0]]) s.quests[n[0]] = n[1]; },
    count: (i: string) => s.inv[i] ?? 0, has: (i: string, n = 1) => (s.inv[i] ?? 0) >= n,
    give: (i: string, n = 1) => { s.inv[i] = (s.inv[i] ?? 0) + n; return true; },
    take: (i: string, n = 1) => { if ((s.inv[i] ?? 0) < n) return false; s.inv[i] -= n; return true; },
    addMarks: (n: number) => { s.marks += n; }, level: () => 99, questsDone: () => 40, compNear: () => true, compCanGift: () => true, compHour: () => 12, playersNear: () => 0, fairOn: () => true, fairPlaysLeft: () => 3,
    hasTool: (k: string) => Object.keys(s.inv).some((i) => ITEMS[i]?.tool?.skill === k), towerStarts: () => [1], towerBest: () => 0, arenaNext: () => 1, arenaWon: () => 0, cockyBest: () => 149, bounties: () => ({ total: 0, fee: 0 }),
    guildHall: () => ({ online: false, guild: null, officer: false, hall: null, free: [], vaultMarks: 0 }), towerTally: () => ({ day: { floors: 0, paid: false }, week: { floors: 0, paid: false } }),
  };
  // (what the game may or may not have is left out, as the quest walk leaves it out)
  const maybe = new Set(['deed', 'moral', 'trade', 'tradeView', 'war', 'race', 'hour', 'frostLeft', 'petInfo', 'horseInfo', 'showView', 'pitchView', 'homeSellView']);
  return new Proxy(own, { get: (t, k) => (k in t ? t[k as string] : maybe.has(String(k)) ? undefined : () => null) }) as unknown as GameApi;
}
const settle = (s: State) => { const g = game(s); for (let i = 0; i < 12; i++) { let moved = false; for (const [q, st] of Object.entries(s.quests)) { const n = QUESTS[q]?.advance?.(g, st); if (n && n !== st) { g.setStage(q, n); moved = true; } } if (!moved) return; } };
const startOf = (who: string, g: GameApi) => (old ? openings(DIALOGUE[who], g)[0] : DIALOGUE[who].start(g));

/** Everything one conversation can leave behind, a few branches of it. */
function talk(who: string, s: State): State[] {
  const tree = DIALOGUE[who], out: State[] = [], seen = new Set<string>();
  const go = (st: State, id: string, n: number) => {
    const key = id + JSON.stringify([st.quests, st.flags]);
    if (seen.has(key) || seen.size > 160 || n > 60) return;
    seen.add(key);
    const node: DNode | undefined = tree.nodes[id];
    if (!node) return;
    const a = copy(st), g = game(a);
    try { node.effect?.(g); settle(a); } catch { return; }
    const opts = (node.options ?? []).filter((o) => { try { return !o.cond || o.cond(g); } catch { return false; } });
    if (!opts.length) { if (node.next) go(a, node.next, n + 1); else out.push(a); return; }
    for (const o of opts) { const b = copy(a); try { o.effect?.(game(b)); settle(b); } catch { continue; } if (o.next) go(b, o.next, n + 1); else out.push(b); }
  };
  try { go(copy(s), startOf(who, game(s)), 0); } catch { /* */ }
  return out;
}
/** Do they ever open with this, talked to again and again? */
function comesRound(who: string, open: string, s: State): boolean {
  const seen = new Set<string>(), q: State[] = [s];
  while (q.length && seen.size < 40) {
    const at = q.shift()!;
    let first: string; try { first = startOf(who, game(at)); } catch { return true; }
    if (first === open) return true;
    // (or it can be got to from what they do open with: their own hello, with the question under it)
    const reach = new Set<string>(), todo = [first], g = game(at);
    while (todo.length) { const id = todo.pop()!; if (reach.has(id)) continue; reach.add(id); const n = DIALOGUE[who].nodes[id]; if (n?.next) todo.push(n.next); for (const o of n?.options ?? []) { try { if (o.next && (!o.cond || o.cond(g))) todo.push(o.next); } catch { /* */ } } }
    if (reach.has(open)) return true;
    if (!old) for (let more = elsewhere(DIALOGUE[who], g, reach); more; more = elsewhere(DIALOGUE[who], g, reach)) { if (more === open) return true; reach.add(more); }
    for (const n of talk(who, at)) { const k = JSON.stringify([n.quests, n.flags, n.inv]); if (!seen.has(k)) { seen.add(k); q.push(n); } }
  }
  return false;
}

const all: Claim[] = fs.readdirSync('.walker').filter((f) => /^claims\d*\.json$/.test(f)).flatMap((f) => JSON.parse(fs.readFileSync('.walker/' + f, 'utf8')) as Claim[]);
const by = new Map<string, Claim[]>();
for (const c of all) if (!c.who.startsWith('board:')) by.set(c.who, [...(by.get(c.who) ?? []), c]);
let tried = 0; const bad = new Map<string, string[]>();
for (const [who, list] of by) {
  if (new Set(list.map((c) => c.quest)).size < 2) continue;
  for (const a of list) if (a.moves && a.stage !== '-') for (const b of list) {
    if (b.quest === a.quest || b.open === a.open) continue;
    // Both at once has to be possible: neither quest's own past says the other is somewhere else
    if (a.s.quests[b.quest] && a.s.quests[b.quest] !== b.stage) continue;
    if (b.s.quests[a.quest] && b.s.quests[a.quest] !== a.stage) continue;
    if (Object.entries(a.s.quests).some(([q, st]) => b.s.quests[q] && b.s.quests[q] !== st && q !== a.quest && q !== b.quest)) continue;
    const s: State = { quests: { ...b.s.quests, ...a.s.quests }, flags: { ...b.s.flags, ...a.s.flags }, inv: { ...b.s.inv, ...a.s.inv }, marks: 9999 };
    if (b.stage !== '-') s.quests[b.quest] = b.stage; else delete s.quests[b.quest];
    // (what one needs of them alone has still to be true with the other laid over it)
    let has = false; try { has = openings(DIALOGUE[who], game(s)).includes(a.open); } catch { /* */ }
    if (!has) continue;
    tried++;
    if (!comesRound(who, a.open, s)) { const k = `${who}: ${a.quest} at "${a.stage}" (${a.open})`; bad.set(k, [...(bad.get(k) ?? []), `${b.quest}@${b.stage}`]); }
  }
}
console.log(`${by.size} people, ${all.length} claims, ${tried} pairs tried${old ? ' by the old rule' : ''}. ${bad.size ? bad.size + ' never come round:' : 'No problems.'}`);
for (const [k, v] of bad) console.log(`  ${k}: shut out by ${[...new Set(v)].slice(0, 4).join(', ')}${v.length > 4 ? ` and ${v.length - 4} more` : ''}`);
process.exit(bad.size ? 1 : 0);
