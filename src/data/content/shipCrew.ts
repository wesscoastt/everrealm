import type { DialogueTree, DNode, DOption, GameApi } from '../../game/api';
import { CALLIS_PACKET, CALLIS_QUAY_X } from '../../world/morrow';
import { goodOf, portOf } from '../freight';
import { type Hand, HANDS, handOf } from '../shipCrew';
import type { NpcDef } from '../npcs';
import { CAREEN } from '../teeth';
import { addOption } from './kit';
import type { RegionContent } from './types';

// THE HANDS (data/shipCrew.ts): eight people about the three yards who'll sail with a captain. Each can be talked to where
// they wait, signs on for a fee, once, and after that comes or stays ashore as you like. Two of them won't go with just
// anyone: Sukey Trott wants to hear you've sunk one of her old friends, and Noon wants to hear you've sunk three.

const list = (g: GameApi, k: string): string[] => { const v = g.flag(k); return Array.isArray(v) ? v as string[] : []; };
const signed = (g: GameApi, id: string) => list(g, 'hands').includes(id);
const aboard = (g: GameApi, id: string) => list(g, 'handsAboard').includes(id);
const sunk = (g: GameApi) => Number(g.flag('raidersSunk') ?? 0);

/** Where each waits, which way they look, what they do there; and, for the far yards, the land it's in. */
const WAIT: Record<string, { at: [number, number]; face: [number, number]; anim: 'idle' | 'sit' | 'hammer'; land?: 'morrow' }> = {
  scobell: { at: [1793.5, 601.5], face: [1801, 602.5], anim: 'idle' },
  hendra: { at: [1785.5, 603.5], face: [1789, 604], anim: 'idle' },
  onions: { at: [1782.5, 609.5], face: [1790, 611], anim: 'idle' },
  vean: { at: [CAREEN.x - 0.5, CAREEN.z - 4.5], face: [CAREEN.x - 2.5, CAREEN.z + 2], anim: 'idle', land: 'morrow' },
  trott: { at: [CAREEN.x - 6.5, CAREEN.z - 9.5], face: [CAREEN.x, CAREEN.z - 6], anim: 'idle', land: 'morrow' },
  skerrow: { at: [CALLIS_QUAY_X - 9.5, CALLIS_PACKET.z + 11.5], face: [CALLIS_QUAY_X, CALLIS_PACKET.z + 12], anim: 'idle', land: 'morrow' },
  lisle: { at: [CALLIS_QUAY_X - 10.5, CALLIS_PACKET.z + 4.5], face: [CALLIS_QUAY_X, CALLIS_PACKET.z + 5], anim: 'idle', land: 'morrow' },
  noon: { at: [CALLIS_QUAY_X - 8.5, CALLIS_PACKET.z + 15.5], face: [CALLIS_QUAY_X, CALLIS_PACKET.z + 15], anim: 'idle', land: 'morrow' },
};

const npcs: NpcDef[] = HANDS.map((h) => {
  const w = WAIT[h.id];
  return {
    id: 'hand_' + h.id, name: h.name, title: h.title, look: h.look as NpcDef['look'], ...(w.land ? { land: w.land } : {}),
    schedule: [{ from: 0, to: 24, at: w.at, face: w.face, anim: w.anim }],
    barks: h.says.sail,
    // (aboard your ship, they're not also on the quay)
    when: (g) => !aboard(g, h.id),
  } as NpcDef;
});

/** What each says: hello, who they are, a story if you ask, and (for two of them) what they want to hear first. */
interface Talk { hello: string; again: string; who: string; more: string; wait?: { ok: (g: GameApi) => boolean; text: string } }
const TALK: Record<string, Talk> = {
  scobell: {
    hello: 'You’re looking at my hands. Everyone does. Eight fingers, and I’ve had thirty years out of them, which is more than the gun got.',
    again: 'Still got all your fingers? Good start.',
    who: 'Dinah Scobell. I was gun captain on the Assembly’s Constancy. Three rounds in four minutes, and we never once hit the flagship on purpose.',
    more: 'We hit it by accident. I’d had a word with the admiral about the powder. He didn’t care for the word. The next shot went where the powder wanted to, and I’ve been on this quay since March.',
  },
  hendra: {
    hello: 'If Hal sent you about the pump, tell him it isn’t the pump. It’s never the pump.',
    again: 'It was the pump. Don’t tell Hal.',
    who: 'Mags Hendra, ship’s carpenter. Hal builds them. I’m who you want when somebody’s made a hole in one.',
    more: 'I kept the Good Intent afloat eleven days with a mattress, a church door and two pounds of lard. She’s a fish shop now, in Inkholm. You can still see the door.',
  },
  onions: {
    hello: 'You want feeding. I can tell by the coat.',
    again: 'You still want feeding.',
    who: 'Bartle Onions. That’s my real name. I’d a brother called Spring.',
    more: 'I cooked for the Brethren one winter. They’d taken my ship, and it was that or swim. I put so much pepper in everything that by February they let me go. They paid me, too. I’ve never told anyone that.',
  },
  vean: {
    hello: 'Mind your head. No, you’re all right. It’s only me.',
    again: 'Back again. Did you learn that knot?',
    who: 'Long Arthur Vean. Bosun. Ropes, sails, and shouting. I can do all three at once if the weather wants it.',
    more: 'Short Arthur was the best topman I ever saw. He went up to clear a block in a flat calm with the sun out, and just stepped off. Forty years he’d been doing it. I’ve never liked a calm since.',
  },
  trott: {
    hello: 'Don’t stand there, Kester’ll make you hold something.',
    again: 'Oh, good, it’s you. I was about to be useful.',
    who: 'Sukey Trott. I was with the Brethren, and now I’m not. I’m first over the rail. Somebody’s got to be, and the others always stop to think.',
    more: 'I left because of a cat. Ours had kittens, and the captain wanted them over the side. So I put the captain over the side. He could swim. The cat’s in Saltpenny, living with a baker.',
    wait: { ok: (g) => sunk(g) >= 1, text: 'I’d come, but have you ever actually sunk one? I’m not going back out there with somebody who’s only read about it. Put one of my old friends on the bottom and we’ll talk.' },
  },
  skerrow: {
    hello: 'There’s four feet of water off the end of that pier, and every pilot book says nine. I wrote to them.',
    again: 'They wrote back. They’re keeping the nine.',
    who: 'Oram Skerrow. I’m a pilot. I know where the sea is deep, and I know a great many people who were wrong about it.',
    more: 'The first time I drowned I was nine. The second time was my wedding. She’s very well, thank you. She says I’m not to go for the third until the roof’s paid for.',
  },
  lisle: {
    hello: 'If it’s the knee, it’s always the knee. If it’s the stomach, stop eating at the Third Pier.',
    again: 'You’re walking better. Or I’m getting used to it.',
    who: 'Perpetua Lisle. I’m a surgeon. I’d say a good one, but the people who’d know are mostly asleep at the time.',
    more: 'A committee man came in with a splinter and a speech. I took out the splinter. Then he wanted to go on with the speech, so I gave him something, and he slept through the vote. It went the other way by one. They were very polite about it.',
  },
  noon: {
    hello: 'Yes?',
    again: 'Yes.',
    who: 'Noon. I was a marine.',
    more: 'My mother had nine of us. She named us for when we came. Dawn’s a baker. Quarter Past is a judge.',
    wait: { ok: (g) => sunk(g) >= 3, text: 'How many have you sunk? No. Come back when it’s three. I’ve been on ships where I was the plan.' },
  },
};

function tree(h: Hand): DialogueTree {
  const t = TALK[h.id], ready = (g: GameApi) => !t.wait || t.wait.ok(g) || signed(g, h.id);
  const bye: DOption = { text: `Goodbye, ${h.id === 'noon' ? 'Noon' : h.name.split(' ')[0] === 'Long' ? 'Arthur' : h.name.split(' ')[0]}.` };
  const nodes: Record<string, DNode> = {
    hello: {
      text: (g) => (g.flag('met:hand_' + h.id) ? t.again : t.hello),
      effect: (g) => g.setFlag('met:hand_' + h.id, 1),
      options: [
        { text: 'I’m looking for hands. Will you sail with me?', next: 'ask', cond: (g) => !signed(g, h.id) },
        { text: 'Come aboard. We’re sailing.', effect: (g) => g.naval('hand', h.id), cond: (g) => signed(g, h.id) && !aboard(g, h.id) },
        { text: 'Who are you?', next: 'who' },
        bye,
      ],
    },
    who: { text: t.who, options: [{ text: h.id === 'noon' ? 'That’s an unusual name.' : 'How did you end up here?', next: 'more' }, { text: 'I see.', next: 'hello' }] },
    more: { text: t.more, options: [{ text: 'Will you sail with me?', next: 'ask', cond: (g) => !signed(g, h.id) }, bye] },
    ask: {
      text: (g) => (ready(g) ? `${h.fee.toLocaleString()} marks to sign on, and that’s the once. After that I come when you ask and stay ashore when you don’t.` : t.wait!.text),
      options: [
        { text: `Sign on, then. (${h.fee.toLocaleString()} marks)`, effect: (g) => g.naval('hand', h.id), cond: ready },
        { text: 'What would you do aboard?', next: 'does', cond: ready },
        { text: 'I’ll think about it.' },
      ],
    },
    does: { text: `${DOES[h.id]}`, options: [{ text: `Sign on, then. (${h.fee.toLocaleString()} marks)`, effect: (g) => g.naval('hand', h.id) }, { text: 'I’ll think about it.' }] },
  };
  return { start: () => 'hello', nodes };
}
/** What they'd say they do, in their own words, with the plain of it after (data/shipCrew.ts does). */
const DOES: Record<string, string> = Object.fromEntries(HANDS.map((h) => [h.id, {
  scobell: 'Your guns. They’ll load a sixth faster, and nobody will be standing behind one when it goes.',
  hendra: 'I mend her while you sail. Once they’ve stopped shooting, mind. I’m not hanging over the side with a mallet while there’s iron coming the other way.',
  onions: 'I feed people. Your hands’ll stand up to a third more knocks, and when you’ve been boarding I’ll have you right again after. It’s mostly gravy.',
  vean: 'Cut rigging mends twice as quick with me on it, and she’ll come round faster when you put the helm over.',
  trott: 'When you board somebody I go first, and whoever’s waiting for us spends a moment wishing I hadn’t.',
  skerrow: 'I’ll show you how to sail her closer to the wind than you think she’ll go. And a bit quicker with it.',
  lisle: 'If you board someone, I’ll come along behind and put people back together. Ours first. Then theirs.',
  noon: 'I stand in front. They hit me instead of you.',
}[h.id] ?? h.does]));

export const SHIP_CREW_CONTENT: RegionContent = {
  id: 'shipCrew', npcs,
  dialogue: Object.fromEntries(HANDS.map((h) => ['hand_' + h.id, tree(h)])),
  hooks: (D) => {
    // At every yard: who's sailing with you, and money for a prize
    for (const [who, p, yardNode] of [['hal_treloar', 'h_', 'h_yard'], ['kester_bligh', 'k_', 'k_yard'], ['pau_ferrer', 'p_', 'p_yard']] as const) {
      D[who].nodes[p + 'hands'] = {
        noWalk: true,
        text: (g) => { const on = list(g, 'handsAboard').map(handOf).filter((h) => !!h); return `${on.length ? `You’ve ${on.map((h) => h!.name).join(', ')} down to sail with you.` : 'You’ve nobody down to sail with you.'} A cutter has berths for two besides yourself, a brig three, a frigate four, and one more if she’s built with crew berths. The first on your list go first.`; },
        options: [
          ...HANDS.map((h): DOption => ({ text: (g) => `${h.name}: ${aboard(g, h.id) ? 'stay ashore' : 'come aboard'}. (${h.does})`, cond: (g) => signed(g, h.id), effect: (g) => g.naval('hand', h.id), next: p + 'hands' })),
          { text: 'That’ll do.', next: yardNode },
        ],
      };
      // Three loads a day wanting a ship (data/freight.ts)
      const port = who === 'hal_treloar' ? 'gullmouth' : who === 'kester_bligh' ? 'careen' : 'callis', offer = (g: GameApi, i: number) => (g.cargoOffers?.(port) ?? []).find((o) => o.key.endsWith(':' + i));
      D[who].nodes[p + 'cargo'] = {
        noWalk: true,
        text: (g) => { const r = g.cargoRoom?.() ?? 0, any = [0, 1, 2].some((i) => offer(g, i)); return !any ? 'That’s all gone for today. There’s always more in the morning. People will keep wanting things.' : g.shipOut?.() ? `Here’s what’s waiting on a ship. You’ve room for ${Math.max(0, r)} in her as she stands.` : 'Here’s what’s waiting on a ship. You’ll need one in the water first, mind.'; },
        options: [
          ...[0, 1, 2].map((i): DOption => ({ text: (g) => { const o = offer(g, i), q = o && goodOf(o.good); return o && q ? `${q.name.replace(/^./, (c) => c.toUpperCase())} for ${portOf(o.to)!.name}: ${o.pay.toLocaleString()} marks, ${q.size} of hold.` : ''; }, cond: (g) => !!offer(g, i), next: `${p}cargo${i}` })),
          { text: 'Nothing for me.', next: yardNode },
        ],
      };
      for (const i of [0, 1, 2]) D[who].nodes[`${p}cargo${i}`] = {
        noWalk: true,
        text: (g) => { const o = offer(g, i), q = o && goodOf(o.good); return q ? `${q.blurb} ${q.care}` : 'Gone, that one.'; },
        options: [{ text: 'I’ll take it.', cond: (g) => !!offer(g, i), effect: (g) => g.naval('load', `${port}:${i}`), next: p + 'cargo' }, { text: 'What else is there?', next: p + 'cargo' }],
      };
      addOption(D, who, yardNode, { text: 'Is there any cargo going?', next: p + 'cargo' });
      addOption(D, who, yardNode, { text: 'Who’s sailing with me?', next: p + 'hands', cond: (g) => list(g, 'hands').length > 0 });
      addOption(D, who, yardNode, { text: 'I’m told my prize is in.', effect: (g) => g.naval('prize'), cond: (g) => { const v = g.flag('prizes'); return Array.isArray(v) && v.some((p2) => (p2 as { at: number }).at <= Date.now()); } });
    }
  },
};
