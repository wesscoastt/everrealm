import type { DialogueTree, GameApi } from '../../game/api';
import { BUSINESSES } from '../businesses';
import { MATTERS, SAY_EVERY, weeks, type Matter, type Say } from '../partnerSay';
import { stakeOf, TOWN_STAKES } from '../stakes';
import { utcDay } from '../calendar';
import { addOption, hook } from './kit';
import type { RegionContent } from './types';

// What a partner's asked, and how it went (data/partnerSay.ts): hung on every keeper who'll take a stake, the country ones and the towns'.

interface At { n: number; day: number; pick: 'a' | 'b' | null }
type Flags = Pick<GameApi, 'flag'>;
const at = (g: Flags, id: string): At => { const f = g.flag('say:' + id); return f && typeof f === 'object' && typeof (f as At).n === 'number' ? (f as At) : { n: 0, day: 0, pick: null }; };
/** What a keeper has for you: something to settle, or how the last one went. Null if there's nothing, or you've no money in the place. */
export function sayDue(g: Flags, id: string): 'ask' | 'then' | null {
  if (!MATTERS[id] || !stakeOf(g.flag('stake:' + id))) return null;
  const s = at(g, id), today = utcDay();
  return s.pick ? (today > s.day ? 'then' : null) : s.n < 2 && today >= s.day + (s.n ? SAY_EVERY : 0) ? 'ask' : null;
}
/** Both settled, and heard about: your name's up with theirs. */
export const nameUp = (g: Flags, id: string): boolean => !!MATTERS[id] && at(g, id).n >= 2;

const now = (g: GameApi, id: string): Matter => MATTERS[id][Math.min(1, at(g, id).n)];
const hooks = (D: Record<string, DialogueTree>) => {
  const from = [...BUSINESSES.map((b) => [b.keeper.id, 'hello'] as const), ...TOWN_STAKES.map((t) => [t.npc, t.node] as const)];
  for (const [id, node] of from) {
    if (!D[id] || !MATTERS[id]) continue;
    const answer = (k: 'a' | 'b') => ({
      text: (g: GameApi) => now(g, id)[k].say, cond: (g: GameApi) => g.marks >= (now(g, id)[k].cost ?? 0), next: 'ps_said',
      effect: (g: GameApi) => { const c = now(g, id)[k].cost; if (c) g.addMarks(-c); g.setFlag('say:' + id, { n: at(g, id).n, day: utcDay(), pick: k }); },
    });
    hook(D, id, () => undefined, {
      ps_ask: { text: (g) => now(g, id).ask, options: [answer('a'), answer('b'), { text: 'Let me think about it.' }] },
      ps_said: { text: 'Right. That’s what we’ll do, then. Come by tomorrow, and I’ll tell you if we were wrong.', options: [{ text: 'Good day.' }] },
      ps_then: { text: (g) => { const s = at(g, id); return now(g, id)[s.pick ?? 'a'].then; }, options: [{ text: 'Good. What’s my part of that?', next: 'ps_end', cond: (g) => !!now(g, id)[at(g, id).pick ?? 'a'].pay, effect: (g) => pay(g, id) }, { text: 'Thank you.', cond: (g) => !now(g, id)[at(g, id).pick ?? 'a'].pay, next: 'ps_end', effect: (g) => pay(g, id) }] },
      ps_end: { text: (g) => (nameUp(g, id) ? 'I’ve had your name put up with mine. He charged by the letter. I want you to know I paid for all of it.' : 'It’s in the book. There’ll be something else in a day or two. There always is.'), options: [{ text: 'Good day.' }] },
    });
    addOption(D, id, node, { text: 'You look as if you’ve something to ask me.', cond: (g) => sayDue(g, id) === 'ask', next: 'ps_ask' });
    addOption(D, id, node, { text: 'How did it go?', cond: (g) => sayDue(g, id) === 'then', next: 'ps_then' });
  }
};
function pay(g: GameApi, id: string): void {
  const s = at(g, id), stake = stakeOf(g.flag('stake:' + id)); if (!s.pick || !stake) return;
  const went: Say = now(g, id)[s.pick];
  if (went.gift) g.give(...went.gift);
  if (went.pay) { const n = weeks(stake.tier, went.pay); g.addMarks(n); g.toast(`${n} marks: your part of it`); }
  g.setFlag('say:' + id, { n: s.n + 1, day: utcDay(), pick: null }); g.setFlag('n:partnerSaid', Number(g.flag('n:partnerSaid') ?? 0) + 1);
  if (s.n + 1 >= 2) g.setFlag('n:partnerNamed', Number(g.flag('n:partnerNamed') ?? 0) + 1);
}

export const PARTNER_SAY_CONTENT: RegionContent = { id: 'partnerSay', hooks };
