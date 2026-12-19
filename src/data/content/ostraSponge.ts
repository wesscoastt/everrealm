import type { DNode, DialogueTree, GameApi } from '../../game/api';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import type { QuestDef } from '../quests';
import { at, type Marks } from './kit';
import type { RegionContent } from './types';
import { MENOS_TIP } from '../../world/ostra';

// OSTRA: "Sponge and Salt" (docs/SERRA_CITIES.md, build step 4): the divers and the customs house. The Menos tip on
// the Point, north of the quay, is in world/sites.ts (ostraTip).
//
// osSponge (Nesso, in the divers' sheds; his tree is in data/content/ostra.ts and opens here):
//   'dive'     The beds off the Point died in the autumn, and everyone says it was the storm. Nesso has been finding
//              white chips in the dead beds. Storms bring sand, and sand is yellow. He takes you down to see.
//   'customs'  On the bottom, white stone dust over everything, thickest under the Point, where the Menos quarry has
//              been tipping its spoil since the autumn. Doros Menos also bought two divers' boats this winter. Lino
//              at the customs porch knows what they carry.
//   'doros'    Lino: the Menos boats go out declared as salt, which Ostra has never taxed. Lino weighed a barrel. It
//              was cut stone for Ambry's cathedral, and stone pays a fifth. He has written nothing down.
//   (choice)   Doros, at the tip: take it to the Assembly ('assembly', at Lino), make him pay the divers and tip
//              inland, with nothing in the book ('bargain', at Nesso), or take his money ('bribe').
const Q = 'osSponge';
const DOROS: [number, number] = [MENOS_TIP.x + 0.5, MENOS_TIP.z + 0.5];

const LOOK = {
  doros: { skin: '#c08a60', hair: '#2a2018', hairStyle: 3, facial: 3, eyes: '#3a2e22', tunic: '#d8d0c0', trim: '#8a6a3a', trousers: '#6a5e4e', boots: '#4a3a2a', build: 1.2, age: 0.5 },
};
const stand = (p: [number, number], face: [number, number], y: number) => [{ from: 0, to: 24, at: p, face, anim: 'idle' as const, y }];
const npcs: NpcDef[] = [
  { land: 'serra', id: 'os_doros', name: 'Doros Menos', title: 'The Menos quarry', look: LOOK.doros, schedule: stand(DOROS, [DOROS[0] + 6, DOROS[1]], MENOS_TIP.y),
    barks: ['Mind the edge. It moves.', 'Six hundred years we’ve cut this hill.', 'Load it square or don’t load it.'] },
];

const items: ItemDef[] = [
  { id: 'os_chips', name: 'White stone chips', kind: 'quest', rarity: 'common', stack: false, value: 0, icon: { shape: 'ore', a: '#ece6d8', b: '#a8a090' },
    desc: 'A diver’s net bag of chips off the dead sponge beds under the Point. Sharp-edged, white right through, and the same stone as every wall in Ostra.' },
  { id: 'os_greensponge', name: 'A green sponge', kind: 'collectible', rarity: 'uncommon', stack: false, value: 0, icon: { shape: 'gel', a: '#7a9a4a', b: '#3e5a2a' },
    desc: 'The first sponge to come up green off the Point since the autumn, dried on the shed roof. Nesso says it isn’t for washing with. It’s for keeping.' },
];

const flag = (g: GameApi) => g.flag(Q) as string | undefined;

// ---- Nesso's part (data/content/ostra.ts has his tree)
export const NESSO_SPONGE_NODES: Record<string, DNode> = {
  sp1: { text: 'You. Look at this. Go on, it won’t bite.', next: 'sp2', effect: (g) => g.setFlag('osSponge:met', 1) },
  sp2: { speaker: 'narrator', text: 'Nesso tips a net bag out on the bench: a handful of white chips, sharp-edged, and a sponge that crumbles grey when you touch it.', next: 'sp3' },
  sp3: { text: 'Off the beds under the Point. Everybody says the storm killed them in the autumn. Storms bring sand. Sand’s yellow. This is white right through, and so’s every wall in Ostra.', next: 'sp4' },
  sp4: { text: 'I’m not saying anything. If I say it and I’m wrong, I’m the diver who blamed an old family for the weather. Come down with me and look for yourself. Then you say it.', options: [
    { text: 'I’ll come down with you.', effect: (g) => g.setStage(Q, 'dive') },
    { text: 'Not now.' },
  ] },
  // 'dive'
  spD1: { speaker: 'narrator', text: (g: GameApi) => (g.flag('osLot') === 'truth' ? 'Nesso has borrowed his cousin’s boat for the morning, since his own is a Menos boat now. He rows you out past the end of the quay,' : 'Nesso rows you out past the end of the quay,') + ' under the cliffs of the Point. He ties the stone to your ankle, tells you to breathe out before you breathe in, and goes over the side.', next: 'spD2' },
  spD2: { speaker: 'narrator', text: 'Five fathoms down, the beds should be brown and orange. They are white. A fine white dust lies over every rock, every dead sponge and the floor between them, thickest right under the cliff and thinning away to the south.', next: 'spD3' },
  spD3: { speaker: 'narrator', text: 'Above you, on the cliff edge, a cart tips over and a fan of white stone rattles down the face into the sea. The water goes milky. Nesso grabs your arm and points up, and you both kick for the boat.', next: 'spD4' },
  spD4: { text: 'The Menos tip. Doros Menos has been cutting stone for Ambry’s new cathedral since the autumn, and that’s where the waste goes. Over the edge. Every day. The storm. The storm!', next: 'spD5' },
  spD5: { text: (g: GameApi) => (g.flag('osLot') === 'truth' ? 'And another thing. Doros bought two of our boats this winter, mine for one. Paid fair, so nobody asked.' : 'And another thing. Doros bought two of our boats this winter. Paid fair, so nobody asked.') + ' Lino at the customs porch writes down what goes out in them. Ask him what’s in the barrels. Here, take the chips.', options: [
    { text: 'I’ll ask Lino.', effect: (g) => { g.give('os_chips', 1); g.setStage(Q, 'customs'); } },
  ] },
  spWait: { text: (g: GameApi) => (at(g, Q) === 'customs' ? 'Lino’s on the customs porch by the basin. He’ll tell you. He’ll be sorry about it.'
    : at(g, Q) === 'doros' ? 'The tip’s up on the Point. Take the cliff path at the north end of the quay, past the kilns.'
      : 'Whatever you said to Doros, I’ll hear about it soon enough. This is Ostra.') },
  // 'bargain': at Nesso
  spB1: { speaker: 'narrator', text: 'Nesso is on the shed roof when you come back, laying sponges out to dry. Three of them. One is green.', next: 'spB2' },
  spB2: { text: 'Doros came down himself. He gave every boat forty marks and said the tip’s going inland, to the old cut behind the Shelvers’ road. Never said why. Didn’t have to. Everyone knew. Nobody said.', next: 'spB3' },
  spB3: { text: 'That’s how it’s done here, mostly. Not in the Assembly. On the quay, with nobody watching. Here. The green one’s yours. It came up this morning. I’ve been diving thirty years and I nearly cried.', options: [
    { text: 'Take the sponge.', effect: (g) => { g.give('os_greensponge', 1); g.addMarks(40); g.setStage(Q, 'done'); } },
  ] },
  spAfter: { text: (g: GameApi) => {
    const f = flag(g);
    if (f === 'assembly') return 'The Menos paid every mark the Assembly said. It came to us, a share a boat. Doros still won’t look at me in the street. The beds are coming back. Slowly.';
    if (f === 'bargain') return 'Green ones every week now. Not many. Enough to argue about whose they are, which is how you know things are getting better.';
    return 'The tip’s still going. A white cloud under the Point every morning. Some of the lads have gone to work for Doros. It pays. Don’t ask me how I know you took his money. This is Ostra.';
  } },
};
/** Where Nesso's tree opens for the sponge beds (undefined: his own start). */
export const nessoSpongeStart = (g: GameApi): string | undefined => {
  const s = at(g, Q);
  if (!s) return g.flag('osSponge:met') ? undefined : 'sp1';
  if (s === 'dive') return 'spD1';
  if (s === 'customs' || s === 'doros') return 'spWait';
  if (s === 'tell') return flag(g) === 'bargain' ? 'spB1' : 'spWait';
  if (s === 'done') return 'spAfter';
  return undefined;
};
export const nessoSpongeAsk = (g: GameApi) => !at(g, Q) && !!g.flag('osSponge:met');

// ---- Lino's part
export const LINO_SPONGE_NODES: Record<string, DNode> = {
  lsp1: { text: 'The Menos barrels. Yes. I was hoping nobody would ask me. Salt. Every barrel declared as salt, out of the Point in the Menos boats, to Ambry Mouth. Salt pays nothing. It never has. It’s the oldest right in the city.', next: 'lsp2' },
  lsp2: { text: 'I weighed one. I don’t know why. It was too heavy and I wanted to know. It weighed what a barrel of stone weighs. I prised the lid up. Salt on top, a hand deep. Under it, a block of white stone, cut square and dressed.', next: 'lsp3' },
  lsp3: { text: 'Cut stone pays a fifth, out of Ostra. A fifth of a cathedral. I didn’t write it down. The Menos are an old family and I’m a clerk. Their Iro draws the Lot. Go and ask Doros. I’d rather it was you than me.', options: [
    { text: 'I’ll go up to the tip.', effect: (g) => g.setStage(Q, 'doros') },
  ] },
  lspWait: { text: 'The tip’s up on the Point, past the kilns. Doros will be there. He’s always there.' },
  // 'assembly': at Lino
  lspA1: { speaker: 'narrator', text: 'Lino listens with his pen in his hand. When you’ve finished he opens the dues book at a clean page and writes the date at the top.', next: 'lspA2' },
  lspA2: { text: 'Then it goes in the book. All of it. The barrels, the weight, the stone. The chips go in the box for the Assembly with your name on the label. The Assembly will make them pay the fifth back to the autumn. That’s what the harbour law says it does with dues owed to the divers’ beds.', next: 'lspA3' },
  lspA3: { text: 'Doros will hate me until one of us dies. Iro too. Here. The customs pays a finder’s share on dues recovered. It’s a real thing. It’s in the section. I looked the section up.', options: [
    { text: 'Take it.', effect: (g) => { g.take('os_chips', 1); g.addMarks(60); g.setStage(Q, 'done'); } },
  ] },
  lspAfter: { text: (g: GameApi) => {
    const f = flag(g);
    if (f === 'assembly') return 'Every barrel off the Point gets weighed now. It takes all morning. Doros stands and watches me do it. I’ve started to enjoy it, which worries me.';
    if (f === 'bargain') return 'The Menos boats carry salt now. Real salt. I weighed one to be sure. Nothing in the book about any of it. Nothing to write.';
    return 'Still salt, according to the book. I don’t weigh them any more. I don’t want to know.';
  } },
};
export const linoSpongeStart = (g: GameApi): string | undefined => {
  const s = at(g, Q);
  if (s === 'customs') return 'lsp1';
  if (s === 'doros') return 'lspWait';
  if (s === 'tell' && flag(g) === 'assembly') return 'lspA1';
  if (s === 'done') return 'lspAfter';
  return undefined;
};

// ---- Doros Menos, at the tip on the Point
const dorosNodes: Record<string, DNode> = {
  dr1: { speaker: 'narrator', text: 'A big man in a dusty white smock stands at the cliff edge with a tally stick, counting carts. A cart backs up, tips, and the white spoil roars down the face into the sea. He makes a notch.', next: 'dr2' },
  dr2: { text: 'Doros Menos. You’ve been talking to divers. You’ve got the look. And there’s Nesso’s bag on your belt.', next: 'dr3' },
  dr3: { text: 'So. Yes. The Menos have cut this hill for six hundred years. Ambry wants a cathedral, and Ambry pays in Ambry silver. The waste goes over the edge, because the road inland doubles the cost of every cart. And the stone goes out as salt, because a fifth is a fifth.', next: 'dr4' },
  dr4: { text: 'The beds will come back. Ten years, the old men say. The Menos have been here six hundred. We can wait ten. Nine boats of divers can’t, I know. I bought two of them. Paid fair.', next: 'dr5' },
  dr5: { text: 'Here’s what I’ll do. A hundred and twenty marks, to you, now, and you were never on the Point. Or you go down to the customs and the Assembly has a long, loud spring. Your choice. I’d choose quickly.', options: [
    { text: 'The Assembly hears all of it. The stone, the salt and the beds.', next: 'drA',
      moral: { id: 'osSponge:assembly', a: 2, tr: { honesty: 3, courage: 2 }, npc: { os_doros: -40, os_lino: 10, os_nesso: 15, os_iro: -10 } } },
    { text: 'Pay the divers for the beds and move the tip inland. Then nobody needs to hear anything.', next: 'drB',
      moral: { id: 'osSponge:bargain', a: 1, tr: { compassion: 2, deception: 1 }, npc: { os_doros: 5, os_nesso: 15 } } },
    { text: 'A hundred and twenty marks. I was never here.', next: 'drC',
      moral: { id: 'osSponge:bribe', a: -2, tr: { greed: 3, deception: 2 }, npc: { os_doros: 10, os_nesso: -30, os_lino: -15 } } },
  ] },
  drA: { text: 'Then I’ll see you in the council house, and my sister will look at me the way she did when I was nine. Go on. Lino has his book. Tell him to write neatly.', options: [
    { text: 'Go down to Lino.', effect: (g) => { g.setFlag(Q, 'assembly'); g.setStage(Q, 'tell'); } },
  ] },
  drB: { text: 'Forty marks a boat, and the old cut behind the Shelvers’ road for the spoil. That’s most of this year’s margin. You drive a hard bargain for someone with no stake in it. All right. Done. Go and tell Nesso before I change my mind.', options: [
    { text: 'Go down to Nesso.', effect: (g) => { g.setFlag(Q, 'bargain'); g.setStage(Q, 'tell'); } },
  ] },
  drC: { speaker: 'narrator', text: 'Doros counts the marks out of a leather bag into your hand, notches his tally stick once for you, and turns back to the edge. The next cart tips. The water under the Point goes white again.', options: [
    { text: 'Take the marks.', effect: (g) => { g.setFlag(Q, 'bribe'); g.take('os_chips', 1); g.addMarks(120); g.setStage(Q, 'done'); } },
  ] },
  drWait: { text: (g: GameApi) => (flag(g) === 'assembly' ? 'Go and tell Lino. I’m not going anywhere. The hill isn’t either.' : 'Go and tell Nesso. I’ll be down with the money tonight.') },
  drHi: { text: 'Doros Menos. The Menos quarry. Mind the edge. It moves.' },
  drAfter: { text: (g: GameApi) => {
    const f = flag(g);
    if (f === 'assembly') return 'The Assembly took a fifth of the autumn’s work off us, and Iro voted with them. My own sister. She was right, which makes it worse.';
    if (f === 'bargain') return 'The old cut’s filling up nicely. It costs me twice as much in carts. I sleep better. Don’t tell anyone that.';
    return 'You again. Nothing to see. Mind the edge.';
  } },
};
const doros: DialogueTree = {
  start: (g) => {
    const s = at(g, Q);
    if (s === 'doros') return 'dr1';
    if (s === 'tell') return 'drWait';
    if (s === 'done') return 'drAfter';
    return 'drHi';
  },
  nodes: dorosNodes,
};

const quests: Record<string, QuestDef> = {
  [Q]: {
    id: Q, name: 'Sponge and Salt', region: 'shelves', depth: 'quest',
    notes: (g, s) => {
      if (s === 'dive') return 'Nesso, a sponge diver in Ostra, has been finding white stone chips in the dead sponge beds under the Point. Everyone says the autumn storm killed the beds. He wants me to come down with him and look. He’s in the divers’ sheds at the end of the quay.';
      if (s === 'customs') return 'The beds under the Point are buried in white stone dust from the Menos quarry’s tip on the cliff above. Doros Menos also bought two of the divers’ boats this winter. Nesso says to ask Lino, at the customs porch, what goes out in them.';
      if (s === 'doros') return 'The Menos boats carry barrels declared as salt, which Ostra doesn’t tax. Lino opened one: cut stone for Ambry’s cathedral, which pays a fifth. He hasn’t written it down. I should find Doros Menos at the tip on the Point, past the kilns at the north end of the quay.';
      if (s === 'tell') return flag(g) === 'assembly' ? 'Doros Menos won’t buy me off. It goes to the Assembly. I should tell Lino at the customs porch.'
        : 'Doros Menos will pay the divers for the beds and move his tip inland, and nothing goes in the book. I should tell Nesso.';
      const f = flag(g);
      return f === 'assembly' ? 'The Assembly made the Menos pay the stone dues they owed since the autumn, to the divers. The tip moved inland.'
        : f === 'bargain' ? 'Doros Menos paid the divers forty marks a boat and moved his tip inland. Nothing was written down. The first green sponge has come up off the Point.'
          : 'Doros Menos paid me a hundred and twenty marks. The tip on the Point is still going.';
    },
    objectives: (g, s) => (s === 'dive' ? [{ text: 'Go down to the beds with Nesso', marker: 'os_nesso' }]
      : s === 'customs' ? [{ text: 'Ask Lino at the customs porch about the Menos boats', marker: 'os_lino' }]
        : s === 'doros' ? [{ text: 'Find Doros Menos at the tip on the Point', marker: 'os_doros' }]
          : s === 'tell' ? (flag(g) === 'assembly' ? [{ text: 'Tell Lino at the customs porch', marker: 'os_lino' }] : [{ text: 'Tell Nesso in the divers’ sheds', marker: 'os_nesso' }]) : []),
    marks: (g, s): Marks => (!s ? { os_nesso: '!' } : s === 'dive' ? { os_nesso: '?' } : s === 'customs' ? { os_lino: '?' } : s === 'doros' ? { os_doros: '?' }
      : s === 'tell' ? (flag(g) === 'assembly' ? { os_lino: '?' } : { os_nesso: '?' }) : {}),
    walk: { cast: ['os_nesso', 'os_lino', 'os_doros'] },
  },
};

export const OSTRA_SPONGE_CONTENT: RegionContent = {
  id: 'ostraSponge', npcs, items, quests,
  dialogue: { os_doros: doros },
};
