import type { DialogueTree, GameApi } from '../../game/api';

// Which conversation somebody opens with, when more than one quest has a claim on them.
//
// Each quest hooks a `pick` onto a person's tree (kit.ts hook). The newest hook used to win outright, so a quest that
// was finished, or waiting on something else, could sit in front of one that needed that person: Joan Harrowgate had
// a line for having finished her survey, and said it for good, so she could never hand over her reckoning in Dead
// Weight (owner 2026-12-26). Now every quest's opening is looked at, and the one with business goes first.

type Pick = (g: GameApi) => string | undefined;
interface Hooks { base: DialogueTree['start']; picks: Pick[]; fn: DialogueTree['start'] }
const HOOKS = new WeakMap<DialogueTree, Hooks>();

/** What an opening leads to, best first: a quest you're on moves; something else changes; a new quest is offered; a service (a shop, a bench); only talk. */
export const enum Lead { Talk, Service, Offer, Change, Quest }

/** Things an effect may ask of the game without changing it. */
const READS = new Set(['flag', 'stage', 'count', 'has', 'level', 'hasTool', 'moral', 'questsDone', 'trade', 'tradeView', 'homeHolder', 'myHouseId', 'guildHall', 'fairOn', 'fairPlaysLeft', 'fairGuessed',
  'frostLeft', 'compCanGift', 'compActive', 'compNear', 'compHour', 'playersNear', 'petInfo', 'horseInfo', 'cockyBest', 'towerBest', 'climbers', 'towerStarts', 'towerClimbing', 'towerLeads', 'arenaNext', 'arenaWon', 'arenaFighting',
  'towerTally', 'boutActive', 'bounties', 'pledge', 'accountName', 'race', 'hour', 'showView', 'homeSellView', 'pitchView']);
const QUIET = new Set(['toast', 'deed', 'quake', 'storyTheme', 'compRapport', 'addXp', 'markOnMap']);
const same = (a: unknown, b: unknown) => a === b || (typeof a === 'object' && typeof b === 'object' && JSON.stringify(a) === JSON.stringify(b));
const hush: unknown = new Proxy(() => undefined, { get: () => hush, apply: () => undefined });

/** The game with its hands tied: an effect run against this changes nothing, and what it would have done is noted. */
function rehearsal(g: GameApi, note: (l: Lead) => void): GameApi {
  return new Proxy(g, {
    get(t, key) {
      const k = String(key);
      if (k === 'setStage') return (q: string, s: string) => { const was = t.stage(q); if (was !== s) note(was ? Lead.Quest : Lead.Offer); };
      if (k === 'setFlag') return (f: string, v: unknown = true) => { if (!same(t.flag(f), v)) note(Lead.Change); };
      if (k === 'give') return () => { note(Lead.Change); return true; };
      if (k === 'take') return (i: string, n = 1) => { const ok = t.has(i, n); if (ok) note(Lead.Change); return ok; };
      if (k === 'addMarks') return () => undefined;
      if (k === 'war') return hush;
      const v = (t as unknown as Record<string, unknown>)[k];
      if (typeof v !== 'function') return v;
      if (READS.has(k)) return v.bind(t);
      return () => { if (!QUIET.has(k)) note(Lead.Service); };
    },
  });
}

/** The best thing this opening can lead to from here, changing nothing. */
export function leadOf(t: DialogueTree, first: string, g: GameApi): Lead {
  let best = Lead.Talk;
  const seen = new Set<string>(), todo = [first];
  while (todo.length && best < Lead.Quest) {
    const id = todo.pop()!;
    if (seen.has(id)) continue;
    seen.add(id);
    const n = t.nodes[id];
    if (!n) continue;
    // (what follows a quest moving isn't looked at: the conditions there would be asked of a game that hasn't had it)
    const run = (fx?: (g: GameApi) => void): boolean => {
      if (!fx) return false;
      let got = Lead.Talk;
      try { fx(rehearsal(g, (l) => { if (l > got) got = l; })); } catch { /* it wanted an answer a rehearsal hasn't got */ }
      if (got > best) best = got;
      return got > Lead.Change;
    };
    if (run(n.effect)) continue;
    const opts = (n.options ?? []).filter((o) => { try { return !o.cond || o.cond(g); } catch { return false; } });
    for (const o of opts) if (!run(o.effect) && o.next) todo.push(o.next);
    if (!opts.length && n.next) todo.push(n.next);
  }
  return best;
}

/** Everything somebody might open with, newest quest first and their own hello last. */
export function openings(t: DialogueTree, g: GameApi): string[] {
  const h = HOOKS.get(t);
  if (!h) return [t.start(g)];
  return [...new Set([...h.picks.map((p) => p(g)).filter((x): x is string => !!x), h.base(g)])];
}

function choose(t: DialogueTree, h: Hooks, g: GameApi): string {
  const picks = [...new Set(h.picks.map((p) => p(g)).filter((x): x is string => !!x))];
  const own = h.base(g);
  if (!picks.length || (picks.length === 1 && picks[0] === own)) return own;
  const all = picks.includes(own) ? picks : [...picks, own];
  const leads = all.map((id) => leadOf(t, id, g));
  // A quest you're on, then anything else that changes, then a new quest. Their own hello only comes before a quest's
  // line when it moves a quest itself: its small changes are the everyday kind.
  for (const want of [Lead.Quest, Lead.Change, Lead.Offer]) {
    const i = all.findIndex((id, k) => leads[k] === want && (want !== Lead.Change || picks.includes(id)));
    if (i >= 0) return all[i];
  }
  return picks[0];
}

/**
 * Business they still have with you once this conversation's over: the opening that would have come next, not counting
 * whatever's been said already. So nobody can be kept from one quest by another's "I'm still waiting".
 */
export function elsewhere(t: DialogueTree, g: GameApi, said: Set<string>): string | undefined {
  if (!HOOKS.has(t)) return undefined;
  let best: string | undefined, top = Lead.Talk;
  for (const id of openings(t, g)) { if (said.has(id) || !t.nodes[id]) continue; const l = leadOf(t, id, g); if (l > top) { top = l; best = id; } }
  return best;
}

/** Lets `pick` choose somebody's opening line (undefined: nothing to say about it). */
export function addOpening(t: DialogueTree, pick: Pick): void {
  let h = HOOKS.get(t);
  if (!h || t.start !== h.fn) {
    const made: Hooks = { base: t.start, picks: [], fn: (g) => choose(t, made, g) };
    h = made;
    HOOKS.set(t, h); t.start = h.fn;
  }
  h.picks.unshift(pick);
}
