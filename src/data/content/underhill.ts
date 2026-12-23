import type { DialogueTree, GameApi } from '../../game/api';
import type { ItemDef } from '../items';
import type { NpcDef } from '../npcs';
import { readRaidWeek, raidFlag, SCALE } from '../underhill';
import { DROP, doorstep } from '../../world/cellarRow';
import type { RegionContent } from './types';

// The raid Under the Hill's keeper of prices (data/underhill.ts): Ines Sarto, who cuts shed dragon scale in the pewterer's
// shop on Cellar Row with her father, Vito, who is sixty-one and goes down with every party that will have him. She thinks
// he's at the baths. She doesn't think he's at the baths.

const ITEMS: ItemDef[] = [
  { id: SCALE, name: 'Shed scale', kind: 'material', rarity: 'epic', stack: true, value: 0, icon: { shape: 'shell', a: '#1c1a20', b: '#ff8a3a' },
    desc: 'A scale as big as a dinner plate, black, with a warm edge. They drop off her when she turns over. Ines Sarto on Cellar Row in Ambry takes them, and makes things of them that nobody else can.' },
  { id: 'costume_deepshift', name: 'A deep-shift apron and scarf', kind: 'collectible', rarity: 'epic', stack: false, value: 0, icon: { shape: 'chest', a: '#3a3a40', b: '#b8902a' }, costume: 'deepshift',
    desc: 'Leather to the shin, brass at every rivet, and a scarf for the steam. The Corvo printed a number on the back of each so they’d know who hadn’t come up.', stats: 'Use it to add it to your wardrobe for good, and wear it at once if you like (/costume changes or takes it off).' },
  { id: 'halter_brood', name: 'One of the brood', kind: 'collectible', rarity: 'legendary', stack: false, value: 0, icon: { shape: 'shoe', a: '#2a2628', b: '#ff8a3a' }, mount: { coat: '#2a2628', mane: '#7a3a20', cloth: '#c85a24', breed: 'drake', glow: true },
    desc: 'A young drake out of the Hill, black going to rust at the belly. It followed a party up the air shaft and sat down outside the Sartos’ shop, and it has been eating their charcoal ever since. Ines would like it to have a job.', stats: 'Use it, or press G, to ride. Every mount keeps the same pace.' },
];

const at = doorstep('pewterer');
const npcs: NpcDef[] = [{
  land: 'serra', id: 'uh_ines', name: 'Ines Sarto', title: 'Scale-cutter',
  look: { frame: 'f', skin: '#c89070', hair: '#1e1612', hairStyle: 4, lashes: true, eyes: '#4a3a2a', tunic: '#4a4648', trim: '#c8743a', shirt: '#d8c8b0', trousers: '#2e2a2a', boots: '#1e1a18', gloves: '#5a4030', apron: true, build: 1.04, age: 0.35 },
  schedule: [{ from: 0, to: 24, at: [at.x, at.z], face: [DROP.x, DROP.z], anim: 'idle' }],
  barks: ['Mind the edge. It’s further in than it was yesterday.', 'Scale cut while you wait! Wait outside!', 'If you see my father, he’s at the baths.', 'Don’t touch that. It’s hot. They’re all hot.'],
}];

const cleared = (g: GameApi) => Number(g.flag('gdClears:gd-underhill') ?? 0);
const paid = (g: GameApi) => { const w = readRaidWeek(g.flag(raidFlag('gd-underhill'))); return [0, 1, 2, 3].filter((i) => w.normal >> i & 1).length; };

const dialogue: Record<string, DialogueTree> = {
  uh_ines: {
    start: (g) => (g.flag('uh:ines') ? 'again' : 'hello'),
    nodes: {
      hello: {
        text: 'Pewter’s on the left. Everything on the right used to be part of a dragon. She sheds them. They wash up in cellars, or people go down and fetch them, and then the people come here and ask me to make a shirt out of it.',
        effect: (g) => g.setFlag('uh:ines', 1),
        options: [
          { text: 'You make shirts out of dragon?', next: 'make' },
          { text: 'Where do people go down?', next: 'where' },
          { text: 'Show me what’s on the right.', effect: (g) => g.openShop('uh_ines') },
          { text: 'I’ll look at the pewter.' },
        ],
      },
      again: {
        text: (g) => (g.count(SCALE) ? 'You’ve got some. I can smell them. Everyone thinks it’s the shop.' : cleared(g) ? 'Back up in one piece. That’s two of you, then. Did you see an old man with a hatchet?' : 'Pewter’s still on the left.'),
        options: [
          { text: 'Show me what you’ve cut.', effect: (g) => g.openShop('uh_ines') },
          { text: 'I did see an old man with a hatchet.', cond: (g) => cleared(g) > 0, next: 'vito' },
          { text: 'Where do people go down?', next: 'where' },
          { text: 'How many scales does a trip come to?', next: 'many' },
          { text: 'Nothing today.' },
        ],
      },
      make: {
        text: 'A cuirass is two scales and four saw blades. Gloves are worse. I can do you a sword with a sliver of it down the edge, and you’ll never sharpen it again. I had a man bring one back because it kept cooking his bread.',
        options: [{ text: 'What do you charge?', next: 'charge' }, { text: 'Where do people go down?', next: 'where' }],
      },
      charge: {
        text: 'Scales. I keep some of what you bring and cut you something out of the rest. I don’t take marks for it. My father took marks for one once, and the man died in it, and he’s never felt right about the money.',
        options: [{ text: 'Show me.', effect: (g) => g.openShop('uh_ines') }, { text: 'I’ll come back with some.' }],
      },
      where: {
        text: 'There’s an iron door in the hollow under the Drop, and it goes on down from there to where she sleeps. You’ll want ten. Two who can stand in front of things, two who can sew, and six who hit. If you can’t find ten, there are people in this city who’ll go for the wages. Ask at the Group Finder.',
        options: [{ text: 'Have you been?', next: 'been' }, { text: 'How many scales does a trip come to?', next: 'many' }, { text: 'Thanks.' }],
      },
      been: { text: 'I’ve been as far as the door. I put my hand on it. Then I came back up and swept the shop.', next: 'where2' },
      where2: { text: 'Somebody has to be here when they come up. That’s a job too.', options: [{ text: 'It is.' }, { text: 'What have you cut lately?', effect: (g) => g.openShop('uh_ines') }] },
      many: {
        text: (g) => `Two from each of the first three things down there that would rather you weren’t, and six from her. As many again if you go the hard way. She only sheds so fast, so it’s once a week. ${paid(g) === 4 ? 'You’ve had this week’s.' : paid(g) ? `You’ve had ${['', 'one', 'two', 'three'][paid(g)]} of the four this week.` : 'You haven’t had any this week.'}`,
        options: [{ text: 'Show me the shop.', effect: (g) => g.openShop('uh_ines') }, { text: 'Right.' }],
      },
      vito: {
        text: 'No, you didn’t. My father’s at the baths. He goes four times a week. He comes back with burns on his sleeves and he says it’s the hot room.',
        options: [
          { text: 'He was very brave.', next: 'brave' },
          { text: 'Must have been someone else.', next: 'else' },
        ],
      },
      brave: {
        text: 'He’s sixty-one. He’s got one good knee. I put a scale in the lining of his coat, over the heart, and he hasn’t noticed, and you’re not to tell him.',
        effect: (g) => g.setFlag('uh:vito', 'told'),
        options: [{ text: 'I won’t.' }, { text: 'Why not ask him to stop?', next: 'stop' }],
      },
      stop: { text: 'Because he’d stop. My mother was in the house that used to be there.', next: 'stop2' },
      stop2: { text: 'She’s looking at the air over the Drop. Then she picks up her saw.', speaker: 'narrator' },
      else: {
        text: 'Must have been. Tell him his supper’s at seven, if you see him. Whoever he was.',
        effect: (g) => { if (g.flag('uh:vito') !== 'told') g.setFlag('uh:vito', 'kept'); },
      },
    },
  },
};

export const UNDERHILL_CONTENT: RegionContent = { id: 'underhill', npcs, dialogue, items: ITEMS };
