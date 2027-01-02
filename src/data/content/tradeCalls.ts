import type { DialogueTree, DNode, DOption, GameApi } from '../../game/api';
import { AGAIN, ANOTHER, CALLS, type Call } from '../calls';
import type { RegionContent } from './types';

// The talk for calls (data/calls.ts), put into each person's own conversation. game/Calls.ts says who's got one going today, and the engine adds the line that
// opens it (Game.nodeOptions). Nodes are jb_<id> (when you come about it) and jb_<id>_d (when it's done, or you've brought it to whoever it's for).

const N = (c: Call) => `jb_${c.id}`;
const has = (g: GameApi, c: Call) => c.bring?.any.find((i) => g.count(i) >= c.bring!.n);

function ask(c: Call): DNode {
  const again = (g: GameApi) => !!g.callState?.(c.id)?.again, hi = AGAIN[c.id.length % AGAIN.length];
  const text = (g: GameApi) => (!again(g) ? c.ask : c.kind === 'hunt' ? ANOTHER.ask : `${hi} ${c.ask}`);
  const o: DOption[] = c.kind === 'wits' ? c.wits!.map((w, i) => ({ text: w.say, next: `${N(c)}_w${i}`, effect: (g: GameApi) => g.callDone?.(c.id, w.right ? 'full' : 'half') }))
    : c.kind === 'bring' ? [{ text: `Here. ${c.bring!.what.replace(/^./, (x) => x.toUpperCase())}.`, cond: (g) => !!has(g, c), effect: (g) => { const i = has(g, c); if (i && g.take(i, c.bring!.n)) g.callStep?.(c.id, 2); }, next: `${N(c)}_d` }, { text: `I’ll be back with ${c.bring!.n > 1 ? 'them' : 'it'}.`, cond: (g) => !has(g, c) }]
    : c.kind === 'carry' ? [{ text: 'I’ll take it.', effect: (g) => g.callStep?.(c.id, 1) }, { text: 'Not just now.' }]
    : c.kind === 'play' ? [{ text: 'I’ll get tuned up.', effect: (g) => g.callStep?.(c.id, 1) }]
    : [{ text: c.kind === 'hunt' ? 'I’ll have a look.' : 'I’ll make a start.', effect: (g) => g.callStep?.(c.id, 1) }];
  return { text, options: o };
}

function nodes(c: Call): { who: Record<string, DNode>; end: Record<string, DNode> } {
  const who: Record<string, DNode> = { [N(c)]: ask(c) }, end: Record<string, DNode> = {};
  c.wits?.forEach((w, i) => { who[`${N(c)}_w${i}`] = { text: w.then }; });
  if (c.done) {
    const stale = (g: GameApi) => c.kind === 'hunt' && !!g.callState?.(c.id)?.again;
    end[`${N(c)}_d`] = { text: (g) => (stale(g) ? ANOTHER.done : c.done!), options: [
      ...(c.picks ?? []).map((p, i): DOption => ({ text: p.say + (p.say.startsWith('Half') ? '' : COST[p.how ?? ''] ?? ''), cond: (g) => !stale(g), next: `${N(c)}_p${i}`, effect: (g) => g.callDone?.(c.id, p.how ?? 'full') })),
      { text: 'It’s no trouble.', cond: stale, effect: (g) => g.callDone?.(c.id, 'full') }] };
    c.picks?.forEach((p, i) => { end[`${N(c)}_p${i}`] = { text: p.then, ...(p.tell ? { speaker: 'narrator' as const } : {}) }; });
  }
  return { who, end };
}
/** What a choice costs you, or gets you, said on the button. */
const COST: Record<string, string> = { kind: ' (half pay)', sharp: ' (half as much again)' };

export const TRADE_CALLS_CONTENT: RegionContent = {
  id: 'tradeCalls',
  // What the masters hand over at the top of each trade (data/jobs.ts KEEPSAKE)
  items: [
    { id: 'keep_thimble', name: 'The Wards’ Thimble', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'ring', a: '#c8ccd0', b: '#7a828a' }, desc: 'It isn’t for anything. You keep it in your pocket, for the bad nights. Hesper had it for twenty years, and somebody had it before that.' },
    { id: 'keep_hat', name: 'The Last Master’s Hat', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'flatcap', a: '#2a4a5a', b: '#1a2e3a' }, desc: 'It was on a nail in the harbour office. It’s too big for everybody. There’s a fish hook in the brim that won’t come out.' },
    { id: 'keep_pear', name: 'Half a Pear', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'egg', a: '#c8b04a', b: '#6a7a2a' }, desc: 'It took thirty years to grow, and he ate the other half. It’s gone brown. You can’t eat it. You can’t throw it away, either.' },
    { id: 'keep_tune', name: 'A Tune with No End', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'scroll', a: '#e8dcc0', b: '#8a2a5a' }, desc: 'Tabitha Gant wrote it at nineteen. It stops in the middle of a line. In the margin, in newer ink, it says, “You have a go.”' },
    { id: 'keep_key', name: 'The Key to the Boots', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'key', a: '#c69a44', b: '#7a5a24' }, desc: 'It’s for the cellar of the Counting House. There are four hundred left boots, and a chair, and a lamp. Nobody can find you there.' },
    { id: 'keep_offcut', name: 'An Offcut', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'block', a: '#8a6238', b: '#4a3420' }, desc: 'It’s from the board at the Muster, where they cut your name. Six names, and then you, and then a lot of room.' },
    { id: 'keep_hammer', name: 'Old Tolley’s Hammer', kind: 'collectible', rarity: 'rare', stack: false, value: 0, icon: { shape: 'hatchet', a: '#5a5e64', b: '#7a5a32' }, desc: 'It was on a hook for thirty years, because Bram hadn’t the nerve. The handle’s worn to somebody else’s hand. It’s starting to fit yours.' },
  ],
  hooks: (D: Record<string, DialogueTree>) => {
    for (const c of CALLS) {
      const a = D[c.who], b = D[c.to ?? c.who]; if (!a || !b) throw new Error(`tradeCalls: no conversation for ${c.who} or ${c.to} (${c.id})`);
      const n = nodes(c); Object.assign(a.nodes, n.who); Object.assign(b.nodes, n.end);
    }
  },
};
